import { useState, useEffect, useRef, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { loadAvatarProfile } from '../utils/avatarProfile'
import './MeetingRoom.css'

const STATUS_STYLES = {
  Listening: { color: '#06b6d4', bg: 'rgba(6, 182, 212, 0.12)', border: 'rgba(6, 182, 212, 0.4)' },
  Thinking: { color: '#eab308', bg: 'rgba(234, 179, 8, 0.12)', border: 'rgba(234, 179, 8, 0.4)' },
  Speaking: { color: '#22d07a', bg: 'rgba(34, 208, 122, 0.12)', border: 'rgba(34, 208, 122, 0.4)' },
}

const bubbleVariants = {
  hidden: { opacity: 0, y: 14 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] } },
}

function formatElapsed(seconds) {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

function MicIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
      <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
      <line x1="12" y1="19" x2="12" y2="23" />
      <line x1="8" y1="23" x2="16" y2="23" />
    </svg>
  )
}

export default function MeetingRoom({
  meetingTitle = 'Untitled Meeting',
  avatarStatus = 'Listening',
  captions = [],
  transcript = [],
  botStatus = 'joining',
  onQuestion,
  onEndMeeting,
}) {
  const [elapsed, setElapsed] = useState(0)
  const [question, setQuestion] = useState('')
  const captionsRef = useRef(null)
  const transcriptRef = useRef(null)
  const avatarProfile = useMemo(() => loadAvatarProfile(), [])
  const hasAvatarPhoto = Boolean(avatarProfile?.photoDataUrl)

  useEffect(() => {
    const id = setInterval(() => setElapsed((t) => t + 1), 1000)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    const el = captionsRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [captions])

  useEffect(() => {
    const el = transcriptRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [transcript])

  const statusStyle = STATUS_STYLES[avatarStatus] || STATUS_STYLES.Listening
  const isSpeaking = avatarStatus === 'Speaking'

  const handleSend = (e) => {
    e.preventDefault()
    const text = question.trim()
    if (!text) return
    onQuestion?.(text)
    setQuestion('')
  }

  return (
    <div className="meeting-room">
      <header className="meeting-room__header">
        <motion.div
          className="meeting-room__live"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <span className="meeting-room__live-dot" aria-hidden="true" />
          <span className="meeting-room__live-text">Meeting Live</span>
        </motion.div>

        <h1 className="meeting-room__title">{meetingTitle}</h1>

        <div className="meeting-room__header-right">
          <span className="meeting-room__timer" data-mono>
            {formatElapsed(elapsed)}
          </span>
          <button
            type="button"
            className="meeting-room__end-btn"
            onClick={() => onEndMeeting?.()}
          >
            End Meeting
          </button>
        </div>
      </header>

      <div className="meeting-room__main">
        <motion.div
          className="meeting-room__left"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
        >
          <div
            className="meeting-room__avatar-card"
          >
            <motion.div
              id="avatar-container"
              className={`meeting-room__avatar-container${isSpeaking ? ' meeting-room__avatar-container--speaking' : ''}`}
              layout
            >
              {hasAvatarPhoto ? (
                <>
                  <img
                    src={avatarProfile.photoDataUrl}
                    alt={avatarProfile.userName || 'Your StandIn avatar'}
                    className="meeting-room__avatar-photo"
                  />
                  <p className="meeting-room__avatar-placeholder meeting-room__avatar-placeholder--small">
                    {avatarProfile.avatarFace} · Beyond Presence live layer
                  </p>
                </>
              ) : (
                <p className="meeting-room__avatar-placeholder">
                  Beyond Presence Avatar loads here
                </p>
              )}
            </motion.div>

            <span
              className="meeting-room__status-pill"
              style={{
                color: statusStyle.color,
                background: statusStyle.bg,
                borderColor: statusStyle.border,
              }}
            >
              {avatarStatus}
            </span>
          </div>

          <section className="meeting-room__captions-section">
            <div className="meeting-room__section-head">
              <h2 className="meeting-room__section-title">Live Captions</h2>
              <span
                className={`meeting-room__bot-label meeting-room__bot-label--${botStatus}`}
              >
                {botStatus === 'joined'
                  ? 'Bot Joined'
                  : botStatus === 'error'
                    ? 'Bot Error'
                    : 'Bot Joining'}
              </span>
            </div>

            <div ref={captionsRef} className="meeting-room__captions-feed">
              {captions.length === 0 ? (
                <p className="meeting-room__captions-empty">Captions will appear here…</p>
              ) : (
                captions.map((line, i) => (
                  <p key={`${i}-${line}`} className="meeting-room__caption-line">
                    {typeof line === 'string' ? line : line.text}
                  </p>
                ))
              )}
            </div>
          </section>
        </motion.div>

        <motion.section
          className="meeting-room__right"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <h2 className="meeting-room__section-title">Meeting Transcript</h2>

          <motion.div ref={transcriptRef} className="meeting-room__transcript">
            {transcript.length === 0 ? (
              <p className="meeting-room__transcript-empty">
                Transcript fills when someone asks StandIn something it must answer
              </p>
            ) : (
              <AnimatePresence initial={false}>
                {transcript.map((entry, index) => (
                  <motion.div
                    key={entry.id ?? `bubble-${index}`}
                    className={`meeting-room__bubble meeting-room__bubble--${entry.type}`}
                    variants={bubbleVariants}
                    initial="hidden"
                    animate="visible"
                    layout
                  >
                    <div className="meeting-room__bubble-meta">
                      <span className="meeting-room__bubble-speaker">{entry.speaker}</span>
                      <span className="meeting-room__bubble-time">{entry.timestamp}</span>
                    </div>
                    <p className="meeting-room__bubble-text">{entry.text}</p>
                  </motion.div>
                ))}
              </AnimatePresence>
            )}
          </motion.div>
        </motion.section>
      </div>

      <form className="meeting-room__input-bar" onSubmit={handleSend}>
        <button type="button" className="meeting-room__mic-btn" aria-label="Microphone" disabled>
          <MicIcon />
        </button>
        <input
          type="text"
          className="meeting-room__question-input"
          placeholder="Type a question as a meeting participant"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
        />
        <button type="submit" className="meeting-room__send-btn">
          Send
        </button>
      </form>
    </div>
  )
}
