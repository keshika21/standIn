import { useState, useEffect, useRef, useCallback } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import AvatarSetup from './screens/AvatarSetup'
import Dashboard from './screens/Dashboard'
import MeetingSetup from './screens/MeetingSetup'
import MeetingRoom from './screens/MeetingRoom'
import MeetingSummary from './screens/MeetingSummary'
import { postSetup, postAsk, getSummary, getCaptions } from './api/client'
import {
  formatTimestamp,
  toDisplayTranscript,
  buildAskContext,
} from './utils/transcript'
import {
  buildSummaryFromSession,
  normalizeSummaryFromApi,
} from './utils/meetingSummary'
import { isProfileComplete, loadAvatarProfile } from './utils/avatarProfile'
import './App.css'

const fade = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
}

const transition = { duration: 0.35, ease: 'easeInOut' }

function getInitialScreen() {
  return isProfileComplete(loadAvatarProfile()) ? 'dashboard' : 'avatarSetup'
}

function resetMeetingSession(setters) {
  setters.setTranscript([])
  setters.setCaptions([])
  setters.setAvatarStatus('Listening')
  setters.setBotStatus('joining')
}

function App() {
  const [screen, setScreen] = useState(getInitialScreen)
  const [meetingData, setMeetingData] = useState(null)
  const [transcript, setTranscript] = useState([])
  const [captions, setCaptions] = useState([])
  const [avatarStatus, setAvatarStatus] = useState('Listening')
  const [botStatus, setBotStatus] = useState('joining')
  const [summaryData, setSummaryData] = useState(null)

  const meetingStartRef = useRef(null)
  const speakingTimerRef = useRef(null)

  const onNavigate = useCallback((next) => setScreen(next), [])

  const getDurationSeconds = useCallback(() => {
    if (!meetingStartRef.current) return 0
    return Math.max(0, Math.floor((Date.now() - meetingStartRef.current) / 1000))
  }, [])

  const handleActivate = useCallback(
    async (formData) => {
      setMeetingData(formData)
      resetMeetingSession({
        setTranscript,
        setCaptions,
        setAvatarStatus,
        setBotStatus,
      })

      const avatarProfile = loadAvatarProfile()
      await postSetup({
        ...formData,
        avatarProfile: avatarProfile
          ? {
              userName: avatarProfile.userName,
              avatarFace: avatarProfile.avatarFace,
              avatarFaceId: avatarProfile.avatarFaceId,
              voiceName: avatarProfile.voiceName,
            }
          : null,
      })
      onNavigate('meeting')
    },
    [onNavigate],
  )

  const handleQuestion = useCallback(
    async (text) => {
      const questionTs = formatTimestamp()

      setTranscript((prev) => [
        ...prev,
        { role: 'participant', content: text, timestamp: questionTs },
      ])
      setAvatarStatus('Thinking')

      const { ok, data } = await postAsk({
        question: text,
        context: buildAskContext(meetingData, loadAvatarProfile()),
      })

      if (ok && data?.skipped) {
        setAvatarStatus('Listening')
        return
      }

      const answer =
        (ok && (data?.answer ?? data?.response ?? data?.content)) ||
        meetingData?.update?.trim() ||
        "I don't have that in my brief — I'll have you follow up after the meeting."

      const answerTs = formatTimestamp()

      setTranscript((prev) => [
        ...prev,
        { role: 'standin', content: answer, timestamp: answerTs },
      ])
      setAvatarStatus('Speaking')
      setCaptions((prev) => [...prev, answer])

      if (speakingTimerRef.current) clearTimeout(speakingTimerRef.current)
      speakingTimerRef.current = setTimeout(() => {
        setAvatarStatus('Listening')
      }, Math.min(8000, Math.max(2000, answer.length * 45)))
    },
    [meetingData],
  )

  const handleEndMeeting = useCallback(async () => {
    const fallback = buildSummaryFromSession(
      meetingData,
      transcript,
      getDurationSeconds(),
    )

    const { ok, data } = await getSummary()
    setSummaryData(ok && data ? normalizeSummaryFromApi(data, fallback) : fallback)

    if (speakingTimerRef.current) clearTimeout(speakingTimerRef.current)
    onNavigate('summary')
  }, [meetingData, transcript, getDurationSeconds, onNavigate])

  const handleNewMeetingFromSummary = useCallback(() => {
    setMeetingData(null)
    setSummaryData(null)
    resetMeetingSession({
      setTranscript,
      setCaptions,
      setAvatarStatus,
      setBotStatus,
    })
    onNavigate('dashboard')
  }, [onNavigate])

  useEffect(() => {
    if (screen === 'meeting') {
      meetingStartRef.current = Date.now()
    }
  }, [screen])

  useEffect(() => {
    return () => {
      if (speakingTimerRef.current) clearTimeout(speakingTimerRef.current)
    }
  }, [])

  useEffect(() => {
    if (screen !== 'meeting') return undefined

    const pollCaptions = async () => {
      const { ok, data } = await getCaptions()
      if (!ok || !data) return

      if (Array.isArray(data)) {
        setCaptions(data)
        return
      }

      if (Array.isArray(data.captions)) {
        setCaptions(data.captions)
      }

      if (data.botStatus === 'joined' || data.botStatus === 'joining' || data.botStatus === 'error') {
        setBotStatus(data.botStatus)
      } else if (data.joined === true) {
        setBotStatus('joined')
      }
    }

    pollCaptions()
    const intervalId = setInterval(pollCaptions, 2000)
    return () => clearInterval(intervalId)
  }, [screen])

  const meetingTitle = meetingData?.meetingTitle?.trim() || 'Untitled Meeting'
  const displayTranscript = toDisplayTranscript(transcript)
  const summaryTranscript = toDisplayTranscript(summaryData?.transcript ?? [])

  const screens = {
    avatarSetup: <AvatarSetup onComplete={() => onNavigate('dashboard')} />,
    dashboard: (
      <Dashboard
        onNewMeeting={() => onNavigate('setup')}
        onEditAvatar={() => onNavigate('avatarSetup')}
      />
    ),
    setup: (
      <MeetingSetup onBack={() => onNavigate('dashboard')} onActivate={handleActivate} />
    ),
    meeting: (
      <MeetingRoom
        meetingTitle={meetingTitle}
        avatarStatus={avatarStatus}
        captions={captions}
        transcript={displayTranscript}
        botStatus={botStatus}
        onQuestion={handleQuestion}
        onEndMeeting={handleEndMeeting}
      />
    ),
    summary: (
      <MeetingSummary
        duration={summaryData?.duration ?? 0}
        questionsCount={summaryData?.questionsCount ?? 0}
        topicsCount={summaryData?.topicsCount ?? 0}
        keyPoints={summaryData?.keyPoints ?? []}
        transcript={summaryTranscript}
        onNewMeeting={handleNewMeetingFromSummary}
      />
    ),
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
