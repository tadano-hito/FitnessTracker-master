// ════════════════════════════════════════════════════════════
//  Backend/routes/community.js
//  Register in server.js: app.use('/api/community', communityRoutes)
// ════════════════════════════════════════════════════════════

import express        from 'express'
import protect        from '../middleware/authMiddleware.js'
import User           from '../models/User.js'
import WaterIntake    from '../models/WaterIntake.js'
import Sleep          from '../models/Sleep.js'
import WorkoutSession from '../models/WorkoutSession.js'
import GoalModel      from '../models/GoalModel.js'

const router = express.Router()

// ── Helper: calculate streak from logs ──────────────────────
const calcStreak = (logs) => {
  if (!logs.length) return 0
  const today = new Date(); today.setHours(0,0,0,0)
  const dates = [...new Set(logs.map(l => {
    const d = new Date(l.createdAt || l.date); d.setHours(0,0,0,0); return d.getTime()
  }))].sort((a,b) => b-a)
  let streak = 0, current = today.getTime()
  for (const date of dates) {
    if (date === current || date === current - 86400000) { streak++; current = date - 86400000 }
    else break
  }
  return streak
}

// ── Helper: get badges based on stats ───────────────────────
const getBadges = ({ streak, workouts, goalsAchieved, daysActive }) => {
  const badges = []
  if (streak >= 7)         badges.push({ id: 'week_streak',    label: '7-Day Streak',     emoji: '🔥', color: '#f97316' })
  if (streak >= 30)        badges.push({ id: 'month_streak',   label: '30-Day Streak',    emoji: '⚡', color: '#facc15' })
  if (streak >= 100)       badges.push({ id: 'century_streak', label: '100-Day Streak',   emoji: '👑', color: '#a78bfa' })
  if (workouts >= 10)      badges.push({ id: 'active',         label: '10 Workouts',      emoji: '💪', color: '#4ade80' })
  if (workouts >= 50)      badges.push({ id: 'athlete',        label: '50 Workouts',      emoji: '🏋️', color: '#22d3ee' })
  if (goalsAchieved >= 1)  badges.push({ id: 'goal_getter',    label: 'Goal Getter',      emoji: '🎯', color: '#f59e0b' })
  if (goalsAchieved >= 5)  badges.push({ id: 'goal_master',    label: 'Goal Master',      emoji: '🏅', color: '#f87171' })
  if (daysActive >= 30)    badges.push({ id: 'consistent',     label: '30 Days Active',   emoji: '📅', color: '#60a5fa' })
  return badges
}

// ── GET /api/community/leaderboard ──────────────────────────
// Top 10 users by streak
router.get('/leaderboard', protect, async (req, res) => {
  try {
    const users = await User.find({}).select('name profilePicture gender createdAt').lean()

    const leaderboard = await Promise.all(users.map(async (u) => {
      const [waterLogs, sleepLogs, workouts, goals] = await Promise.all([
        WaterIntake.find({ user: u._id }).select('createdAt date').lean(),
        Sleep.find({ user: u._id }).select('createdAt date').lean(),
        WorkoutSession.find({ user: u._id }).select('createdAt').lean(),
        GoalModel.find({ user: u._id, achieved: true }).select('_id').lean(),
      ])

      const allLogs   = [...waterLogs, ...sleepLogs]
      const streak    = calcStreak(allLogs)
      const daysActive = new Set([
        ...waterLogs.map(l => new Date(l.createdAt || l.date).toDateString()),
        ...sleepLogs.map(l => new Date(l.createdAt || l.date).toDateString()),
        ...workouts.map(l => new Date(l.createdAt).toDateString()),
      ]).size

      return {
        _id:           u._id,
        name:          u.name,
        profilePicture:u.profilePicture,
        gender:        u.gender,
        createdAt:     u.createdAt,
        streak,
        workouts:      workouts.length,
        goalsAchieved: goals.length,
        daysActive,
        badges:        getBadges({ streak, workouts: workouts.length, goalsAchieved: goals.length, daysActive }),
      }
    }))

    // Sort by streak desc
    leaderboard.sort((a, b) => b.streak - a.streak)

    res.json({ data: leaderboard })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})

// ── GET /api/community/users ─────────────────────────────────
// All users with public stats (no personal details)
router.get('/users', protect, async (req, res) => {
  try {
    const { q, sort = 'streak' } = req.query
    const users = await User.find({}).select('name profilePicture gender createdAt').lean()

    let results = await Promise.all(users.map(async (u) => {
      const [waterLogs, sleepLogs, workouts, goals] = await Promise.all([
        WaterIntake.find({ user: u._id }).select('createdAt date').lean(),
        Sleep.find({ user: u._id }).select('createdAt date').lean(),
        WorkoutSession.find({ user: u._id }).select('createdAt').lean(),
        GoalModel.find({ user: u._id, achieved: true }).select('_id').lean(),
      ])

      const streak    = calcStreak([...waterLogs, ...sleepLogs])
      const daysActive = new Set([
        ...waterLogs.map(l => new Date(l.createdAt || l.date).toDateString()),
        ...sleepLogs.map(l => new Date(l.createdAt || l.date).toDateString()),
        ...workouts.map(l => new Date(l.createdAt).toDateString()),
      ]).size

      return {
        _id:           u._id,
        name:          u.name,
        profilePicture:u.profilePicture,
        gender:        u.gender,
        createdAt:     u.createdAt,
        streak,
        workouts:      workouts.length,
        goalsAchieved: goals.length,
        daysActive,
        badges:        getBadges({ streak, workouts: workouts.length, goalsAchieved: goals.length, daysActive }),
      }
    }))

    // Search
    if (q?.trim()) {
      const query = q.trim().toLowerCase()
      results = results.filter(u => u.name?.toLowerCase().includes(query))
    }

    // Sort
    if (sort === 'streak')   results.sort((a,b) => b.streak    - a.streak)
    if (sort === 'workouts') results.sort((a,b) => b.workouts  - a.workouts)
    if (sort === 'goals')    results.sort((a,b) => b.goalsAchieved - a.goalsAchieved)
    if (sort === 'active')   results.sort((a,b) => b.daysActive - a.daysActive)
    if (sort === 'name')     results.sort((a,b) => (a.name||'').localeCompare(b.name||''))
    if (sort === 'newest')   results.sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt))

    res.json({ data: results })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})

// ── POST /api/community/follow/:id ───────────────────────────
router.post('/follow/:id', protect, async (req, res) => {
  try {
    if (req.params.id === req.user.id)
      return res.status(400).json({ message: "Can't follow yourself" })

    const [me, target] = await Promise.all([
      User.findById(req.user.id),
      User.findById(req.params.id),
    ])
    if (!target) return res.status(404).json({ message: 'User not found' })

    const alreadyFollowing = me.following?.includes(req.params.id)

    if (alreadyFollowing) {
      me.following     = me.following.filter(id => id.toString() !== req.params.id)
      target.followers = target.followers?.filter(id => id.toString() !== req.user.id) || []
    } else {
      if (!me.following) me.following = []
      if (!target.followers) target.followers = []
      me.following.push(req.params.id)
      target.followers.push(req.user.id)
    }

    await Promise.all([me.save(), target.save()])
    res.json({ following: !alreadyFollowing, followersCount: target.followers.length })
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

// ── GET /api/community/following ────────────────────────────
router.get('/following', protect, async (req, res) => {
  try {
    const me = await User.findById(req.user.id).select('following').lean()
    res.json({ following: me.following || [] })
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

export default router