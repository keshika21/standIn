import { Router } from 'express'
import { buildBriefBlock, buildStandInSystemPrompt } from '../../src/utils/standinBehavior.js'
import {
  clearSession,
  setContext,
  setSessionStart,
  setMeetingData,
  setAvatarProfile,
  setBotStatus,
  addCaption,
} from '../store/memory.js'

const router = Router()

function normalizeMeetingPayload(body) {
  if (body?.meetingData && typeof body.meetingData === 'object') {
    return body.meetingData
  }

  const { meetingTitle, role, update, context, avatarProfile, ...rest } = body ?? {}

  if (meetingTitle || role || update || context) {
    return {
      meetingTitle: meetingTitle ?? rest.meetingTitle,
      yourRole: role ?? rest.yourRole,
      update: update ?? rest.update,
      additionalContext: context ?? rest.additionalContext,
      ...rest,
    }
  }

  return rest
}

router.post('/', (req, res) => {
  try {
    clearSession()

    const { avatarProfile: profileFromBody, ...raw } = req.body ?? {}
    const meetingData = normalizeMeetingPayload(raw)
    const avatarProfile = profileFromBody ?? raw.avatarProfile ?? null

    setMeetingData(meetingData)
    setAvatarProfile(avatarProfile)

    const brief = buildBriefBlock(meetingData)
    const contextString = brief || [
      meetingData?.meetingTitle && `Meeting: ${meetingData.meetingTitle}`,
      meetingData?.yourRole && `Role: ${meetingData.yourRole}`,
      meetingData?.update && `Update: ${meetingData.update}`,
      meetingData?.additionalContext && `Extra context: ${meetingData.additionalContext}`,
    ]
      .filter(Boolean)
      .join('. ')

    setContext(contextString)
    setSessionStart()

    const hasMeetLink = Boolean(meetingData?.meetLink?.trim())
    setBotStatus(hasMeetLink ? 'joining' : 'joined')

    if (hasMeetLink) {
      setTimeout(() => {
        setBotStatus('joined')
        addCaption('StandIn joined the meeting (MeetingBot integration pending).')
      }, 1500)
    }

    const systemPrompt = buildStandInSystemPrompt(meetingData, avatarProfile)

    res.json({
      status: 'ok',
      message: 'Context saved',
      ok: true,
      attendanceMode: meetingData?.attendanceMode,
      systemPromptPreview: systemPrompt.slice(0, 200),
    })
  } catch (err) {
    console.error('[setup]', err)
    res.status(500).json({ status: 'error', message: err.message })
  }
})

export default router
