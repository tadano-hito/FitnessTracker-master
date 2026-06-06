// ════════════════════════════════════════════════════════════
//  Backend/config/weeklyEmail.js
//  Weekly summary email — runs every Monday at 8:00 AM
//  Requires: node-cron, nodemailer (already installed)
// ════════════════════════════════════════════════════════════

import cron        from 'node-cron'
import nodemailer  from 'nodemailer'
import User        from '../models/User.js'
import Sleep       from '../models/Sleep.js'
import WaterIntake from '../models/WaterIntake.js'
import BloodPressure from '../models/BloodPressure.js'
import WorkoutSession from '../models/WorkoutSession.js'
import Nutrition   from '../models/Nutrition.js'

// ── Mailer (reuses your existing .env credentials) ──────────
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
})

// ── Helper: get date 7 days ago ──────────────────────────────
const sevenDaysAgo = () => {
  const d = new Date()
  d.setDate(d.getDate() - 7)
  d.setHours(0, 0, 0, 0)
  return d
}

// ── Build the HTML email ─────────────────────────────────────
const buildEmailHTML = (user, stats) => {
  const {
    avgWater, avgSleep, workoutCount,
    avgCalories, avgProtein, bpReadings,
  } = stats

  const scoreItems = [
    avgWater >= 2000 ? 25 : Math.round((avgWater / 2000) * 25),
    avgSleep >= 7    ? 25 : Math.round((avgSleep / 7)    * 25),
    workoutCount >= 3 ? 25 : Math.round((workoutCount / 3) * 25),
    avgCalories > 0  ? 25 : 0,
  ]
  const healthScore = scoreItems.reduce((a, b) => a + b, 0)

  const scoreColor = healthScore >= 75 ? '#4ade80'
                   : healthScore >= 50 ? '#facc15'
                   : '#f87171'

  const scoreLabel = healthScore >= 75 ? 'Great Week! 🎉'
                   : healthScore >= 50 ? 'Keep Going 💪'
                   : 'Needs Improvement 📈'

  const latestBP = bpReadings[0]
    ? `${bpReadings[0].systolic}/${bpReadings[0].diastolic} mmHg`
    : 'Not logged'

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>PulseFit Weekly Summary</title>
</head>
<body style="margin:0;padding:0;background:#0a0a0a;font-family:'Segoe UI',Arial,sans-serif;color:#ffffff;">

  <table width="100%" cellpadding="0" cellspacing="0" style="background:#0a0a0a;padding:40px 20px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;">

          <!-- HEADER -->
          <tr>
            <td style="background:linear-gradient(135deg,#0d0d0d,#1a1a2e);border:1px solid rgba(255,255,255,0.08);border-radius:16px 16px 0 0;padding:32px 40px;text-align:center;">
              <h1 style="margin:0;font-size:28px;font-weight:900;letter-spacing:2px;color:#ffffff;">
                PULSE<span style="color:#4ade80;">FIT</span>
              </h1>
              <p style="margin:8px 0 0;color:#6b7280;font-size:13px;letter-spacing:1px;text-transform:uppercase;">
                Weekly Health Summary
              </p>
            </td>
          </tr>

          <!-- GREETING -->
          <tr>
            <td style="background:#111111;border-left:1px solid rgba(255,255,255,0.08);border-right:1px solid rgba(255,255,255,0.08);padding:32px 40px;">
              <p style="margin:0 0 4px;color:#6b7280;font-size:12px;text-transform:uppercase;letter-spacing:1px;">Good Morning,</p>
              <h2 style="margin:0 0 8px;font-size:24px;font-weight:900;color:#ffffff;">${user.name} 💪</h2>
              <p style="margin:0;color:#6b7280;font-size:14px;">
                Here's your health recap for the past 7 days.
              </p>
            </td>
          </tr>

          <!-- HEALTH SCORE -->
          <tr>
            <td style="background:#111111;border-left:1px solid rgba(255,255,255,0.08);border-right:1px solid rgba(255,255,255,0.08);padding:0 40px 24px;">
              <div style="background:#1a1a1a;border:1px solid rgba(255,255,255,0.08);border-radius:12px;padding:24px;">
                <p style="margin:0 0 8px;color:#6b7280;font-size:11px;text-transform:uppercase;letter-spacing:1px;">Weekly Health Score</p>
                <table width="100%" cellpadding="0" cellspacing="0" style="margin-top:8px;">
  <tr>
    <td style="vertical-align:middle;">
      <span style="font-size:42px;font-weight:900;color:${scoreColor};">${healthScore}</span>
      <span style="font-size:14px;color:#6b7280;margin-left:6px;">/ 100</span>
    </td>
    <td align="right" style="vertical-align:middle;">
      <span style="display:inline-block;background:${scoreColor}18;color:${scoreColor};border:1px solid ${scoreColor}40;padding:6px 14px;border-radius:20px;font-size:13px;font-weight:700;">
        ${scoreLabel}
      </span>
    </td>
  </tr>
</table>

                <!-- Progress bar -->
                <div style="background:rgba(255,255,255,0.08);border-radius:99px;height:8px;margin-top:12px;overflow:hidden;">
                  <div style="height:100%;width:${healthScore}%;background:linear-gradient(90deg,#4ade80,#22d3ee);border-radius:99px;"></div>
                </div>
                <p style="margin:8px 0 0;color:#6b7280;font-size:12px;">out of 100 points</p>
              </div>
            </td>
          </tr>

          <!-- STATS GRID -->
          <tr>
            <td style="background:#111111;border-left:1px solid rgba(255,255,255,0.08);border-right:1px solid rgba(255,255,255,0.08);padding:0 40px 24px;">
              <p style="margin:0 0 12px;color:#6b7280;font-size:11px;text-transform:uppercase;letter-spacing:1px;">This Week's Stats</p>
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <!-- Water -->
                  <td width="48%" style="background:#1a1a1a;border:1px solid rgba(255,255,255,0.08);border-radius:12px;padding:18px;vertical-align:top;">
                    <p style="margin:0 0 4px;font-size:11px;color:#6b7280;text-transform:uppercase;letter-spacing:1px;">💧 Avg Water</p>
                    <p style="margin:0;font-size:26px;font-weight:900;color:#22d3ee;">${(avgWater / 1000).toFixed(1)}<span style="font-size:14px;font-weight:400;color:#6b7280;"> L/day</span></p>
                    <p style="margin:4px 0 0;font-size:11px;color:${avgWater >= 2000 ? '#4ade80' : '#f87171'};">
                      ${avgWater >= 2000 ? '✓ Goal met' : '✗ Goal: 2L/day'}
                    </p>
                  </td>
                  <td width="4%"></td>
                  <!-- Sleep -->
                  <td width="48%" style="background:#1a1a1a;border:1px solid rgba(255,255,255,0.08);border-radius:12px;padding:18px;vertical-align:top;">
                    <p style="margin:0 0 4px;font-size:11px;color:#6b7280;text-transform:uppercase;letter-spacing:1px;">😴 Avg Sleep</p>
                    <p style="margin:0;font-size:26px;font-weight:900;color:#a78bfa;">${avgSleep.toFixed(1)}<span style="font-size:14px;font-weight:400;color:#6b7280;"> hrs/night</span></p>
                    <p style="margin:4px 0 0;font-size:11px;color:${avgSleep >= 7 ? '#4ade80' : '#facc15'};">
                      ${avgSleep >= 7 ? '✓ Well rested' : '⚠ Aim for 7+ hrs'}
                    </p>
                  </td>
                </tr>
                <tr><td colspan="3" style="height:12px;"></td></tr>
                <tr>
                  <!-- Workouts -->
                  <td width="48%" style="background:#1a1a1a;border:1px solid rgba(255,255,255,0.08);border-radius:12px;padding:18px;vertical-align:top;">
                    <p style="margin:0 0 4px;font-size:11px;color:#6b7280;text-transform:uppercase;letter-spacing:1px;">🏋️ Workouts</p>
                    <p style="margin:0;font-size:26px;font-weight:900;color:#4ade80;">${workoutCount}<span style="font-size:14px;font-weight:400;color:#6b7280;"> sessions</span></p>
                    <p style="margin:4px 0 0;font-size:11px;color:${workoutCount >= 3 ? '#4ade80' : '#facc15'};">
                      ${workoutCount >= 3 ? '✓ Active week!' : '⚠ Try for 3+ sessions'}
                    </p>
                  </td>
                  <td width="4%"></td>
                  <!-- Nutrition -->
                  <td width="48%" style="background:#1a1a1a;border:1px solid rgba(255,255,255,0.08);border-radius:12px;padding:18px;vertical-align:top;">
                    <p style="margin:0 0 4px;font-size:11px;color:#6b7280;text-transform:uppercase;letter-spacing:1px;">🥗 Avg Calories</p>
                    <p style="margin:0;font-size:26px;font-weight:900;color:#f59e0b;">${Math.round(avgCalories)}<span style="font-size:14px;font-weight:400;color:#6b7280;"> kcal/day</span></p>
                    <p style="margin:4px 0 0;font-size:11px;color:#6b7280;">Protein: ${Math.round(avgProtein)}g avg</p>
                  </td>
                </tr>
                <tr><td colspan="3" style="height:12px;"></td></tr>
                <!-- BP full width -->
                <tr>
                  <td colspan="3" style="background:#1a1a1a;border:1px solid rgba(255,255,255,0.08);border-radius:12px;padding:18px;">
                    <p style="margin:0 0 4px;font-size:11px;color:#6b7280;text-transform:uppercase;letter-spacing:1px;">🩺 Latest Blood Pressure</p>
                    <p style="margin:0;font-size:26px;font-weight:900;color:#f43f5e;">${latestBP}</p>
                    <p style="margin:4px 0 0;font-size:11px;color:#6b7280;">
                      ${bpReadings.length} reading(s) this week
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- TIP OF THE WEEK -->
          <tr>
            <td style="background:#111111;border-left:1px solid rgba(255,255,255,0.08);border-right:1px solid rgba(255,255,255,0.08);padding:0 40px 24px;">
              <div style="background:rgba(74,222,128,0.05);border:1px solid rgba(74,222,128,0.2);border-radius:12px;padding:20px;">
                <p style="margin:0 0 6px;color:#4ade80;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:1px;">💡 Tip of the Week</p>
                <p style="margin:0;color:#d1d5db;font-size:14px;line-height:1.6;">
                  ${getTip(healthScore)}
                </p>
              </div>
            </td>
          </tr>

          <!-- CTA BUTTON -->
          <tr>
            <td style="background:#111111;border-left:1px solid rgba(255,255,255,0.08);border-right:1px solid rgba(255,255,255,0.08);padding:0 40px 32px;text-align:center;">
              <a href="http://localhost:5173/dashboard"
                style="display:inline-block;background:#4ade80;color:#000000;font-weight:900;font-size:14px;text-decoration:none;padding:14px 36px;border-radius:12px;letter-spacing:1px;text-transform:uppercase;">
                View Full Dashboard →
              </a>
            </td>
          </tr>

          <!-- FOOTER -->
          <tr>
            <td style="background:#0d0d0d;border:1px solid rgba(255,255,255,0.08);border-radius:0 0 16px 16px;padding:24px 40px;text-align:center;">
              <p style="margin:0 0 4px;color:#374151;font-size:12px;">
                You're receiving this because you enabled weekly summaries in PulseFit.
              </p>
              <p style="margin:0;color:#374151;font-size:12px;">
                To unsubscribe, go to Profile → Settings → Weekly Email.
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>

</body>
</html>
  `
}

// ── Tip based on score ───────────────────────────────────────
const getTip = (score) => {
  if (score >= 75) return "You're crushing it! Consistency is the key to long-term results. Keep logging daily and stay hydrated — you're building great habits."
  if (score >= 50) return "You're making progress! Try to hit your water goal every day this week. Even small improvements in sleep can boost your energy significantly."
  return "Every journey starts with a single step. Try logging at least one workout and hitting your water goal this week. Small wins build big results!"
}

// ── Fetch weekly stats for one user ─────────────────────────
const fetchUserStats = async (userId) => {
  const since = sevenDaysAgo()

  const [waterLogs, sleepLogs, bpLogs, workouts, nutritionLogs] = await Promise.all([
    WaterIntake.find({ user: userId, date: { $gte: since } }),
    Sleep.find({ user: userId, date: { $gte: since } }),
    BloodPressure.find({ user: userId, date: { $gte: since } }).sort({ date: -1 }),
    WorkoutSession.find({ user: userId, createdAt: { $gte: since } }),
    Nutrition.find({ user: userId, date: { $gte: since } }),
  ])

  const avgWater = waterLogs.length
    ? waterLogs.reduce((s, l) => s + (l.amount || 0), 0) / waterLogs.length
    : 0

  const avgSleep = sleepLogs.length
    ? sleepLogs.reduce((s, l) => s + (l.duration || 0), 0) / sleepLogs.length
    : 0

  const avgCalories = nutritionLogs.length
    ? nutritionLogs.reduce((s, l) => s + (l.totalCalories || 0), 0) / nutritionLogs.length
    : 0

  const avgProtein = nutritionLogs.length
    ? nutritionLogs.reduce((s, l) => s + (l.totalProtein || 0), 0) / nutritionLogs.length
    : 0

  return {
    avgWater,
    avgSleep,
    workoutCount: workouts.length,
    avgCalories,
    avgProtein,
    bpReadings: bpLogs.slice(0, 3),
  }
}

// ── Send email to one user ───────────────────────────────────
const sendWeeklySummary = async (user) => {
  try {
    const stats = await fetchUserStats(user._id)
    const html  = buildEmailHTML(user, stats)

    await transporter.sendMail({
      from:    `"PulseFit" <${process.env.EMAIL_USER}>`,
      to:      user.email,
      subject: `💪 Your PulseFit Weekly Summary — ${new Date().toLocaleDateString('en-PK', { weekday: 'long', day: 'numeric', month: 'long' })}`,
      html,
    })

    console.log(`✅ Weekly email sent to ${user.email}`)
  } catch (err) {
    console.error(`❌ Failed to send weekly email to ${user.email}:`, err.message)
  }
}

// ── Main cron job — every Monday at 8:00 AM ──────────────────
export const startWeeklyEmailCron = () => {
  // '0 8 * * 1' = 8:00 AM every Monday
  cron.schedule('0 8 * * 1', async () => {
    console.log('📧 Running weekly email cron job...')
    try {
      // Only send to users who have opted in
      const users = await User.find({ weeklyEmailEnabled: true }).select('name email')
      console.log(`📬 Sending to ${users.length} users...`)
      for (const user of users) {
        await sendWeeklySummary(user)
      }
      console.log('✅ Weekly email cron complete.')
    } catch (err) {
      console.error('❌ Cron job error:', err.message)
    }
  }, {
    timezone: 'Asia/Karachi'
  })

  console.log('⏰ Weekly email cron job scheduled (Monday 8AM PKT)')
}

// ── Manual trigger (for testing) ────────────────────────────
export const sendWeeklySummaryToUser = sendWeeklySummary