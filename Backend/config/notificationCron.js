// Backend/config/notificationCron.js
// Runs daily at 9:00 AM PKT — creates in-app notifications for each user
// Add to server.js: import { startNotificationCron } from './config/notificationCron.js'
//                   startNotificationCron()

import cron           from 'node-cron'
import User           from '../models/User.js'
import Notification   from '../models/Notification.js'
import Sleep          from '../models/Sleep.js'
import WaterIntake    from '../models/WaterIntake.js'
import WorkoutSession from '../models/WorkoutSession.js'
import Nutrition      from '../models/Nutrition.js'
import Goal           from '../models/GoalModel.js'

// ── Helper: start of today ───────────────────────────────────
const todayStart = () => {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  return d
}

// ── Helper: start of this week ───────────────────────────────
const weekStart = () => {
  const d = new Date()
  d.setDate(d.getDate() - 7)
  d.setHours(0, 0, 0, 0)
  return d
}

// ── Create notification (avoid duplicates same day) ──────────
const createNotif = async (userId, message, type) => {
  const today = todayStart()
  const exists = await Notification.findOne({
    user: userId,
    message,
    createdAt: { $gte: today },
  })
  if (!exists) {
    await Notification.create({ user: userId, message, type })
  }
}

// ── Check and create notifications for one user ──────────────
const checkUser = async (user) => {
  const today = todayStart()
  const week  = weekStart()

  const [waterToday, sleepToday, workoutThisWeek, nutritionToday, activeGoals] = await Promise.all([
    WaterIntake.findOne({ user: user._id, date: { $gte: today } }),
    Sleep.findOne({ user: user._id, date: { $gte: today } }),
    WorkoutSession.find({ user: user._id, createdAt: { $gte: week } }),
    Nutrition.findOne({ user: user._id, date: { $gte: today } }),
    Goal.find({ user: user._id, achieved: false }),
  ])

  // 💧 Water not logged today
  if (!waterToday) {
    await createNotif(user._id, "💧 You haven't logged your water today. Stay hydrated!", 'water')
  }

  // 😴 Sleep not logged
  if (!sleepToday) {
    await createNotif(user._id, "😴 Don't forget to log your sleep from last night.", 'sleep')
  }

  // 🏋️ No workout this week
  if (workoutThisWeek.length === 0) {
    await createNotif(user._id, "🏋️ No workouts logged this week. Time to get moving!", 'workout')
  } else if (workoutThisWeek.length < 3) {
    await createNotif(
      user._id,
      `🏋️ You've done ${workoutThisWeek.length} workout(s) this week. Aim for 3+ sessions!`,
      'workout'
    )
  }

  // 🥗 Nutrition not logged today
  if (!nutritionToday) {
    await createNotif(user._id, "🥗 You haven't logged any meals today. Track your nutrition!", 'nutrition')
  }

  // 🎯 Goals close to completion
  for (const goal of activeGoals) {
    if (goal.progress >= 80 && goal.progress < 100) {
      await createNotif(
        user._id,
        `🎯 You're ${Math.round(goal.progress)}% done with your goal "${goal.title}"! Keep pushing!`,
        'goal'
      )
    }
  }

  // 🔥 Streak reminder (if user hasn't logged anything today)
  if (!waterToday && !sleepToday && !nutritionToday) {
    await createNotif(
      user._id,
      '🔥 Your streak is at risk! Log at least one activity today to keep it going.',
      'streak'
    )
  }
}

// ── Main cron — every day at 9:00 AM PKT ────────────────────
export const startNotificationCron = () => {
  cron.schedule('0 9 * * *', async () => {
    console.log('🔔 Running notification cron job...')
    try {
      const users = await User.find({}).select('_id name')
      for (const user of users) {
        await checkUser(user)
      }
      console.log(`✅ Notifications created for ${users.length} users.`)
    } catch (err) {
      console.error('❌ Notification cron error:', err.message)
    }
  }, {
    timezone: 'Asia/Karachi'
  })

  console.log('⏰ Notification cron scheduled (daily 9AM PKT)')
}

// ── Manual trigger for testing ───────────────────────────────
export const triggerNotificationsForUser = checkUser