// ════════════════════════════════════════════════════════════
//  Backend/routes/weeklyEmail.js
//  Add to server.js: import weeklyEmailRoutes from './routes/weeklyEmail.js'
//                    app.use('/api/email', weeklyEmailRoutes)
// ════════════════════════════════════════════════════════════

import express  from 'express'
import User     from '../models/User.js'
import protect from '../middleware/authMiddleware.js'
import { sendWeeklySummaryToUser } from '../config/weeklyEmail.js'

const router = express.Router()

// ── Toggle weekly email on/off ───────────────────────────────
// PUT /api/email/weekly-toggle
router.put('/weekly-toggle', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
    user.weeklyEmailEnabled = !user.weeklyEmailEnabled
    await user.save()
    res.json({
      success: true,
      weeklyEmailEnabled: user.weeklyEmailEnabled,
      message: user.weeklyEmailEnabled
        ? 'Weekly summary emails enabled'
        : 'Weekly summary emails disabled',
    })
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

// ── Manually send test email (for testing only) ──────────────
// POST /api/email/weekly-test
router.post('/weekly-test', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('name email')
    await sendWeeklySummaryToUser(user)
    res.json({ success: true, message: `Test email sent to ${user.email}` })
  } catch (err) {
    res.status(500).json({ message: 'Failed to send test email' })
  }
})

export default router