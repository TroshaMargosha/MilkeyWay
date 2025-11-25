import { useState } from 'react'
import StarryIntro from './components/StarryIntro'
import './App.css'

/**
 * Main App Component
 * Controls the display of StarryIntro (landing page) and main portfolio content
 */
function App() {
  // State to control whether to show intro or main content
  const [showIntro, setShowIntro] = useState(true)

  // Show StarryIntro landing page
  if (showIntro) {
    return <StarryIntro onComplete={() => setShowIntro(false)} />
  }

  // Show main portfolio content after intro
  return (
    <>
      <div className="portfolio-content">
        <h1>My Portfolio</h1>
        <p>Welcome! Your portfolio content goes here.</p>
      </div>
    </>
  )
}

export default App
