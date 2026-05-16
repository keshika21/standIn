import express from 'express'
import cors from 'cors'
import {
  buildAgentContext,
  buildStandInSystemPrompt,
  decideAskResponse,
} from '../src/utils/standinBehavior.js'

const PORT = Number(process.env.PORT) || 3001

const app = express()
app.use(cors())
app.use(express.json({ limit: '12mb' }))

const session = {
  meetingData: null,
  avatarProfile: null,
  systemPrompt: '',
  transcript: [],
  captions: [],
  botStatus: 'idle',
  notes: [],
}

app.post('/api/setup', (req, res) => {
  const { meetingData, avatarProfile, ...formFields } = req.body ?? {}

  session.meetingData = meetingData ?? formFields
  session.avatarProfile = avatarProfile ?? null
  session.systemPrompt = buildStandInSystemPrompt(
    session.meetingData,
    session.avatarProfile,
  )
  session.transcript = []
  session.captions = []
  session.notes = []
  session.botStatus = session.meetingData?.meetLink?.trim() ? 'joining' : 'joined'

  if (session.meetingData?.meetLink?.trim()) {
    setTimeout(() => {
      session.botStatus = 'joined'
      session.captions.push('StandIn joined the meeting (MeetingBot integration pending).')
    }, 1500)
  }

  res.json({
    ok: true,
    attendanceMode: session.meetingData?.attendanceMode,
    systemPromptPreview: session.systemPrompt.slice(0, 200),
  })
})

app.post('/api/ask', (req, res) => {
  const question = req.body?.question ?? ''
  const context = req.body?.context ?? {}

  if (context.userName && !session.avatarProfile) {
    session.avatarProfile = context
  }

  const decision = decideAskResponse(
    session.meetingData,
    question,
    session.avatarProfile ?? context,
  )

  if (question.trim()) {
    session.transcript.push({
      role: 'participant',
      content: question.trim(),
      timestamp: new Date().toISOString(),
    })
  }

  if (!decision.speak) {
    session.notes.push({ question: question.trim(), note: decision.note ?? decision.reason })
    return res.json({
      speak: false,
      skipped: true,
      reason: decision.reason,
      answer: null,
    })
  }

  const answer = decision.answer
  session.transcript.push({
    role: 'standin',
    content: answer,
    timestamp: new Date().toISOString(),
  })
  session.captions.push(answer)

  res.json({
    speak: true,
    answer,
    reason: decision.reason,
    systemPrompt: session.systemPrompt,
  })
})

app.get('/api/captions', (_req, res) => {
  res.json({
    captions: session.captions,
    botStatus: session.botStatus,
    joined: session.botStatus === 'joined',
  })
})

app.get('/api/summary', (_req, res) => {
  res.json({
    transcript: session.transcript,
    notes: session.notes,
    keyPoints: session.notes.length
      ? [`Captured ${session.notes.length} item(s) while staying silent`]
      : undefined,
  })
})

app.get('/api/health', (_req, res) => {
  res.json({ ok: true })
})

app.listen(PORT, () => {
  console.log(`StandIn API listening on http://localhost:${PORT}`)
})
