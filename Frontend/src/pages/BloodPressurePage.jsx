import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import { HeartPulse, Trash2 } from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'

import heartImg from '../assets/heart2.png'

const getBPStatus = (s, d) => {
  if (s < 120 && d < 80) return { label: 'Normal', color: '#4ade80', bg: '#4ade8015', border: '#4ade8030' }
  if (s < 130 && d < 80) return { label: 'Elevated', color: '#facc15', bg: '#facc1515', border: '#facc1530' }
  if (s < 140 || d < 90) return { label: 'High Stage 1', color: '#f59e0b', bg: '#f59e0b15', border: '#f59e0b30' }
  return { label: 'High Stage 2', color: '#f43f5e', bg: '#f43f5e15', border: '#f43f5e30' }
}

export default function BloodPressurePage() {
  const { token } = useAuth()
  const { darkMode } = useTheme()
  const navigate = useNavigate()

  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(false)

  const [form, setForm] = useState({
    systolic: '',
    diastolic: '',
    pulse: '',
    notes: ''
  })

  const fetchLogs = async () => {
    try {
      const { data } = await axios.get('http://localhost:5003/api/bp', {
        headers: { Authorization: `Bearer ${token}` }
      })
      setLogs(data)
    } catch (err) {
      console.error(err)
    }
  }

  useEffect(() => {
    if (!token) return navigate('/login')
    fetchLogs()
  }, [token])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await axios.post('http://localhost:5003/api/bp', form, {
        headers: { Authorization: `Bearer ${token}` }
      })
      setForm({ systolic: '', diastolic: '', pulse: '', notes: '' })
      fetchLogs()
    } finally {
      setLoading(false)
    }
  }

  const deleteLog = async (id) => {
    await axios.delete(`http://localhost:5003/api/bp/${id}`, {
      headers: { Authorization: `Bearer ${token}` }
    })
    fetchLogs()
  }

  const lastLog = logs[0]

  const pulse = lastLog
    ? Math.min(140, Math.max(55, 65 + (lastLog.systolic - 120) * 0.5))
    : 75

  // ✅ NUTRITION-STYLE THEME (matches NutritionPage)
  const card = `${darkMode ? 'bg-white/5 border-white/10' : 'bg-white border-gray-200'} border rounded-2xl`

  const input = `w-full ${darkMode ? 'bg-white/5 border-white/10 text-white placeholder-gray-600' : 'bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-400'} border rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-green-400/50 transition`

  return (
    <div className={`space-y-6 ${darkMode ? 'text-white' : 'text-gray-900'}`}>

      {/* HEADER */}
      <div className="mb-8">
        <p className="text-gray-500 text-xs uppercase tracking-widest mb-1">Track Your</p>
        <h1 className="text-2xl md:text-3xl font-black uppercase flex items-center gap-3">
          <HeartPulse size={26} className="text-green-400" />
          Blood Pressure
        </h1>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

        {/* LEFT */}
        <div className="xl:col-span-2 space-y-5">

          {/* STATS */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { label: 'Last Reading', value: lastLog ? `${lastLog.systolic}/${lastLog.diastolic}` : '--', color: '#4ade80', icon: '🩺' },
              { label: 'Systolic',     value: lastLog?.systolic  || '--', color: '#22d3ee', icon: '⬆️' },
              { label: 'Diastolic',    value: lastLog?.diastolic || '--', color: '#f59e0b', icon: '⬇️' },
              { label: 'Pulse',        value: pulse,                      color: '#f43f5e', icon: '💓' },
            ].map(({ label, value, color, icon }) => (
              <div key={label} className={`${card} p-4`}>
                <p className="text-gray-500 text-xs uppercase tracking-widest mb-2">{icon} {label}</p>
                <p className="text-3xl font-black" style={{ color }}>{value}</p>
              </div>
            ))}
          </div>

          {/* HEART */}
          <div className={`${card} p-8 flex flex-col items-center`}>
            <img src={heartImg} className="w-52 animate-pulse" alt="heart" />
            <p className="text-green-400 font-black text-xl mt-3">
              {pulse} bpm
            </p>
          </div>

          {/* CHART */}
          <div className={`${card} p-6`}>
            <h2 className="text-base font-black uppercase mb-5 flex items-center gap-2">
              <HeartPulse size={16} className="text-green-400" /> BP Trend
            </h2>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={[...logs].reverse()}>
                <XAxis dataKey="date" tick={{ fill: '#6b7280', fontSize: 10 }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fill: '#6b7280', fontSize: 10 }} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    background: darkMode ? '#111827' : '#ffffff',
                    border: darkMode ? '1px solid rgba(255,255,255,0.1)' : '1px solid #e5e7eb',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                />
                <Line dataKey="systolic"  stroke="#4ade80" strokeWidth={2} dot={{ fill: '#4ade80', r: 3 }} />
                <Line dataKey="diastolic" stroke="#22d3ee" strokeWidth={2} dot={{ fill: '#22d3ee', r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
            {/* Legend */}
            <div className="flex gap-4 mt-3 justify-center">
              {[['Systolic', '#4ade80'], ['Diastolic', '#22d3ee']].map(([lbl, c]) => (
                <div key={lbl} className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full" style={{ background: c }} />
                  <span className="text-xs text-gray-500">{lbl}</span>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* RIGHT */}
        <div className="space-y-5">

          {/* FORM */}
          <div className={`${card} p-6`}>
            <h2 className="text-base font-black uppercase mb-5 flex items-center gap-2">
              <span className="text-green-400">+</span> Log Reading
            </h2>

            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
              {[
                { placeholder: 'Systolic',  key: 'systolic'  },
                { placeholder: 'Diastolic', key: 'diastolic' },
                { placeholder: 'Pulse',     key: 'pulse'     },
                { placeholder: 'Notes (optional)', key: 'notes' },
              ].map(({ placeholder, key }) => (
                <input
                  key={key}
                  className={input}
                  placeholder={placeholder}
                  value={form[key]}
                  onChange={e => setForm({ ...form, [key]: e.target.value })}
                />
              ))}

              <button
                type="submit"
                className="w-full bg-green-400 text-black font-bold py-3 rounded-xl hover:bg-green-300 transition uppercase tracking-wider text-sm shadow-[0_0_20px_rgba(74,222,128,0.3)] disabled:opacity-50"
                disabled={loading}
              >
                {loading ? 'Saving…' : 'Save Reading'}
              </button>
            </form>
          </div>

          {/* LOGS */}
          <div className={`${card} p-6`}>
            <h2 className="text-base font-black uppercase mb-4">📋 Recent Readings</h2>

            {logs.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-24 text-gray-500">
                <HeartPulse size={30} className="mb-2 opacity-30" />
                <p className="text-sm">No readings yet</p>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                {logs.map(log => {
                  const s = getBPStatus(log.systolic, log.diastolic)
                  return (
                    <div
                      key={log._id}
                      className="flex justify-between items-center p-3 rounded-xl border"
                      style={{ background: s.bg, borderColor: s.border }}
                    >
                      <div>
                        <p className="font-black text-sm">
                          {log.systolic}/{log.diastolic}
                          <span className="text-xs font-normal text-gray-500 ml-1">mmHg</span>
                        </p>
                        <p className="text-xs mt-0.5" style={{ color: s.color }}>{s.label}</p>
                      </div>
                      <button
                        onClick={() => deleteLog(log._id)}
                        className="text-gray-500 hover:text-red-400 transition"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {/* BP GUIDE */}
          <div className={`${card} p-5`}>
            <h2 className="text-xs uppercase tracking-widest text-gray-500 mb-3">📊 BP Reference</h2>
            <div className="flex flex-col gap-2">
              {[
                ['Normal',      '< 120/80',  '#4ade80'],
                ['Elevated',    '120–129',   '#facc15'],
                ['High Stage 1','130–139',   '#f59e0b'],
                ['High Stage 2','≥ 140/90',  '#f43f5e'],
              ].map(([lbl, range, c]) => (
                <div key={lbl} className="flex items-center justify-between px-3 py-2 rounded-xl border"
                  style={{ background: `${c}10`, borderColor: `${c}30` }}>
                  <span className="text-xs font-bold" style={{ color: c }}>{lbl}</span>
                  <span className="text-xs text-gray-500">{range}</span>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}