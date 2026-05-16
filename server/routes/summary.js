import { Router } from 'express'
import {
  getHistory,
  getNotes,
  getSessionDurationSeconds,
} from '../store/memory.js'
import { generateMeetingSummary, hasGeminiKey } from '../services/gemini.js'

const router = Router()

function formatTranscriptForPrompt(history) {
  return history
    .map((e) => `${e.role}: ${e.content}`)
    .join('\n')
}

router.get('/', async (_req, res) => {
  try {
    const history = getHistory()
    const notes = getNotes()
    const duration = getSessionDurationSeconds()
    const questionsCount = history.filter((e) => e.role === 'participant').length

    let keyPoints = []
    let topics = []

    if (hasGeminiKey() && history.length > 0) {
      try {
        const transcriptText = formatTranscriptForPrompt(history)
        const summary = await generateMeetingSummary(transcriptText)
        keyPoints = summary.key_points
        topics = summary.topics
      } catch (err) {
        console.warn('[summary] Gemini failed:', err.message)
      }
    }

    if (keyPoints.length === 0 && notes.length > 0) {
      keyPoints = [`Captured ${notes.length} item(s) while staying silent`]
    }

    res.json({
      status: 'ok',
      duration,
      questionsCount,
      topicsCount: topics.length || keyPoints.length,
      keyPoints,
      key_points: keyPoints,
      topics,
      transcript: history,
      notes,
    })
  } catch (err) {
    console.error('[summary]', err)
    res.status(500).json({
      status: 'error',
      message: err.message,
      duration: getSessionDurationSeconds(),
      questionsCount: 0,
      keyPoints: [],
      transcript: getHistory(),
    })
  }
})

export default router
