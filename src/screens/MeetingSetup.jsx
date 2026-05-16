import { useState, useCallback } from 'react'
import { motion } from 'framer-motion'
import { useDropzone } from 'react-dropzone'
import { ATTENDANCE_MODES } from '../utils/standinBehavior'
import './MeetingSetup.css'

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  visible: (delay) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] },
  }),
}

const initialForm = {
  meetingTitle: '',
  yourRole: '',
  meetingDateTime: '',
  attendanceMode: ATTENDANCE_MODES.represent,
  update: '',
  talkingPoints: '',
  mustSayExact: '',
  meetLink: '',
  additionalContext: '',
  contextFiles: [],
}

function CameraIcon() {
  return (
    <svg
      className="meeting-setup__meet-icon"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polygon points="23 7 16 12 23 17 23 7" />
      <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
    </svg>
  )
}

export default function MeetingSetup({ onBack, onActivate }) {
  const [form, setForm] = useState(initialForm)

  const setField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  const onDrop = useCallback((acceptedFiles) => {
    setForm((prev) => ({
      ...prev,
      contextFiles: [...prev.contextFiles, ...acceptedFiles],
    }))
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    multiple: true,
  })

  const handleActivate = () => {
    onActivate?.({ ...form })
  }

  const updateLength = form.update.length

  return (
    <motion.div
      className="meeting-setup"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      <motion.header
        className="meeting-setup__header"
        variants={fadeUp}
        initial="hidden"
        animate="visible"
        custom={0}
      >
        <button
          type="button"
          className="meeting-setup__back"
          onClick={() => onBack?.()}
          aria-label="Go back"
        >
          ←
        </button>
        <motion.div
          className="meeting-setup__headings"
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={0.06}
        >
          <h1 className="meeting-setup__title">New Meeting Setup</h1>
          <p className="meeting-setup__subtitle">
            Give StandIn only what you want said — it will not invent details
          </p>
        </motion.div>
      </motion.header>

      <form
        className="meeting-setup__form"
        onSubmit={(e) => {
          e.preventDefault()
          handleActivate()
        }}
      >
        <motion.section
          className="meeting-setup__card"
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={0.12}
        >
          <h2 className="meeting-setup__card-title">Meeting Details</h2>

          <label className="meeting-setup__field">
            <span className="meeting-setup__label">Meeting Title</span>
            <input
              type="text"
              className="meeting-setup__input"
              placeholder="Weekly team standup"
              value={form.meetingTitle}
              onChange={(e) => setField('meetingTitle', e.target.value)}
            />
          </label>

          <label className="meeting-setup__field">
            <span className="meeting-setup__label">Your Role</span>
            <input
              type="text"
              className="meeting-setup__input"
              placeholder="Frontend Developer"
              value={form.yourRole}
              onChange={(e) => setField('yourRole', e.target.value)}
            />
          </label>

          <label className="meeting-setup__field">
            <span className="meeting-setup__label">Meeting Date and Time</span>
            <input
              type="datetime-local"
              className="meeting-setup__input meeting-setup__input--datetime"
              value={form.meetingDateTime}
              onChange={(e) => setField('meetingDateTime', e.target.value)}
            />
          </label>
        </motion.section>

        <motion.section
          className="meeting-setup__card"
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={0.2}
        >
          <h2 className="meeting-setup__card-title">How should StandIn attend?</h2>
          <div className="meeting-setup__mode-row" role="group" aria-label="Attendance mode">
            <button
              type="button"
              className={`meeting-setup__mode-btn${form.attendanceMode === ATTENDANCE_MODES.represent ? ' meeting-setup__mode-btn--active' : ''}`}
              onClick={() => setField('attendanceMode', ATTENDANCE_MODES.represent)}
            >
              <span className="meeting-setup__mode-name">Represent me</span>
              <span className="meeting-setup__mode-desc">
                Use your brief when asked — only facts you provide
              </span>
            </button>
            <button
              type="button"
              className={`meeting-setup__mode-btn${form.attendanceMode === ATTENDANCE_MODES.observe ? ' meeting-setup__mode-btn--active' : ''}`}
              onClick={() => setField('attendanceMode', ATTENDANCE_MODES.observe)}
            >
              <span className="meeting-setup__mode-name">Listen &amp; take notes</span>
              <span className="meeting-setup__mode-desc">
                Stay quiet unless a question truly blocks the meeting
              </span>
            </button>
          </motion.div>

          {form.attendanceMode === ATTENDANCE_MODES.represent && (
            <>
              <label className="meeting-setup__field meeting-setup__field--full">
                <span className="meeting-setup__label">Work update</span>
                <textarea
                  className="meeting-setup__textarea"
                  rows={4}
                  placeholder="I finished the dashboard. I'm on the meeting room UI. No blockers."
                  value={form.update}
                  onChange={(e) => setField('update', e.target.value)}
                />
                <span className="meeting-setup__char-count">{updateLength} characters</span>
              </label>

              <label className="meeting-setup__field meeting-setup__field--full">
                <span className="meeting-setup__label">
                  Talking points (specific ideas &amp; details)
                </span>
                <textarea
                  className="meeting-setup__textarea meeting-setup__textarea--sm"
                  rows={3}
                  placeholder="The API contract is frozen. Demo is Thursday 3pm. Budget is $12k not $15k."
                  value={form.talkingPoints}
                  onChange={(e) => setField('talkingPoints', e.target.value)}
                />
                <span className="meeting-setup__hint meeting-setup__hint--inline">
                  Be explicit here — StandIn will not guess numbers, dates, or decisions
                </span>
              </label>

              <label className="meeting-setup__field meeting-setup__field--full">
                <span className="meeting-setup__label">Must say exactly (optional)</span>
                <textarea
                  className="meeting-setup__textarea meeting-setup__textarea--sm"
                  rows={2}
                  placeholder='Exact line: "We are on track for the May 20 launch."'
                  value={form.mustSayExact}
                  onChange={(e) => setField('mustSayExact', e.target.value)}
                />
              </label>
            </>
          )}

          {form.attendanceMode === ATTENDANCE_MODES.observe && (
            <p className="meeting-setup__observe-note">
              No talking points needed. StandIn joins, captures the transcript, and only
              speaks if someone needs an answer you did not provide and the meeting cannot
              continue.
            </p>
          )}
        </motion.section>

        <motion.section
          className="meeting-setup__card"
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={0.28}
        >
          <label className="meeting-setup__field">
            <span className="meeting-setup__label">Google Meet Link</span>
            <div className="meeting-setup__meet-wrap">
              <CameraIcon />
              <input
                type="url"
                className="meeting-setup__input meeting-setup__input--meet"
                placeholder="https://meet.google.com/xxx-xxxx-xxx"
                value={form.meetLink}
                onChange={(e) => setField('meetLink', e.target.value)}
              />
            </div>
            <span className="meeting-setup__hint">
              StandIn will automatically join this meeting
            </span>
          </label>

          <label className="meeting-setup__field">
            <span className="meeting-setup__label">Additional Context (optional)</span>
            <textarea
              className="meeting-setup__textarea meeting-setup__textarea--sm"
              rows={3}
              placeholder="If asked about deadline: we are on track for May 20. If asked about backend: that is owned by the backend team."
              value={form.additionalContext}
              onChange={(e) => setField('additionalContext', e.target.value)}
            />
          </label>

          <motion.div
            {...getRootProps()}
            className={`meeting-setup__dropzone${isDragActive ? ' meeting-setup__dropzone--active' : ''}`}
          >
            <input {...getInputProps()} />
            <p className="meeting-setup__dropzone-label">
              {isDragActive ? 'Drop files here…' : 'Drop files for extra context'}
            </p>
            {form.contextFiles.length > 0 && (
              <ul className="meeting-setup__file-list">
                {form.contextFiles.map((file, i) => (
                  <li key={`${file.name}-${i}`} className="meeting-setup__file-item">
                    {file.name}
                  </li>
                ))}
              </ul>
            )}
          </motion.div>
        </motion.section>

        <motion.div
          className="meeting-setup__actions"
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={0.36}
        >
          <button type="submit" className="meeting-setup__activate">
            Activate StandIn
          </button>
        </motion.div>
      </form>
    </motion.div>
  )
}
