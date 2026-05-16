import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { loadAvatarProfile, getDisplayInitial } from '../utils/avatarProfile'
import './Dashboard.css'

const PLACEHOLDER_MEETINGS = [
  {
    id: '1',
    title: 'Product Sync — Q2 Roadmap',
    date: 'May 14, 2026 · 10:00 AM',
    status: 'attended',
  },
  {
    id: '2',
    title: 'Design Review — StandIn UI',
    date: 'May 16, 2026 · 2:30 PM',
    status: 'upcoming',
  },
  {
    id: '3',
    title: 'Investor Update Call',
    date: 'May 18, 2026 · 9:00 AM',
    status: 'upcoming',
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

export default function Dashboard({ onNewMeeting, onEditAvatar }) {
  const profile = useMemo(() => loadAvatarProfile(), [])
  const userName = profile?.userName?.trim() || 'Your StandIn'
  const voiceName = profile?.voiceName || 'Professional'
  const faceStyle = profile?.avatarFace || 'Avatar 1'
  const photoDataUrl = profile?.photoDataUrl
  const hasVoice = Boolean(profile?.voiceDataUrl)
  const initial = getDisplayInitial(profile)

  return (
    <motion.div
      className="dashboard"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      <motion.header
        className="dashboard__nav"
        variants={fadeUp}
        initial="hidden"
        animate="visible"
        custom={0}
      >
        <span className="dashboard__logo">StandIn</span>
        <div className="dashboard__status">
          <span className="dashboard__status-dot" aria-hidden="true" />
          <span className="dashboard__status-text">Avatar Ready</span>
        </div>
      </motion.header>

      <div className="dashboard__body">
        <motion.div
          className="dashboard__columns"
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={0.08}
        >
          <aside className="dashboard__profile-card">
            <motion.div
              className="dashboard__avatar-ring"
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              custom={0.14}
            >
              {photoDataUrl ? (
                <img
                  src={photoDataUrl}
                  alt={userName}
                  className="dashboard__avatar-photo"
                />
              ) : (
                <span className="dashboard__avatar-circle">{initial}</span>
              )}
            </motion.div>

            <motion.h2
              className="dashboard__user-name"
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              custom={0.2}
            >
              {userName}
            </motion.h2>

            <motion.div
              className="dashboard__badges"
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              custom={0.26}
            >
              <span className="dashboard__badge">
                {hasVoice ? 'Voice Cloned' : 'Voice Set'}
              </span>
              <span className="dashboard__badge">Ready</span>
            </motion.div>

            <motion.p
              className="dashboard__since"
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              custom={0.32}
            >
              {faceStyle} · {voiceName} voice
            </motion.p>

            <motion.button
              type="button"
              className="dashboard__edit-btn"
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              custom={0.38}
              onClick={() => onEditAvatar?.()}
            >
              Edit Avatar
            </motion.button>
          </aside>

          <section className="dashboard__history">
            <motion.h3
              className="dashboard__history-title"
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              custom={0.16}
            >
              Recent Meetings
            </motion.h3>

            <ul className="dashboard__meeting-list">
              {PLACEHOLDER_MEETINGS.map((meeting, index) => (
                <motion.li
                  key={meeting.id}
                  variants={fadeUp}
                  initial="hidden"
                  animate="visible"
                  custom={0.22 + index * 0.08}
                >
                  <button type="button" className="dashboard__meeting-card">
                    <div className="dashboard__meeting-main">
                      <span className="dashboard__meeting-title">{meeting.title}</span>
                      <span className="dashboard__meeting-date">{meeting.date}</span>
                    </div>
                    <div className="dashboard__meeting-meta">
                      <span
                        className={`dashboard__pill dashboard__pill--${meeting.status}`}
                      >
                        {meeting.status === 'attended' ? 'Attended' : 'Upcoming'}
                      </span>
                      <span className="dashboard__arrow" aria-hidden="true">
                        →
                      </span>
                    </div>
                  </button>
                </motion.li>
              ))}
            </ul>
          </section>
        </motion.div>

        <motion.div
          className="dashboard__footer"
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={0.48}
        >
          <button type="button" className="dashboard__start-btn" onClick={() => onNewMeeting?.()}>
            Start New Meeting
          </button>
        </motion.div>
      </div>
    </motion.div>
  )
}
