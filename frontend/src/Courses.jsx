import { useState, useEffect } from 'react'
import { useUser } from '@clerk/clerk-react'
import { useNavigate } from 'react-router-dom'
import ReactMarkdown from 'react-markdown'

export default function Courses() {
  const { user } = useUser()
  const nav = useNavigate()
  const [courses, setCourses] = useState([])
  const [suggestions, setSuggestions] = useState([])
  const [activeCourse, setActiveCourse] = useState(null)
  const [activeLesson, setActiveLesson] = useState(0)
  const [loading, setLoading] = useState('')
  const [topic, setTopic] = useState('')

  useEffect(() => { fetchCourses() }, [])

  const fetchCourses = async () => {
    const r = await fetch(`/api/courses/${user.id}`)
    const data = await r.json()
    setCourses(data.courses || [])
  }

  const suggestCourses = async () => {
    setLoading('suggest')
    setSuggestions([])
    try {
      const r = await fetch('/api/courses/suggest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: user.id })
      })
      const data = await r.json()
      setSuggestions(data.suggestions || [])
    } finally { setLoading('') }
  }

  const createRandom = async (t = '') => {
    setLoading('random')
    try {
      const r = await fetch('/api/courses/random', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: user.id, topic: t || undefined })
      })
      const data = await r.json()
      if (data.title) {
        await fetchCourses()
        setActiveCourse(data)
        setActiveLesson(0)
        setSuggestions([])
      }
    } finally { setLoading('') }
  }

  const openCourse = async (id) => {
    const r = await fetch(`/api/course/${user.id}/${id}`)
    const data = await r.json()
    setActiveCourse(data)
    setActiveLesson(0)
  }

  const s = {
    wrap: { minHeight: '100vh', display: 'flex', flexDirection: 'column' },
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
    body: { display: 'grid', gridTemplateColumns: '280px 1fr', flex: 1 },
    sidebar: {
      borderRight: '1px solid var(--border)', padding: '20px',
      background: 'var(--surface)', display: 'flex', flexDirection: 'column', gap: '12px'
    },
    actionBtn: (color) => ({
      width: '100%', padding: '12px', borderRadius: '10px',
      background: color || 'var(--accent)', color: '#fff',
      fontSize: '14px', fontWeight: 600, transition: 'opacity 0.2s'
    }),
    topicRow: { display: 'flex', gap: '8px' },
    topicInput: {
      flex: 1, background: 'var(--bg)', border: '1px solid var(--border)',
      borderRadius: '8px', padding: '10px 12px', color: 'var(--text)', fontSize: '14px'
    },
    divider: { height: '1px', background: 'var(--border)', margin: '4px 0' },
    sideLabel: { fontSize: '12px', color: 'var(--muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' },
    courseItem: (active) => ({
      padding: '10px 12px', borderRadius: '8px', cursor: 'pointer', fontSize: '14px',
      background: active ? '#6c63ff22' : 'transparent',
      border: active ? '1px solid #6c63ff44' : '1px solid transparent',
      color: active ? 'var(--accent-light)' : 'var(--text)',
      transition: 'all 0.15s'
    }),
    main: { padding: '32px', overflowY: 'auto' },
    empty: { textAlign: 'center', color: 'var(--muted)', marginTop: '80px' },
    suggCard: {
      background: 'var(--surface)', border: '1px solid var(--border)',
      borderRadius: 'var(--radius)', padding: '20px', marginBottom: '12px'
    },
    suggTitle: { fontWeight: 600, marginBottom: '6px' },
    suggDesc: { fontSize: '14px', color: 'var(--muted)', marginBottom: '10px' },
    suggWhy: { fontSize: '13px', color: 'var(--accent-light)', marginBottom: '14px' },
    startBtn: {
      padding: '8px 18px', borderRadius: '8px', background: 'var(--accent)',
      color: '#fff', fontSize: '14px', fontWeight: 500
    },
    courseTitle: { fontFamily: 'var(--font-display)', fontSize: '28px', fontWeight: 700, marginBottom: '8px' },
    courseDesc: { color: 'var(--muted)', marginBottom: '24px', fontSize: '15px' },
    lessonTabs: { display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '24px' },
    lessonTab: (active) => ({
      padding: '6px 14px', borderRadius: '20px', fontSize: '13px', cursor: 'pointer',
      background: active ? 'var(--accent)' : 'var(--surface)',
      color: active ? '#fff' : 'var(--muted)',
      border: active ? 'none' : '1px solid var(--border)'
    }),
    lessonBox: {
      background: 'var(--surface)', border: '1px solid var(--border)',
      borderRadius: 'var(--radius)', padding: '28px', lineHeight: 1.8
    },
    lessonTitle: { fontFamily: 'var(--font-display)', fontSize: '20px', fontWeight: 600, marginBottom: '16px' },
    navBtns: { display: 'flex', gap: '10px', marginTop: '20px' },
    navBtn: (disabled) => ({
      padding: '10px 20px', borderRadius: '8px', fontSize: '14px',
      background: disabled ? 'var(--border)' : 'var(--accent)',
      color: disabled ? 'var(--muted)' : '#fff', cursor: disabled ? 'not-allowed' : 'pointer'
    })
  }

  return (
    <div style={s.wrap}>
      <div style={s.topbar}>
        <button style={s.back} onClick={() => nav('/')}>← Back</button>
        <span style={s.logo}>ARKK Courses</span>
        <button style={{ ...s.back, marginLeft: 'auto' }} onClick={() => nav('/chat')}>Open Tutor</button>
      </div>

      <div style={s.body}>
        {/* Sidebar */}
        <div style={s.sidebar}>
          <button style={s.actionBtn()} onClick={suggestCourses} disabled={loading === 'suggest'}>
            {loading === 'suggest' ? 'Finding...' : '✨ Suggest a Course'}
          </button>

          <div style={s.topicRow}>
            <input
              style={s.topicInput}
              placeholder="Topic (optional)"
              value={topic}
              onChange={e => setTopic(e.target.value)}
            />
            <button
              style={{ ...s.actionBtn('#f5a623'), width: 'auto', padding: '10px 14px' }}
              onClick={() => createRandom(topic)}
              disabled={loading === 'random'}
            >
              {loading === 'random' ? '...' : '🎲'}
            </button>
          </div>
          <p style={{ fontSize: '12px', color: 'var(--muted)' }}>Type a topic or leave blank for random</p>

          <div style={s.divider} />
          <span style={s.sideLabel}>My Courses ({courses.length})</span>

          {courses.length === 0 && (
            <p style={{ fontSize: '13px', color: 'var(--muted)' }}>No courses yet. Create one above!</p>
          )}
          {courses.map(c => (
            <div
              key={c.id}
              style={s.courseItem(activeCourse?.id == c.id)}
              onClick={() => openCourse(c.id)}
            >
              {c.title}
            </div>
          ))}
        </div>

        {/* Main content */}
        <div style={s.main}>
          {/* Suggestions */}
          {suggestions.length > 0 && (
            <div>
              <h2 style={{ marginBottom: '20px', fontFamily: 'var(--font-display)' }}>Suggested for you</h2>
              {suggestions.map((s_, i) => (
                <div key={i} style={s.suggCard}>
                  <div style={s.suggTitle}>{s_.title}</div>
                  <div style={s.suggDesc}>{s_.description}</div>
                  <div style={s.suggWhy}>💡 {s_.why}</div>
                  <button style={s.startBtn} onClick={() => createRandom(s_.title)}>
                    Create this course →
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Course viewer */}
          {activeCourse && !suggestions.length && (
            <div>
              <div style={s.courseTitle}>{activeCourse.title}</div>
              <div style={s.courseDesc}>{activeCourse.description}</div>

              <div style={s.lessonTabs}>
                {activeCourse.lessons?.map((l, i) => (
                  <button key={i} style={s.lessonTab(activeLesson === i)} onClick={() => setActiveLesson(i)}>
                    {i + 1}. {l.title}
                  </button>
                ))}
              </div>

              {activeCourse.lessons?.[activeLesson] && (
                <div style={s.lessonBox}>
                  <div style={s.lessonTitle}>{activeCourse.lessons[activeLesson].title}</div>
                  <ReactMarkdown>{activeCourse.lessons[activeLesson].content}</ReactMarkdown>

                  <div style={s.navBtns}>
                    <button
                      style={s.navBtn(activeLesson === 0)}
                      disabled={activeLesson === 0}
                      onClick={() => setActiveLesson(p => p - 1)}
                    >← Previous</button>
                    <button
                      style={s.navBtn(activeLesson === activeCourse.lessons.length - 1)}
                      disabled={activeLesson === activeCourse.lessons.length - 1}
                      onClick={() => setActiveLesson(p => p + 1)}
                    >Next →</button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Empty state */}
          {!activeCourse && !suggestions.length && (
            <div style={s.empty}>
              <div style={{ fontSize: '48px', marginBottom: '16px' }}>📚</div>
              <h2 style={{ fontFamily: 'var(--font-display)', marginBottom: '8px' }}>No course selected</h2>
              <p>Suggest a course, create a random one, or pick from your library.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
