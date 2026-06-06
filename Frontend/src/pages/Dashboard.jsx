import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import {
  Droplet, Moon, HeartPulse, Flame, Plus, Zap,
  TrendingUp, Activity, Target, Dumbbell, Apple,
  ChevronRight, Sun, Sunset, Star, Award, ArrowUpRight,
  MessageSquare, X, Smile, CheckCircle
} from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  LineChart, Line, CartesianGrid, Area, AreaChart
} from 'recharts'

// ─── Helpers ────────────────────────────────────────────────
const getSleepColor  = h => h >= 7 ? '#4ade80' : h >= 6 ? '#facc15' : '#f87171'
const getScoreColor  = s => s >= 80 ? '#4ade80' : s >= 60 ? '#facc15' : s >= 40 ? '#fb923c' : '#f87171'
const getScoreLabel  = s => s >= 80 ? 'Excellent' : s >= 60 ? 'Good' : s >= 40 ? 'Fair' : 'Poor'

const getBPStatus = (s, d) => {
  if (s < 120 && d < 80) return { label: 'Normal',       color: '#4ade80' }
  if (s < 130 && d < 80) return { label: 'Elevated',     color: '#facc15' }
  if (s < 140 || d < 90) return { label: 'High Stage 1', color: '#fb923c' }
  return                        { label: 'High Stage 2', color: '#f87171' }
}

const getGreeting = () => {
  const h = new Date().getHours()
  if (h < 12) return { text: 'Good Morning',   Icon: Sun    }
  if (h < 17) return { text: 'Good Afternoon', Icon: Sun    }
  if (h < 21) return { text: 'Good Evening',   Icon: Sunset }
  return             { text: 'Good Night',      Icon: Moon   }
}

const calculateStreak = logs => {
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

const calculateHealthScore = (waterTotal, waterGoal, lastSleep, lastBP) => {
  let score = 0
  score += Math.min((waterTotal / waterGoal) * 33, 33)
  if (lastSleep) {
    const h = lastSleep.hoursSlept
    score += h >= 7 && h <= 9 ? 33 : h >= 6 ? 20 : 10
  }
  if (lastBP) {
    const { label } = getBPStatus(lastBP.systolic, lastBP.diastolic)
    score += label === 'Normal' ? 34 : label === 'Elevated' ? 22 : label === 'High Stage 1' ? 12 : 5
  }
  return Math.round(score)
}

// ─── Animated Counter ────────────────────────────────────────
function AnimatedNumber({ value, duration = 1000 }) {
  const [display, setDisplay] = useState(0)
  const start = useRef(0)
  const raf   = useRef(null)

  useEffect(() => {
    const from = start.current
    const to   = value
    const begin = performance.now()
    const tick  = now => {
      const p = Math.min((now - begin) / duration, 1)
      const ease = 1 - Math.pow(1 - p, 3)
      setDisplay(Math.round(from + (to - from) * ease))
      if (p < 1) raf.current = requestAnimationFrame(tick)
      else start.current = to
    }
    raf.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf.current)
  }, [value])

  return <span>{display}</span>
}

// ─── Circular Progress ──────────────────────────────────────
function CircularProgress({ pct, color, size = 80, stroke = 7, children }) {
  const r    = (size - stroke) / 2
  const circ = 2 * Math.PI * r
  const dash = (pct / 100) * circ

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={stroke} />
        <circle cx={size/2} cy={size/2} r={r} fill="none"
          stroke={color} strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={`${dash} ${circ}`}
          style={{ transition: 'stroke-dasharray 1.2s cubic-bezier(0.34,1.56,0.64,1)', filter: `drop-shadow(0 0 6px ${color}80)` }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        {children}
      </div>
    </div>
  )
}

// ─── Metric Card ────────────────────────────────────────────
function MetricCard({ icon: Icon, label, value, unit, subtext, color, pct, to, darkMode, delay = 0 }) {
  const [visible, setVisible] = useState(false)
  useEffect(() => { const t = setTimeout(() => setVisible(true), delay); return () => clearTimeout(t) }, [delay])

  return (
    <Link to={to}
      className="group block relative overflow-hidden rounded-2xl border transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl"
      style={{
        background: darkMode
          ? `linear-gradient(135deg, rgba(255,255,255,0.04) 0%, rgba(255,255,255,0.02) 100%)`
          : `linear-gradient(135deg, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0.7) 100%)`,
        borderColor: visible ? `${color}30` : 'rgba(255,255,255,0.08)',
        boxShadow: visible ? `0 0 30px ${color}10` : 'none',
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(16px)',
        transition: `all 0.5s cubic-bezier(0.34,1.56,0.64,1) ${delay}ms`,
      }}>

      {/* Glow blob */}
      <div className="absolute -top-6 -right-6 w-24 h-24 rounded-full opacity-10 blur-2xl transition-opacity duration-300 group-hover:opacity-20"
        style={{ background: color }} />

      {/* Top accent line */}
      <div className="absolute top-0 left-0 right-0 h-0.5 rounded-t-2xl"
        style={{ background: `linear-gradient(90deg, transparent, ${color}, transparent)` }} />

      <div className="p-5">
        <div className="flex items-start justify-between mb-4">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={{ background: `${color}15`, border: `1px solid ${color}25` }}>
            <Icon size={16} style={{ color }} />
          </div>
          <ArrowUpRight size={14} className="text-gray-600 group-hover:text-gray-400 transition-colors" />
        </div>

        <div className="mb-3">
          <p className="text-xs text-gray-500 uppercase tracking-widest mb-1">{label}</p>
          <div className="flex items-end gap-1">
            <span className="text-2xl font-black" style={{ color }}>
              {typeof value === 'number' ? <AnimatedNumber value={value} /> : value}
            </span>
            {unit && <span className="text-xs text-gray-500 mb-0.5">{unit}</span>}
          </div>
          {subtext && <p className="text-xs font-bold mt-0.5" style={{ color }}>{subtext}</p>}
        </div>

        {/* Mini progress bar */}
        {pct !== undefined && (
          <div className="w-full h-1 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
            <div className="h-full rounded-full transition-all duration-1000"
              style={{
                width: visible ? `${pct}%` : '0%',
                background: `linear-gradient(90deg, ${color}80, ${color})`,
                boxShadow: `0 0 6px ${color}60`,
                transitionDelay: `${delay + 300}ms`,
              }} />
          </div>
        )}
      </div>
    </Link>
  )
}

// ─── Main Dashboard ─────────────────────────────────────────
export default function Dashboard() {
  const { user, token } = useAuth()
  const { darkMode }    = useTheme()
  const navigate        = useNavigate()

  const [waterTotal,   setWaterTotal]   = useState(0)
  const [waterGoal]                     = useState(2500)
  const [sleepLogs,    setSleepLogs]    = useState([])
  const [bpLogs,       setBpLogs]       = useState([])
  const [streak,       setStreak]       = useState(0)
  const [quickLogging, setQuickLogging] = useState(null)
  const [mounted,      setMounted]      = useState(false)

  // ── Feedback state ───────────────────────────────────────
  const [showFeedback,     setShowFeedback]     = useState(false)
  const [dismissed,        setDismissed]        = useState(false)
  const [triggerReason,    setTriggerReason]    = useState('')
  const [interactionCount, setInteractionCount] = useState(0)
  const [rating,           setRating]           = useState(0)
  const [ratingError,      setRatingError]      = useState(false)
  const [category,         setCategory]         = useState('General Feedback')
  const [feedbackMsg,      setFeedbackMsg]      = useState('')
  const [sendingFeedback,  setSendingFeedback]  = useState(false)
  const [showSuccess,      setShowSuccess]      = useState(false)

  const incrementInteraction = (actionName) => {
    if (dismissed || showFeedback) return
    setInteractionCount(prev => {
      const next = prev + 1
      if (next >= 2) { setTriggerReason(`actively ${actionName}`); setShowFeedback(true) }
      return next
    })
  }

  // Auto-trigger after 15 seconds
  useEffect(() => {
    const alreadySubmitted = localStorage.getItem('pulsefit_feedback_submitted') === 'true'
    if (alreadySubmitted) return
    const timer = setTimeout(() => {
      if (!dismissed && !showFeedback) {
        setTriggerReason('exploring your health dashboard')
        setShowFeedback(true)
      }
    }, 15000)
    return () => clearTimeout(timer)
  }, [dismissed, showFeedback])

  // Reset form when popup opens
  useEffect(() => {
    if (showFeedback) { setRating(0); setRatingError(false); setFeedbackMsg(''); setCategory('General Feedback') }
  }, [showFeedback])

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault()
    if (rating === 0) { setRatingError(true); return }
    if (!feedbackMsg.trim()) return
    setSendingFeedback(true)
    const payload = { username: user?.name || 'Anonymous', email: user?.email || '', category, rating, message: feedbackMsg, createdAt: new Date().toISOString() }
    try {
      await axios.post('http://localhost:5003/api/feedback', payload, { headers: { Authorization: `Bearer ${token}` } })
    } catch {
      const existing = JSON.parse(localStorage.getItem('pulsefit_feedbacks') || '[]')
      existing.unshift(payload)
      localStorage.setItem('pulsefit_feedbacks', JSON.stringify(existing))
    } finally {
      localStorage.setItem('pulsefit_feedback_submitted', 'true')
      setSendingFeedback(false)
      setShowSuccess(true)
      setTimeout(() => { setShowSuccess(false); setShowFeedback(false); setDismissed(true) }, 2500)
    }
  }

  const fetchAll = async () => {
    try {
      const headers = { Authorization: `Bearer ${token}` }
      const [waterRes, sleepRes, bpRes] = await Promise.all([
        axios.get('http://localhost:5003/api/water', { headers }),
        axios.get('http://localhost:5003/api/sleep', { headers }),
        axios.get('http://localhost:5003/api/bp',    { headers }),
      ])
      setWaterTotal(waterRes.data.total)
      setSleepLogs(sleepRes.data)
      setBpLogs(bpRes.data)
      setStreak(calculateStreak([...waterRes.data.logs, ...sleepRes.data, ...bpRes.data]))
    } catch (err) { console.error(err) }
  }

  useEffect(() => {
    if (!token) { navigate('/login'); return }
    fetchAll()
    setTimeout(() => setMounted(true), 100)
  }, [token, navigate])

  const quickLogWater = async (amount) => {
    setQuickLogging(amount)
    try {
      await axios.post('http://localhost:5003/api/water',
        { amount, unit: 'ml' },
        { headers: { Authorization: `Bearer ${token}` } }
      )
      fetchAll()
    } catch (err) { console.error(err) }
    finally {
      setQuickLogging(null)
      incrementInteraction('logging water intake')
    }
  }

  // Derived
  const lastSleep    = sleepLogs[0]
  const lastBP       = bpLogs[0]
  const bpStatus     = lastBP ? getBPStatus(lastBP.systolic, lastBP.diastolic) : null
  const greeting     = getGreeting()
  const healthScore  = calculateHealthScore(waterTotal, waterGoal, lastSleep, lastBP)
  const scoreColor   = getScoreColor(healthScore)
  const waterPct     = Math.min((waterTotal / waterGoal) * 100, 100)
  const sleepPct     = lastSleep ? Math.min((lastSleep.hoursSlept / 8) * 100, 100) : 0

  // Chart data
  const sleepByDay = {}
  ;[...sleepLogs].reverse().forEach(l => {
    const key = new Date(l.createdAt).toLocaleDateString('en', { weekday: 'short' })
    if (!sleepByDay[key]) sleepByDay[key] = { day: key, hours: l.hoursSlept, quality: l.quality }
  })
  const sleepChartData = Object.values(sleepByDay).slice(-7)

  const bpChartData = [...bpLogs].reverse().slice(-7).map(l => ({
    date:      new Date(l.createdAt).toLocaleDateString('en', { month: 'short', day: 'numeric' }),
    systolic:  l.systolic,
    diastolic: l.diastolic,
  }))

  const bg      = darkMode ? 'bg-[#0b0614]' : 'bg-gray-50'
  const card    = `${darkMode ? 'bg-white/5 border-white/10' : 'bg-white border-gray-200'} border rounded-2xl`
  const GIcon   = greeting.Icon

  // Custom tooltip
  const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null
    return (
      <div className="px-3 py-2 rounded-xl text-xs shadow-xl"
        style={{ background: darkMode ? '#1a0f2e' : '#fff', border: '1px solid rgba(168,85,247,0.2)', color: darkMode ? '#fff' : '#111' }}>
        <p className="text-gray-400 mb-1">{label}</p>
        {payload.map(p => (
          <p key={p.name} style={{ color: p.color }} className="font-bold">{p.value} {p.name}</p>
        ))}
      </div>
    )
  }

  return (
    <>
      <div className="space-y-6">

        {/* ── HEADER ── */}
        <div
          className="flex flex-wrap items-center justify-between gap-4"
          style={{ opacity: mounted ? 1 : 0, transform: mounted ? 'none' : 'translateY(-12px)', transition: 'all 0.6s ease' }}>

          <div>
            <div className="flex items-center gap-2 mb-1">
              <GIcon size={14} className="text-purple-400" />
              <p className="text-xs text-gray-500 uppercase tracking-widest">{greeting.text}</p>
            </div>
            <h1 className="text-2xl md:text-3xl font-black uppercase tracking-tight">
              {user?.name?.split(' ')[0]}{' '}
              <span style={{ color: '#a78bfa' }}>{user?.name?.split(' ')[1] || ''}</span>
            </h1>
          </div>

          {/* Streak badge */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl border"
              style={{ background: 'rgba(249,115,22,0.08)', borderColor: 'rgba(249,115,22,0.2)' }}>
              <Flame size={16} className="text-orange-400" />
              <div>
                <p className="text-xs text-gray-500 leading-none">Streak</p>
                <p className="text-sm font-black text-orange-400 leading-none mt-0.5">
                  <AnimatedNumber value={streak} /> {streak === 1 ? 'day' : 'days'}
                </p>
              </div>
            </div>

            {streak >= 7 && (
              <div className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl border"
                style={{ background: 'rgba(250,204,21,0.08)', borderColor: 'rgba(250,204,21,0.2)' }}>
                <Award size={14} className="text-yellow-400" />
                <p className="text-xs font-bold text-yellow-400">Week streak!</p>
              </div>
            )}
          </div>
        </div>

        {/* ── HEALTH SCORE + QUICK WATER ── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4"
          style={{ opacity: mounted ? 1 : 0, transform: mounted ? 'none' : 'translateY(16px)', transition: 'all 0.6s ease 0.1s' }}>

          {/* Health Score */}
          <div className="relative overflow-hidden rounded-2xl border p-6"
            style={{
              background: darkMode
                ? `linear-gradient(135deg, rgba(168,85,247,0.12) 0%, rgba(11,6,20,0.9) 100%)`
                : `linear-gradient(135deg, rgba(168,85,247,0.08) 0%, rgba(245,243,255,0.9) 100%)`,
              borderColor: `${scoreColor}30`,
              boxShadow: `0 0 40px ${scoreColor}10`,
            }}>

            {/* Decorative circles */}
            <div className="absolute -top-8 -right-8 w-32 h-32 rounded-full opacity-10 blur-3xl" style={{ background: scoreColor }} />
            <div className="absolute -bottom-4 -left-4 w-20 h-20 rounded-full opacity-5 blur-2xl" style={{ background: '#a78bfa' }} />

            <p className="text-xs text-gray-500 uppercase tracking-widest mb-4 flex items-center gap-2">
              <Activity size={12} className="text-purple-400" /> Health Score
            </p>

            <div className="flex items-center gap-5">
              <CircularProgress pct={healthScore} color={scoreColor} size={90} stroke={8}>
                <div className="text-center">
                  <p className="text-xl font-black leading-none" style={{ color: scoreColor }}>
                    <AnimatedNumber value={healthScore} />
                  </p>
                  <p className="text-xs text-gray-500">/ 100</p>
                </div>
              </CircularProgress>

              <div className="flex-1">
                <p className="text-2xl font-black mb-1" style={{ color: scoreColor }}>{getScoreLabel(healthScore)}</p>
                <p className="text-xs text-gray-500 mb-3">Based on water, sleep & BP</p>
                <div className="space-y-1.5">
                  {[
                    { label: 'Water',  pct: Math.min((waterTotal/waterGoal)*100,100), color: '#22d3ee' },
                    { label: 'Sleep',  pct: sleepPct,  color: '#a78bfa' },
                    { label: 'BP',     pct: lastBP ? (bpStatus?.label === 'Normal' ? 100 : 50) : 0, color: '#f87171' },
                  ].map(({ label, pct, color }) => (
                    <div key={label} className="flex items-center gap-2">
                      <p className="text-xs text-gray-500 w-8">{label}</p>
                      <div className="flex-1 h-1 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
                        <div className="h-full rounded-full transition-all duration-1000"
                          style={{ width: mounted ? `${pct}%` : '0%', background: color, transitionDelay: '600ms' }} />
                      </div>
                      <p className="text-xs font-bold w-8 text-right" style={{ color }}>{Math.round(pct)}%</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Quick Water Log */}
          <div className={`${card} p-6`}>
            <p className="text-xs text-gray-500 uppercase tracking-widest mb-4 flex items-center gap-2">
              <Droplet size={12} className="text-cyan-400" /> Water Intake
            </p>

            <div className="flex items-center gap-4 mb-5">
              <CircularProgress pct={waterPct} color="#22d3ee" size={70} stroke={7}>
                <p className="text-xs font-black text-center leading-tight" style={{ color: '#22d3ee' }}>
                  {Math.round(waterPct)}%
                </p>
              </CircularProgress>
              <div>
                <p className="text-2xl font-black" style={{ color: '#22d3ee' }}>
                  <AnimatedNumber value={waterTotal} />
                  <span className="text-sm text-gray-500 font-normal"> ml</span>
                </p>
                <p className="text-xs text-gray-500">of {waterGoal} ml goal</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 mb-3">
              {[250, 500].map(amt => (
                <button key={amt} onClick={() => quickLogWater(amt)} disabled={quickLogging !== null}
                  className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-bold transition-all duration-200 hover:scale-105 active:scale-95 disabled:opacity-50"
                  style={{ background: quickLogging === amt ? '#22d3ee' : 'rgba(34,211,238,0.1)', color: quickLogging === amt ? '#000' : '#22d3ee', border: '1px solid rgba(34,211,238,0.2)' }}>
                  {quickLogging === amt
                    ? <div className="w-3 h-3 border-2 border-black border-t-transparent rounded-full animate-spin" />
                    : <><Plus size={12} /> +{amt}ml</>
                  }
                </button>
              ))}
            </div>

            <Link to="/water" className="flex items-center justify-center gap-1 text-xs font-bold text-cyan-400 hover:text-cyan-300 transition uppercase tracking-wider">
              View Details <ChevronRight size={12} />
            </Link>
          </div>

          {/* Today's Status */}
          <div className={`${card} p-6`}>
            <p className="text-xs text-gray-500 uppercase tracking-widest mb-4 flex items-center gap-2">
              <Target size={12} className="text-purple-400" /> Today's Status
            </p>

            <div className="space-y-3">
              {[
                {
                  icon: Moon, label: 'Sleep', color: '#a78bfa',
                  value: lastSleep ? `${lastSleep.hoursSlept} hrs` : 'Not logged',
                  sub: lastSleep?.quality || '',
                  pct: sleepPct, to: '/sleep',
                },
                {
                  icon: HeartPulse, label: 'Blood Pressure', color: bpStatus?.color || '#6b7280',
                  value: lastBP ? `${lastBP.systolic}/${lastBP.diastolic}` : 'Not logged',
                  sub: bpStatus?.label || '',
                  pct: lastBP ? (bpStatus?.label === 'Normal' ? 100 : 50) : 0,
                  to: '/blood-pressure',
                },
                {
                  icon: Dumbbell, label: 'Workout', color: '#4ade80',
                  value: 'Log workout',
                  sub: 'Stay active today',
                  pct: 0, to: '/WorkoutPage',
                },
                {
                  icon: Apple, label: 'Nutrition', color: '#f59e0b',
                  value: 'Log meals',
                  sub: 'Track your food',
                  pct: 0, to: '/nutrition',
                },
              ].map(({ icon: Icon, label, color, value, sub, pct, to }) => (
                <Link key={label} to={to}
                  className="flex items-center gap-3 p-2.5 rounded-xl transition-all duration-200 hover:bg-white/5 group">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                    style={{ background: `${color}15`, border: `1px solid ${color}25` }}>
                    <Icon size={14} style={{ color }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <p className="text-xs font-bold truncate" style={{ color }}>{label}</p>
                      <p className="text-xs text-gray-500 shrink-0 ml-2">{value}</p>
                    </div>
                    <div className="w-full h-1 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
                      <div className="h-full rounded-full transition-all duration-700"
                        style={{ width: mounted ? `${pct}%` : '0%', background: color, transitionDelay: '800ms' }} />
                    </div>
                  </div>
                  <ChevronRight size={12} className="text-gray-600 group-hover:text-gray-400 transition shrink-0" />
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* ── METRIC CARDS ── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
          <MetricCard
            icon={Droplet} label="Water" to="/water" darkMode={darkMode}
            value={waterTotal} unit="ml"
            subtext={waterPct >= 100 ? '🎉 Goal reached!' : `${Math.round(100 - waterPct)}% remaining`}
            color="#22d3ee" pct={waterPct} delay={0}
          />
          <MetricCard
            icon={Moon} label="Sleep" to="/sleep" darkMode={darkMode}
            value={lastSleep ? lastSleep.hoursSlept : '--'} unit={lastSleep ? 'hrs' : ''}
            subtext={lastSleep?.quality || 'Not logged'}
            color={getSleepColor(lastSleep?.hoursSlept || 0)} pct={sleepPct} delay={80}
          />
          <MetricCard
            icon={HeartPulse} label="Blood Pressure" to="/blood-pressure" darkMode={darkMode}
            value={lastBP ? `${lastBP.systolic}/${lastBP.diastolic}` : '--/--'} unit={lastBP ? 'mmHg' : ''}
            subtext={bpStatus?.label || 'Not logged'}
            color={bpStatus?.color || '#6b7280'} pct={lastBP ? (bpStatus?.label === 'Normal' ? 100 : 50) : 0} delay={160}
          />
          <MetricCard
            icon={Flame} label="Streak" to="/dashboard" darkMode={darkMode}
            value={streak} unit="days"
            subtext={streak > 0 ? 'Keep it up!' : 'Start logging!'}
            color="#f97316" pct={Math.min(streak * 10, 100)} delay={240}
          />
        </div>

        {/* ── CHARTS ── */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4"
          style={{ opacity: mounted ? 1 : 0, transform: mounted ? 'none' : 'translateY(16px)', transition: 'all 0.6s ease 0.4s' }}>

          {/* Sleep Chart */}
          <div className={`${card} p-6`}>
            <div className="flex items-center justify-between mb-5">
              <div>
                <p className="text-xs text-gray-500 uppercase tracking-widest mb-0.5 flex items-center gap-1.5">
                  <Moon size={11} className="text-purple-400" /> Sleep This Week
                </p>
                <p className="text-sm font-black">Sleep Quality Overview</p>
              </div>
              <Link to="/sleep"
                className="flex items-center gap-1 text-xs font-bold text-purple-400 hover:text-purple-300 transition uppercase tracking-wider">
                View All <ChevronRight size={12} />
              </Link>
            </div>

            {sleepChartData.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-36 text-gray-600">
                <Moon size={28} className="mb-2 opacity-30" />
                <p className="text-sm">No sleep data yet</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={sleepChartData} barSize={28} margin={{ top: 5, right: 5, bottom: 0, left: -20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? 'rgba(255,255,255,0.04)' : '#f0f0f0'} vertical={false} />
                  <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 11 }} />
                  <YAxis domain={[0, 10]} axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 11 }} />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(168,85,247,0.05)', radius: 8 }} />
                  <Bar dataKey="hours" radius={[6, 6, 0, 0]} name="hrs"
                    fill="url(#sleepGrad)"
                    style={{ filter: 'drop-shadow(0 0 6px rgba(167,139,250,0.4))' }} />
                  <defs>
                    <linearGradient id="sleepGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#a78bfa" />
                      <stop offset="100%" stopColor="#7c3aed" stopOpacity={0.6} />
                    </linearGradient>
                  </defs>
                </BarChart>
              </ResponsiveContainer>
            )}

            {/* Sleep legend */}
            <div className="flex items-center gap-4 mt-3 pt-3 border-t border-white/5">
              {[['#4ade80', '7+ hrs Good'], ['#facc15', '6–7 hrs Fair'], ['#f87171', '<6 hrs Poor']].map(([c, l]) => (
                <div key={l} className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full" style={{ background: c }} />
                  <p className="text-xs text-gray-500">{l}</p>
                </div>
              ))}
            </div>
          </div>

          {/* BP Chart */}
          <div className={`${card} p-6`}>
            <div className="flex items-center justify-between mb-5">
              <div>
                <p className="text-xs text-gray-500 uppercase tracking-widest mb-0.5 flex items-center gap-1.5">
                  <HeartPulse size={11} className="text-red-400" /> BP History
                </p>
                <p className="text-sm font-black">Systolic vs Diastolic</p>
              </div>
              <Link to="/blood-pressure"
                className="flex items-center gap-1 text-xs font-bold text-red-400 hover:text-red-300 transition uppercase tracking-wider">
                View All <ChevronRight size={12} />
              </Link>
            </div>

            {bpChartData.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-36 text-gray-600">
                <HeartPulse size={28} className="mb-2 opacity-30" />
                <p className="text-sm">No BP data yet</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={180}>
                <AreaChart data={bpChartData} margin={{ top: 5, right: 5, bottom: 0, left: -20 }}>
                  <defs>
                    <linearGradient id="sysGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f87171" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#f87171" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="diasGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#4ade80" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#4ade80" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? 'rgba(255,255,255,0.04)' : '#f0f0f0'} vertical={false} />
                  <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 11 }} />
                  <YAxis domain={[40, 180]} axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 11 }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area type="monotone" dataKey="systolic"  stroke="#f87171" strokeWidth={2} fill="url(#sysGrad)"  dot={{ r: 4, fill: '#f87171', stroke: '#f87171' }} name="Systolic mmHg" />
                  <Area type="monotone" dataKey="diastolic" stroke="#4ade80" strokeWidth={2} fill="url(#diasGrad)" dot={{ r: 4, fill: '#4ade80', stroke: '#4ade80' }} name="Diastolic mmHg" />
                </AreaChart>
              </ResponsiveContainer>
            )}

            {/* BP legend */}
            <div className="flex items-center gap-4 mt-3 pt-3 border-t border-white/5">
              {[['#f87171', 'Systolic'], ['#4ade80', 'Diastolic']].map(([c, l]) => (
                <div key={l} className="flex items-center gap-1.5">
                  <div className="w-4 h-0.5 rounded-full" style={{ background: c }} />
                  <p className="text-xs text-gray-500">{l}</p>
                </div>
              ))}
              {lastBP && (
                <div className="ml-auto flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full" style={{ background: bpStatus?.color }} />
                  <p className="text-xs font-bold" style={{ color: bpStatus?.color }}>{bpStatus?.label}</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ── QUICK ACTIONS ── */}
        <div className={`${card} p-5`}
          style={{ opacity: mounted ? 1 : 0, transform: mounted ? 'none' : 'translateY(16px)', transition: 'all 0.6s ease 0.5s' }}>
          <p className="text-xs text-gray-500 uppercase tracking-widest mb-4 flex items-center gap-2">
            <Zap size={12} className="text-purple-400" /> Quick Actions
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { icon: Droplet,   label: 'Log Water',    to: '/water',          color: '#22d3ee' },
              { icon: Moon,      label: 'Log Sleep',    to: '/sleep',          color: '#a78bfa' },
              { icon: Dumbbell,  label: 'Log Workout',  to: '/WorkoutPage',    color: '#4ade80' },
              { icon: Apple,     label: 'Log Nutrition',to: '/nutrition',      color: '#f59e0b' },
            ].map(({ icon: Icon, label, to, color }) => (
              <Link key={label} to={to}
                className="group flex items-center gap-3 p-3.5 rounded-xl border transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg"
                style={{
                  background: `${color}08`,
                  borderColor: `${color}20`,
                  boxShadow: 'none',
                }}
                onMouseEnter={e => e.currentTarget.style.boxShadow = `0 8px 24px ${color}15`}
                onMouseLeave={e => e.currentTarget.style.boxShadow = 'none'}>
                <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-110"
                  style={{ background: `${color}15`, border: `1px solid ${color}25` }}>
                  <Icon size={15} style={{ color }} />
                </div>
                <div>
                  <p className="text-xs font-bold" style={{ color }}>{label}</p>
                  <p className="text-xs text-gray-500 flex items-center gap-0.5">
                    Tap to log <ChevronRight size={10} />
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>

      </div>

      {/* ── FEEDBACK MODAL ── */}
      {showFeedback && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}>
          <div className="relative w-full max-w-md overflow-hidden rounded-2xl shadow-2xl"
            style={{
              background: darkMode
                ? 'linear-gradient(135deg, #1a0f2e 0%, #0f0a1a 100%)'
                : 'linear-gradient(135deg, #faf5ff 0%, #f3e8ff 100%)',
              border: '1px solid rgba(168,85,247,0.3)',
              boxShadow: '0 0 60px rgba(168,85,247,0.15)',
              animation: 'fadeInScale 0.3s cubic-bezier(0.34,1.56,0.64,1)',
            }}>

            {/* Top accent */}
            <div className="h-1 w-full" style={{ background: 'linear-gradient(90deg, #7c3aed, #a78bfa, #7c3aed)' }} />

            {/* Glow blob */}
            <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full opacity-10 blur-3xl" style={{ background: '#a78bfa' }} />

            {/* Close */}
            <button onClick={() => { setShowFeedback(false); setDismissed(true) }}
              className="absolute top-4 right-4 w-7 h-7 rounded-lg flex items-center justify-center transition hover:bg-white/10"
              style={{ color: '#6b7280' }}>
              <X size={15} />
            </button>

            <div className="p-6">
              {showSuccess ? (
                /* Success state */
                <div className="flex flex-col items-center justify-center text-center py-8">
                  <div className="w-16 h-16 rounded-full flex items-center justify-center mb-4"
                    style={{ background: 'rgba(167,139,250,0.1)', border: '1px solid rgba(167,139,250,0.3)' }}>
                    <CheckCircle size={32} style={{ color: '#a78bfa' }} />
                  </div>
                  <h3 className="text-lg font-black mb-2" style={{ color: darkMode ? '#fff' : '#111' }}>
                    Thank you! 🎉
                  </h3>
                  <p className="text-xs text-gray-500">Your feedback helps us improve PulseFit for everyone.</p>
                </div>
              ) : (
                <form onSubmit={handleFeedbackSubmit} className="space-y-4">
                  {/* Header */}
                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color: '#a78bfa' }}>
                      Share Your Thoughts
                    </p>
                    <h3 className="text-xl font-black uppercase" style={{ color: darkMode ? '#fff' : '#111' }}>
                      We'd Love Your Input
                    </h3>
                    <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                      You were <span className="font-bold" style={{ color: '#a78bfa' }}>{triggerReason}</span>. Help us make PulseFit better!
                    </p>
                  </div>

                  {/* Star Rating */}
                  <div>
                    <label className="text-xs font-bold uppercase text-gray-500 block mb-2">
                      Your Experience <span className="text-red-400">*</span>
                    </label>
                    <div className="flex gap-2">
                      {[1,2,3,4,5].map(v => (
                        <button key={v} type="button" onClick={() => { setRating(v); setRatingError(false) }}
                          className="transition-transform hover:scale-110 active:scale-95">
                          <Star size={28}
                            style={{
                              color: rating >= v ? '#facc15' : ratingError ? '#f87171' : '#374151',
                              fill:  rating >= v ? '#facc15' : 'transparent',
                              filter: rating >= v ? 'drop-shadow(0 0 6px rgba(250,204,21,0.5))' : 'none',
                              transition: 'all 0.2s ease',
                            }} />
                        </button>
                      ))}
                    </div>
                    {ratingError && <p className="text-xs text-red-400 mt-1">⚠ Please select a rating</p>}
                    {!ratingError && rating === 0 && <p className="text-xs text-gray-500 mt-1">Tap a star to rate</p>}
                  </div>

                  {/* Category */}
                  <div>
                    <label className="text-xs font-bold uppercase text-gray-500 block mb-2">Category</label>
                    <select value={category} onChange={e => setCategory(e.target.value)}
                      className="w-full text-sm rounded-xl px-3 py-2.5 outline-none transition"
                      style={{
                        background: darkMode ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.8)',
                        border: '1px solid rgba(168,85,247,0.2)',
                        color: darkMode ? '#fff' : '#111',
                      }}>
                      <option value="General Feedback">General Feedback</option>
                      <option value="Bug Report">Bug Report 🐛</option>
                      <option value="Feature Request">Feature Request 🚀</option>
                    </select>
                  </div>

                  {/* Message */}
                  <div>
                    <label className="text-xs font-bold uppercase text-gray-500 block mb-2">
                      Your Message <span className="text-red-400">*</span>
                    </label>
                    <textarea value={feedbackMsg} onChange={e => setFeedbackMsg(e.target.value)}
                      placeholder="E.g., I'd love a workout calendar view..."
                      required rows={3}
                      className="w-full text-sm rounded-xl px-3 py-2.5 outline-none transition resize-none"
                      style={{
                        background: darkMode ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.8)',
                        border: '1px solid rgba(168,85,247,0.2)',
                        color: darkMode ? '#fff' : '#111',
                      }} />
                  </div>

                  {/* Buttons */}
                  <div className="flex gap-2 pt-1">
                    <button type="button" onClick={() => { setShowFeedback(false); setDismissed(true) }}
                      className="flex-1 py-2.5 rounded-xl text-xs font-bold transition hover:bg-white/5"
                      style={{ border: '1px solid rgba(255,255,255,0.1)', color: '#6b7280' }}>
                      Maybe later
                    </button>
                    <button type="submit" disabled={sendingFeedback}
                      className="flex-1 py-2.5 rounded-xl text-xs font-black transition hover:opacity-90 disabled:opacity-50"
                      style={{ background: 'linear-gradient(135deg, #7c3aed, #a78bfa)', color: '#fff' }}>
                      {sendingFeedback ? 'Saving…' : 'Submit Feedback'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── FLOATING FEEDBACK BUTTON ── */}
      <button
        onClick={() => { setTriggerReason('manually requesting feedback'); setShowFeedback(true) }}
        title="Give Feedback"
        className="fixed bottom-6 right-6 z-40 w-12 h-12 rounded-full flex items-center justify-center shadow-xl transition-all duration-200 hover:scale-110 active:scale-95"
        style={{
          background: 'linear-gradient(135deg, #7c3aed, #a78bfa)',
          boxShadow: '0 4px 20px rgba(124,58,237,0.4)',
        }}>
        <MessageSquare size={18} style={{ color: '#fff' }} />
      </button>

      <style>{`
        @keyframes fadeInScale {
          from { opacity: 0; transform: scale(0.92) translateY(10px); }
          to   { opacity: 1; transform: scale(1) translateY(0); }
        }
      `}</style>

    </>
  )
}