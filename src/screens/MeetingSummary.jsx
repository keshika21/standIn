import { useState, useEffect } from 'react'
import { motion, animate } from 'framer-motion'
import './MeetingSummary.css'

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  visible: (delay) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] },
  }),
}

function formatDuration(seconds) {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

function AnimatedNumber({ value, className, format }) {
  const [display, setDisplay] = useState(0)

  useEffect(() => {
    const controls = animate(0, value, {
      duration: 1.2,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => setDisplay(Math.round(v)),
    })
    return () => controls.stop()
  }, [value])

  const text = format ? format(display) : display
  return <span className={className}>{text}</span>
}

function CheckIcon() {
  return (
    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M20 6L9 17l-5-5"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function DownloadIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <polyline
        points="7 10 12 15 17 10"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <line x1="12" y1="15" x2="12" y2="3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

function buildDownloadText({ duration, questionsCount, topicsCount, keyPoints, transcript }) {
  const lines = [
    'STANDIN — MEETING SUMMARY',
    '========================',
    '',
    `Duration: ${formatDuration(duration)}`,
    `Questions Answered: ${questionsCount}`,
    `Topics Covered: ${topicsCount}`,
    '',
    'KEY POINTS',
    '----------',
    ...keyPoints.map((p) => `• ${p}`),
    '',
    'FULL TRANSCRIPT',
    '---------------',
  ]

  if (transcript.length === 0) {
    lines.push('(No transcript recorded)')
  } else {
    transcript.forEach((entry) => {
      const speaker = entry.speaker ?? entry.role ?? 'Unknown'
      const text = entry.text ?? entry.content ?? ''
      lines.push(`[${entry.timestamp}] ${speaker}: ${text}`)
    })
  }

  return lines.join('\n')
}

export default function MeetingSummary({
  duration = 0,
  questionsCount = 0,
  topicsCount = 0,
  keyPoints = [],
  transcript = [],
  onNewMeeting,
}) {
  const [showTranscript, setShowTranscript] = useState(false)

  const handleDownload = () => {
    const content = buildDownloadText({
      duration,
      questionsCount,
      topicsCount,
      keyPoints,
      transcript,
    })
    const blob = new Blob([content], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `standin-summary-${Date.now()}.txt`
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <motion.div
      className="meeting-summary"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      <motion.header
        className="meeting-summary__header"
        variants={fadeUp}
        initial="hidden"
        animate="visible"
        custom={0}
      >
        <div className="meeting-summary__check" aria-hidden="true">
          <CheckIcon />
        </div>
        <h1 className="meeting-summary__title">Meeting Complete</h1>
        <p className="meeting-summary__subtitle">
          Here is what StandIn handled for you
        </p>
      </motion.header>

      <motion.div
        className="meeting-summary__stats"
        variants={fadeUp}
        initial="hidden"
        animate="visible"
        custom={0.1}
      >
        <div className="meeting-summary__stat-card">
          <span className="meeting-summary__stat-label">Duration</span>
          <AnimatedNumber
            value={duration}
            className="meeting-summary__stat-value meeting-summary__stat-value--cyan"
            format={formatDuration}
          />
        </div>
        <div className="meeting-summary__stat-card">
          <span className="meeting-summary__stat-label">Questions Answered</span>
          <AnimatedNumber
            value={questionsCount}
            className="meeting-summary__stat-value meeting-summary__stat-value--purple"
          />
        </div>
        <div className="meeting-summary__stat-card">
          <span className="meeting-summary__stat-label">Topics Covered</span>
          <AnimatedNumber
            value={topicsCount}
            className="meeting-summary__stat-value meeting-summary__stat-value--green"
          />
        </div>
      </motion.div>

      <motion.section
        className="meeting-summary__section meeting-summary__key-points"
        variants={fadeUp}
        initial="hidden"
        animate="visible"
        custom={0.2}
      >
        <h2 className="meeting-summary__section-title">Key Points</h2>
        <ul className="meeting-summary__list">
          {keyPoints.length === 0 ? (
            <li className="meeting-summary__list-item">No key points recorded.</li>
          ) : (
            keyPoints.map((point, i) => (
              <li key={`${i}-${point}`} className="meeting-summary__list-item">
                {point}
              </li>
            ))
          )}
        </ul>
      </motion.section>

      <motion.section
        className="meeting-summary__section"
        variants={fadeUp}
        initial="hidden"
        animate="visible"
        custom={0.28}
      >
        <div className="meeting-summary__transcript-head">
          <h2 className="meeting-summary__section-title meeting-summary__section-title--plain">
            Full Transcript
          </h2>
          <button
            type="button"
            className="meeting-summary__toggle"
            onClick={() => setShowTranscript((v) => !v)}
            aria-expanded={showTranscript}
          >
            {showTranscript ? 'Hide' : 'Show'}
          </button>
        </div>

        {showTranscript && (
          <motion.div
            className="meeting-summary__transcript"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            transition={{ duration: 0.3 }}
          >
            {transcript.length === 0 ? (
              <p className="meeting-summary__transcript-empty">No messages in transcript.</p>
            ) : (
              transcript.map((entry) => (
                <div
                  key={entry.id}
                  className={`meeting-summary__message meeting-summary__message--${entry.type}`}
                >
                  <motion.div
                    className="meeting-summary__message-meta"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    <span className="meeting-summary__message-speaker">{entry.speaker}</span>
                    <span className="meeting-summary__message-time">{entry.timestamp}</span>
                  </motion.div>
                  <p className="meeting-summary__message-text">{entry.text}</p>
                </div>
              ))
            )}
          </motion.div>
        )}
      </motion.section>

      <motion.div
        className="meeting-summary__actions"
        variants={fadeUp}
        initial="hidden"
        animate="visible"
        custom={0.36}
      >
        <button type="button" className="meeting-summary__download" onClick={handleDownload}>
          <DownloadIcon />
          Download Summary
        </button>
        <button type="button" className="meeting-summary__new" onClick={() => onNewMeeting?.()}>
          New Meeting
        </button>
      </motion.div>
    </motion.div>
  )
}
