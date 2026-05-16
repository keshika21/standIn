let meetingContext = ''
let conversationHistory = []
let sessionStart = null
let avatarProfile = {}
let meetingData = null
let captions = []
let botStatus = 'idle'
let notes = []

export function setContext(context) {
  meetingContext = context ?? ''
}

export function getContext() {
  return meetingContext
}

export function setMeetingData(data) {
  meetingData = data
}

export function getMeetingData() {
  return meetingData
}

export function setAvatarProfile(profile) {
  avatarProfile = profile ?? {}
}

export function getAvatarProfile() {
  return avatarProfile
}

export function addToHistory(role, content) {
  conversationHistory.push({
    role,
    content,
    timestamp: new Date().toISOString(),
  })
}

export function getHistory() {
  return [...conversationHistory]
}

export function getCaptions() {
  return [...captions]
}

export function addCaption(text) {
  if (text?.trim()) captions.push(text.trim())
}

export function getBotStatus() {
  return botStatus
}

export function setBotStatus(status) {
  botStatus = status
}

export function addNote(entry) {
  notes.push(entry)
}

export function getNotes() {
  return [...notes]
}

export function clearSession() {
  meetingContext = ''
  conversationHistory = []
  sessionStart = null
  avatarProfile = {}
  meetingData = null
  captions = []
  botStatus = 'idle'
  notes = []
}

export function setSessionStart() {
  sessionStart = Date.now()
}

export function getSessionStart() {
  return sessionStart
}

export function getSessionDuration() {
  if (!sessionStart) return '0 mins'
  const mins = Math.floor((Date.now() - sessionStart) / 60000)
  if (mins <= 0) return '1 min'
  return `${mins} min${mins === 1 ? '' : 's'}`
}

export function getSessionDurationSeconds() {
  if (!sessionStart) return 0
  return Math.max(0, Math.floor((Date.now() - sessionStart) / 1000))
}
