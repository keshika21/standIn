import { useState } from 'react'
import { motion } from 'framer-motion'
import './AvatarSetup.css'

const AVATAR_PROFILE_KEY = 'avatarProfile'

const AVATARS = [
  { id: 'avatar-1', name: 'Avatar 1', initial: 'A', color: '#7C3AED' },
  { id: 'avatar-2', name: 'Avatar 2', initial: 'B', color: '#06B6D4' },
  { id: 'avatar-3', name: 'Avatar 3', initial: 'C', color: '#EC4899' },
  { id: 'avatar-4', name: 'Avatar 4', initial: 'D', color: '#F59E0B' },
  { id: 'avatar-5', name: 'Avatar 5', initial: 'E', color: '#22D07A' },
  { id: 'avatar-6', name: 'Avatar 6', initial: 'F', color: '#6366F1' },
]

const VOICES = [
  {
    id: 'professional',
    name: 'Professional',
    description: 'Clear and authoritative for business settings',
  },
  {
    id: 'friendly',
    name: 'Friendly',
    description: 'Warm and approachable for collaborative calls',
  },
  {
    id: 'confident',
    name: 'Confident',
    description: 'Bold and decisive for presentations',
  },
  {
    id: 'calm',
    name: 'Calm',
    description: 'Steady and measured for long discussions',
  },
]

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  visible: (delay) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] },
  }),
}

export default function AvatarSetup({ onComplete }) {
  const [avatarFace, setAvatarFace] = useState(null)
  const [voiceName, setVoiceName] = useState(null)
  const [userName, setUserName] = useState('')

  const canSave = avatarFace && voiceName && userName.trim().length > 0

  const handleSave = () => {
    if (!canSave) return

    const profile = {
      avatarFace,
      voiceName,
      userName: userName.trim(),
    }

    localStorage.setItem(AVATAR_PROFILE_KEY, JSON.stringify(profile))
    onComplete?.()
  }

  return (
    <motion.div
      className="avatar-setup"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      <header className="avatar-setup__header">
        <span className="avatar-setup__logo">StandIn</span>
        <span className="avatar-setup__step">Step 1 of 1 — Set Up Your Avatar</span>
      </header>

      <main className="avatar-setup__main">
        <motion.div
          className="avatar-setup__intro"
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={0}
        >
          <h1 className="avatar-setup__title">Meet Your StandIn</h1>
          <p className="avatar-setup__subtitle">
            Choose the face and voice that will represent you in meetings
          </p>
        </motion.div>

        <motion.section
          className="avatar-setup__section"
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={0.1}
        >
          <h2 className="avatar-setup__section-title">Choose Your Avatar Face</h2>
          <motion.div
            className="avatar-setup__face-grid"
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={0.18}
          >
            {AVATARS.map((avatar) => {
              const selected = avatarFace === avatar.name
              return (
                <button
                  key={avatar.id}
                  type="button"
                  className={`avatar-setup__face-card${selected ? ' avatar-setup__face-card--selected' : ''}`}
                  onClick={() => setAvatarFace(avatar.name)}
                  aria-pressed={selected}
                  aria-label={`Select ${avatar.name}`}
                >
                  <span
                    className="avatar-setup__face-circle"
                    style={{ backgroundColor: avatar.color }}
                  >
                    {avatar.initial}
                  </span>
                  <span className="avatar-setup__face-name">{avatar.name}</span>
                </button>
              )
            })}
          </motion.div>
        </motion.section>

        <motion.section
          className="avatar-setup__section"
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={0.26}
        >
          <h2 className="avatar-setup__section-title">Choose Your Voice</h2>
          <motion.div
            className="avatar-setup__voice-row"
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={0.34}
          >
            {VOICES.map((voice) => {
              const selected = voiceName === voice.name
              return (
                <button
                  key={voice.id}
                  type="button"
                  className={`avatar-setup__voice-card${selected ? ' avatar-setup__voice-card--selected' : ''}`}
                  onClick={() => setVoiceName(voice.name)}
                  aria-pressed={selected}
                >
                  <span className="avatar-setup__voice-name">{voice.name}</span>
                  <span className="avatar-setup__voice-desc">{voice.description}</span>
                </button>
              )
            })}
          </motion.div>
        </motion.section>

        <motion.div
          className="avatar-setup__section avatar-setup__name-field"
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={0.42}
        >
          <label className="avatar-setup__label" htmlFor="user-name">
            Your Name
          </label>
          <input
            id="user-name"
            type="text"
            className="avatar-setup__input"
            placeholder="Enter your name"
            value={userName}
            onChange={(e) => setUserName(e.target.value)}
            autoComplete="name"
          />
        </motion.div>

        <motion.div
          className="avatar-setup__actions"
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={0.5}
        >
          <button
            type="button"
            className="avatar-setup__save"
            onClick={handleSave}
            disabled={!canSave}
          >
            Save My Avatar
          </button>
        </motion.div>
      </main>
    </motion.div>
  )
}
