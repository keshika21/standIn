const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001'
export async function apiFetch(path, options = {}) {
  try {
    const res = await fetch(`${BASE_URL}${path}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    })

    if (!res.ok) {
      console.warn(`API ${path} responded with ${res.status}`)
      return { ok: false, data: null }
    }

    const contentType = res.headers.get('content-type')
    if (contentType?.includes('application/json')) {
      const data = await res.json()
      return { ok: true, data }
    }

    const text = await res.text()
    return { ok: true, data: text }
  } catch (err) {
    console.warn(`API ${path} failed:`, err.message)
    return { ok: false, data: null }
  }
}

export function postSetup(formData) {
  return apiFetch('/api/setup', {
    method: 'POST',
    body: JSON.stringify(formData),
  })
}

export function postAsk(payload) {
  return apiFetch('/api/ask', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function getSummary() {
  return apiFetch('/api/summary')
}

export function getCaptions() {
  return apiFetch('/api/captions')
}
