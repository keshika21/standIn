import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import setupRouter from './routes/setup.js'
import askRouter from './routes/ask.js'
import summaryRouter from './routes/summary.js'
import { getCaptions, getBotStatus } from './store/memory.js'

const PORT = Number(process.env.PORT) || 3001

const allowedOrigins = [
  'http://localhost:5173',
  process.env.FRONTEND_ORIGIN,
].filter(Boolean)

const app = express()
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true)
      } else {
        callback(null, false)
      }
    },
  }),
)
app.use(express.json({ limit: '12mb' }))

app.get('/', (_req, res) => {
  res.json({ status: 'StandIn backend running' })
})

app.get('/api/health', (_req, res) => {
  res.json({ ok: true })
})

app.use('/api/setup', setupRouter)
app.use('/api/ask', askRouter)
app.use('/api/summary', summaryRouter)

app.get('/api/captions', (_req, res) => {
  const botStatus = getBotStatus()
  res.json({
    captions: getCaptions(),
    botStatus,
    joined: botStatus === 'joined',
  })
})

app.listen(PORT, () => {
  console.log(`StandIn backend running on port ${PORT}`)
})
