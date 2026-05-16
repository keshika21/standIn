import { GoogleGenerativeAI } from '@google/generative-ai'

const SENTENCE_LIMIT =
  'Keep answers concise and confident. Maximum 3 sentences per answer.'

export function hasGeminiKey() {
  return Boolean(process.env.GEMINI_API_KEY?.trim())
}

function getModel() {
  const apiKey = process.env.GEMINI_API_KEY?.trim()
  if (!apiKey) return null

  const genAI = new GoogleGenerativeAI(apiKey)
  return genAI.getGenerativeModel({
    model: process.env.GEMINI_MODEL?.trim() || 'gemini-2.0-flash',
  })
}

function historyToGemini(history) {
  return (history ?? []).map((entry) => ({
    role: entry.role === 'standin' ? 'model' : 'user',
    parts: [{ text: entry.content ?? '' }],
  }))
}

export async function generateAnswer({ systemPrompt, history, question }) {
  const model = getModel()
  if (!model) {
    throw new Error('GEMINI_API_KEY is not configured')
  }

  const fullSystem = `${systemPrompt}\n\n${SENTENCE_LIMIT}`
  const chat = model.startChat({
    history: historyToGemini(history),
    systemInstruction: fullSystem,
  })

  const result = await chat.sendMessage(question)
  const text = result.response?.text?.()
  if (!text?.trim()) {
    throw new Error('Empty response from Gemini')
  }
  return text.trim()
}

export async function generateMeetingSummary(transcriptText) {
  const model = getModel()
  if (!model) {
    throw new Error('GEMINI_API_KEY is not configured')
  }

  const prompt = `Here is a meeting transcript. Please summarize it.
Return ONLY a JSON object with no extra text:
{
  "key_points": [array of 3 to 5 short bullet points],
  "topics": [array of main topics discussed]
}

Transcript:
${transcriptText}`

  const result = await model.generateContent(prompt)
  const text = result.response?.text?.()?.trim() ?? ''
  return parseSummaryJson(text)
}

export function parseSummaryJson(text) {
  const cleaned = text
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim()

  try {
    const parsed = JSON.parse(cleaned)
    return {
      key_points: Array.isArray(parsed.key_points) ? parsed.key_points : [],
      topics: Array.isArray(parsed.topics) ? parsed.topics : [],
    }
  } catch {
    const match = cleaned.match(/\{[\s\S]*\}/)
    if (match) {
      try {
        const parsed = JSON.parse(match[0])
        return {
          key_points: Array.isArray(parsed.key_points) ? parsed.key_points : [],
          topics: Array.isArray(parsed.topics) ? parsed.topics : [],
        }
      } catch {
        return { key_points: [], topics: [] }
      }
    }
    return { key_points: [], topics: [] }
  }
}
