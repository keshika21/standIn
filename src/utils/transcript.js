export function formatTimestamp(date = new Date()) {
  return date.toLocaleTimeString('en-US', {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
}

export function isStandInRole(role) {
  return role === 'standin' || role === 'assistant' || role === 'StandIn'
}

/** UI display shape for MeetingRoom / MeetingSummary */
export function toDisplayEntry(entry, index) {
  if (entry.role) {
    const standin = isStandInRole(entry.role)
    return {
      id: entry.id ?? `msg-${index}`,
      type: standin ? 'standin' : 'participant',
      speaker: standin ? 'StandIn' : 'Participant',
      text: entry.content ?? '',
      timestamp: entry.timestamp ?? '',
    }
  }

  return {
    id: entry.id ?? `msg-${index}`,
    type: entry.type ?? 'participant',
    speaker: entry.speaker ?? 'Participant',
    text: entry.text ?? entry.content ?? '',
    timestamp: entry.timestamp ?? '',
  }
}

export function toDisplayTranscript(transcript) {
  return (transcript ?? []).map(toDisplayEntry)
}

import { buildAgentContext } from './standinBehavior'

export function buildAskContext(meetingData, avatarProfile) {
  return buildAgentContext(meetingData, avatarProfile)
}