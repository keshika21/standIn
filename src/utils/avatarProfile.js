export const AVATAR_PROFILE_KEY = 'avatarProfile'

export const MAX_PHOTO_BYTES = 3 * 1024 * 1024
export const MAX_VOICE_BYTES = 5 * 1024 * 1024

export function loadAvatarProfile() {
  try {
    const raw = localStorage.getItem(AVATAR_PROFILE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function saveAvatarProfile(profile) {
  localStorage.setItem(AVATAR_PROFILE_KEY, JSON.stringify(profile))
}

export function clearAvatarProfile() {
  localStorage.removeItem(AVATAR_PROFILE_KEY)
}

export function readFileAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })
}

export function isProfileComplete(profile) {
  if (!profile) return false
  return Boolean(
    profile.userName?.trim() &&
      profile.photoDataUrl &&
      profile.voiceDataUrl &&
      profile.avatarFace &&
      profile.voiceName,
  )
}

export function getDisplayInitial(profile) {
  const name = profile?.userName?.trim()
  return name ? name.charAt(0).toUpperCase() : 'S'
}
