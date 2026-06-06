import express from 'express'
import Feedback from '../models/Feedback.js'

const router = express.Router()

router.post('/', async (req, res) => {
  try {
    const { username, email, category, rating, message } = req.body
    if (!message?.trim()) return res.status(400).json({ error: 'Message is required.' })
    if (!rating || rating < 1 || rating > 5) return res.status(400).json({ error: 'Rating must be 1-5.' })
    const feedback = new Feedback({ username, email, category, rating, message })
    const saved = await feedback.save()
    return res.status(201).json({ success: true, data: saved })
  } catch (err) {
    console.error('Feedback save error:', err)
    return res.status(500).json({ error: 'Server error.' })
  }
})

router.get('/', async (req, res) => {
  try {
    const feedbacks = await Feedback.find().sort({ createdAt: -1 })
    return res.json({ success: true, count: feedbacks.length, data: feedbacks })
  } catch (err) {
    return res.status(500).json({ error: 'Server error.' })
  }
})

export default router