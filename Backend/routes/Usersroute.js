// routes/users.js  — ya jahan bhi aapke auth routes hain wahan add karo

const express = require('express')
const router  = express.Router()
const User    = require('../models/User') // apna User model path adjust karo
const auth    = require('../middleware/auth') // apna auth middleware path adjust karo

// GET /api/auth/users  — saare users fetch karo (authenticated)
router.get('/users', auth, async (req, res) => {
  try {
    // Password aur sensitive fields exclude karo
    const users = await User.find({})
      .select('-password -__v')
      .sort({ createdAt: -1 })

    res.json({ users, total: users.length })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})

module.exports = router

// ─────────────────────────────────────────────────────────────
// AGAR aapka User model mein 'goal' field nahi hai to
// models/User.js mein yeh add karo:
//
// goal: {
//   type: String,
//   enum: ['lose', 'maintain', 'gain'],
//   default: 'maintain'
// }
// ─────────────────────────────────────────────────────────────