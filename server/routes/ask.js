import { Router } from 'express'
import {
  ATTENDANCE_MODES,
  buildStandInSystemPrompt,
  decideAskResponse,
  resolveAttendanceMode,
} from '../../src/utils/standinBehavior.js'
import {
  getMeetingData,
  getAvatarProfile,
  setAvatarProfile,
  getHistory,
  addToHistory,
  addCaption,
  addNote,
} from '../store/memory.js'
import { generateAnswer, hasGeminiKey } from '../services/gemini.js'
import { synthesizeSpeech } from '../services/beyondPresence.js'

const router = Router()

function isObserveModeBlocking(question, meetingData) {
  const mode = resolveAttendanceMode(meetingData)
  if (mode !== ATTENDANCE_MODES.observe) return false

  return /\b(blocker|blocked|waiting on you|need your (input|approval|decision)|can you confirm)\b/i.test(
    question ?? '',
  )
}

function shouldSkipInObserveMode(question, meetingData) {
  const mode = resolveAttendanceMode(meetingData)
  if (mode !== ATTENDANCE_MODES.observe) return false
  return !isObserveModeBlocking(question, meetingData)
}

router.post('/', async (req, res) => {
  try {
    const question = (req.body?.question ?? '').trim()
    const context = req.body?.context ?? {}

    let meetingData = getMeetingData()
    let avatarProfile = getAvatarProfile()

    if (context.userName && !avatarProfile?.userName) {
      setAvatarProfile(context)
      avatarProfile = context
    }

    if (!question) {
      return res.json({
        status: 'ok',
        speak: false,
        skipped: true,
        reason: 'empty_question',
        answer: null,
      })
    }

    if (shouldSkipInObserveMode(question, meetingData)) {
      addNote({
        question,
        note: 'Question noted; StandIn stays silent in observe mode.',
      })
      return res.json({
        status: 'ok',
        speak: false,
        skipped: true,
        reason: 'observe_mode',
        answer: null,
      })
    }

    let answer = null
    let reason = 'gemini'

    if (hasGeminiKey()) {
      try {
        const systemPrompt = buildStandInSystemPrompt(meetingData, avatarProfile)
        answer = await generateAnswer({
          systemPrompt,
          history: getHistory(),
          question,
        })
      } catch (err) {
        console.warn('[ask] Gemini failed, using fallback:', err.message)
      }
    }

    if (!answer) {
      const decision = decideAskResponse(
        meetingData,
        question,
        avatarProfile?.userName ? avatarProfile : context,
      )

      if (!decision.speak) {
        addNote({ question, note: decision.note ?? decision.reason })
        return res.json({
          status: 'ok',
          speak: false,
          skipped: true,
          reason: decision.reason,
          answer: null,
        })
      }

      answer = decision.answer
      reason = decision.reason
    }

    addToHistory('participant', question)
    addToHistory('standin', answer)
    addCaption(answer)

    const audioUrl = await synthesizeSpeech(answer, {
      userName: avatarProfile?.userName,
    })

    res.json({
      status: 'ok',
      speak: true,
      answer,
      response_text: answer,
      audio_url: audioUrl,
      reason,
    })
  } catch (err) {
    console.error('[ask]', err)
    res.status(500).json({ status: 'error', message: err.message })
  }
})

export default router
