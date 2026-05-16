import axios from 'axios'

const BEY_BASE = 'https://api.bey.dev/v1'

/**
 * Best-effort audio/session URL from Beyond Presence.
 * Bey has no simple text→audio REST endpoint; we verify the key and return
 * a managed-agent call URL when BEY_AGENT_ID is set, otherwise null.
 */
export async function synthesizeSpeech(text, options = {}) {
  const apiKey = process.env.BEYOND_PRESENCE_API_KEY?.trim()
  if (!apiKey || !text?.trim()) return null

  const headers = { 'x-api-key': apiKey, 'Content-Type': 'application/json' }
  const agentId = process.env.BEY_AGENT_ID?.trim()

  try {
    if (agentId) {
      const { data } = await axios.post(
        `${BEY_BASE}/calls`,
        {
          agent_id: agentId,
          tags: { source: 'standin', text_preview: text.slice(0, 80) },
          livekit_username: options.userName || 'StandIn',
        },
        { headers, timeout: 15000 },
      )
      return data?.livekit_url ?? data?.url ?? null
    }

    await axios.get(`${BEY_BASE}/avatars`, {
      headers,
      params: { limit: 1 },
      timeout: 5000,
    })
    return null
  } catch (err) {
    console.warn('[Beyond Presence]', err.response?.status ?? err.message)
    return null
  }
}
