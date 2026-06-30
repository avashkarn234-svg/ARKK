import { useState, useRef, useEffect } from 'react'
import { useUser } from '@clerk/clerk-react'
import { useNavigate } from 'react-router-dom'
import ReactMarkdown from 'react-markdown'

export default function Chat() {
  const { user } = useUser()
  const nav = useNavigate()
  const [messages, setMessages] = useState([
    { role: 'assistant', content: "Hi! I'm ARKK, your AI tutor. What would you like to learn or understand today?" }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const send = async () => {
    if (!input.trim() || loading) return
    const msg = input.trim()
    setInput('')
    setMessages(prev => [...prev, { role: 'user', content: msg }])
    setLoading(true)

    try {
      const r = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: msg, user_id: user.id })
      })
      const data = await r.json()
      setMessages(prev => [...prev, { role: 'assistant', content: data.response }])
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Something went wrong. Try again.' }])
    } finally {
      setLoading(false)
    }
  }

  const s = {
    wrap: { display: 'flex', flexDirection: 'column', height: '100vh' },
    topbar: {
      display: 'flex', alignItems: 'center', gap: '16px',
      padding: '16px 24px', borderBottom: '1px solid var(--border)',
      background: 'var(--surface)'
    },
    logo: {
      fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '20px',
      background: 'linear-gradient(135deg, #6c63ff, #a78bfa)',
      WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent'
    },
    back: {
      background: 'transparent', color: 'var(--muted)', fontSize: '14px',
      padding: '6px 12px', borderRadius: '6px', border: '1px solid var(--border)'
    },
    messages: {
      flex: 1, overflowY: 'auto', padding: '24px',
      display: 'flex', flexDirection: 'column', gap: '16px'
    },
    bubble: (role) => ({
      maxWidth: '75%',
      alignSelf: role === 'user' ? 'flex-end' : 'flex-start',
      background: role === 'user' ? 'var(--accent)' : 'var(--surface)',
      border: role === 'user' ? 'none' : '1px solid var(--border)',
      color: 'var(--text)',
      padding: '12px 16px',
      borderRadius: role === 'user' ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
      fontSize: '15px', lineHeight: 1.6
    }),
    inputArea: {
      padding: '16px 24px', borderTop: '1px solid var(--border)',
      background: 'var(--surface)', display: 'flex', gap: '12px', alignItems: 'flex-end'
    },
    textarea: {
      flex: 1, background: 'var(--bg)', border: '1px solid var(--border)',
      borderRadius: '10px', padding: '12px 16px', color: 'var(--text)',
      fontSize: '15px', resize: 'none', maxHeight: '120px', lineHeight: 1.5
    },
    sendBtn: {
      padding: '12px 20px', borderRadius: '10px', background: 'var(--accent)',
      color: '#fff', fontWeight: 600, fontSize: '15px', whiteSpace: 'nowrap'
    },
    typing: {
      alignSelf: 'flex-start', color: 'var(--muted)', fontSize: '14px',
      padding: '8px 16px', background: 'var(--surface)',
      border: '1px solid var(--border)', borderRadius: '18px 18px 18px 4px'
    }
  }

  return (
    <div style={s.wrap}>
      <div style={s.topbar}>
        <button style={s.back} onClick={() => nav('/')}>← Back</button>
        <span style={s.logo}>ARKK Tutor</span>
        <span style={{ color: 'var(--muted)', fontSize: '13px', marginLeft: 'auto' }}>
          Guides you — doesn't spoil answers
        </span>
      </div>

      <div style={s.messages}>
        {messages.map((m, i) => (
          <div key={i} style={s.bubble(m.role)}>
            {m.role === 'assistant'
              ? <ReactMarkdown>{m.content}</ReactMarkdown>
              : m.content
            }
          </div>
        ))}
        {loading && <div style={s.typing}>ARKK is thinking…</div>}
        <div ref={bottomRef} />
      </div>

      <div style={s.inputArea}>
        <textarea
          style={s.textarea}
          rows={1}
          placeholder="Ask anything..."
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() } }}
        />
        <button style={s.sendBtn} onClick={send} disabled={loading}>Send</button>
      </div>
    </div>
  )
}
