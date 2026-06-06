import { useState, useEffect, useRef, useCallback } from 'react'
import axios from 'axios'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import { useNavigate } from 'react-router-dom'
import {
  Sparkles, Send, BookOpen, RotateCcw,
  Calculator, Lightbulb, ArrowLeftRight,
  TrendingDown, TrendingUp, Minus, Search,
} from 'lucide-react'

const API = 'http://localhost:5003/api'

const GOAL_OPTIONS = [
  { value: 'lose',     label: 'Weight Loss', emoji: '⚡' },
  { value: 'maintain', label: 'Maintenance',  emoji: '⚖️' },
  { value: 'gain',     label: 'Muscle Gain',  emoji: '💪' },
]

const QUICK_ACTIONS = [
  { label: 'Post-workout meal?',   msg: 'gym ke baad kya khauon?',         emoji: '🏋️' },
  { label: 'High protein options', msg: 'high protein Pakistani foods',     emoji: '💪' },
  { label: 'Light dinner ideas',   msg: 'low calorie dinner options',       emoji: '🌙' },
  { label: "Today's status",       msg: 'aaj kitni calories ho gayi hain',  emoji: '📊' },
  { label: 'Snack suggestions',    msg: 'healthy snack batao',              emoji: '🍎' },
  { label: 'Weight loss tips',     msg: 'weight loss tips for Pakistan',    emoji: '🎯' },
]

// ─────────────────────────────────────────────────────────────
//  CHAT MESSAGE
// ─────────────────────────────────────────────────────────────
function ChatMessage({ msg, darkMode, onQuickReply }) {
  const isUser = msg.role === 'user'
  const card = darkMode ? 'bg-white/5 border-white/10' : 'bg-white border-gray-200'

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-3`}>
      {!isUser && (
        <div className="w-7 h-7 rounded-xl bg-green-400/20 border border-green-400/30 flex items-center justify-center mr-2 shrink-0 mt-1">
          <Sparkles size={12} className="text-green-400" />
        </div>
      )}
      <div className="max-w-[90%] flex flex-col gap-2">
        <div className={`px-3 py-2.5 rounded-2xl text-sm leading-relaxed
          ${isUser
            ? 'bg-green-400 text-black font-medium'
            : darkMode ? 'bg-white/5 border border-white/10 text-white' : 'bg-white border border-gray-200 text-gray-800'
          }`}>
          {msg.content.split('\n').map((line, i) => (
            <p key={i} className={line === '' ? 'h-2' : 'mb-0.5'}>
              {line.split(/(\*\*[^*]+\*\*)/).map((part, j) =>
                part.startsWith('**') && part.endsWith('**')
                  ? <strong key={j}>{part.slice(2, -2)}</strong>
                  : part
              )}
            </p>
          ))}
        </div>

        {!isUser && msg.suggestedFoods?.length > 0 && (
          <div className="flex flex-col gap-1.5">
            {msg.suggestedFoods.map((food, i) => (
              <div key={i} className={`${card} border rounded-xl px-3 py-2 flex items-center justify-between`}>
                <div className="flex items-center gap-2">
                  <span className="text-base">{food.emoji}</span>
                  <div>
                    <p className={`text-xs font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`}>{food.name}</p>
                    <p className="text-gray-500 text-xs">{food.servings?.[0]?.label || ''}</p>
                  </div>
                </div>
                <div className="flex gap-2 text-xs shrink-0">
                  <span className="text-yellow-400 font-bold">{food.servings?.[0]?.calories} kcal</span>
                  <span className="text-cyan-400 hidden sm:inline">P:{food.servings?.[0]?.protein}g</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {!isUser && msg.quickReplies?.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {msg.quickReplies.map((r, i) => (
              <button key={i} onClick={() => onQuickReply?.(r)}
                className={`text-xs px-2.5 py-1 rounded-full border transition
                  ${darkMode ? 'border-green-400/30 text-green-400 hover:bg-green-400/10' : 'border-green-500/30 text-green-600 hover:bg-green-50'}`}>
                {r}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
//  COMPARATOR TAB
// ─────────────────────────────────────────────────────────────
function ComparatorTab({ token, darkMode }) {
  const [a, setA] = useState('')
  const [b, setB] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const card = darkMode ? 'bg-white/5 border-white/10' : 'bg-white border-gray-200'
  const inp = `w-full border rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-green-400/50 transition
    ${darkMode ? 'bg-white/5 border-white/10 text-white placeholder-gray-600' : 'bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-400'}`

  const compare = async () => {
    if (!a.trim() || !b.trim()) { setError('Enter both food names'); return }
    setLoading(true); setError(''); setResult(null)
    try {
      const { data } = await axios.get(
        `${API}/ai-coach/compare?a=${encodeURIComponent(a)}&b=${encodeURIComponent(b)}`,
        { headers: { Authorization: `Bearer ${token}` } }
      )
      setResult(data.data)
    } catch (e) {
      setError(e.response?.data?.message || 'Food not found in our database')
    } finally { setLoading(false) }
  }

  const MacroBar = ({ label, aVal, bVal, unit, lowerIsBetter }) => {
    const aWins = lowerIsBetter ? aVal <= bVal : aVal >= bVal
    const bWins = lowerIsBetter ? bVal <= aVal : bVal >= aVal
    const total = aVal + bVal || 1
    return (
      <div className="mb-3">
        <div className="flex justify-between items-center mb-1">
          <span className="text-xs text-gray-500 uppercase tracking-widest">{label}</span>
          <span className="text-xs text-gray-500">{unit}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className={`text-sm font-bold w-10 text-right ${aWins ? 'text-green-400' : darkMode ? 'text-white' : 'text-gray-700'}`}>{aVal}</span>
          <div className="flex-1 h-2 rounded-full overflow-hidden flex gap-0.5">
            <div className={`h-full rounded-full transition-all ${aWins ? 'bg-green-400' : 'bg-gray-500/30'}`} style={{ width: `${(aVal / total) * 100}%` }} />
            <div className={`h-full rounded-full transition-all ${bWins ? 'bg-blue-400' : 'bg-gray-500/30'}`} style={{ width: `${(bVal / total) * 100}%` }} />
          </div>
          <span className={`text-sm font-bold w-10 ${bWins ? 'text-blue-400' : darkMode ? 'text-white' : 'text-gray-700'}`}>{bVal}</span>
        </div>
      </div>
    )
  }

  return (
    <div>
      <h2 className="text-base md:text-lg font-black uppercase mb-1 flex items-center gap-2">
        <ArrowLeftRight size={16} className="text-green-400" /> Food Comparator
      </h2>
      <p className="text-gray-500 text-xs md:text-sm mb-4">Compare any two Pakistani foods side by side</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
        <div>
          <label className="text-xs uppercase tracking-widest text-gray-500 mb-1.5 block">Food A</label>
          <input value={a} onChange={e => setA(e.target.value)} onKeyDown={e => e.key === 'Enter' && compare()} placeholder="e.g. chicken tikka" className={inp} />
        </div>
        <div>
          <label className="text-xs uppercase tracking-widest text-gray-500 mb-1.5 block">Food B</label>
          <input value={b} onChange={e => setB(e.target.value)} onKeyDown={e => e.key === 'Enter' && compare()} placeholder="e.g. biryani" className={inp} />
        </div>
      </div>

      {error && <p className="text-red-400 text-xs mb-3">{error}</p>}

      <button onClick={compare} disabled={loading}
        className="w-full bg-green-400 text-black font-bold py-2.5 rounded-xl hover:bg-green-300 transition text-sm uppercase tracking-wider mb-4 disabled:opacity-50">
        {loading ? 'Comparing…' : '⚡ Compare Now'}
      </button>

      {result && (
        <div>
          <div className="grid grid-cols-2 gap-2 mb-4">
            {[['a', result.foodA, 'text-green-400'], ['b', result.foodB, 'text-blue-400']].map(([key, food, color]) => (
              <div key={key} className={`${card} border rounded-xl p-3 text-center`}>
                <p className="text-2xl mb-1">{food.emoji}</p>
                <p className={`text-xs font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`}>{food.name}</p>
                <p className="text-gray-500 text-xs mt-0.5 hidden sm:block">{food.serving?.label}</p>
                <p className={`text-xl font-black mt-1 ${color}`}>{food.serving?.calories}</p>
                <p className="text-gray-500 text-xs">kcal</p>
              </div>
            ))}
          </div>

          <div className={`${card} border rounded-xl p-4 mb-3`}>
            <MacroBar label="Calories" aVal={result.comparison.calories.a} bVal={result.comparison.calories.b} unit="kcal" lowerIsBetter={true} />
            <MacroBar label="Protein"  aVal={result.comparison.protein.a}  bVal={result.comparison.protein.b}  unit="g"    lowerIsBetter={false} />
            <MacroBar label="Carbs"    aVal={result.comparison.carbs.a}    bVal={result.comparison.carbs.b}    unit="g"    lowerIsBetter={true} />
            <MacroBar label="Fats"     aVal={result.comparison.fats.a}     bVal={result.comparison.fats.b}     unit="g"    lowerIsBetter={true} />
          </div>

          <div className={`${darkMode ? 'bg-green-400/10 border-green-400/20' : 'bg-green-50 border-green-200'} border rounded-xl p-3`}>
            <p className="text-xs uppercase tracking-widest text-gray-500 mb-1">🏆 Verdict</p>
            <p className={`font-bold text-sm ${darkMode ? 'text-white' : 'text-gray-800'}`}>
              {result.verdict.winner === 'tie' ? '🤝 Both foods are nutritionally similar' : `${result.verdict.winner} wins — ${result.verdict.reason}`}
            </p>
          </div>
        </div>
      )}

      {!result && (
        <div>
          <p className="text-xs uppercase tracking-widest text-gray-500 mb-2">Popular Comparisons</p>
          <div className="flex flex-wrap gap-2">
            {[['biryani','daal chawal'],['chapati','naan'],['chicken tikka','chicken karahi'],['paratha','brown roti'],['lassi','doodh']].map(([x, y]) => (
              <button key={x} onClick={() => { setA(x); setB(y) }}
                className={`text-xs px-2.5 py-1.5 rounded-full border transition
                  ${darkMode ? 'border-white/10 text-gray-400 hover:text-white hover:border-white/30' : 'border-gray-200 text-gray-500 hover:text-gray-800'}`}>
                {x} vs {y}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
//  ENCYCLOPEDIA TAB
// ─────────────────────────────────────────────────────────────
function EncyclopediaTab({ token, darkMode }) {
  const [foods, setFoods] = useState([])
  const [cats, setCats] = useState([])
  const [category, setCat] = useState('')
  const [gymOnly, setGymOnly] = useState(false)
  const [dietOnly, setDietOnly] = useState(false)
  const [sort, setSort] = useState('name')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(false)
  const [selected, setSelected] = useState(null)

  const card = darkMode ? 'bg-white/5 border-white/10' : 'bg-white border-gray-200'
  const inp = `border rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-green-400/50 transition
    ${darkMode ? 'bg-white/5 border-white/10 text-white placeholder-gray-600' : 'bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-400'}`

  const fetchFoods = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ limit: 40, sort })
      if (category) params.set('category', category)
      if (gymOnly)  params.set('gymOnly', 'true')
      if (dietOnly) params.set('dietOnly', 'true')
      const { data } = await axios.get(`${API}/ai-coach/encyclopedia?${params}`, { headers: { Authorization: `Bearer ${token}` } })
      setFoods(data.data)
      setCats(data.categories || [])
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }, [token, category, gymOnly, dietOnly, sort])

  useEffect(() => { fetchFoods() }, [fetchFoods])

  const filtered = search ? foods.filter(f => f.name.toLowerCase().includes(search.toLowerCase())) : foods

  return (
    <div>
      <h2 className="text-base md:text-lg font-black uppercase mb-1 flex items-center gap-2">
        <BookOpen size={16} className="text-green-400" /> Food Encyclopedia
      </h2>
      <p className="text-gray-500 text-xs md:text-sm mb-4">Browse {foods.length}+ Pakistani foods with full nutrition info</p>

      {/* Filters — scrollable row on mobile */}
      <div className="flex gap-2 mb-4 overflow-x-auto pb-2 flex-nowrap md:flex-wrap">
        <div className="relative shrink-0">
          <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-500" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search…" className={`${inp} pl-7 w-36 md:w-48`} />
        </div>
        <select value={category} onChange={e => setCat(e.target.value)} className={`${inp} shrink-0`}>
          <option value="">All</option>
          {cats.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <select value={sort} onChange={e => setSort(e.target.value)} className={`${inp} shrink-0`}>
          <option value="name">Name</option>
          <option value="calories">Calories ↑</option>
          <option value="protein">Protein ↓</option>
        </select>
        <button onClick={() => setGymOnly(!gymOnly)} className={`shrink-0 px-3 py-2 rounded-xl border text-xs font-bold transition ${gymOnly ? 'bg-green-400 text-black border-green-400' : darkMode ? 'border-white/10 text-gray-500 hover:text-white' : 'border-gray-200 text-gray-500'}`}>
          💪 Gym
        </button>
        <button onClick={() => setDietOnly(!dietOnly)} className={`shrink-0 px-3 py-2 rounded-xl border text-xs font-bold transition ${dietOnly ? 'bg-green-400 text-black border-green-400' : darkMode ? 'border-white/10 text-gray-500 hover:text-white' : 'border-gray-200 text-gray-500'}`}>
          🥗 Diet
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-32 text-gray-500 text-sm">Loading…</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[400px] md:max-h-[500px] overflow-y-auto pr-1">
          {filtered.map(food => (
            <button key={food.id} onClick={() => setSelected(selected?.id === food.id ? null : food)}
              className={`${card} border rounded-xl p-3 text-left transition hover:border-green-400/30 ${selected?.id === food.id ? 'border-green-400/50 bg-green-400/5' : ''}`}>
              <div className="flex items-center gap-2 mb-1.5">
                <span className="text-lg">{food.emoji}</span>
                <div className="flex-1 min-w-0">
                  <p className={`text-xs font-bold truncate ${darkMode ? 'text-white' : 'text-gray-800'}`}>{food.name}</p>
                  <p className="text-gray-500 text-xs">{food.category}</p>
                </div>
                {food.gymFriendly && <span className="text-xs bg-green-400/10 text-green-400 border border-green-400/20 px-1.5 py-0.5 rounded-full shrink-0">💪</span>}
              </div>
              <div className="flex gap-2 text-xs">
                <span className="text-yellow-400 font-bold">{food.servings[0].calories} kcal</span>
                <span className="text-cyan-400">P:{food.servings[0].protein}g</span>
                <span className="text-amber-400">C:{food.servings[0].carbs}g</span>
                <span className="text-rose-400">F:{food.servings[0].fats}g</span>
              </div>
              {selected?.id === food.id && (
                <div className="mt-2 pt-2 border-t border-white/10">
                  {food.servings.map((srv, i) => (
                    <div key={i} className={`flex justify-between text-xs py-1 border-b last:border-0 ${darkMode ? 'border-white/5' : 'border-gray-100'}`}>
                      <span className={darkMode ? 'text-gray-300' : 'text-gray-600'}>{srv.label}</span>
                      <span className="text-yellow-400 font-bold">{srv.calories} kcal</span>
                    </div>
                  ))}
                  <div className="flex flex-wrap gap-1 mt-2">
                    {food.tags.map(t => (
                      <span key={t} className={`text-xs px-1.5 py-0.5 rounded-full ${darkMode ? 'bg-white/5 text-gray-400' : 'bg-gray-100 text-gray-500'}`}>{t}</span>
                    ))}
                  </div>
                </div>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
//  TDEE CALCULATOR TAB
// ─────────────────────────────────────────────────────────────
function TDEETab({ token, darkMode }) {
  const [form, setForm] = useState({ age: '', weight: '', height: '', gender: 'male', activity: 'moderate' })
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)

  const card = darkMode ? 'bg-white/5 border-white/10' : 'bg-white border-gray-200'
  const inp = `w-full border rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-green-400/50 transition
    ${darkMode ? 'bg-white/5 border-white/10 text-white placeholder-gray-600' : 'bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-400'}`

  const calculate = async () => {
    if (!form.age || !form.weight || !form.height) return
    setLoading(true)
    try {
      const { data } = await axios.get(`${API}/ai-coach/tdee?${new URLSearchParams(form)}`, { headers: { Authorization: `Bearer ${token}` } })
      setResult(data.data)
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }

  const f = (key, val) => setForm(prev => ({ ...prev, [key]: val }))

  return (
    <div>
      <h2 className="text-base md:text-lg font-black uppercase mb-1 flex items-center gap-2">
        <Calculator size={16} className="text-green-400" /> TDEE Calculator
      </h2>
      <p className="text-gray-500 text-xs md:text-sm mb-4">Find your daily calorie needs</p>

      {/* Age Weight Height — 3 cols on sm+, 1 col on xs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-3">
        {[['Age', 'age', '22'], ['Weight (kg)', 'weight', '70'], ['Height (cm)', 'height', '175']].map(([lbl, key, ph]) => (
          <div key={key}>
            <label className="text-xs uppercase tracking-widest text-gray-500 mb-1.5 block">{lbl}</label>
            <input type="number" value={form[key]} onChange={e => f(key, e.target.value)} placeholder={ph} className={inp} />
          </div>
        ))}
      </div>

      {/* Gender */}
      <div className="mb-3">
        <label className="text-xs uppercase tracking-widest text-gray-500 mb-1.5 block">Gender</label>
        <div className="grid grid-cols-2 gap-2">
          {['male', 'female'].map(g => (
            <button key={g} type="button" onClick={() => f('gender', g)}
              className={`py-2.5 rounded-xl text-xs font-bold border transition uppercase
                ${form.gender === g ? 'bg-green-400 text-black border-green-400' : darkMode ? 'border-white/10 text-gray-500 hover:text-white bg-white/5' : 'border-gray-200 text-gray-500 bg-gray-50'}`}>
              {g === 'male' ? '👨 Male' : '👩 Female'}
            </button>
          ))}
        </div>
      </div>

      {/* Activity */}
      <div className="mb-4">
        <label className="text-xs uppercase tracking-widest text-gray-500 mb-1.5 block">Activity Level</label>
        <div className="grid grid-cols-1 gap-2">
          {[
            ['sedentary','🪑 Sedentary','Desk job, no exercise'],
            ['light','🚶 Light','Walk 1-3x/week'],
            ['moderate','🏃 Moderate','Exercise 3-5x/week'],
            ['active','🏋️ Active','Hard exercise 6-7x/week'],
            ['very_active','⚡ Very Active','Athlete, physical job'],
          ].map(([val, label, desc]) => (
            <button key={val} type="button" onClick={() => f('activity', val)}
              className={`flex items-center justify-between px-3 py-2.5 rounded-xl border text-left transition
                ${form.activity === val ? 'border-green-400/50 bg-green-400/10' : darkMode ? 'border-white/10 hover:bg-white/5' : 'border-gray-200 hover:bg-gray-50'}`}>
              <div>
                <p className={`text-sm font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`}>{label}</p>
                <p className="text-gray-500 text-xs">{desc}</p>
              </div>
              {form.activity === val && <span className="text-green-400">✓</span>}
            </button>
          ))}
        </div>
      </div>

      <button onClick={calculate} disabled={loading || !form.age || !form.weight || !form.height}
        className="w-full bg-green-400 text-black font-bold py-3 rounded-xl hover:bg-green-300 transition text-sm uppercase tracking-wider disabled:opacity-50 mb-4">
        {loading ? 'Calculating…' : '⚡ Calculate My TDEE'}
      </button>

      {result && (
        <div className="flex flex-col gap-3">
          <div className={`${card} border rounded-xl p-4`}>
            <div className="flex justify-between items-center">
              <div>
                <p className="text-xs uppercase tracking-widest text-gray-500 mb-1">BMI</p>
                <p className="text-3xl md:text-4xl font-black text-green-400">{result.bmi}</p>
                <p className="text-sm font-bold text-gray-400 mt-1">{result.bmiCategory.label}</p>
              </div>
              <div className="text-right">
                <p className="text-xs uppercase tracking-widest text-gray-500 mb-1">BMR</p>
                <p className="text-2xl font-black">{result.bmr}</p>
                <p className="text-xs text-gray-500">kcal at rest</p>
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-2 italic">{result.bmiCategory.advice}</p>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {[
              { label: 'Weight Loss', val: result.goals.lose,    color: '#f87171', emoji: '⚡' },
              { label: 'Maintain',    val: result.goals.maintain, color: '#4ade80', emoji: '⚖️' },
              { label: 'Muscle Gain', val: result.goals.gain,     color: '#22d3ee', emoji: '💪' },
            ].map(({ label, val, color, emoji }) => (
              <div key={label} className={`${card} border rounded-xl p-3 text-center`}>
                <p className="text-base mb-1">{emoji}</p>
                <p className="text-lg md:text-2xl font-black" style={{ color }}>{val}</p>
                <p className="text-gray-500 text-xs mt-0.5">kcal/day</p>
                <p className="text-xs font-bold mt-1" style={{ color }}>{label}</p>
              </div>
            ))}
          </div>

          <div className={`${darkMode ? 'bg-cyan-400/10 border-cyan-400/20' : 'bg-cyan-50 border-cyan-200'} border rounded-xl p-4`}>
            <p className="text-xs uppercase tracking-widest text-gray-500 mb-1">💪 Daily Protein Target</p>
            <p className="text-3xl font-black text-cyan-400">{result.proteinTarget}g</p>
            <p className="text-gray-500 text-xs mt-1">Spread across meals for best results.</p>
          </div>
        </div>
      )}
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
//  TIPS TAB
// ─────────────────────────────────────────────────────────────
function TipsTab({ token, darkMode }) {
  const [tips, setTips] = useState([])
  const [filter, setFilter] = useState('all')
  const [today, setToday] = useState(null)

  useEffect(() => {
    axios.get(`${API}/ai-coach/tips`, { headers: { Authorization: `Bearer ${token}` } }).then(r => setTips(r.data.data || [])).catch(() => {})
    axios.get(`${API}/ai-coach/tip`,  { headers: { Authorization: `Bearer ${token}` } }).then(r => setToday(r.data.data)).catch(() => {})
  }, [token])

  const card = darkMode ? 'bg-white/5 border-white/10' : 'bg-white border-gray-200'
  const cats = ['all', ...new Set(tips.map(t => t.category))]
  const filtered = filter === 'all' ? tips : tips.filter(t => t.category === filter)

  return (
    <div>
      <h2 className="text-base md:text-lg font-black uppercase mb-1 flex items-center gap-2">
        <Lightbulb size={16} className="text-green-400" /> Nutrition Tips
      </h2>
      <p className="text-gray-500 text-xs md:text-sm mb-4">Pakistani-specific advice, updated daily</p>

      {today && (
        <div className={`${darkMode ? 'bg-green-400/10 border-green-400/30' : 'bg-green-50 border-green-300'} border rounded-xl p-4 mb-4`}>
          <p className="text-xs uppercase tracking-widest text-green-400 mb-2">✨ Today's Tip</p>
          <p className="text-xl mb-2">{today.emoji}</p>
          <p className={`text-sm font-medium leading-relaxed ${darkMode ? 'text-white' : 'text-gray-800'}`}>{today.tip}</p>
          <span className={`inline-block mt-2 text-xs px-2 py-0.5 rounded-full ${darkMode ? 'bg-white/10 text-gray-400' : 'bg-white text-gray-500 border border-gray-200'}`}>{today.category}</span>
        </div>
      )}

      {/* Category pills — scrollable on mobile */}
      <div className="flex gap-2 mb-4 overflow-x-auto pb-2 flex-nowrap md:flex-wrap">
        {cats.map(c => (
          <button key={c} onClick={() => setFilter(c)}
            className={`shrink-0 px-3 py-1 rounded-full text-xs font-semibold border transition capitalize
              ${filter === c ? 'bg-green-400 text-black border-green-400' : darkMode ? 'border-white/10 text-gray-500 hover:text-white' : 'border-gray-200 text-gray-500 hover:text-gray-800'}`}>
            {c}
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-2 max-h-[400px] md:max-h-[480px] overflow-y-auto pr-1">
        {filtered.map((tip, i) => (
          <div key={i} className={`${card} border rounded-xl p-3 flex gap-3 items-start`}>
            <span className="text-lg shrink-0">{tip.emoji}</span>
            <div>
              <p className={`text-sm leading-relaxed ${darkMode ? 'text-white' : 'text-gray-800'}`}>{tip.tip}</p>
              <span className={`inline-block mt-1.5 text-xs px-2 py-0.5 rounded-full capitalize ${darkMode ? 'bg-white/5 text-gray-500' : 'bg-gray-100 text-gray-500'}`}>{tip.category}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
//  MAIN PAGE
// ─────────────────────────────────────────────────────────────
export default function AICoachPage() {
  const { token }    = useAuth()
  const { darkMode } = useTheme()
  const navigate     = useNavigate()

  const [activeTab, setActiveTab] = useState('chat')
  const [goal,      setGoal]      = useState('maintain')
  const [messages,  setMessages]  = useState([{
    role: 'assistant',
    content: "👋 Assalam o Alaikum! I'm your **PulseFit AI Nutrition Coach**.\n\nI know 160+ Pakistani foods — from Chicken Karahi to Halwa Puri — and I'm here to help you eat smarter.\n\nAsk me anything about Pakistani food, nutrition, or your fitness goals!",
    suggestedFoods: [],
    quickReplies: ['Post-workout meal?', 'High protein foods', 'Weight loss tips', "Today's status"],
  }])
  const [input,     setInput]     = useState('')
  const [loading,   setLoading]   = useState(false)
  const [profile,   setProfile]   = useState(null)
  const [todayCals, setTodayCals] = useState(0)
  const messagesEnd = useRef(null)

  useEffect(() => {
    if (!token) { navigate('/login'); return }
    axios.get(`${API}/auth/me`, { headers: { Authorization: `Bearer ${token}` } }).then(r => setProfile(r.data)).catch(() => {})
    axios.get(`${API}/nutrition/today`, { headers: { Authorization: `Bearer ${token}` } }).then(r => setTodayCals(r.data.summary?.totalCalories || 0)).catch(() => {})
  }, [token, navigate])

  useEffect(() => { messagesEnd.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages])

  const sendMessage = useCallback(async (text) => {
    const msg = (text || input).trim()
    if (!msg || loading) return
    setInput('')
    setMessages(prev => [...prev, { role: 'user', content: msg }])
    setLoading(true)
    try {
      const { data } = await axios.post(`${API}/ai-coach/chat`, {
        message: msg, goal, lifestyle: 'student',
        calorieGoal: profile?.calorieGoal || 2000,
        todayCalories: todayCals,
      }, { headers: { Authorization: `Bearer ${token}` } })
      const d = data.data
      setMessages(prev => [...prev, {
        role: 'assistant', content: d.response,
        suggestedFoods: d.suggestedFoods, quickReplies: d.quickReplies,
      }])
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: '⚠️ Something went wrong. Please try again.', suggestedFoods: [], quickReplies: [] }])
    } finally { setLoading(false) }
  }, [input, loading, goal, profile, todayCals, token])

  const TABS = [
    { id: 'chat',         label: 'AI Chat',    icon: Sparkles },
    { id: 'compare',      label: 'Compare',    icon: ArrowLeftRight },
    { id: 'encyclopedia', label: 'Foods',      icon: BookOpen },
    { id: 'tdee',         label: 'Calculator', icon: Calculator },
    { id: 'tips',         label: 'Tips',       icon: Lightbulb },
  ]

  const card = darkMode ? 'bg-white/5 border-white/10' : 'bg-white border-gray-200'
  const GOAL = profile?.calorieGoal || 2000

  return (
    <div className="min-h-screen">
      <div className="p-4 md:p-8">

        {/* ── Header ── */}
        <div className="mb-6 md:mb-10">
          <p className="text-gray-500 text-xs md:text-sm uppercase tracking-widest mb-1">Your Personal</p>
          <h1 className="text-2xl md:text-3xl font-black uppercase flex items-center gap-2 md:gap-3">
            <Sparkles size={24} className="text-green-400" /> AI Nutrition Coach
          </h1>
          <p className="text-gray-500 text-xs md:text-sm mt-1">Powered by 160+ Pakistani foods — no external AI, just real local data</p>
        </div>

        {/* ── Goal Selector ── */}
        <div className={`${card} border rounded-2xl md:rounded-3xl p-4 md:p-6 mb-4 md:mb-6`}>
          <p className="text-xs uppercase tracking-widest text-gray-500 mb-3">Your Current Goal</p>
          <div className="grid grid-cols-3 gap-2 md:gap-3">
            {GOAL_OPTIONS.map(g => (
              <button key={g.value} onClick={() => setGoal(g.value)}
                className={`py-3 md:py-4 rounded-xl md:rounded-2xl text-xs md:text-sm font-bold border transition flex flex-col items-center gap-1
                  ${goal === g.value ? 'bg-green-400 border-green-400 text-black' : darkMode ? 'border-white/10 text-gray-500 hover:text-white bg-white/5' : 'border-gray-200 text-gray-500 hover:text-gray-900 bg-gray-50'}`}>
                <span className="text-lg md:text-xl">{g.emoji}</span>
                <span className="leading-tight text-center">{g.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* ── Today Progress ── */}
        {todayCals > 0 && (
          <div className={`${card} border rounded-2xl md:rounded-3xl p-4 md:p-6 mb-4 md:mb-6`}>
            <div className="flex justify-between items-baseline mb-2 md:mb-3">
              <span className="text-gray-500 text-xs md:text-sm uppercase tracking-widest">Today's Progress</span>
              <span className="text-xs md:text-sm text-gray-400">
                <span className={`font-bold text-base md:text-lg ${darkMode ? 'text-white' : 'text-gray-800'}`}>{todayCals}</span> / {GOAL} kcal
              </span>
            </div>
            <div className={`h-2.5 md:h-3 ${darkMode ? 'bg-white/10' : 'bg-gray-100'} rounded-full overflow-hidden`}>
              <div className="h-full rounded-full transition-all duration-700"
                style={{ width: `${Math.min((todayCals / GOAL) * 100, 100)}%`, background: 'linear-gradient(90deg,#4ade80,#22d3ee)', boxShadow: '0 0 10px #4ade8050' }} />
            </div>
            <p className="text-xs text-gray-500 mt-1.5 text-right">
              {GOAL - todayCals > 0 ? `${GOAL - todayCals} kcal remaining` : '🎉 Daily goal reached!'}
            </p>
          </div>
        )}

        {/* ── Tabs ── */}
        <div className="flex gap-1.5 md:gap-2 mb-4 md:mb-6 overflow-x-auto pb-2">
          {TABS.map(tab => {
            const Icon = tab.icon
            return (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 px-3 md:px-5 py-2 md:py-3 rounded-xl md:rounded-2xl text-xs md:text-sm font-bold border transition whitespace-nowrap shrink-0
                  ${activeTab === tab.id ? 'bg-green-400 text-black border-green-400' : darkMode ? 'border-white/10 text-gray-500 hover:text-white bg-white/5' : 'border-gray-200 text-gray-500 hover:text-gray-900 bg-white'}`}>
                <Icon size={14} />
                {tab.label}
              </button>
            )
          })}
        </div>

        {/* ── Tab Content ── */}
        <div className={`${card} border rounded-2xl md:rounded-3xl p-4 md:p-8`}>

          {/* CHAT */}
          {activeTab === 'chat' && (
            <div>
              {/* Quick actions */}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mb-4">
                {QUICK_ACTIONS.map(action => (
                  <button key={action.label} onClick={() => sendMessage(action.msg)}
                    className={`flex items-center gap-2 px-3 py-2.5 md:py-3 rounded-xl border text-left transition text-xs md:text-sm font-medium
                      ${darkMode ? 'border-white/10 hover:bg-white/5 hover:border-green-400/30 text-gray-400 hover:text-white' : 'border-gray-200 hover:bg-gray-50 text-gray-600 hover:text-gray-800'}`}>
                    <span className="text-base md:text-lg shrink-0">{action.emoji}</span>
                    <span className="leading-tight">{action.label}</span>
                  </button>
                ))}
              </div>

              {/* Messages */}
              <div className={`${darkMode ? 'bg-white/3 border border-white/5' : 'bg-gray-50 border border-gray-100'} rounded-xl md:rounded-2xl p-3 md:p-5 mb-3 md:mb-4 min-h-[240px] md:min-h-[350px] max-h-[380px] md:max-h-[500px] overflow-y-auto`}>
                {messages.map((msg, i) => (
                  <ChatMessage key={i} msg={msg} darkMode={darkMode} onQuickReply={sendMessage} />
                ))}
                {loading && (
                  <div className="flex justify-start mb-3">
                    <div className="w-7 h-7 rounded-xl bg-green-400/20 border border-green-400/30 flex items-center justify-center mr-2 shrink-0">
                      <Sparkles size={12} className="text-green-400" />
                    </div>
                    <div className={`px-4 py-3 rounded-2xl ${darkMode ? 'bg-white/5 border border-white/10' : 'bg-white border border-gray-200'}`}>
                      <div className="flex gap-1">
                        {[0,1,2].map(i => <div key={i} className="w-2 h-2 rounded-full bg-green-400 animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />)}
                      </div>
                    </div>
                  </div>
                )}
                <div ref={messagesEnd} />
              </div>

              {/* Input */}
              <div className="flex gap-2">
                <input value={input} onChange={e => setInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage()}
                  placeholder="Ask about food… (English ya Urdu mein)"
                  className={`flex-1 border rounded-xl md:rounded-2xl px-4 py-3 text-sm focus:outline-none focus:border-green-400/50 transition
                    ${darkMode ? 'bg-white/5 border-white/10 text-white placeholder-gray-600' : 'bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-400'}`}
                />
                <button onClick={() => sendMessage()} disabled={!input.trim() || loading}
                  className="bg-green-400 text-black font-bold px-4 py-3 rounded-xl md:rounded-2xl hover:bg-green-300 transition disabled:opacity-50 shrink-0 shadow-[0_0_15px_rgba(74,222,128,0.3)]">
                  <Send size={16} />
                </button>
                <button onClick={() => setMessages(messages.slice(0, 1))}
                  className={`p-3 rounded-xl md:rounded-2xl border transition ${darkMode ? 'border-white/10 text-gray-500 hover:text-white' : 'border-gray-200 text-gray-400 hover:text-gray-700'}`}>
                  <RotateCcw size={16} />
                </button>
              </div>
            </div>
          )}

          {activeTab === 'compare'      && <ComparatorTab  token={token} darkMode={darkMode} />}
          {activeTab === 'encyclopedia' && <EncyclopediaTab token={token} darkMode={darkMode} />}
          {activeTab === 'tdee'         && <TDEETab         token={token} darkMode={darkMode} />}
          {activeTab === 'tips'         && <TipsTab         token={token} darkMode={darkMode} />}
        </div>
      </div>
    </div>
  )
}
