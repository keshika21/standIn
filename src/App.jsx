import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import AvatarSetup from './screens/AvatarSetup'
import Dashboard from './screens/Dashboard'
import MeetingSetup from './screens/MeetingSetup'
import LiveMeetingRoom from './screens/LiveMeetingRoom'
import MeetingSummary from './screens/MeetingSummary'
import './App.css'

const AVATAR_PROFILE_KEY = 'avatarProfile'

function getInitialScreen() {
  try {
    return localStorage.getItem(AVATAR_PROFILE_KEY) ? 'dashboard' : 'avatarSetup'
  } catch {
    return 'avatarSetup'
  }
}

const fade = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
}

const transition = { duration: 0.35, ease: 'easeInOut' }

function App() {
  const [screen, setScreen] = useState(getInitialScreen)

  const onNavigate = (next) => setScreen(next)

  const screens = {
    avatarSetup: <AvatarSetup onComplete={() => onNavigate('dashboard')} />,
    dashboard: <Dashboard onNavigate={onNavigate} />,
    setup: <MeetingSetup onNavigate={onNavigate} />,
    meeting: <LiveMeetingRoom onNavigate={onNavigate} />,
    summary: <MeetingSummary onNavigate={onNavigate} />,
  }

  return (
    <div className="app">
      <AnimatePresence mode="wait">
        <motion.div
          key={screen}
          className="screen-wrapper"
          variants={fade}
          initial="initial"
          animate="animate"
          exit="exit"
          transition={transition}
        >
          {screens[screen]}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

export default App
