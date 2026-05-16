export function generateKeyPoints(meetingData, transcript) {
  const points = []

  if (meetingData?.meetingTitle?.trim()) {
    points.push(`Represented you at: ${meetingData.meetingTitle.trim()}`)
  }

  if (meetingData?.yourRole?.trim()) {
    points.push(`Spoke as ${meetingData.yourRole.trim()}`)
  }

  if (meetingData?.attendanceMode === 'observe') {
    points.push('Attended in listen-and-notes mode (minimal speaking)')
  }

  if (meetingData?.update?.trim()) {
    const chunks = meetingData.update
      .split(/[.\n]+/)
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 3)
    points.push(...chunks)
  }

  if (meetingData?.talkingPoints?.trim()) {
    points.push('Delivered explicit talking points from your brief')
  }

  const questions = (transcript ?? []).filter(
    (e) => e.role === 'participant' || e.type === 'participant',
  ).length

  if (questions > 0) {
    points.push(`Answered ${questions} participant question${questions === 1 ? '' : 's'}`)
  }

  if (meetingData?.meetLink?.trim()) {
    points.push('Joined Google Meet on your behalf')
  }

  if (points.length === 0) {
    points.push('Meeting attended successfully with StandIn')
  }

  return points
}

export function buildSummaryFromSession(meetingData, transcript, durationSeconds) {
  const keyPoints = generateKeyPoints(meetingData, transcript)
  const questionsCount = (transcript ?? []).filter(
    (e) => e.role === 'participant' || e.type === 'participant',
  ).length

  return {
    duration: durationSeconds,
    questionsCount,
    topicsCount: keyPoints.length,
    keyPoints,
    transcript,
  }
}

export function normalizeSummaryFromApi(data, fallback) {
  if (!data || typeof data !== 'object') return fallback

  return {
    duration: data.duration ?? fallback.duration ?? 0,
    questionsCount:
      data.questionsCount ?? data.questions_answered ?? fallback.questionsCount ?? 0,
    topicsCount: data.topicsCount ?? data.topics_count ?? fallback.topicsCount ?? 0,
    keyPoints: data.keyPoints ?? data.key_points ?? fallback.keyPoints ?? [],
    transcript: data.transcript ?? fallback.transcript ?? [],
  }
}

export function countParticipantQuestions(transcript) {
  return (transcript ?? []).filter(
    (e) => e.role === 'participant' || e.type === 'participant',
  ).length
}
