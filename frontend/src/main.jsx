import React from 'react'
import ReactDOM from 'react-dom/client'
import { ClerkProvider } from '@clerk/clerk-react'
import App from './App'

const PUBLISHABLE_KEY = "pk_live_Y2xlcmsuYXJray5xenouaW8k"

if (!PUBLISHABLE_KEY) {
  throw new Error('Missing Clerk publishable key — add VITE_CLERK_PUBLISHABLE_KEY to .env')
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ClerkProvider publishableKey={PUBLISHABLE_KEY}>
      <App />
    </ClerkProvider>
  </React.StrictMode>
)
