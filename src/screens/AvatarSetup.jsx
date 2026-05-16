import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import { useDropzone } from 'react-dropzone'
import {
  MAX_PHOTO_BYTES,
  MAX_VOICE_BYTES,
  loadAvatarProfile,
  saveAvatarProfile,
  readFileAsDataURL,
} from '../utils/avatarProfile'
import './AvatarSetup.css'

const AVATARS = [
  { id: 'avatar-1', name: 'Avatar 1', style: 'Natural', color: '#7C3AED' },
  { id: 'avatar-2', name: 'Avatar 2', style: 'Polished', color: '#06B6D4' },
  { id: 'avatar-3', name: 'Avatar 3', style: 'Warm', color: '#EC4899' },
  { id: 'avatar-4', name: 'Avatar 4', style: 'Bold', color: '#F59E0B' },
  { id: 'avatar-5', name: 'Avatar 5', style: 'Soft', color: '#22D07A' },
  { id: 'avatar-6', name: 'Avatar 6', style: 'Studio', color: '#6366F1' },
]

const VOICES = [
  {
    id: 'professional',
    name: 'Professional',
    description: 'Clear and authoritative — matched to your voice sample',
  },
  {
    id: 'friendly',
    name: 'Friendly',
    description: 'Warm and approachable — matched to your voice sample',
  },
  {
    id: 'confident',
    name: 'Confident',
    description: 'Bold and decisive — matched to your voice sample',
  },
  {
    id: 'calm',
    name: 'Calm',
    description: 'Steady and measured — matched to your voice sample',
  },
]

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  visible: (delay) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] },
  }),
}

export default function AvatarSetup({ onComplete }) {
  const [userName, setUserName] = useState('')
  const [photoDataUrl, setPhotoDataUrl] = useState(null)
  const [photoFileName, setPhotoFileName] = useState('')
  const [avatarFace, setAvatarFace] = useState(null)
  const [avatarFaceId, setAvatarFaceId] = useState(null)
  const [voiceDataUrl, setVoiceDataUrl] = useState(null)
  const [voiceFileName, setVoiceFileName] = useState('')
  const [voiceMimeType, setVoiceMimeType] = useState('')
  const [voiceName, setVoiceName] = useState(null)
  const [uploadError, setUploadError] = useState('')

  useEffect(() => {
    const profile = loadAvatarProfile()
    if (!profile) return
    setUserName(profile.userName || '')
    setPhotoDataUrl(profile.photoDataUrl || null)
    setPhotoFileName(profile.photoFileName || '')
    setAvatarFace(profile.avatarFace || null)
    setAvatarFaceId(profile.avatarFaceId || null)
    setVoiceDataUrl(profile.voiceDataUrl || null)
    setVoiceFileName(profile.voiceFileName || '')
    setVoiceMimeType(profile.voiceMimeType || '')
    setVoiceName(profile.voiceName || null)
  }, [])

  const onPhotoDrop = useCallback(async (acceptedFiles) => {
    setUploadError('')
    const file = acceptedFiles[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setUploadError('Please upload a clear photo (JPG, PNG, or WebP).')
      return
    }
    if (file.size > MAX_PHOTO_BYTES) {
      setUploadError('Photo must be under 3 MB. Use a smaller or compressed image.')
      return
    }
    try {
      const dataUrl = await readFileAsDataURL(file)
      setPhotoDataUrl(dataUrl)
      setPhotoFileName(file.name)
    } catch {
      setUploadError('Could not read that photo. Try another file.')
    }
  }, [])

  const onVoiceDrop = useCallback(async (acceptedFiles) => {
    setUploadError('')
    const file = acceptedFiles[0]
    if (!file) return
    if (!file.type.startsWith('audio/')) {
      setUploadError('Please upload an audio file (MP3, WAV, M4A, or WebM).')
      return
    }
    if (file.size > MAX_VOICE_BYTES) {
      setUploadError('Voice sample must be under 5 MB.')
      return
    }
    try {
      const dataUrl = await readFileAsDataURL(file)
      setVoiceDataUrl(dataUrl)
      setVoiceFileName(file.name)
      setVoiceMimeType(file.type)
    } catch {
      setUploadError('Could not read that audio file. Try another.')
    }
  }, [])

  const photoDropzone = useDropzone({
    onDrop: onPhotoDrop,
    accept: { 'image/*': ['.jpeg', '.jpg', '.png', '.webp'] },
    maxFiles: 1,
    multiple: false,
  })

  const voiceDropzone = useDropzone({
    onDrop: onVoiceDrop,
    accept: { 'audio/*': ['.mp3', '.wav', '.m4a', '.webm', '.ogg'] },
    maxFiles: 1,
    multiple: false,
  })

  const selectFace = (avatar) => {
    if (!photoDataUrl) return
    setAvatarFace(avatar.name)
    setAvatarFaceId(avatar.id)
  }

  const canSave =
    userName.trim().length > 0 &&
    photoDataUrl &&
    voiceDataUrl &&
    avatarFace &&
    voiceName

  const handleSave = () => {
    if (!canSave) return

    const profile = {
      userName: userName.trim(),
      photoDataUrl,
      photoFileName,
      avatarFace,
      avatarFaceId,
      voiceDataUrl,
      voiceFileName,
      voiceMimeType,
      voiceName,
    }

    saveAvatarProfile(profile)
    onComplete?.()
  }

  return (
    <motion.div
      className="avatar-setup"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      <header className="avatar-setup__header">
        <span className="avatar-setup__logo">StandIn</span>
        <span className="avatar-setup__step">Step 1 of 1 — Set Up Your Avatar</span>
      </header>

      <main className="avatar-setup__main">
        <motion.div
          className="avatar-setup__intro"
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={0}
        >
          <h1 className="avatar-setup__title">Meet Your StandIn</h1>
          <p className="avatar-setup__subtitle">
            Upload your photo and voice, then pick the face and tone StandIn will use in
            meetings
          </p>
        </motion.div>

        <motion.div
          className="avatar-setup__section avatar-setup__name-field"
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={0.06}
        >
          <label className="avatar-setup__label" htmlFor="user-name">
            Your Name
          </label>
          <input
            id="user-name"
            type="text"
            className="avatar-setup__input"
            placeholder="Enter your name"
            value={userName}
            onChange={(e) => setUserName(e.target.value)}
            autoComplete="name"
          />
        </motion.div>

        <motion.section
          className="avatar-setup__section"
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={0.1}
        >
          <h2 className="avatar-setup__section-title">Upload Your Photo</h2>
          <p className="avatar-setup__hint">
            Use a clear, front-facing picture with good lighting — this becomes your avatar
            face
          </p>

          <motion.div
            {...photoDropzone.getRootProps()}
            className={`avatar-setup__upload${photoDropzone.isDragActive ? ' avatar-setup__upload--active' : ''}${photoDataUrl ? ' avatar-setup__upload--has-preview' : ''}`}
          >
            <input {...photoDropzone.getInputProps()} />
            {photoDataUrl ? (
              <div className="avatar-setup__photo-preview-wrap">
                <img
                  src={photoDataUrl}
                  alt="Your uploaded portrait"
                  className="avatar-setup__photo-preview"
                />
                <p className="avatar-setup__upload-filename">{photoFileName}</p>
                <p className="avatar-setup__upload-replace">Click or drop to replace</p>
              </div>
            ) : (
              <>
                <span className="avatar-setup__upload-icon" aria-hidden="true">
                  📷
                </span>
                <p className="avatar-setup__upload-label">Drop your clear photo here</p>
                <p className="avatar-setup__upload-sublabel">JPG, PNG, or WebP · max 3 MB</p>
              </>
            )}
          </motion.div>
        </motion.section>

        <motion.section
          className="avatar-setup__section"
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={0.18}
        >
          <h2 className="avatar-setup__section-title">Choose Your Avatar Face Style</h2>
          <p className="avatar-setup__hint">
            {photoDataUrl
              ? 'Each style applies your photo for meetings'
              : 'Upload a photo first to preview your face styles'}
          </p>
          <motion.div
            className="avatar-setup__face-grid"
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={0.22}
          >
            {AVATARS.map((avatar) => {
              const selected = avatarFace === avatar.name
              const disabled = !photoDataUrl
              return (
                <button
                  key={avatar.id}
                  type="button"
                  className={`avatar-setup__face-card${selected ? ' avatar-setup__face-card--selected' : ''}${disabled ? ' avatar-setup__face-card--disabled' : ''}`}
                  onClick={() => selectFace(avatar)}
                  disabled={disabled}
                  aria-pressed={selected}
                  aria-label={`${avatar.style} style`}
                >
                  <span
                    className="avatar-setup__face-circle"
                    style={
                      photoDataUrl
                        ? { borderColor: avatar.color }
                        : { backgroundColor: avatar.color }
                    }
                  >
                    {photoDataUrl ? (
                      <img
                        src={photoDataUrl}
                        alt=""
                        className="avatar-setup__face-photo"
                      />
                    ) : (
                      avatar.style.charAt(0)
                    )}
                  </span>
                  <span className="avatar-setup__face-name">{avatar.style}</span>
                  <span className="avatar-setup__face-style-tag">{avatar.name}</span>
                </button>
              )
            })}
          </motion.div>
        </motion.section>

        <motion.section
          className="avatar-setup__section"
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={0.28}
        >
          <h2 className="avatar-setup__section-title">Upload Your Voice</h2>
          <p className="avatar-setup__hint">
            Record or upload 10–30 seconds of your natural speaking voice in a quiet room
          </p>

          <motion.div
            {...voiceDropzone.getRootProps()}
            className={`avatar-setup__upload avatar-setup__upload--voice${voiceDropzone.isDragActive ? ' avatar-setup__upload--active' : ''}`}
          >
            <input {...voiceDropzone.getInputProps()} />
            <span className="avatar-setup__upload-icon" aria-hidden="true">
              🎙️
            </span>
            <p className="avatar-setup__upload-label">
              {voiceDataUrl ? voiceFileName : 'Drop your voice sample here'}
            </p>
            <p className="avatar-setup__upload-sublabel">
              MP3, WAV, M4A, or WebM · max 5 MB
            </p>
          </motion.div>

          {voiceDataUrl && (
            <audio className="avatar-setup__audio-preview" src={voiceDataUrl} controls>
              <track kind="captions" />
            </audio>
          )}
        </motion.section>

        <motion.section
          className="avatar-setup__section"
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={0.34}
        >
          <h2 className="avatar-setup__section-title">Choose Your Voice Style</h2>
          <p className="avatar-setup__hint">
            {voiceDataUrl
              ? 'StandIn blends this tone with your uploaded voice'
              : 'Upload a voice sample first'}
          </p>
          <motion.div
            className="avatar-setup__voice-row"
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={0.38}
          >
            {VOICES.map((voice) => {
              const selected = voiceName === voice.name
              const disabled = !voiceDataUrl
              return (
                <button
                  key={voice.id}
                  type="button"
                  className={`avatar-setup__voice-card${selected ? ' avatar-setup__voice-card--selected' : ''}${disabled ? ' avatar-setup__voice-card--disabled' : ''}`}
                  onClick={() => !disabled && setVoiceName(voice.name)}
                  disabled={disabled}
                  aria-pressed={selected}
                >
                  <span className="avatar-setup__voice-name">{voice.name}</span>
                  <span className="avatar-setup__voice-desc">{voice.description}</span>
                </button>
              )
            })}
          </motion.div>
        </motion.section>

        {uploadError && (
          <p className="avatar-setup__error" role="alert">
            {uploadError}
          </p>
        )}

        <motion.div
          className="avatar-setup__actions"
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={0.46}
        >
          <button
            type="button"
            className="avatar-setup__save"
            onClick={handleSave}
            disabled={!canSave}
          >
            Save My Avatar
          </button>
        </motion.div>
      </main>
    </motion.div>
  )
}
