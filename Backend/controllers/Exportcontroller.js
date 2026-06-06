import Workout from '../models/Workout.js'
import WaterIntake from '../models/WaterIntake.js'
import Sleep from '../models/Sleep.js'
import Nutrition from '../models/Nutrition.js'
import Goal from '../models/GoalModel.js'
import BloodPressure from '../models/BloodPressure.js'
import User from '../models/User.js'

export const getExportData = async (req, res) => {
  try {
    // ── Get user ID from token ──────────────────────────────
    // Works with both common middleware patterns:
    // req.user._id  OR  req.user.id  OR  req.userId
    const userId = req.user?._id || req.user?.id || req.userId

    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized: no user ID in token' })
    }

    const now = new Date()
    const sevenDaysAgo = new Date(now)
    sevenDaysAgo.setDate(now.getDate() - 7)

    const todayStart = new Date(now)
    todayStart.setHours(0, 0, 0, 0)
    const todayEnd = new Date(now)
    todayEnd.setHours(23, 59, 59, 999)

    // ── User profile ────────────────────────────────────────
    const user = await User.findById(userId).select('-password')

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found in database' })
    }

    // ── Workouts — last 10 ──────────────────────────────────
    const workouts = await Workout.find({ user: userId })
      .sort({ date: -1 })
      .limit(10)
      .lean()

    // ── Water intake — last 7 days ──────────────────────────
    const water = await WaterIntake.find({
      user: userId,
      date: { $gte: sevenDaysAgo }
    }).sort({ date: -1 }).lean()

    // ── Sleep — last 7 days ─────────────────────────────────
    const sleep = await Sleep.find({
      user: userId,
      date: { $gte: sevenDaysAgo }
    }).sort({ date: -1 }).lean()

    // ── Nutrition — today ───────────────────────────────────
    const nutrition = await Nutrition.find({
      user: userId,
      date: { $gte: todayStart, $lte: todayEnd }
    }).lean()

    // ── Goals ───────────────────────────────────────────────
    const goals = await Goal.find({ user: userId }).lean()

    // ── Blood Pressure — last 7 days ────────────────────────
    const bloodPressure = await BloodPressure.find({
      user: userId,
      date: { $gte: sevenDaysAgo }
    }).sort({ date: -1 }).lean()

    // ── Summary calculations ────────────────────────────────
    const todayWater = water
      .filter(w => new Date(w.date) >= todayStart)
      .reduce((sum, w) => sum + w.amount, 0)

    const todayCalories = nutrition.reduce((sum, n) => sum + (n.totalCalories || 0), 0)
    const todayProtein  = nutrition.reduce((sum, n) => sum + (n.totalProtein  || 0), 0)
    const todayCarbs    = nutrition.reduce((sum, n) => sum + (n.totalCarbs    || 0), 0)
    const todayFats     = nutrition.reduce((sum, n) => sum + (n.totalFats     || 0), 0)

    const avgSleep = sleep.length
      ? (sleep.reduce((sum, s) => sum + s.hoursSlept, 0) / sleep.length).toFixed(1)
      : 0

    const workoutsThisMonth = await Workout.countDocuments({
      user: userId,
      date: { $gte: new Date(now.getFullYear(), now.getMonth(), 1) }
    })

    // ── Response ────────────────────────────────────────────
    res.json({
      success: true,
      data: {
        user: {
          name:   user.name   || 'N/A',
          email:  user.email  || 'N/A',
          weight: user.weight || null,
          height: user.height || null,
          age:    user.age    || null,
          gender: user.gender || null,
        },
        summary: {
          todayWaterMl:        todayWater,
          todayCalories,
          todayProtein,
          todayCarbs,
          todayFats,
          avgSleepHrs:         parseFloat(avgSleep),
          workoutsThisMonth,
          currentWeight:       user.weight || null,
        },
        workouts,
        water,
        sleep,
        nutrition,
        goals,
        bloodPressure,
      }
    })

  } catch (err) {
    console.error('Export error:', err)
    res.status(500).json({ success: false, message: err.message || 'Failed to fetch export data' })
  }
}