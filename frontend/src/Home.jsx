import { useNavigate } from 'react-router-dom'
import { SignInButton, SignUpButton, SignedIn, SignedOut, UserButton } from '@clerk/clerk-react'

export default function Home() {
  const nav = useNavigate()

  const s = {
    nav: {
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '20px 32px', borderBottom: '1px solid var(--border)'
    },
    logo: {
      fontFamily: 'var(--font-display)', fontSize: '24px', fontWeight: 700,
      background: 'linear-gradient(135deg, #6c63ff, #a78bfa)',
      WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent'
    },
    navRight: { display: 'flex', gap: '12px', alignItems: 'center' },
    btnOutline: {
      padding: '8px 18px', borderRadius: '8px', border: '1px solid var(--border)',
      background: 'transparent', color: 'var(--text)', fontSize: '14px',
      transition: 'border-color 0.2s'
    },
    btnPrimary: {
      padding: '8px 18px', borderRadius: '8px', background: 'var(--accent)',
      color: '#fff', fontSize: '14px', fontWeight: 500
    },
    hero: {
      maxWidth: '720px', margin: '0 auto', padding: '80px 24px 60px',
      textAlign: 'center'
    },
    badge: {
      display: 'inline-block', padding: '4px 14px', borderRadius: '20px',
      border: '1px solid #6c63ff44', color: 'var(--accent-light)',
      fontSize: '13px', marginBottom: '24px', background: '#6c63ff11'
    },
    h1: {
      fontFamily: 'var(--font-display)', fontSize: 'clamp(36px, 8vw, 64px)',
      fontWeight: 700, lineHeight: 1.1, marginBottom: '20px'
    },
    sub: { fontSize: '18px', color: 'var(--muted)', maxWidth: '500px', margin: '0 auto 40px' },
    actions: { display: 'flex', gap: '14px', justifyContent: 'center', flexWrap: 'wrap' },
    ctaPrimary: {
      padding: '14px 32px', borderRadius: '10px', background: 'var(--accent)',
      color: '#fff', fontSize: '16px', fontWeight: 600,
      boxShadow: '0 0 32px #6c63ff44'
    },
    ctaSecondary: {
      padding: '14px 32px', borderRadius: '10px',
      border: '1px solid var(--border)', background: 'transparent',
      color: 'var(--text)', fontSize: '16px'
    },
    features: {
      display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
      gap: '16px', maxWidth: '800px', margin: '0 auto', padding: '0 24px 80px'
    },
    card: {
      background: 'var(--surface)', border: '1px solid var(--border)',
      borderRadius: 'var(--radius)', padding: '24px'
    },
    icon: { fontSize: '28px', marginBottom: '12px' },
    cardTitle: { fontWeight: 600, marginBottom: '8px' },
    cardText: { fontSize: '14px', color: 'var(--muted)', lineHeight: 1.5 }
  }

  return (
    <div>
      {/* Nav */}
      <nav style={s.nav}>
        <span style={s.logo}>ARKK</span>
        <div style={s.navRight}>
          <SignedOut>
            <SignInButton mode="modal">
              <button style={s.btnOutline}>Sign in</button>
            </SignInButton>
            <SignUpButton mode="modal">
              <button style={s.btnPrimary}>Get started</button>
            </SignUpButton>
          </SignedOut>
          <SignedIn>
            <button style={s.btnOutline} onClick={() => nav('/chat')}>Tutor</button>
            <button style={s.btnOutline} onClick={() => nav('/courses')}>Courses</button>
            <UserButton />
          </SignedIn>
        </div>
      </nav>

      {/* Hero */}
      <section style={s.hero}>
        <div style={s.badge}>AI-powered learning · Built for Nepal</div>
        <h1 style={s.h1}>
          Learn anything.<br />
          <span style={{ background: 'linear-gradient(135deg, #6c63ff, #a78bfa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Actually understand it.
          </span>
        </h1>
        <p style={s.sub}>
          ARKK is an AI tutor that guides you to answers instead of just handing them to you. Real learning, not shortcuts.
        </p>
        <div style={s.actions}>
          <SignedOut>
            <SignUpButton mode="modal">
              <button style={s.ctaPrimary}>Start learning free</button>
            </SignUpButton>
          </SignedOut>
          <SignedIn>
            <button style={s.ctaPrimary} onClick={() => nav('/chat')}>Open Tutor</button>
            <button style={s.ctaSecondary} onClick={() => nav('/courses')}>My Courses</button>
          </SignedIn>
        </div>
      </section>

      {/* Features */}
      <div style={s.features}>
        {[
          { icon: '🧠', title: 'Socratic Tutor', text: 'Asks questions that make you think. Doesn\'t spoil the answer.' },
          { icon: '📚', title: 'AI Courses', text: 'Generate a full course on any topic in seconds. In simple English.' },
          { icon: '✨', title: 'Smart Suggestions', text: 'Recommends what to learn next based on your history.' },
          { icon: '🎲', title: 'Random Course', text: 'Feeling curious? Get a surprise course on something new.' },
        ].map(f => (
          <div key={f.title} style={s.card}>
            <div style={s.icon}>{f.icon}</div>
            <div style={s.cardTitle}>{f.title}</div>
            <div style={s.cardText}>{f.text}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
