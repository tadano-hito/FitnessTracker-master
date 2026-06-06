import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import {
  Dumbbell, Plus, Trash2, Pencil, X, Trophy,
  Home, TrendingDown, TrendingUp, ChevronDown,
  ChevronUp, Search, SlidersHorizontal,
} from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'

const API_BASE = 'http://localhost:5003/api'
const CATEGORIES = ['all', 'strength', 'cardio', 'flexibility']
const CATEGORY_COLORS = { strength: '#4ade80', cardio: '#f87171', flexibility: '#60a5fa' }

const EXERCISE_IMAGES = {
  'jumping-jacks':     'https://images.unsplash.com/photo-1601422407692-ec4eeec1d9b3?w=400&q=80',
  'high-knees':        'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&q=80',
  'burpees':           'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=400&q=80',
  'mountain-climbers': 'https://images.unsplash.com/photo-1616279969965-7b6a2eeb35e8?w=400&q=80',
  'jump-rope':         'https://images.unsplash.com/photo-1599058917765-a780eda07a3e?w=400&q=80',
  'squat-jumps':       'https://images.unsplash.com/photo-1434608519344-49d77a699e1d?w=400&q=80',
  'lateral-shuffles':  'https://images.unsplash.com/photo-1552674605-db6ffd4facb5?w=400&q=80',
  'box-steps':         'https://images.unsplash.com/photo-1593079831268-3381b0db4a77?w=400&q=80',
  'squat-press':       'https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?w=400&q=80',
  'speed-skaters':     'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=400&q=80',
  'push-ups':          'https://images.unsplash.com/photo-1598971639058-fab3c3109a00?w=400&q=80',
  'squats':            'https://images.unsplash.com/photo-1574680178050-55c6a6a96e0a?w=400&q=80',
  'pike-push-ups':     'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=400&q=80',
  'glute-bridges':     'https://images.unsplash.com/photo-1518611012118-696072aa579a?w=400&q=80',
  'tricep-dips':       'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=400&q=80',
  'plank':             'https://images.unsplash.com/photo-1566241142559-40e1dab266c6?w=400&q=80',
  'diamond-push-ups':  'https://images.unsplash.com/photo-1616803689943-5601631c7fec?w=400&q=80',
  'bulgarian-squat':   'https://images.unsplash.com/photo-1597452485669-2c7bb5fef90d?w=400&q=80',
  'superman-hold':     'https://images.unsplash.com/photo-1518310383802-640c2de311b2?w=400&q=80',
  'wall-sit':          'https://images.unsplash.com/photo-1581009137042-c552e485697a?w=400&q=80',
  'bear-crawl':        'https://images.unsplash.com/photo-1549060279-7e168fcee0c2?w=400&q=80',
  'lunges':            'https://images.unsplash.com/photo-1597452485669-2c7bb5fef90d?w=400&q=80',
  'default':           'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=400&q=80',
}

const HOME_EXERCISES = {
  weightLoss: [
    { id: 'wl1', name: 'Jumping Jacks', urdu: 'جمپنگ جیکس', sets: '3 sets x 30 reps', duration: '10 min', calories: '~100 cal', description: 'Full body cardio exercise. Pair kar ke karo dono haath aur pair ek saath.', tips: 'Ruko mat — continuous movement se calories ziada jalti hain.', imageKey: 'jumping-jacks' },
    { id: 'wl2', name: 'High Knees', urdu: 'ہائی نیز', sets: '3 sets x 40 reps', duration: '8 min', calories: '~80 cal', description: 'Ghotnon ko seene tak uthao, tezi se qadam uthate raho.', tips: 'Core tight rakhein aur hands ko waist pe rakhein.', imageKey: 'high-knees' },
    { id: 'wl3', name: 'Burpees', urdu: 'برپیز', sets: '3 sets x 10 reps', duration: '10 min', calories: '~120 cal', description: 'Squat karo, haath zameen pe rakho, paon peeche le jao, push-up karo, wapas aao aur jump karo.', tips: 'Shuruaat mein slow karo — form zyada zaroori hai.', imageKey: 'burpees' },
    { id: 'wl4', name: 'Mountain Climbers', urdu: 'ماؤنٹین کلائمبرز', sets: '3 sets x 30 sec', duration: '8 min', calories: '~90 cal', description: 'Plank position mein raho aur ek ek kar ke ghotnon ko seene ki taraf khaincho.', tips: 'Hips zyada upar na uthayein — body straight rakho.', imageKey: 'mountain-climbers' },
    { id: 'wl5', name: 'Jump Rope', urdu: 'رسی کودنا', sets: '5 sets x 1 min', duration: '10 min', calories: '~110 cal', description: 'Rope ke baghair bhi jumping motion karo — same benefit milti hai.', tips: 'Ek jagah pe thori der mein bohat calories jal jati hain.', imageKey: 'jump-rope' },
    { id: 'wl6', name: 'Squat Jumps', urdu: 'اسکواٹ جمپس', sets: '3 sets x 15 reps', duration: '8 min', calories: '~95 cal', description: 'Normal squat karo aur upar uthte waqt jump karo.', tips: 'Landing ke waqt ghotnon ko thoda moda rakhein.', imageKey: 'squat-jumps' },
    { id: 'wl7', name: 'Lateral Shuffles', urdu: 'لیٹرل شفلز', sets: '4 sets x 30 sec', duration: '8 min', calories: '~85 cal', description: 'Side se side tak tezi se qadam uthate raho.', tips: 'Ghutne thode mude rakho aur core tight.', imageKey: 'lateral-shuffles' },
    { id: 'wl8', name: 'Box Steps', urdu: 'باکس اسٹیپس', sets: '3 sets x 20 reps', duration: '10 min', calories: '~95 cal', description: 'Mazboot kursi ya step pe ek ek pair rakh ke upar jao, phir neeche aao.', tips: 'Rafter badao speed — jitna tez utna zyada calorie burn hogi.', imageKey: 'box-steps' },
    { id: 'wl9', name: 'Squat to Press', urdu: 'اسکواٹ ٹو پریس', sets: '3 sets x 15 reps', duration: '10 min', calories: '~105 cal', description: 'Squat karo aur khare hote waqt haath upar uthao.', tips: 'Ek smooth movement mein karo.', imageKey: 'squat-press' },
    { id: 'wl10', name: 'Speed Skaters', urdu: 'اسپیڈ اسکیٹرز', sets: '3 sets x 20 reps', duration: '8 min', calories: '~90 cal', description: 'Ek pair pe hop karo, doosri taraf jump karo aur peeche wala pair cross karke rakhein.', tips: 'Balance ke liye hath opposite direction mein swing karo.', imageKey: 'speed-skaters' },
  ],
  weightGain: [
    { id: 'wg1', name: 'Push-Ups', urdu: 'پش اپس', sets: '4 sets x 15 reps', duration: '10 min', muscles: 'Chest, Shoulders, Triceps', description: 'Haath shoulder-width pe rakho, body straight rakho aur seene ko zameen ke qareeb le jao.', tips: 'Slow tempo: 3 sec neeche, 1 sec upar.', imageKey: 'push-ups' },
    { id: 'wg2', name: 'Squats', urdu: 'اسکواٹس', sets: '4 sets x 20 reps', duration: '10 min', muscles: 'Quads, Glutes, Hamstrings', description: 'Pair shoulder-width pe rakho, neeche baitho jaise kursi pe baith rahe ho.', tips: 'Ghotnay pairon ki ungliyon se aage na jayein.', imageKey: 'squats' },
    { id: 'wg3', name: 'Pike Push-Ups', urdu: 'پائیک پش اپس', sets: '3 sets x 12 reps', duration: '8 min', muscles: 'Shoulders, Upper Back', description: 'V shape mein aao, phir sar ko zameen ki taraf le jao.', tips: 'Shoulder press ka ghar pe substitute.', imageKey: 'pike-push-ups' },
    { id: 'wg4', name: 'Glute Bridges', urdu: 'گلوٹ برجز', sets: '4 sets x 20 reps', duration: '8 min', muscles: 'Glutes, Lower Back, Core', description: 'Peethe ke bal leto, ghotnay moro, aur hips ko upar uthao.', tips: 'Top pe glutes ko squeeze karo.', imageKey: 'glute-bridges' },
    { id: 'wg5', name: 'Tricep Dips', urdu: 'ٹرائسپ ڈپس', sets: '3 sets x 12 reps', duration: '7 min', muscles: 'Triceps, Shoulders', description: 'Mazboot kursi ke kinare haath rakho, neeche jao aur wapas upar uthao.', tips: 'Slow movement better hai.', imageKey: 'tricep-dips' },
    { id: 'wg6', name: 'Plank Hold', urdu: 'پلینک ہولڈ', sets: '3 sets x 45 sec', duration: '6 min', muscles: 'Core, Shoulders, Back', description: 'Haath aur pair ki ungliyon ke bal straight body ko hold karo.', tips: 'Core ko andar ki taraf squeeze karte raho.', imageKey: 'plank' },
    { id: 'wg7', name: 'Diamond Push-Ups', urdu: 'ڈائمنڈ پش اپس', sets: '3 sets x 10 reps', duration: '7 min', muscles: 'Triceps, Inner Chest', description: 'Haatho se diamond shape banao seene ke neeche, phir push-up karo.', tips: 'Triceps ko directly target karta hai.', imageKey: 'diamond-push-ups' },
    { id: 'wg8', name: 'Bulgarian Split Squat', urdu: 'بلغاریہ اسپلٹ اسکواٹ', sets: '3 sets x 12 reps each', duration: '10 min', muscles: 'Quads, Glutes, Balance', description: 'Ek pair peeche kursi pe rakho, doosre par kharo, phir squat karo.', tips: 'Balance banana pehle zaroori hai.', imageKey: 'bulgarian-squat' },
    { id: 'wg9', name: 'Superman Hold', urdu: 'سپرمین ہولڈ', sets: '3 sets x 15 reps', duration: '6 min', muscles: 'Lower Back, Glutes, Rear Delts', description: 'Peeth ke bal let jao, haath aur pair ek saath upar uthao, 2 sec ruko.', tips: 'Lower back ko strong karta hai.', imageKey: 'superman-hold' },
    { id: 'wg10', name: 'Wall Sit', urdu: 'وال سٹ', sets: '3 sets x 45 sec', duration: '7 min', muscles: 'Quads, Glutes, Calves', description: 'Deewar se peetha laga ke baitho — ghotnay 90 degree pe — aur ruko.', tips: 'Jitna zyada der ruko utna zyada muscle endurance.', imageKey: 'wall-sit' },
    { id: 'wg11', name: 'Bear Crawl', urdu: 'بئر کرال', sets: '3 sets x 20 sec', duration: '8 min', muscles: 'Core, Shoulders, Hip Flexors', description: 'Haath aur ghotnon ke bal aao, ghotnay zameen se upar uthao aur crawl karo.', tips: 'Slowly shuru karo.', imageKey: 'bear-crawl' },
    { id: 'wg12', name: 'Lunges', urdu: 'لنجز', sets: '3 sets x 16 reps', duration: '8 min', muscles: 'Quads, Glutes, Hamstrings', description: 'Ek qadam aage lo, neeche jao — aage wala ghutna 90 degree pe.', tips: 'Body upright rakho.', imageKey: 'lunges' },
  ]
}

const emptyForm = {
  title: '',
  scheduledDate: new Date().toISOString().split('T')[0],
  notes: '',
  exercises: [{
    exerciseName: '', category: 'strength',
    sets: [{ setNumber: 1, targetReps: '', actualReps: '', weight: '' }],
    notes: '', restTime: 60
  }]
}
const emptyGoalForm = { exerciseName: '', targetWeight: '', targetReps: '', deadline: '' }

// ════════════════════════════════════════════════════════════
//  WORKOUT SEARCH & FILTER BAR
// ════════════════════════════════════════════════════════════
function WorkoutSearchFilter({ filters, setFilters, darkMode, resultCount }) {
  const [open, setOpen] = useState(false)

  const inp = `w-full ${darkMode ? 'bg-white/5 border-white/10 text-white placeholder-gray-600' : 'bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-400'} border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-green-400/50 transition`

  const activeCount = [
    filters.category && filters.category !== 'all',
    filters.status,
    filters.dateRange,
    filters.hasPR,
  ].filter(Boolean).length

  const clearAll = () => setFilters({
    q: '', category: 'all', status: '',
    dateRange: '', sort: 'date-desc', hasPR: false,
  })

  return (
    <div className={`${darkMode ? 'bg-white/5 border-white/10' : 'bg-white border-gray-200'} border rounded-2xl p-4 mb-5`}>

      {/* Search + toggle */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <input
            value={filters.q}
            onChange={e => setFilters(f => ({ ...f, q: e.target.value }))}
            placeholder="Search workouts, exercises…"
            className={`${inp} pl-9`}
          />
          {filters.q && (
            <button onClick={() => setFilters(f => ({ ...f, q: '' }))}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-red-400 transition">
              <X size={13} />
            </button>
          )}
        </div>

        <button onClick={() => setOpen(v => !v)}
          className={`relative flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-semibold transition
            ${open
              ? darkMode ? 'bg-green-400/10 border-green-400/30 text-green-400' : 'bg-green-50 border-green-300 text-green-600'
              : darkMode ? 'border-white/10 text-gray-400 hover:text-white bg-white/5' : 'border-gray-200 text-gray-500 hover:text-gray-800 bg-gray-50'
            }`}>
          <SlidersHorizontal size={14} /> Filters
          {activeCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-green-400 text-black text-xs font-black rounded-full flex items-center justify-center">
              {activeCount}
            </span>
          )}
        </button>

        {(activeCount > 0 || filters.q) && (
          <button onClick={clearAll}
            className={`flex items-center gap-1 px-3 py-2.5 rounded-xl border text-xs font-semibold transition
              ${darkMode ? 'border-white/10 text-gray-500 hover:text-red-400' : 'border-gray-200 text-gray-400 hover:text-red-400'}`}>
            <X size={12} /> Clear
          </button>
        )}
      </div>

      {/* Sort — always visible */}
      <div className="flex items-center gap-2 mt-3 flex-wrap">
        <span className="text-xs text-gray-500 uppercase tracking-widest">Sort:</span>
        {[
          { value: 'date-desc', label: 'Newest' },
          { value: 'date-asc',  label: 'Oldest' },
          { value: 'sets-desc', label: 'Most Sets' },
          { value: 'alpha',     label: 'A-Z' },
        ].map(opt => (
          <button key={opt.value} onClick={() => setFilters(f => ({ ...f, sort: opt.value }))}
            className={`px-3 py-1 rounded-full text-xs font-semibold border transition
              ${filters.sort === opt.value
                ? 'bg-green-400 border-green-400 text-black'
                : darkMode ? 'border-white/10 text-gray-500 hover:text-white' : 'border-gray-200 text-gray-500 hover:text-gray-800'
              }`}>
            {opt.label}
          </button>
        ))}
        {resultCount !== null && (
          <span className="ml-auto text-xs text-gray-500">
            {resultCount} {resultCount === 1 ? 'result' : 'results'}
          </span>
        )}
      </div>

      {/* Expanded filters */}
      {open && (
        <div className={`mt-4 pt-4 border-t ${darkMode ? 'border-white/10' : 'border-gray-100'} grid grid-cols-1 sm:grid-cols-3 gap-4`}>

          {/* Category */}
          <div>
            <label className="text-xs uppercase tracking-widest text-gray-500 mb-2 block">Category</label>
            <div className="flex flex-col gap-1.5">
              {['all', 'strength', 'cardio', 'flexibility'].map(cat => (
                <button key={cat} onClick={() => setFilters(f => ({ ...f, category: cat }))}
                  className={`text-left px-3 py-1.5 rounded-xl text-xs font-semibold border transition flex items-center gap-2
                    ${filters.category === cat
                      ? 'bg-green-400 border-green-400 text-black'
                      : darkMode ? 'border-white/10 text-gray-500 hover:text-white' : 'border-gray-200 text-gray-500 hover:text-gray-800'
                    }`}>
                  {cat !== 'all' && <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: CATEGORY_COLORS[cat] }} />}
                  {cat === 'all' ? 'All categories' : cat.charAt(0).toUpperCase() + cat.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* Status */}
          <div>
            <label className="text-xs uppercase tracking-widest text-gray-500 mb-2 block">Status</label>
            <div className="flex flex-col gap-1.5">
              {[
                { value: '',          label: 'All' },
                { value: 'completed', label: '✓ Completed' },
                { value: 'pending',   label: '⏳ Pending' },
              ].map(opt => (
                <button key={opt.value} onClick={() => setFilters(f => ({ ...f, status: opt.value }))}
                  className={`text-left px-3 py-1.5 rounded-xl text-xs font-semibold border transition
                    ${filters.status === opt.value
                      ? 'bg-green-400 border-green-400 text-black'
                      : darkMode ? 'border-white/10 text-gray-500 hover:text-white' : 'border-gray-200 text-gray-500 hover:text-gray-800'
                    }`}>
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Date + PR */}
          <div className="flex flex-col gap-3">
            <div>
              <label className="text-xs uppercase tracking-widest text-gray-500 mb-2 block">Date range</label>
              <div className="flex flex-col gap-1.5">
                {[
                  { value: '',       label: 'All time' },
                  { value: 'today',  label: 'Today' },
                  { value: 'week',   label: 'This week' },
                  { value: 'month',  label: 'This month' },
                ].map(opt => (
                  <button key={opt.value} onClick={() => setFilters(f => ({ ...f, dateRange: opt.value }))}
                    className={`text-left px-3 py-1.5 rounded-xl text-xs font-semibold border transition
                      ${filters.dateRange === opt.value
                        ? 'bg-green-400 border-green-400 text-black'
                        : darkMode ? 'border-white/10 text-gray-500 hover:text-white' : 'border-gray-200 text-gray-500 hover:text-gray-800'
                      }`}>
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-xs uppercase tracking-widest text-gray-500 mb-2 block">Tags</label>
              <button onClick={() => setFilters(f => ({ ...f, hasPR: !f.hasPR }))}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition
                  ${filters.hasPR
                    ? 'bg-yellow-400/20 border-yellow-400/50 text-yellow-400'
                    : darkMode ? 'border-white/10 text-gray-500 hover:text-white' : 'border-gray-200 text-gray-500 hover:text-gray-800'
                  }`}>
                🏆 Personal Records only
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// ════════════════════════════════════════════════════════════
//  CLIENT-SIDE FILTER LOGIC
// ════════════════════════════════════════════════════════════
function applyWorkoutFilters(workouts, filters) {
  let result = [...workouts]

  if (filters.q?.trim()) {
    const q = filters.q.trim().toLowerCase()
    result = result.filter(w =>
      w.title?.toLowerCase().includes(q) ||
      w.notes?.toLowerCase().includes(q) ||
      w.exercises?.some(ex => ex.exerciseName?.toLowerCase().includes(q))
    )
  }

  if (filters.category && filters.category !== 'all') {
    result = result.filter(w =>
      w.exercises?.some(ex => ex.category === filters.category)
    )
  }

  if (filters.status === 'completed') result = result.filter(w => w.completed)
  else if (filters.status === 'pending') result = result.filter(w => !w.completed)

  if (filters.dateRange) {
    const now = new Date()
    const startOfDay   = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    const startOfWeek  = new Date(startOfDay); startOfWeek.setDate(startOfDay.getDate() - startOfDay.getDay())
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
    result = result.filter(w => {
      const d = new Date(w.scheduledDate)
      if (filters.dateRange === 'today') return d >= startOfDay
      if (filters.dateRange === 'week')  return d >= startOfWeek
      if (filters.dateRange === 'month') return d >= startOfMonth
      return true
    })
  }

  if (filters.hasPR) {
    result = result.filter(w => w.exercises?.some(ex => ex.personalRecord))
  }

  if (filters.sort === 'date-asc')  result.sort((a, b) => new Date(a.scheduledDate) - new Date(b.scheduledDate))
  else if (filters.sort === 'date-desc') result.sort((a, b) => new Date(b.scheduledDate) - new Date(a.scheduledDate))
  else if (filters.sort === 'sets-desc') result.sort((a, b) =>
    (b.exercises?.reduce((s, ex) => s + (ex.sets?.length || 0), 0) || 0) -
    (a.exercises?.reduce((s, ex) => s + (ex.sets?.length || 0), 0) || 0)
  )
  else if (filters.sort === 'alpha') result.sort((a, b) => a.title?.localeCompare(b.title))

  return result
}

// ════════════════════════════════════════════════════════════
//  EXERCISE CARD
// ════════════════════════════════════════════════════════════
function ExerciseCard({ exercise, type, darkMode }) {
  const [expanded, setExpanded] = useState(false)
  const [imgError, setImgError] = useState(false)
  const imgSrc = EXERCISE_IMAGES[exercise.imageKey] || EXERCISE_IMAGES['default']

  return (
    <div className={`${darkMode ? 'bg-white/5 border-white/10 hover:border-green-400/25' : 'bg-white border-gray-200 hover:border-green-400/40'} border rounded-2xl overflow-hidden transition group`}>
      <div className="w-full h-40 relative overflow-hidden">
        {!imgError ? (
          <img src={imgSrc} alt={exercise.name} onError={() => setImgError(true)}
            className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105" />
        ) : (
          <div className={`w-full h-full flex items-center justify-center text-6xl ${darkMode ? 'bg-white/5' : 'bg-gray-100'}`}>
            {type === 'loss' ? '🔥' : '💪'}
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
        <div className="absolute bottom-2 left-3">
          <span className={`text-xs font-bold px-2 py-0.5 rounded-full backdrop-blur-sm ${type === 'loss' ? 'bg-red-500/80 text-white' : 'bg-blue-500/80 text-white'}`}>
            {type === 'loss' ? '🔥 Cardio' : '💪 Strength'}
          </span>
        </div>
        <div className="absolute top-2 right-2">
          <span className={`text-xs font-bold px-2 py-0.5 rounded-full backdrop-blur-sm ${darkMode ? 'bg-black/50 text-green-300' : 'bg-white/80 text-green-600'}`}>
            {type === 'loss' ? exercise.calories : exercise.duration}
          </span>
        </div>
      </div>
      <div className="p-4">
        <h3 className="text-sm font-black uppercase">{exercise.name}</h3>
        <p className={`text-xs mt-0.5 mb-3 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{exercise.urdu}</p>
        <div className="flex items-center gap-3 mb-3">
          <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${darkMode ? 'bg-green-400/10 text-green-400' : 'bg-green-50 text-green-600'}`}>
            {exercise.sets}
          </span>
          <span className="text-xs text-gray-500">
            {type === 'loss' ? exercise.duration : exercise.muscles?.split(',')[0]}
          </span>
        </div>
        <button onClick={() => setExpanded(v => !v)}
          className={`flex items-center gap-1 text-xs font-bold transition ${darkMode ? 'text-gray-500 hover:text-white' : 'text-gray-400 hover:text-gray-700'}`}>
          {expanded ? <><ChevronUp size={13} /> Hide details</> : <><ChevronDown size={13} /> View details</>}
        </button>
        {expanded && (
          <div className={`mt-3 pt-3 border-t ${darkMode ? 'border-white/8' : 'border-gray-100'} flex flex-col gap-2`}>
            <p className={`text-xs leading-relaxed ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>{exercise.description}</p>
            <div className={`text-xs px-3 py-2 rounded-lg ${darkMode ? 'bg-yellow-400/8 text-yellow-300' : 'bg-yellow-50 text-yellow-700'}`}>
              💡 <span className="font-medium">Tip:</span> {exercise.tips}
            </div>
            {type === 'gain' && exercise.muscles && (
              <div className={`text-xs px-3 py-2 rounded-lg ${darkMode ? 'bg-blue-400/8 text-blue-300' : 'bg-blue-50 text-blue-700'}`}>
                🎯 <span className="font-medium">Muscles:</span> {exercise.muscles}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

// ════════════════════════════════════════════════════════════
//  MAIN PAGE
// ════════════════════════════════════════════════════════════
export default function WorkoutPage() {
  const { token }    = useAuth()
  const { darkMode } = useTheme()
  const navigate     = useNavigate()

  const [workouts,     setWorkouts]     = useState([])
  const [goals,        setGoals]        = useState([])
  const [loading,      setLoading]      = useState(true)
  const [submitting,   setSubmitting]   = useState(false)
  const [success,      setSuccess]      = useState('')
  const [error,        setError]        = useState('')
  const [showForm,     setShowForm]     = useState(false)
  const [editingId,    setEditingId]    = useState(null)
  const [form,         setForm]         = useState(emptyForm)
  const [showGoalForm, setShowGoalForm] = useState(false)
  const [goalForm,     setGoalForm]     = useState(emptyGoalForm)
  const [activeTab,    setActiveTab]    = useState('workouts')
  const [homeGoalType, setHomeGoalType] = useState('loss')
  const [chartExercise,setChartExercise]= useState('')

  // ── Filter state ──
  const [wFilters, setWFilters] = useState({
    q: '', category: 'all', status: '',
    dateRange: '', sort: 'date-desc', hasPR: false,
  })

  const headers = { Authorization: `Bearer ${token}` }

  const fetchWorkouts = useCallback(async () => {
    try {
      setLoading(true)
      const { data } = await axios.get(`${API_BASE}/workouts`, { headers })
      setWorkouts(data)
    } catch (err) { setError('Failed to fetch workouts') }
    finally { setLoading(false) }
  }, [token])

  const fetchGoals = async () => {
    try {
      const { data } = await axios.get(`${API_BASE}/workouts/goals`, { headers })
      setGoals(data)
    } catch (err) { console.error(err) }
  }

  useEffect(() => {
    if (!token) { navigate('/login'); return }
    fetchWorkouts()
    fetchGoals()
  }, [token, navigate, fetchWorkouts])

  useEffect(() => {
    if (success) { const t = setTimeout(() => setSuccess(''), 3000); return () => clearTimeout(t) }
  }, [success])
  useEffect(() => {
    if (error) { const t = setTimeout(() => setError(''), 4000); return () => clearTimeout(t) }
  }, [error])

  // Filtered workouts (client-side)
  const filteredWorkouts = applyWorkoutFilters(workouts, wFilters)

  const addExercise = () => setForm(f => ({
    ...f,
    exercises: [...f.exercises, {
      exerciseName: '', category: 'strength',
      sets: [{ setNumber: 1, targetReps: '', actualReps: '', weight: '' }],
      notes: '', restTime: 60
    }]
  }))

  const removeExercise = i => setForm(f => ({ ...f, exercises: f.exercises.filter((_, idx) => idx !== i) }))

  const updateExercise = (i, field, val) => setForm(f => {
    const exs = [...f.exercises]; exs[i] = { ...exs[i], [field]: val }; return { ...f, exercises: exs }
  })

  const addSet = exIdx => setForm(f => {
    const exs = [...f.exercises]
    exs[exIdx].sets = [...exs[exIdx].sets, { setNumber: exs[exIdx].sets.length + 1, targetReps: '', actualReps: '', weight: '' }]
    return { ...f, exercises: exs }
  })

  const updateSet = (exIdx, setIdx, field, val) => setForm(f => {
    const exs = [...f.exercises]; exs[exIdx].sets[setIdx] = { ...exs[exIdx].sets[setIdx], [field]: val }; return { ...f, exercises: exs }
  })

  const removeSet = (exIdx, setIdx) => setForm(f => {
    const exs = [...f.exercises]; exs[exIdx].sets = exs[exIdx].sets.filter((_, i) => i !== setIdx); return { ...f, exercises: exs }
  })

  const handleSubmit = async e => {
    e.preventDefault()
    if (!form.title.trim()) { setError('Workout title is required'); return }
    setSubmitting(true)
    try {
      if (editingId) {
        await axios.put(`${API_BASE}/workouts/${editingId}`, form, { headers })
        setSuccess('Workout updated!')
      } else {
        await axios.post(`${API_BASE}/workouts`, form, { headers })
        setSuccess('Workout logged!')
      }
      setForm(emptyForm); setEditingId(null); setShowForm(false); fetchWorkouts()
    } catch (err) { setError(err.response?.data?.message || 'Something went wrong') }
    finally { setSubmitting(false) }
  }

  const handleComplete = async id => {
    try {
      await axios.put(`${API_BASE}/workouts/${id}/complete`, {}, { headers })
      setSuccess('Workout completed! 🔥'); fetchWorkouts(); fetchGoals()
    } catch { setError('Failed to complete workout') }
  }

  const handleEdit = w => {
    setForm({ title: w.title, scheduledDate: new Date(w.scheduledDate).toISOString().split('T')[0], notes: w.notes || '', exercises: w.exercises })
    setEditingId(w._id); setShowForm(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDelete = async id => {
    try { await axios.delete(`${API_BASE}/workouts/${id}`, { headers }); setSuccess('Workout deleted'); fetchWorkouts() }
    catch { setError('Failed to delete') }
  }

  const handleGoalSubmit = async e => {
    e.preventDefault()
    try {
      await axios.post(`${API_BASE}/workouts/goals`, goalForm, { headers })
      setSuccess('Goal added!'); setGoalForm(emptyGoalForm); setShowGoalForm(false); fetchGoals()
    } catch { setError('Failed to add goal') }
  }

  const handleDeleteGoal = async id => {
    try { await axios.delete(`${API_BASE}/workouts/goals/${id}`, { headers }); fetchGoals() }
    catch { setError('Failed to delete goal') }
  }

  const uniqueExercises = [...new Set(workouts.flatMap(w => w.exercises?.map(e => e.exerciseName) || []))]
  const chartData = workouts
    .filter(w => w.exercises?.some(e => e.exerciseName === chartExercise))
    .map(w => {
      const ex = w.exercises.find(e => e.exerciseName === chartExercise)
      const maxWeight = Math.max(0, ...ex.sets.map(s => s.weight || 0))
      return { date: new Date(w.scheduledDate).toLocaleDateString('en', { month: 'short', day: 'numeric' }), weight: maxWeight }
    }).reverse()

  const card  = `${darkMode ? 'bg-white/5 border-white/10' : 'bg-white border-gray-200'} border rounded-2xl`
  const input = `w-full ${darkMode ? 'bg-white/5 border-white/10 text-white placeholder-gray-600' : 'bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-400'} border rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-green-400/50 transition`

  return (
    <div>
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <p className="text-gray-500 text-xs uppercase tracking-widest mb-1">Track Your</p>
          <h1 className="text-2xl md:text-3xl font-black uppercase flex items-center gap-3">
            <Dumbbell size={26} className="text-green-400" /> Workouts
          </h1>
        </div>
        <button onClick={() => { setShowForm(v => !v); setEditingId(null); setForm(emptyForm) }}
          className="flex items-center gap-2 bg-green-400 text-black font-bold px-5 py-2.5 rounded-xl hover:bg-green-300 transition text-sm uppercase tracking-wider shadow-[0_0_20px_rgba(74,222,128,0.3)]">
          <Plus size={16} /> New Workout
        </button>
      </div>

      {success && <div className="bg-green-500/10 border border-green-500/30 text-green-400 text-sm px-4 py-3 rounded-xl mb-5">✓ {success}</div>}
      {error   && <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-4 py-3 rounded-xl mb-5">{error}</div>}

      {/* Form */}
      {showForm && (
        <div className={`${card} p-6 mb-6`}>
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-base font-black uppercase">{editingId ? 'Edit Workout' : 'Log New Workout'}</h2>
            <button onClick={() => { setShowForm(false); setEditingId(null) }} className="text-gray-500 hover:text-red-400 transition"><X size={18} /></button>
          </div>
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-xs uppercase tracking-widest text-gray-500 mb-2 block">Session Title</label>
                <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                  placeholder="e.g. Monday Push Day" className={input} required />
              </div>
              <div>
                <label className="text-xs uppercase tracking-widest text-gray-500 mb-2 block">Date</label>
                <input type="date" value={form.scheduledDate}
                  onChange={e => setForm(f => ({ ...f, scheduledDate: e.target.value }))} className={input} />
              </div>
            </div>
            <div className="flex flex-col gap-4">
              {form.exercises.map((ex, exIdx) => (
                <div key={exIdx} className={`${darkMode ? 'bg-white/3 border-white/10' : 'bg-gray-50 border-gray-200'} border rounded-xl p-4`}>
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-xs font-bold uppercase text-green-400">Exercise {exIdx + 1}</p>
                    {form.exercises.length > 1 && (
                      <button type="button" onClick={() => removeExercise(exIdx)} className="text-gray-500 hover:text-red-400 transition"><X size={14} /></button>
                    )}
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
                    <input value={ex.exerciseName} onChange={e => updateExercise(exIdx, 'exerciseName', e.target.value)}
                      placeholder="Exercise name" className={input} required />
                    <select value={ex.category} onChange={e => updateExercise(exIdx, 'category', e.target.value)}
                      className={`${input} cursor-pointer`} style={{ colorScheme: darkMode ? 'dark' : 'light' }}>
                      <option value="strength">Strength</option>
                      <option value="cardio">Cardio</option>
                      <option value="flexibility">Flexibility</option>
                    </select>
                  </div>
                  <div className="flex flex-col gap-2 mb-3">
                    <div className="grid grid-cols-4 gap-2">
                      {['Set', 'Target Reps', 'Actual Reps', 'Weight (kg)'].map(h => (
                        <p key={h} className="text-xs text-gray-500 uppercase">{h}</p>
                      ))}
                    </div>
                    {ex.sets.map((set, setIdx) => (
                      <div key={setIdx} className="grid grid-cols-4 gap-2 items-center">
                        <div className={`${darkMode ? 'bg-green-400/10 text-green-400' : 'bg-green-50 text-green-600'} rounded-lg py-2 text-center text-xs font-bold`}>
                          {set.setNumber}
                        </div>
                        <input type="number" min="1" value={set.targetReps}
                          onChange={e => updateSet(exIdx, setIdx, 'targetReps', e.target.value)} placeholder="--" className={input} />
                        <input type="number" min="0" value={set.actualReps}
                          onChange={e => updateSet(exIdx, setIdx, 'actualReps', e.target.value)} placeholder="--" className={input} />
                        <div className="flex items-center gap-1">
                          <input type="number" min="0" step="0.5" value={set.weight}
                            onChange={e => updateSet(exIdx, setIdx, 'weight', e.target.value)} placeholder="--" className={input} />
                          {ex.sets.length > 1 && (
                            <button type="button" onClick={() => removeSet(exIdx, setIdx)} className="text-gray-500 hover:text-red-400 transition flex-shrink-0"><X size={12} /></button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                  <button type="button" onClick={() => addSet(exIdx)}
                    className="text-xs text-green-400 hover:text-green-300 font-bold uppercase tracking-wider transition">
                    + Add Set
                  </button>
                </div>
              ))}
            </div>
            <button type="button" onClick={addExercise}
              className={`${darkMode ? 'border-white/10 text-gray-400 hover:border-green-400/30 hover:text-green-400' : 'border-gray-200 text-gray-500 hover:border-green-400/30 hover:text-green-500'} border border-dashed rounded-xl py-3 text-sm font-medium transition text-center`}>
              + Add Exercise
            </button>
            <div>
              <label className="text-xs uppercase tracking-widest text-gray-500 mb-2 block">Session Notes</label>
              <input value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
                placeholder="Optional notes..." className={input} />
            </div>
            <div className="flex gap-3">
              <button type="submit" disabled={submitting}
                className="bg-green-400 text-black font-bold px-6 py-3 rounded-xl hover:bg-green-300 transition text-sm uppercase tracking-wider disabled:opacity-50">
                {submitting ? 'Saving...' : editingId ? 'Update' : 'Log Workout'}
              </button>
              <button type="button" onClick={() => { setShowForm(false); setEditingId(null) }}
                className={`${darkMode ? 'bg-white/5 border-white/10 text-gray-400' : 'bg-gray-100 border-gray-200 text-gray-500'} border px-6 py-3 rounded-xl text-sm font-medium transition hover:border-red-400/30 hover:text-red-400`}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {[
          { key: 'workouts', label: 'Workouts',      icon: <Dumbbell size={14} /> },
          { key: 'goals',    label: 'Goals',          icon: <Trophy size={14} /> },
          { key: 'home',     label: 'Home Exercises', icon: <Home size={14} /> },
        ].map(tab => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key)}
            className={`flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-bold uppercase tracking-wider transition border
              ${activeTab === tab.key ? 'bg-green-400 text-black border-green-400' : darkMode ? 'bg-white/5 border-white/10 text-gray-400 hover:text-white' : 'bg-white border-gray-200 text-gray-500 hover:text-gray-900'}`}>
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {/* HOME EXERCISES TAB */}
      {activeTab === 'home' && (
        <div>
          <div className={`${card} p-1.5 flex gap-1.5 mb-6 w-fit`}>
            <button onClick={() => setHomeGoalType('loss')}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition
                ${homeGoalType === 'loss' ? 'bg-red-400 text-white shadow-[0_0_16px_rgba(248,113,113,0.35)]' : darkMode ? 'text-gray-400 hover:text-white' : 'text-gray-500 hover:text-gray-800'}`}>
              <TrendingDown size={16} /> Weight Loss
            </button>
            <button onClick={() => setHomeGoalType('gain')}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition
                ${homeGoalType === 'gain' ? 'bg-blue-400 text-white shadow-[0_0_16px_rgba(96,165,250,0.35)]' : darkMode ? 'text-gray-400 hover:text-white' : 'text-gray-500 hover:text-gray-800'}`}>
              <TrendingUp size={16} /> Weight Gain
            </button>
          </div>
          <div className={`rounded-2xl p-5 mb-6 ${homeGoalType === 'loss'
            ? 'bg-gradient-to-r from-red-500/15 to-orange-500/10 border border-red-400/20'
            : 'bg-gradient-to-r from-blue-500/15 to-indigo-500/10 border border-blue-400/20'}`}>
            <h2 className={`text-lg font-black uppercase mb-1 ${homeGoalType === 'loss' ? 'text-red-400' : 'text-blue-400'}`}>
              {homeGoalType === 'loss' ? '🔥 Weight Loss Exercises' : '💪 Weight Gain Exercises'}
            </h2>
            <p className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
              {homeGoalType === 'loss'
                ? `Ghar par karne wali cardio exercises — koi equipment nahi chahiye. ${HOME_EXERCISES.weightLoss.length} exercises available.`
                : `Ghar par karne wali muscle-building exercises — sirf apni body weight se. ${HOME_EXERCISES.weightGain.length} exercises available.`}
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {(homeGoalType === 'loss' ? HOME_EXERCISES.weightLoss : HOME_EXERCISES.weightGain).map(ex => (
              <ExerciseCard key={ex.id} exercise={ex} type={homeGoalType} darkMode={darkMode} />
            ))}
          </div>
          <div className={`${card} p-5 mt-6`}>
            <h3 className="text-sm font-black uppercase mb-3 text-green-400">
              📅 {homeGoalType === 'loss' ? 'Weight Loss' : 'Weight Gain'} — Weekly Plan
            </h3>
            {homeGoalType === 'loss' ? (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
                {[
                  { day: 'Monday', plan: 'Jumping Jacks + High Knees' },
                  { day: 'Tuesday', plan: 'Burpees + Mountain Climbers' },
                  { day: 'Wednesday', plan: 'REST / Walk' },
                  { day: 'Thursday', plan: 'Jump Rope + Squat Jumps' },
                  { day: 'Friday', plan: 'Lateral Shuffles + Box Steps' },
                  { day: 'Saturday', plan: 'Squat Press + Speed Skaters' },
                  { day: 'Sunday', plan: 'REST' },
                ].map(d => (
                  <div key={d.day} className={`${darkMode ? 'bg-white/5' : 'bg-gray-50'} rounded-xl p-3`}>
                    <p className="font-bold text-green-400 mb-1">{d.day}</p>
                    <p className={darkMode ? 'text-gray-300' : 'text-gray-600'}>{d.plan}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
                {[
                  { day: 'Monday', plan: 'Push-Ups + Diamond Push-Ups' },
                  { day: 'Tuesday', plan: 'Squats + Bulgarian Split Squat' },
                  { day: 'Wednesday', plan: 'REST / Stretch' },
                  { day: 'Thursday', plan: 'Tricep Dips + Pike Push-Ups' },
                  { day: 'Friday', plan: 'Plank + Superman Hold + Bear Crawl' },
                  { day: 'Saturday', plan: 'Lunges + Glute Bridges + Wall Sit' },
                  { day: 'Sunday', plan: 'REST' },
                ].map(d => (
                  <div key={d.day} className={`${darkMode ? 'bg-white/5' : 'bg-gray-50'} rounded-xl p-3`}>
                    <p className="font-bold text-blue-400 mb-1">{d.day}</p>
                    <p className={darkMode ? 'text-gray-300' : 'text-gray-600'}>{d.plan}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* WORKOUTS TAB */}
      {activeTab === 'workouts' && (
        <>
          {/* SEARCH & FILTER BAR */}
          <WorkoutSearchFilter
            filters={wFilters}
            setFilters={setWFilters}
            darkMode={darkMode}
            resultCount={loading ? null : filteredWorkouts.length}
          />

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              {[...Array(4)].map((_, i) => (
                <div key={i} className={`${darkMode ? 'bg-white/5' : 'bg-gray-100'} rounded-2xl h-40 animate-pulse`} />
              ))}
            </div>
          ) : filteredWorkouts.length === 0 ? (
            <div className={`${card} p-12 flex flex-col items-center justify-center text-gray-500 mb-6`}>
              <Dumbbell size={40} className="mb-3 opacity-30" />
              <p className="text-sm">
                {workouts.length === 0 ? 'No workouts yet. Log your first session!' : 'No results match your filters.'}
              </p>
              {workouts.length > 0 && (
                <button
                  onClick={() => setWFilters({ q: '', category: 'all', status: '', dateRange: '', sort: 'date-desc', hasPR: false })}
                  className="mt-2 text-xs text-green-400 hover:underline">
                  Clear all filters
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              {filteredWorkouts.map(w => (
                <div key={w._id} className={`${card} p-5 hover:border-green-500/30 transition`}>
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-base font-black uppercase">{w.title}</h3>
                        {w.completed && <span className="text-xs bg-green-400/10 text-green-400 border border-green-400/20 px-2 py-0.5 rounded-full font-bold">Done ✓</span>}
                        {w.exercises?.some(ex => ex.personalRecord) && <Trophy size={13} className="text-yellow-400" />}
                      </div>
                      <p className="text-xs text-gray-500">
                        {new Date(w.scheduledDate).toLocaleDateString('en', { weekday: 'short', month: 'short', day: 'numeric' })}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {!w.completed && (
                        <button onClick={() => handleComplete(w._id)}
                          className="text-xs bg-green-400/10 border border-green-400/20 text-green-400 px-3 py-1.5 rounded-lg hover:bg-green-400/20 transition font-bold">
                          Complete
                        </button>
                      )}
                      <button onClick={() => handleEdit(w)} className="text-gray-500 hover:text-green-400 transition p-1"><Pencil size={14} /></button>
                      <button onClick={() => handleDelete(w._id)} className="text-gray-500 hover:text-red-400 transition p-1"><Trash2 size={14} /></button>
                    </div>
                  </div>
                  <div className="flex flex-col gap-2">
                    {w.exercises?.map((ex, i) => (
                      <div key={i} className={`flex items-center justify-between ${darkMode ? 'bg-white/3' : 'bg-gray-50'} rounded-xl px-3 py-2`}>
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full" style={{ background: CATEGORY_COLORS[ex.category] }} />
                          <span className="text-sm font-medium">{ex.exerciseName}</span>
                          {ex.personalRecord && <Trophy size={12} className="text-yellow-400" />}
                        </div>
                        <span className="text-xs text-gray-500">{ex.sets?.length} sets</span>
                      </div>
                    ))}
                  </div>
                  {w.notes && <p className="text-xs text-gray-500 mt-3 pt-3 border-t border-white/10">{w.notes}</p>}
                </div>
              ))}
            </div>
          )}

          {/* Progress Chart */}
          <div className={`${card} p-6`}>
            <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
              <div>
                <h2 className="text-sm font-black uppercase">Progress Chart</h2>
                <p className="text-gray-500 text-xs">Weight lifted over time per exercise</p>
              </div>
              <select value={chartExercise} onChange={e => setChartExercise(e.target.value)}
                className={input} style={{ width: 'auto' }}>
                <option value="">Select exercise...</option>
                {uniqueExercises.map(ex => <option key={ex} value={ex}>{ex}</option>)}
              </select>
            </div>
            {chartExercise && chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? '#ffffff08' : '#f0f0f0'} />
                  <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 11 }} />
                  <YAxis unit=" kg" axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{ background: darkMode ? '#111' : '#fff', border: '1px solid #4ade8030', borderRadius: '12px', color: darkMode ? '#fff' : '#111' }}
                    formatter={v => [`${v} kg`, 'Weight']}
                  />
                  <Line type="monotone" dataKey="weight" stroke="#4ade80" strokeWidth={2.5}
                    dot={{ fill: '#4ade80', r: 4 }} activeDot={{ r: 6 }} name={chartExercise} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-32 text-gray-500 text-sm">
                {chartExercise ? 'No weight data yet' : 'Select an exercise to view progress'}
              </div>
            )}
          </div>
        </>
      )}

      {/* GOALS TAB */}
      {activeTab === 'goals' && (
        <div className="flex flex-col gap-4">
          <div className="flex justify-end">
            <button onClick={() => setShowGoalForm(v => !v)}
              className="flex items-center gap-2 bg-green-400 text-black font-bold px-5 py-2.5 rounded-xl hover:bg-green-300 transition text-sm uppercase tracking-wider">
              <Plus size={16} /> Add Goal
            </button>
          </div>
          {showGoalForm && (
            <div className={`${card} p-6`}>
              <h2 className="text-base font-black uppercase mb-5">New Workout Goal</h2>
              <form onSubmit={handleGoalSubmit} className="flex flex-col gap-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs uppercase tracking-widest text-gray-500 mb-2 block">Exercise</label>
                    <input value={goalForm.exerciseName} onChange={e => setGoalForm(f => ({ ...f, exerciseName: e.target.value }))}
                      placeholder="e.g. Bench Press" className={input} required />
                  </div>
                  <div>
                    <label className="text-xs uppercase tracking-widest text-gray-500 mb-2 block">Target Weight (kg)</label>
                    <input type="number" value={goalForm.targetWeight} onChange={e => setGoalForm(f => ({ ...f, targetWeight: e.target.value }))}
                      placeholder="e.g. 100" className={input} />
                  </div>
                  <div>
                    <label className="text-xs uppercase tracking-widest text-gray-500 mb-2 block">Target Reps</label>
                    <input type="number" value={goalForm.targetReps} onChange={e => setGoalForm(f => ({ ...f, targetReps: e.target.value }))}
                      placeholder="e.g. 10" className={input} />
                  </div>
                  <div>
                    <label className="text-xs uppercase tracking-widest text-gray-500 mb-2 block">Deadline</label>
                    <input type="date" value={goalForm.deadline} onChange={e => setGoalForm(f => ({ ...f, deadline: e.target.value }))}
                      className={input} />
                  </div>
                </div>
                <div className="flex gap-3">
                  <button type="submit" className="bg-green-400 text-black font-bold px-6 py-3 rounded-xl hover:bg-green-300 transition text-sm uppercase tracking-wider">
                    Add Goal
                  </button>
                  <button type="button" onClick={() => setShowGoalForm(false)}
                    className={`${darkMode ? 'bg-white/5 border-white/10 text-gray-400' : 'bg-gray-100 border-gray-200 text-gray-500'} border px-6 py-3 rounded-xl text-sm font-medium transition`}>
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}
          {goals.length === 0 ? (
            <div className={`${card} p-12 flex flex-col items-center justify-center text-gray-500`}>
              <Trophy size={40} className="mb-3 opacity-30" />
              <p className="text-sm">No goals yet. Set your first workout goal!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {goals.map(g => {
                const weightPct = g.targetWeight ? Math.min((g.currentWeight / g.targetWeight) * 100, 100) : 0
                const repsPct   = g.targetReps   ? Math.min((g.currentReps   / g.targetReps)   * 100, 100) : 0
                return (
                  <div key={g._id} className={`${card} p-5 ${g.achieved ? 'border-green-400/30' : ''}`}
                    style={g.achieved ? { background: '#4ade8008' } : {}}>
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-base font-black uppercase">{g.exerciseName}</h3>
                          {g.achieved && <span className="text-xs bg-green-400/10 text-green-400 border border-green-400/20 px-2 py-0.5 rounded-full">Achieved 🏆</span>}
                        </div>
                        {g.deadline && <p className="text-xs text-gray-500 mt-1">Deadline: {new Date(g.deadline).toLocaleDateString()}</p>}
                      </div>
                      <button onClick={() => handleDeleteGoal(g._id)} className="text-gray-500 hover:text-red-400 transition p-1"><Trash2 size={14} /></button>
                    </div>
                    {g.targetWeight && (
                      <div className="mb-3">
                        <div className="flex justify-between text-xs mb-1.5">
                          <span className="text-gray-500">Weight</span>
                          <span className="font-bold text-green-400">{g.currentWeight} / {g.targetWeight} kg</span>
                        </div>
                        <div className={`w-full ${darkMode ? 'bg-white/10' : 'bg-gray-100'} rounded-full h-2`}>
                          <div className="h-2 rounded-full bg-green-400 transition-all duration-700"
                            style={{ width: `${weightPct}%`, boxShadow: '0 0 8px #4ade8060', minWidth: weightPct > 0 ? '8px' : '0' }} />
                        </div>
                        <p className="text-xs text-gray-500 mt-1">{Math.round(weightPct)}% complete</p>
                      </div>
                    )}
                    {g.targetReps && (
                      <div>
                        <div className="flex justify-between text-xs mb-1.5">
                          <span className="text-gray-500">Reps</span>
                          <span className="font-bold text-green-400">{g.currentReps} / {g.targetReps} reps</span>
                        </div>
                        <div className={`w-full ${darkMode ? 'bg-white/10' : 'bg-gray-100'} rounded-full h-2`}>
                          <div className="h-2 rounded-full bg-green-400 transition-all duration-700"
                            style={{ width: `${repsPct}%`, boxShadow: '0 0 8px #4ade8060', minWidth: repsPct > 0 ? '8px' : '0' }} />
                        </div>
                        <p className="text-xs text-gray-500 mt-1">{Math.round(repsPct)}% complete</p>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}
    </div>
  )
}