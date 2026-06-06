import express      from 'express'
import protect      from '../middleware/authMiddleware.js'
import Notification from '../models/Notification.js'
import User         from '../models/User.js'
import { triggerNotificationsForUser } from '../config/notificationCron.js'

const router = express.Router()

// ── GET all notifications ────────────────────────────────────
router.get('/', protect, async (req, res) => {
  try {
    const notifications = await Notification.find({ user: req.user.id })
      .sort({ createdAt: -1 })
      .limit(50)
    res.json({ data: notifications })
  } catch { res.status(500).json({ message: 'Server error' }) }
})

// ── GET unread count ─────────────────────────────────────────
router.get('/unread-count', protect, async (req, res) => {
  try {
    const count = await Notification.countDocuments({ user: req.user.id, read: false })
    res.json({ count })
  } catch { res.status(500).json({ message: 'Server error' }) }
})

// ── POST trigger notifications on app open ───────────────────
// Called by AuthContext on every app load
// Only creates new ones if none exist in last 30 minutes
router.post('/trigger', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
    const thirtyMinsAgo = new Date(Date.now() - 30 * 60 * 1000)

    const recentNotif = await Notification.findOne({
      user: req.user.id,
      createdAt: { $gte: thirtyMinsAgo }
    })

    if (!recentNotif) {
      await triggerNotificationsForUser(user)
    }

    res.json({ success: true })
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

// ── PUT mark one as read ─────────────────────────────────────
router.put('/:id/read', protect, async (req, res) => {
  try {
    await Notification.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      { read: true }
    )
    res.json({ success: true })
  } catch { res.status(500).json({ message: 'Server error' }) }
})

// ── PUT mark all as read ─────────────────────────────────────
router.put('/read-all', protect, async (req, res) => {
  try {
    await Notification.updateMany({ user: req.user.id, read: false }, { read: true })
    res.json({ success: true })
  } catch { res.status(500).json({ message: 'Server error' }) }
})

// ── DELETE one ───────────────────────────────────────────────
router.delete('/:id', protect, async (req, res) => {
  try {
    await Notification.findOneAndDelete({ _id: req.params.id, user: req.user.id })
    res.json({ success: true })
  } catch { res.status(500).json({ message: 'Server error' }) }
})

// ── DELETE all ───────────────────────────────────────────────
router.delete('/clear-all', protect, async (req, res) => {
  try {
    await Notification.deleteMany({ user: req.user.id })
    res.json({ success: true })
  } catch { res.status(500).json({ message: 'Server error' }) }
})

export default router