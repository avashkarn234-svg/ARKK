import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { SignedIn, SignedOut, RedirectToSignIn } from '@clerk/clerk-react'
import Home from './Home'
import Chat from './Chat'
import Courses from './Courses'
import CourseCreation from './coursecreation' // Add this import

// ... (keep your style and ProtectedRoute)



const style = `
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --bg: #0b0f1a;
    --surface: #141929;
    --border: #1e2740;
    --text: #e8eaf0;
    --muted: #7a82a0;
    --accent: #6c63ff;
    --accent-light: #8b85ff;
    --amber: #f5a623;
    --green: #22c55e;
    --radius: 12px;
    --font-display: 'Space Grotesk', sans-serif;
    --font-body: 'Inter', sans-serif;
  }

  body {
    background: var(--bg);
    color: var(--text);
    font-family: var(--font-body);
    line-height: 1.6;
    min-height: 100vh;
  }

  a { color: inherit; text-decoration: none; }

  button {
    cursor: pointer;
    border: none;
    outline: none;
    font-family: var(--font-body);
  }

  input, textarea {
    font-family: var(--font-body);
    outline: none;
  }

  ::-webkit-scrollbar { width: 6px; }
  ::-webkit-scrollbar-track { background: var(--bg); }
  ::-webkit-scrollbar-thumb { background: var(--border); border-radius: 3px; }
`

function ProtectedRoute({ children }) {
  return (
    <>
      <SignedIn>{children}</SignedIn>
      <SignedOut><RedirectToSignIn /></SignedOut>
    </>
  )
}



export default function App() {
  return (
    <>
      <style>{style}</style>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/chat" element={<ProtectedRoute><Chat /></ProtectedRoute>} />
          <Route path="/courses" element={<ProtectedRoute><Courses /></ProtectedRoute>} />
          <Route path="/create-course" element={<ProtectedRoute><CourseCreation /></ProtectedRoute>} /> {/* Add this route */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </>
  )
}