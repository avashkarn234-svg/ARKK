from fastapi import FastAPI, HTTPException, BackgroundTasks
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
import httpx
import os
import json
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="ARKK API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

GROQ_API_KEY = os.getenv("GROQ_API_KEY")
GOOGLE_API_KEY = os.getenv("GOOGLE_API_KEY")
TURSO_URL = os.getenv("TURSO_URL")
TURSO_TOKEN = os.getenv("TURSO_TOKEN")


# ── Turso Helper ──────────────────────────────────────────────
async def db(sql: str, args: list = []):
    payload = {
        "requests": [
            {
                "type": "execute",
                "stmt": {
                    "sql": sql,
                    "args": [{"type": "text", "value": str(a)} for a in args]
                }
            },
            {"type": "close"}
        ]
    }
    async with httpx.AsyncClient(timeout=10) as client:
        r = await client.post(
            f"{TURSO_URL}/v2/pipeline",
            headers={
                "Authorization": f"Bearer {TURSO_TOKEN}",
                "Content-Type": "application/json"
            },
            json=payload
        )
        data = r.json()
        result = data["results"][0]
        if result["type"] == "error":
            raise Exception(result["error"]["message"])
        return result["response"]["result"]


def rows_to_dicts(result):
    cols = [c["name"] for c in result["cols"]]
    return [dict(zip(cols, [v["value"] for v in row])) for row in result["rows"]]


# ── DB Init ───────────────────────────────────────────────────

@app.on_event("startup")
async def startup():
    
    await db("""CREATE TABLE IF NOT EXISTS courses (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id TEXT NOT NULL, title TEXT NOT NULL, description TEXT DEFAULT '', content TEXT DEFAULT '[]', status TEXT DEFAULT 'draft', ai_feedback TEXT DEFAULT '', created_at DATETIME DEFAULT CURRENT_TIMESTAMP ) """)
    # Added messages table
    await db(""" CREATE TABLE IF NOT EXISTS messages ( id INTEGER PRIMARY KEY AUTOINCREMENT, user_id TEXT NOT NULL, role TEXT NOT NULL, content TEXT NOT NULL, created_at DATETIME DEFAULT CURRENT_TIMESTAMP ) """)
    
@app.post("/api/courses/{course_id}/submit")
async def submit_course(course_id: int, background_tasks: BackgroundTasks):
    # Fetch current content
    course = await db("SELECT content FROM courses WHERE id = ?", [course_id])
    rows = rows_to_dicts(course)
    if not rows:
        raise HTTPException(status_code=404, detail="Course not found")
    
    content = rows[0]['content']
    
    # Set status to pending
    await db("UPDATE courses SET status = 'pending' WHERE id = ?", [course_id])
    
    # Run moderation in background
    background_tasks.add_task(moderate_course_task, course_id, content)
    return {"message": "Submitted for review"}

async def moderate_course_task(course_id: int, content: str):
    prompt = f"Review this course content for quality. Return JSON only: {{\"is_approved\": bool, \"feedback\": \"string\"}}. Content: {content}"
    raw = await ask_llm([{"role": "user", "content": prompt}], "You are an educational content moderator.")
    clean = raw.strip().replace("```json", "").replace("```", "").strip()
    try:
        res = json.loads(clean)
        status = 'published' if res['is_approved'] else 'rejected'
        await db("UPDATE courses SET status = ?, ai_feedback = ? WHERE id = ?", 
                 [status, res.get('feedback', ''), course_id])
    except:
        await db("UPDATE courses SET status = 'rejected', ai_feedback = ? WHERE id = ?", 
                 ["Review failed. Please try again.", course_id])

# ── LLM Helper ────────────────────────────────────────────────
async def ask_llm(messages: list, system: str = "") -> str:
    full_messages = []
    if system:
        full_messages.append({"role": "system", "content": system})
    full_messages.extend(messages)

    # Try Groq first
    try:
        async with httpx.AsyncClient(timeout=30) as client:
            r = await client.post(
                "https://api.groq.com/openai/v1/chat/completions",
                headers={"Authorization": f"Bearer {GROQ_API_KEY}"},
                json={
                    "model": "llama-3.3-70b-versatile",
                    "messages": full_messages,
                    "max_tokens": 1024
                }
            )
            if r.status_code == 200:
                return r.json()["choices"][0]["message"]["content"]
            if r.status_code != 429:
                r.raise_for_status()
            print("Groq rate limited, falling back to Google...")
    except Exception as e:
        print(f"Groq error: {e}, falling back to Google...")

    # Fallback: Google AI Studio (Gemini)
    gemini_contents = []
    for m in messages:
        role = "model" if m["role"] == "assistant" else "user"
        gemini_contents.append({"role": role, "parts": [{"text": m["content"]}]})

    body = {"contents": gemini_contents}
    if system:
        body["system_instruction"] = {"parts": [{"text": system}]}

    async with httpx.AsyncClient(timeout=30) as client:
        r = await client.post(
            f"https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key={GOOGLE_API_KEY}",
            json=body
        )
        r.raise_for_status()
        return r.json()["candidates"][0]["content"]["parts"][0]["text"]


# ── Request Models ────────────────────────────────────────────
class ChatReq(BaseModel):
    message: str
    user_id: str

class CourseReq(BaseModel):
    user_id: str
    topic: Optional[str] = None


# ── Routes ────────────────────────────────────────────────────
@app.get("/api/health")
async def health():
    return {"status": "ok", "service": "ARKK"}


@app.post("/api/chat")
async def chat(req: ChatReq):
    # Load last 10 messages for context
    history_result = await db(
        "SELECT role, content FROM messages WHERE user_id = ? ORDER BY created_at DESC LIMIT 10",
        [req.user_id]
    )
    history = rows_to_dicts(history_result)
    history.reverse()
    history.append({"role": "user", "content": req.message})

    system = (
        "You are ARKK, a Socratic AI tutor. Your job is to GUIDE students to answers, "
        "not give them directly. Ask thoughtful questions. Break topics down step by step. "
        "Encourage thinking. If a student is stuck, give hints — not answers. "
        "Be warm, friendly, and encouraging. Keep responses focused and concise."
    )

    reply = await ask_llm(history, system)

    # Persist
    await db("INSERT INTO messages (user_id, role, content) VALUES (?, ?, ?)",
             [req.user_id, "user", req.message])
    await db("INSERT INTO messages (user_id, role, content) VALUES (?, ?, ?)",
             [req.user_id, "assistant", reply])

    return {"response": reply}


@app.post("/api/courses/suggest")
async def suggest_course(req: CourseReq):
    existing_result = await db(
        "SELECT title FROM courses WHERE user_id = ? ORDER BY created_at DESC LIMIT 5",
        [req.user_id]
    )
    existing = [r["title"] for r in rows_to_dicts(existing_result)]

    context = (
        f"The user has already studied: {', '.join(existing)}."
        if existing else "The user is new with no prior courses."
    )

    prompt = (
        f"{context}\n\n"
        "Suggest exactly 3 courses this user should take next. "
        "Return a JSON array only — no markdown, no explanation:\n"
        '[{"title":"...","description":"...","why":"..."}]'
    )

    raw = await ask_llm([{"role": "user", "content": prompt}],
                        "You are a curriculum advisor. Return only valid JSON arrays.")

    clean = raw.strip().replace("```json", "").replace("```", "").strip()
    try:
        return {"suggestions": json.loads(clean)}
    except Exception:
        return {"suggestions": [], "raw": raw}


@app.post("/api/courses/random")
async def create_random_course(req: CourseReq):
    topic = req.topic or "a random interesting topic suitable for curious students"

    prompt = (
        f"Create a beginner course on: {topic}\n\n"
        "Return JSON only — no markdown:\n"
        '{"title":"...","description":"...","lessons":['
        '{"title":"...","content":"..."}]}\n\n'
        "Make 3-4 lessons. Write in simple, clear English. Include examples."
    )

    raw = await ask_llm([{"role": "user", "content": prompt}],
                        "You are a curriculum creator. Return only valid JSON.")

    clean = raw.strip().replace("```json", "").replace("```", "").strip()
    
    data = json.loads(clean)
        
    
        
        # Query to fetch the ID of the course  just created
    
    new_course = await db(
        "INSERT INTO courses (user_id, title, description, content) VALUES (?, ?, ?, ?) RETURNING id",
        [req.user_id, data["title"], data.get("description", ""), json.dumps(data.get("lessons", []))]
    )
        
    course_id = rows_to_dicts(new_course)[0]['id']
    return {**data, "id": course_id}


@app.get("/api/courses/{user_id}")
async def get_courses(user_id: str):
    result = await db(
        "SELECT id, title, description, created_at FROM courses WHERE user_id = ? ORDER BY created_at DESC",
        [user_id]
    )
    return {"courses": rows_to_dicts(result)}


@app.get("/api/course/{user_id}/{course_id}")
async def get_course(user_id: str, course_id: str):
    result = await db(
        "SELECT id, title, description, content FROM courses WHERE user_id = ? AND id = ?",
        [user_id, course_id]
    )
    rows = rows_to_dicts(result)
    if not rows:
        raise HTTPException(status_code=404, detail="Course not found")
    r = rows[0]
    return {
        "id": r["id"],
        "title": r["title"],
        "description": r["description"],
        "lessons": json.loads(r["content"])
    }


# Serve React build — keep this LAST
app.mount("/", StaticFiles(directory="frontend/dist", html=True), name="static")
