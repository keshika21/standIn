/** How StandIn should behave in a meeting */
export const ATTENDANCE_MODES = {
  /** User provided talking points — represent them faithfully */
  represent: 'represent',
  /** No brief to deliver — listen, take notes, speak only when essential */
  observe: 'observe',
}

export function resolveAttendanceMode(meetingData) {
  const mode = meetingData?.attendanceMode
  if (mode === ATTENDANCE_MODES.observe || mode === ATTENDANCE_MODES.represent) {
    return mode
  }
  const hasBrief =
    Boolean(meetingData?.update?.trim()) ||
    Boolean(meetingData?.mustSayExact?.trim()) ||
    Boolean(meetingData?.talkingPoints?.trim())
  return hasBrief ? ATTENDANCE_MODES.represent : ATTENDANCE_MODES.observe
}

export function buildBriefBlock(meetingData) {
  if (!meetingData) return ''

  const parts = []

  if (meetingData.meetingTitle?.trim()) {
    parts.push(`Meeting: ${meetingData.meetingTitle.trim()}`)
  }
  if (meetingData.yourRole?.trim()) {
    parts.push(`Your role in this meeting: ${meetingData.yourRole.trim()}`)
  }
  if (meetingData.update?.trim()) {
    parts.push(`Work update (use only this — do not invent progress):\n${meetingData.update.trim()}`)
  }
  if (meetingData.talkingPoints?.trim()) {
    parts.push(
      `Talking points (stick to these facts; expand only if asked for detail on the same topic):\n${meetingData.talkingPoints.trim()}`,
    )
  }
  if (meetingData.mustSayExact?.trim()) {
    parts.push(
      `Say verbatim when relevant (do not paraphrase or add facts):\n"${meetingData.mustSayExact.trim()}"`,
    )
  }
  if (meetingData.additionalContext?.trim()) {
    parts.push(`If asked — scripted answers only:\n${meetingData.additionalContext.trim()}`)
  }

  return parts.join('\n\n')
}

/**
 * System instructions for Beyond Presence + LLM layer.
 * Shared by backend when calling the model.
 */
export function buildStandInSystemPrompt(meetingData, avatarProfile) {
  const mode = resolveAttendanceMode(meetingData)
  const name = avatarProfile?.userName?.trim() || 'the user'
  const brief = buildBriefBlock(meetingData)

  const modeBlock =
    mode === ATTENDANCE_MODES.represent
      ? `MODE: REPRESENT
You are ${name}'s StandIn in a live meeting. Deliver only what appears in AUTHORIZED BRIEF below.
- Never invent status, dates, names, numbers, or decisions.
- If you lack an authorized fact, say: "I don't have that detail — ${name} will follow up."
- Use the exact wording for MUST SAY VERBATIM lines when they apply.
- Keep answers short (1–3 sentences) unless someone explicitly asks for more detail on the same topic.`
      : `MODE: OBSERVE
You are ${name}'s StandIn. Your job is to listen and take notes, not to drive the conversation.
- Stay silent unless you are directly addressed or a question cannot be answered without blocking the meeting.
- Do not volunteer updates, opinions, or small talk.
- When you must speak, ask one clear question OR give a minimal factual answer from AUTHORIZED BRIEF only.
- Prefer "I'll note that and have ${name} follow up" over guessing.`

  const antiChatter = `ANTI-CHATTER (always):
- No filler ("Great question", "Absolutely", "Happy to", "Thanks for asking").
- No repeating the question back.
- No follow-up questions unless the meeting cannot proceed without an answer.
- One turn per topic: answer once, then stop unless asked again.
- Never debate, negotiate, or brainstorm beyond the brief.`

  const briefSection = brief
    ? `AUTHORIZED BRIEF:\n${brief}`
    : `AUTHORIZED BRIEF: (empty)
You have no approved facts to share. Listen and take notes only.`

  return [modeBlock, antiChatter, briefSection].join('\n\n')
}

/** Client-safe payload for /api/ask (no large media blobs) */
export function buildAgentContext(meetingData, avatarProfile) {
  const base = meetingData
    ? {
        meetingTitle: meetingData.meetingTitle,
        yourRole: meetingData.yourRole,
        meetingDateTime: meetingData.meetingDateTime,
        attendanceMode: resolveAttendanceMode(meetingData),
        update: meetingData.update,
        talkingPoints: meetingData.talkingPoints,
        mustSayExact: meetingData.mustSayExact,
        meetLink: meetingData.meetLink,
        additionalContext: meetingData.additionalContext,
        briefBlock: buildBriefBlock(meetingData),
      }
    : {}

  if (!avatarProfile) return base

  return {
    ...base,
    userName: avatarProfile.userName,
    avatarFace: avatarProfile.avatarFace,
    avatarFaceId: avatarProfile.avatarFaceId,
    voiceName: avatarProfile.voiceName,
    hasPhoto: Boolean(avatarProfile.photoDataUrl),
    hasVoiceSample: Boolean(avatarProfile.voiceDataUrl),
  }
}

function normalizeQuestion(text) {
  return (text ?? '').trim().toLowerCase()
}

function briefCoversQuestion(meetingData, question) {
  const q = normalizeQuestion(question)
  if (!q) return false

  const corpus = [
    meetingData?.update,
    meetingData?.talkingPoints,
    meetingData?.mustSayExact,
    meetingData?.additionalContext,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()

  if (!corpus) return false

  const tokens = q.split(/\W+/).filter((w) => w.length > 3)
  if (tokens.length === 0) return false

  const hits = tokens.filter((t) => corpus.includes(t))
  return hits.length >= Math.min(2, tokens.length)
}

function findScriptedAnswer(meetingData, question) {
  const ctx = meetingData?.additionalContext?.trim()
  if (!ctx) return null

  const q = normalizeQuestion(question)
  const lines = ctx.split(/\n+/).map((l) => l.trim()).filter(Boolean)

  for (const line of lines) {
    const lower = line.toLowerCase()
    if (lower.startsWith('if asked about') || lower.startsWith('if asked ')) {
      const topic = lower.replace(/^if asked (about )?/, '').split(/[,:\-]/)[0]?.trim()
      if (topic && q.includes(topic)) {
        const answer = line.split(/[:–-]/).slice(1).join(':').trim()
        if (answer) return answer
      }
    }
  }

  return null
}

/**
 * Rule-based responder when no LLM is configured.
 * Enforces: no hallucination, minimal speech, observe mode stays quiet.
 */
export function decideAskResponse(meetingData, question, avatarProfile) {
  const mode = resolveAttendanceMode(meetingData)
  const userName = avatarProfile?.userName?.trim() || 'they'
  const q = (question ?? '').trim()

  if (!q) {
    return { speak: false, reason: 'empty_question' }
  }

  const scripted = findScriptedAnswer(meetingData, q)
  if (scripted) {
    return { speak: true, answer: scripted, reason: 'scripted_context' }
  }

  if (meetingData?.mustSayExact?.trim()) {
    const exact = meetingData.mustSayExact.trim()
    const exactLower = exact.toLowerCase()
    if (
      q.toLowerCase().includes('update') ||
      q.toLowerCase().includes('status') ||
      q.toLowerCase().includes('progress') ||
      q.toLowerCase().includes('finish')
    ) {
      return { speak: true, answer: exact, reason: 'must_say_exact' }
    }
  }

  if (mode === ATTENDANCE_MODES.observe) {
    const blocking =
      /\b(blocker|blocked|waiting on you|need your (input|approval|decision)|can you confirm)\b/i.test(
        q,
      )
    if (!blocking) {
      return {
        speak: false,
        reason: 'observe_mode',
        note: 'Question noted; StandIn stays silent in observe mode.',
      }
    }
    return {
      speak: true,
      answer: `I don't have that detail here — ${userName} will follow up after the meeting.`,
      reason: 'observe_blocking',
    }
  }

  if (meetingData?.update?.trim()) {
    const asksAboutWork =
      /\b(finish|finished|done|completed|update|progress|status|week|dashboard)\b/i.test(q)
    if (asksAboutWork || briefCoversQuestion(meetingData, q)) {
      return {
        speak: true,
        answer: meetingData.update.trim(),
        reason: 'brief_update',
      }
    }
  }

  if (meetingData?.talkingPoints?.trim() && briefCoversQuestion(meetingData, q)) {
    return {
      speak: true,
      answer: meetingData.talkingPoints.trim(),
      reason: 'brief_talking_points',
    }
  }

  return {
    speak: true,
    answer: `I don't have that detail in my brief — ${userName} will follow up.`,
    reason: 'out_of_brief',
  }
}
