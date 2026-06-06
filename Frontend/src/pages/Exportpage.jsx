import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import {
  FileDown, CheckSquare, Square, Droplet, Moon,
  Dumbbell, Apple, Target, HeartPulse, User,
  TrendingUp, Zap, Activity, Download
} from 'lucide-react'

const API_BASE = 'http://localhost:5003/api'

export default function ExportPage() {
  const { token } = useAuth()
  const { darkMode } = useTheme()
  const navigate = useNavigate()

  const [data, setData]         = useState(null)
  const [loading, setLoading]   = useState(true)
  const [exporting, setExporting] = useState(false)
  const [error, setError]       = useState('')
  const [status, setStatus]     = useState('')

  const [sections, setSections] = useState({
    summary:       true,
    workouts:      true,
    nutrition:     true,
    water:         true,
    sleep:         true,
    goals:         true,
    bloodPressure: false,
  })

  const toggle = (key) =>
    setSections(prev => ({ ...prev, [key]: !prev[key] }))

  useEffect(() => {
    if (!token) { navigate('/login'); return }
    const fetchData = async () => {
      try {
        const res = await axios.get(`${API_BASE}/export/report`, {
          headers: { Authorization: `Bearer ${token}` }
        })
        setData(res.data.data)
      } catch (err) {
        setError('Failed to load data. Make sure you are logged in.')
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [token, navigate])

  const formatDate = (d) =>
    new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })

  const exportPDF = async () => {
    if (!data) return
    setExporting(true)
    setStatus('')
    try {
      const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
      const W = doc.internal.pageSize.getWidth()
      let y = 18

      const green     = [74, 222, 128]
      const dark      = [15, 6, 20]
      const gray      = [120, 120, 120]
      const lightGray = [240, 240, 240]
      const today     = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })

      // Header
      doc.setFillColor(15, 6, 20)
      doc.rect(0, 0, W, 16, 'F')
      doc.setFillColor(...green)
      doc.rect(0, 16, W, 1, 'F')
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(13)
      doc.setTextColor(255, 255, 255)
      doc.text('FULSE FIT — REPORT', W / 2, 10, { align: 'center' })
      doc.setFontSize(7.5)
      doc.setFont('helvetica', 'normal')
      doc.setTextColor(...gray)
      doc.text(`Generated: ${today}`, W - 10, 10, { align: 'right' })
      doc.text(`User: ${data.user.name}`, 10, 10)
      y = 24

      if (sections.summary) {
        doc.setFont('helvetica', 'bold'); doc.setFontSize(11); doc.setTextColor(...dark)
        doc.text('Summary & Metrics', 10, y); y += 5
        const metrics = [
          ['Water Today', `${data.summary.todayWaterMl} ml`],
          ['Calories Today', `${data.summary.todayCalories} kcal`],
          ['Protein Today', `${data.summary.todayProtein} g`],
          ['Fats Today', `${data.summary.todayFats} g`],
          ['Avg Sleep (7d)', `${data.summary.avgSleepHrs} hrs`],
          ['Workouts This Month', `${data.summary.workoutsThisMonth} sessions`],
          ['Current Weight', data.summary.currentWeight ? `${data.summary.currentWeight} kg` : 'N/A'],
          ['Carbs Today', `${data.summary.todayCarbs} g`],
        ]
        const colW = (W - 24) / 2
        metrics.forEach(([label, value], i) => {
          const col = i % 2, row = Math.floor(i / 2)
          const mx = 10 + col * (colW + 4), my = y + row * 13
          doc.setFillColor(...lightGray)
          doc.roundedRect(mx, my, colW, 10, 2, 2, 'F')
          doc.setFont('helvetica', 'normal'); doc.setFontSize(7); doc.setTextColor(...gray)
          doc.text(label, mx + 3, my + 4)
          doc.setFont('helvetica', 'bold'); doc.setFontSize(9); doc.setTextColor(...dark)
          doc.text(String(value), mx + 3, my + 8.5)
        })
        y += Math.ceil(metrics.length / 2) * 13 + 6
        const profileParts = []
        if (data.user.age) profileParts.push(`Age: ${data.user.age}`)
        if (data.user.height) profileParts.push(`Height: ${data.user.height} cm`)
        if (data.user.gender) profileParts.push(`Gender: ${data.user.gender}`)
        if (profileParts.length) {
          doc.setFont('helvetica', 'normal'); doc.setFontSize(8); doc.setTextColor(...gray)
          doc.text(profileParts.join('   |   '), 10, y); y += 7
        }
      }

      if (sections.workouts && data.workouts.length > 0) {
        if (y > 220) { doc.addPage(); y = 18 }
        doc.setFont('helvetica', 'bold'); doc.setFontSize(11); doc.setTextColor(...dark)
        doc.text('Workout Log (Last 10)', 10, y); y += 3
        autoTable(doc, {
          startY: y,
          head: [['Date', 'Exercise', 'Category', 'Sets', 'Reps', 'Weight']],
          body: data.workouts.map(w => [
            formatDate(w.date), w.exerciseName,
            w.category.charAt(0).toUpperCase() + w.category.slice(1),
            w.sets ?? '—', w.reps ?? '—', w.weight ? `${w.weight} kg` : '—'
          ]),
          styles: { fontSize: 8.5, cellPadding: 2.5 },
          headStyles: { fillColor: [15, 6, 20], textColor: [74, 222, 128], fontStyle: 'bold' },
          alternateRowStyles: { fillColor: [248, 255, 252] },
          margin: { left: 10, right: 10 },
        })
        y = doc.lastAutoTable.finalY + 7
      }

      if (sections.nutrition && data.nutrition.length > 0) {
        if (y > 220) { doc.addPage(); y = 18 }
        doc.setFont('helvetica', 'bold'); doc.setFontSize(11); doc.setTextColor(...dark)
        doc.text('Nutrition Log — Today', 10, y); y += 3
        const nutritionRows = []
        data.nutrition.forEach(meal =>
          meal.foodItems.forEach(item =>
            nutritionRows.push([
              meal.mealType.charAt(0).toUpperCase() + meal.mealType.slice(1),
              item.name, `${item.calories} kcal`, `${item.protein}g`, `${item.carbs}g`, `${item.fats}g`
            ])
          )
        )
        autoTable(doc, {
          startY: y,
          head: [['Meal', 'Food Item', 'Calories', 'Protein', 'Carbs', 'Fats']],
          body: nutritionRows,
          styles: { fontSize: 8.5, cellPadding: 2.5 },
          headStyles: { fillColor: [186, 117, 23], textColor: 255, fontStyle: 'bold' },
          alternateRowStyles: { fillColor: [255, 252, 245] },
          margin: { left: 10, right: 10 },
        })
        y = doc.lastAutoTable.finalY + 7
      }

      if (sections.water && data.water.length > 0) {
        if (y > 220) { doc.addPage(); y = 18 }
        doc.setFont('helvetica', 'bold'); doc.setFontSize(11); doc.setTextColor(...dark)
        doc.text('Water Intake — Last 7 Days', 10, y); y += 3
        autoTable(doc, {
          startY: y,
          head: [['Date', 'Amount', 'Unit']],
          body: data.water.map(w => [formatDate(w.date), w.amount, w.unit]),
          styles: { fontSize: 8.5, cellPadding: 2.5 },
          headStyles: { fillColor: [29, 158, 117], textColor: 255, fontStyle: 'bold' },
          alternateRowStyles: { fillColor: [240, 255, 250] },
          margin: { left: 10, right: 10 },
        })
        y = doc.lastAutoTable.finalY + 7
      }

      if (sections.sleep && data.sleep.length > 0) {
        if (y > 220) { doc.addPage(); y = 18 }
        doc.setFont('helvetica', 'bold'); doc.setFontSize(11); doc.setTextColor(...dark)
        doc.text('Sleep Log — Last 7 Days', 10, y); y += 3
        autoTable(doc, {
          startY: y,
          head: [['Date', 'Hours Slept', 'Quality', 'Bed Time', 'Wake Time', 'Notes']],
          body: data.sleep.map(s => [
            formatDate(s.date), `${s.hoursSlept} hrs`,
            s.quality.charAt(0).toUpperCase() + s.quality.slice(1),
            s.bedTime || '—', s.wakeTime || '—', s.notes || '—'
          ]),
          styles: { fontSize: 8.5, cellPadding: 2.5 },
          headStyles: { fillColor: [24, 95, 165], textColor: 255, fontStyle: 'bold' },
          alternateRowStyles: { fillColor: [245, 248, 255] },
          margin: { left: 10, right: 10 },
        })
        y = doc.lastAutoTable.finalY + 7
      }

      if (sections.goals && data.goals.length > 0) {
        if (y > 200) { doc.addPage(); y = 18 }
        doc.setFont('helvetica', 'bold'); doc.setFontSize(11); doc.setTextColor(...dark)
        doc.text('Goals', 10, y); y += 3
        autoTable(doc, {
          startY: y,
          head: [['Type', 'Start', 'Current', 'Target', 'Deadline', 'Status']],
          body: data.goals.map(g => [
            g.type === 'lose' ? 'Lose Weight' : 'Gain Weight',
            `${g.startWeight} kg`, `${g.currentWeight} kg`, `${g.targetWeight} kg`,
            formatDate(g.deadline), g.achieved ? 'Achieved ✓' : 'In Progress'
          ]),
          styles: { fontSize: 8.5, cellPadding: 2.5 },
          headStyles: { fillColor: [83, 74, 183], textColor: 255, fontStyle: 'bold' },
          alternateRowStyles: { fillColor: [248, 248, 255] },
          margin: { left: 10, right: 10 },
        })
        y = doc.lastAutoTable.finalY + 7
      }

      if (sections.bloodPressure && data.bloodPressure.length > 0) {
        if (y > 200) { doc.addPage(); y = 18 }
        doc.setFont('helvetica', 'bold'); doc.setFontSize(11); doc.setTextColor(...dark)
        doc.text('Blood Pressure — Last 7 Days', 10, y); y += 3
        autoTable(doc, {
          startY: y,
          head: [['Date', 'Systolic', 'Diastolic', 'Pulse', 'Notes']],
          body: data.bloodPressure.map(b => [
            formatDate(b.date), `${b.systolic} mmHg`, `${b.diastolic} mmHg`,
            b.pulse ? `${b.pulse} bpm` : '—', b.notes || '—'
          ]),
          styles: { fontSize: 8.5, cellPadding: 2.5 },
          headStyles: { fillColor: [163, 45, 45], textColor: 255, fontStyle: 'bold' },
          alternateRowStyles: { fillColor: [255, 245, 245] },
          margin: { left: 10, right: 10 },
        })
      }

      const pageCount = doc.internal.getNumberOfPages()
      for (let p = 1; p <= pageCount; p++) {
        doc.setPage(p)
        doc.setFontSize(7.5); doc.setTextColor(...gray)
        doc.text(`Page ${p} of ${pageCount}  •  FULSE FIT Report  •  ${data.user.name}`,
          W / 2, doc.internal.pageSize.getHeight() - 5, { align: 'center' })
      }

      doc.save(`fitness-report-${new Date().toISOString().slice(0, 10)}.pdf`)
      setStatus('success')
    } catch (err) {
      console.error(err)
      setStatus('error')
    } finally {
      setExporting(false)
    }
  }

  // ── Design tokens (matching SleepPage) ─────────────────
  const card = `${darkMode ? 'bg-white/5 border-white/10' : 'bg-white border-gray-200'} border rounded-3xl`

  const sectionItems = [
    { key: 'summary',       label: 'Summary & Metrics', icon: TrendingUp,  color: 'text-green-400' },
    { key: 'workouts',      label: 'Workout Log',        icon: Dumbbell,    color: 'text-blue-400'  },
    { key: 'nutrition',     label: 'Nutrition Log',      icon: Apple,       color: 'text-yellow-400'},
    { key: 'water',         label: 'Water Intake',       icon: Droplet,     color: 'text-cyan-400'  },
    { key: 'sleep',         label: 'Sleep Data',         icon: Moon,        color: 'text-indigo-400'},
    { key: 'goals',         label: 'Goals',              icon: Target,      color: 'text-purple-400'},
    { key: 'bloodPressure', label: 'Blood Pressure',     icon: HeartPulse,  color: 'text-red-400'   },
  ]

  const categoryColor = (cat) =>
    cat === 'strength' ? '#4ade80' : cat === 'cardio' ? '#60a5fa' : '#facc15'

  const qualityColors = { poor: '#f87171', fair: '#facc15', good: '#4ade80', excellent: '#34d399' }

  const formatDateShort = (d) =>
    new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })

  if (loading) return (
    <div className="flex flex-col items-center justify-center h-64 gap-3">
      <div className="w-8 h-8 border-2 border-green-400 border-t-transparent rounded-full animate-spin" />
      <p className={`text-sm ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>Loading your fitness data...</p>
    </div>
  )

  if (error) return (
    <div className="flex flex-col items-center justify-center h-64 gap-3">
      <Activity size={36} className="text-red-400 opacity-50" />
      <p className="text-red-400 text-sm">{error}</p>
    </div>
  )

  return (
    <div>
      {/* ── Page Header (matches SleepPage style) ── */}
      <div className="mb-8">
        <p className="text-gray-500 text-xs uppercase tracking-widest mb-1">Generate Your</p>
        <h1 className="text-2xl md:text-3xl font-black uppercase flex items-center gap-3">
          <FileDown size={26} className="text-green-400" /> Export Report
        </h1>
      </div>

      {/* ── Summary Stat Cards (matches SleepPage 3-col grid) ── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
        <div className={`${card} p-6`}>
          <p className="text-gray-500 text-xs uppercase tracking-widest mb-2">Water Today</p>
          <p className="text-4xl font-black text-cyan-400">
            {data.summary.todayWaterMl}
            <span className="text-lg text-gray-500 font-normal"> ml</span>
          </p>
          <p className="text-xs text-gray-500 mt-2">Goal: 2,500 ml</p>
        </div>
        <div className={`${card} p-6`}>
          <p className="text-gray-500 text-xs uppercase tracking-widest mb-2">Calories Today</p>
          <p className="text-4xl font-black text-yellow-400">
            {data.summary.todayCalories}
            <span className="text-lg text-gray-500 font-normal"> kcal</span>
          </p>
          <p className="text-xs text-gray-500 mt-2">Protein: {data.summary.todayProtein}g  •  Carbs: {data.summary.todayCarbs}g</p>
        </div>
        <div className={`${card} p-6`}>
          <p className="text-gray-500 text-xs uppercase tracking-widest mb-2">Workouts This Month</p>
          <p className="text-4xl font-black text-green-400">
            {data.summary.workoutsThisMonth}
            <span className="text-lg text-gray-500 font-normal"> sessions</span>
          </p>
          <p className="text-xs text-gray-500 mt-2">Avg Sleep: {data.summary.avgSleepHrs} hrs/night</p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 mb-8">

        {/* ── Section Selector ── */}
        <div className={`${card} p-8`}>
          <h2 className="text-lg font-black uppercase mb-1 flex items-center gap-2">
            <Zap size={18} className="text-green-400" /> Select Sections
          </h2>
          <p className={`text-xs mb-6 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
            Choose what to include in your PDF report
          </p>
          <div className="flex flex-col gap-2">
            {sectionItems.map(({ key, label, icon: Icon, color }) => (
              <button
                key={key}
                onClick={() => toggle(key)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl border transition-all text-left
                  ${sections[key]
                    ? darkMode
                      ? 'bg-green-400/10 border-green-400/30 text-white'
                      : 'bg-green-50 border-green-300 text-gray-900'
                    : darkMode
                      ? 'bg-white/5 border-white/10 text-gray-400 hover:text-white hover:bg-white/10'
                      : 'bg-gray-50 border-gray-200 text-gray-400 hover:text-gray-700 hover:bg-gray-100'
                  }`}
              >
                {sections[key]
                  ? <CheckSquare size={17} className="text-green-400 shrink-0" />
                  : <Square size={17} className="shrink-0 opacity-40" />
                }
                <Icon size={16} className={`${sections[key] ? color : 'opacity-40'} shrink-0`} />
                <span className="text-sm font-medium">{label}</span>
                {sections[key] && (
                  <span className="ml-auto text-xs text-green-400 font-bold">✓</span>
                )}
              </button>
            ))}
          </div>

          {/* Export Button */}
          <button
            onClick={exportPDF}
            disabled={exporting || !Object.values(sections).some(Boolean)}
            className="w-full mt-6 bg-green-400 text-black font-bold py-3.5 rounded-xl
              hover:bg-green-300 transition uppercase tracking-wider text-sm
              shadow-[0_0_20px_rgba(74,222,128,0.3)] disabled:opacity-50
              flex items-center justify-center gap-2"
          >
            <Download size={17} />
            {exporting ? 'Generating PDF...' : 'Export PDF'}
          </button>

          {/* Status */}
          {status === 'success' && (
            <p className="text-center text-green-400 text-sm mt-3 font-medium">
              ✓ PDF exported successfully!
            </p>
          )}
          {status === 'error' && (
            <p className="text-center text-red-400 text-sm mt-3">
              Export failed. Please try again.
            </p>
          )}
        </div>

        {/* ── Data Preview ── */}
        <div className={`${card} p-8`}>
          <h2 className="text-lg font-black uppercase mb-6 flex items-center gap-2">
            <Activity size={18} className="text-green-400" /> Data Preview
          </h2>

          {/* Recent Workouts */}
          {data.workouts.length > 0 ? (
            <div className="mb-5">
              <p className="text-xs uppercase tracking-widest text-gray-500 mb-3 flex items-center gap-2">
                <Dumbbell size={12} /> Recent Workouts
              </p>
              <div className="flex flex-col gap-2 max-h-40 overflow-y-auto pr-1">
                {data.workouts.slice(0, 4).map((w, i) => (
                  <div key={i} className={`flex items-center justify-between px-3 py-2 rounded-xl
                    ${darkMode ? 'bg-white/5 border-white/10' : 'bg-gray-50 border-gray-200'} border`}>
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg flex items-center justify-center"
                        style={{ background: `${categoryColor(w.category)}15`, border: `1px solid ${categoryColor(w.category)}30` }}>
                        <Dumbbell size={12} style={{ color: categoryColor(w.category) }} />
                      </div>
                      <div>
                        <p className="text-xs font-bold">{w.exerciseName}</p>
                        <p className="text-xs text-gray-500">{formatDateShort(w.date)}</p>
                      </div>
                    </div>
                    <span className="text-xs px-2 py-0.5 rounded-full font-medium"
                      style={{ background: `${categoryColor(w.category)}15`, color: categoryColor(w.category) }}>
                      {w.category}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className={`flex items-center justify-center h-20 rounded-xl mb-4
              ${darkMode ? 'bg-white/5 border-white/10' : 'bg-gray-50 border-gray-200'} border`}>
              <p className="text-xs text-gray-500">No workout data</p>
            </div>
          )}

          {/* Recent Sleep */}
          {data.sleep.length > 0 ? (
            <div className="mb-5">
              <p className="text-xs uppercase tracking-widest text-gray-500 mb-3 flex items-center gap-2">
                <Moon size={12} /> Recent Sleep
              </p>
              <div className="flex flex-col gap-2">
                {data.sleep.slice(0, 3).map((s, i) => (
                  <div key={i} className={`flex items-center justify-between px-3 py-2 rounded-xl
                    ${darkMode ? 'bg-white/5 border-white/10' : 'bg-gray-50 border-gray-200'} border`}>
                    <span className="text-xs text-gray-500">{formatDateShort(s.date)}</span>
                    <span className="text-xs font-bold">{s.hoursSlept} hrs</span>
                    <span className="text-xs px-2 py-0.5 rounded-full font-medium"
                      style={{ background: `${qualityColors[s.quality]}15`, color: qualityColors[s.quality] }}>
                      {s.quality}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className={`flex items-center justify-center h-16 rounded-xl mb-4
              ${darkMode ? 'bg-white/5 border-white/10' : 'bg-gray-50 border-gray-200'} border`}>
              <p className="text-xs text-gray-500">No sleep data</p>
            </div>
          )}

          {/* Goals */}
          {data.goals.length > 0 && (
            <div>
              <p className="text-xs uppercase tracking-widest text-gray-500 mb-3 flex items-center gap-2">
                <Target size={12} /> Goals
              </p>
              {data.goals.slice(0, 2).map((g, i) => {
                const progress = g.type === 'lose'
                  ? Math.min(100, Math.round(((g.startWeight - g.currentWeight) / (g.startWeight - g.targetWeight)) * 100))
                  : Math.min(100, Math.round(((g.currentWeight - g.startWeight) / (g.targetWeight - g.startWeight)) * 100))
                const pct = Math.max(0, progress)
                return (
                  <div key={i} className="mb-3">
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="font-medium">{g.type === 'lose' ? 'Lose Weight' : 'Gain Weight'}</span>
                      <span className="text-green-400 font-bold">{pct}%</span>
                    </div>
                    <div className={`h-2 rounded-full ${darkMode ? 'bg-white/10' : 'bg-gray-200'}`}>
                      <div className="h-full rounded-full bg-green-400 transition-all"
                        style={{ width: `${pct}%` }} />
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      {g.currentWeight} kg → {g.targetWeight} kg  •  {formatDateShort(g.deadline)}
                    </p>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* ── Full Workout Table ── */}
      {data.workouts.length > 0 && (
        <div className={`${card} p-8 mb-8`}>
          <h2 className="text-lg font-black uppercase mb-6 flex items-center gap-2">
            <Dumbbell size={18} className="text-blue-400" /> Workout Log
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className={`${darkMode ? 'border-white/10' : 'border-gray-200'} border-b`}>
                  {['Date', 'Exercise', 'Category', 'Sets', 'Reps', 'Weight'].map(h => (
                    <th key={h} className="text-left pb-3 text-xs uppercase tracking-widest text-gray-500 font-medium pr-4">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.workouts.map((w, i) => (
                  <tr key={i} className={`${darkMode ? 'border-white/5' : 'border-gray-100'} border-b`}>
                    <td className="py-3 pr-4 text-xs text-gray-500">{formatDateShort(w.date)}</td>
                    <td className="py-3 pr-4 font-medium text-xs">{w.exerciseName}</td>
                    <td className="py-3 pr-4">
                      <span className="text-xs px-2 py-1 rounded-full font-medium"
                        style={{ background: `${categoryColor(w.category)}15`, color: categoryColor(w.category) }}>
                        {w.category}
                      </span>
                    </td>
                    <td className="py-3 pr-4 text-xs">{w.sets ?? '—'}</td>
                    <td className="py-3 pr-4 text-xs">{w.reps ?? '—'}</td>
                    <td className="py-3 text-xs">{w.weight ? `${w.weight} kg` : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── Nutrition Table ── */}
      {data.nutrition.length > 0 && (
        <div className={`${card} p-8 mb-8`}>
          <h2 className="text-lg font-black uppercase mb-6 flex items-center gap-2">
            <Apple size={18} className="text-yellow-400" /> Nutrition — Today
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className={`${darkMode ? 'border-white/10' : 'border-gray-200'} border-b`}>
                  {['Meal', 'Food Item', 'Calories', 'Protein', 'Carbs', 'Fats'].map(h => (
                    <th key={h} className="text-left pb-3 text-xs uppercase tracking-widest text-gray-500 font-medium pr-4">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.nutrition.map((meal, i) =>
                  meal.foodItems.map((item, j) => (
                    <tr key={`${i}-${j}`} className={`${darkMode ? 'border-white/5' : 'border-gray-100'} border-b`}>
                      <td className="py-3 pr-4">
                        <span className="text-xs px-2 py-1 rounded-full font-medium bg-yellow-400/10 text-yellow-400">
                          {meal.mealType}
                        </span>
                      </td>
                      <td className="py-3 pr-4 text-xs font-medium">{item.name}</td>
                      <td className="py-3 pr-4 text-xs">{item.calories} kcal</td>
                      <td className="py-3 pr-4 text-xs">{item.protein}g</td>
                      <td className="py-3 pr-4 text-xs">{item.carbs}g</td>
                      <td className="py-3 text-xs">{item.fats}g</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── Water + Sleep side by side ── */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        {data.water.length > 0 && (
          <div className={`${card} p-8`}>
            <h2 className="text-lg font-black uppercase mb-6 flex items-center gap-2">
              <Droplet size={18} className="text-cyan-400" /> Water — Last 7 Days
            </h2>
            <div className="flex flex-col gap-2">
              {data.water.map((w, i) => {
                const pct = Math.min(100, Math.round((w.amount / 2500) * 100))
                return (
                  <div key={i}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-gray-500">{formatDateShort(w.date)}</span>
                      <span className="font-bold text-cyan-400">{w.amount} {w.unit}</span>
                    </div>
                    <div className={`h-2 rounded-full ${darkMode ? 'bg-white/10' : 'bg-gray-200'}`}>
                      <div className="h-full rounded-full bg-cyan-400 transition-all" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {data.sleep.length > 0 && (
          <div className={`${card} p-8`}>
            <h2 className="text-lg font-black uppercase mb-6 flex items-center gap-2">
              <Moon size={18} className="text-indigo-400" /> Sleep — Last 7 Days
            </h2>
            <div className="flex flex-col gap-3">
              {data.sleep.map((s, i) => (
                <div key={i} className={`flex items-center justify-between px-3 py-2.5 rounded-xl
                  ${darkMode ? 'bg-white/5 border-white/10' : 'bg-gray-50 border-gray-200'} border`}>
                  <span className="text-xs text-gray-500">{formatDateShort(s.date)}</span>
                  <span className="text-xs font-bold">{s.hoursSlept} hrs</span>
                  {s.bedTime && s.wakeTime && (
                    <span className="text-xs text-gray-500">{s.bedTime} → {s.wakeTime}</span>
                  )}
                  <span className="text-xs px-2 py-0.5 rounded-full font-medium"
                    style={{ background: `${qualityColors[s.quality]}15`, color: qualityColors[s.quality] }}>
                    {s.quality}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}