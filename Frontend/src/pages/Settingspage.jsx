import { useState, useEffect } from 'react'
import axios from 'axios'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import { 
  Settings, Bell, Ruler, Palette, Clock, Save,
  Droplet, Moon, Dumbbell, Apple, Target, Flame,
  Sun, Mail 
} from 'lucide-react'

const API = 'http://localhost:5003/api'

export default function SettingsPage() {
  const { token } = useAuth()
  const { darkMode, toggleTheme } = useTheme()

  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')
  const [loaded, setLoaded] = useState(false)

  const [notifPrefs, setNotifPrefs] = useState({
    water: true, sleep: true, workout: true,
    nutrition: true, goal: true, streak: true,
  })

  const [reminders, setReminders] = useState({
    workoutTime: '07:00',
    breakfastTime: '08:00',
    lunchTime: '13:00',
    dinnerTime: '19:00',
    goalCheckTime: '20:00',
  })

  const [units, setUnits] = useState({
    weight: 'kg',
    height: 'cm',
    water: 'ml',
  })

  const [weeklyEmail, setWeeklyEmail] = useState(false)

  // Fetch settings
  useEffect(() => {
    if (!token) return
    axios.get(`${API}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` }
    }).then(r => {
      const d = r.data
      if (d.notifPrefs) setNotifPrefs(prev => ({ ...prev, ...d.notifPrefs }))
      if (d.reminders) setReminders(prev => ({ ...prev, ...d.reminders }))
      if (d.units) setUnits(prev => ({ ...prev, ...d.units }))
      setWeeklyEmail(d.weeklyEmailEnabled || false)
      setLoaded(true)
    }).catch(() => setLoaded(true))
  }, [token])

  const saveSettings = async () => {
    setSaving(true)
    setError('')
    try {
      await axios.put(`${API}/auth/settings`, {
        notifPrefs,
        reminders,
        units,
        weeklyEmailEnabled: weeklyEmail,
      }, { headers: { Authorization: `Bearer ${token}` } })
      setSuccess('Settings saved successfully!')
      setTimeout(() => setSuccess(''), 3000)
    } catch {
      setError('Failed to save settings.')
    } finally {
      setSaving(false)
    }
  }

  const card = `${darkMode ? 'bg-white/5 border-white/10' : 'bg-white border-gray-200'} border rounded-2xl`
  const rowBg = darkMode ? 'bg-white/3 border-white/10' : 'bg-gray-50 border-gray-200'
  const input = `${darkMode ? 'bg-white/5 border-white/10 text-white' : 'bg-white border-gray-300 text-gray-900'} border rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-purple-400/50 transition`

  const Toggle = ({ value, onChange }) => (
    <button
      onClick={() => onChange(!value)}
      className="w-12 h-6 rounded-full transition-all duration-300 relative shrink-0"
      style={{ background: value ? '#a855f7' : darkMode ? 'rgba(255,255,255,0.1)' : '#d1d5db' }}
    >
      <span
        className="absolute top-1 w-4 h-4 rounded-full transition-all duration-300 shadow-sm"
        style={{
          left: value ? '28px' : '4px',
          background: '#ffffff',
          boxShadow: '0 1px 3px rgba(0,0,0,0.3)',
        }}
      />
    </button>
  )

  const UnitBtn = ({ value, current, onClick, label }) => (
    <button 
      onClick={() => onClick(value)}
      className={`px-5 py-2.5 rounded-2xl text-sm font-medium border transition-all hover:scale-105 active:scale-95
        ${current === value
          ? 'bg-purple-600 border-purple-600 text-white shadow-md'
          : darkMode
            ? 'border-white/10 text-gray-400 hover:text-white hover:border-white/30 bg-white/5'
            : 'border-gray-200 text-gray-600 hover:text-gray-900 hover:border-gray-300'}`}
    >
      {label}
    </button>
  )

  if (!loaded) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-purple-400 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <>
      {/* Header */}
      <div className="mb-8">
        <p className="text-gray-500 text-xs uppercase tracking-widest mb-1">App</p>
        <h1 className="text-2xl md:text-3xl font-black uppercase flex items-center gap-3">
          <Settings size={26} className="text-purple-400" /> Settings
        </h1>
      </div>

      {success && (
        <div className="bg-green-500/10 border border-green-500/30 text-green-400 text-sm px-5 py-3 rounded-2xl mb-6 flex items-center gap-2">
          ✓ {success}
        </div>
      )}
      {error && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-5 py-3 rounded-2xl mb-6">
          {error}
        </div>
      )}

      <div className="flex flex-col gap-6">

        {/* Notification Preferences */}
        <div className={`${card} p-6 transition-all hover:shadow-xl`}>
          <h2 className="text-base font-black uppercase mb-1 flex items-center gap-2">
            <Bell size={18} className="text-purple-400" /> Notification Preferences
          </h2>
          <p className="text-gray-500 text-xs mb-5">Choose what you want to be notified about</p>

          <div className="flex flex-col gap-3">
            {[
              { key: 'water', icon: Droplet, label: 'Water Intake', desc: 'Remind me to log daily water intake' },
              { key: 'sleep', icon: Moon, label: 'Sleep Tracking', desc: 'Remind me to log my sleep each morning' },
              { key: 'workout', icon: Dumbbell, label: 'Workout Reminder', desc: 'Alert when no workout logged this week' },
              { key: 'nutrition', icon: Apple, label: 'Meal Logging', desc: 'Remind me to log my meals daily' },
              { key: 'goal', icon: Target, label: 'Goal Progress', desc: 'Alert when close to achieving a goal' },
              { key: 'streak', icon: Flame, label: 'Streak Alerts', desc: 'Warn me when my streak is at risk' },
            ].map(({ key, icon: Icon, label, desc }) => (
              <div 
                key={key}
                className={`flex items-center justify-between p-5 rounded-2xl border transition-all hover:shadow-md group
                  ${notifPrefs[key]
                    ? darkMode ? 'bg-purple-500/5 border-purple-500/20' : 'bg-purple-50 border-purple-200'
                    : darkMode ? 'bg-white/3 border-white/10' : 'bg-gray-50 border-gray-200'}`}
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110"
                    style={{ background: darkMode ? 'rgba(168,85,247,0.1)' : 'rgba(168,85,247,0.08)' }}>
                    <Icon size={22} style={{ color: '#a855f7' }} />
                  </div>
                  <div>
                    <p className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{label}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{desc}</p>
                  </div>
                </div>
                <Toggle 
                  value={notifPrefs[key]} 
                  onChange={v => setNotifPrefs(p => ({ ...p, [key]: v }))} 
                />
              </div>
            ))}
          </div>
        </div>

        {/* Reminder Times */}
        <div className={`${card} p-6 transition-all hover:shadow-xl`}>
          <h2 className="text-base font-black uppercase mb-1 flex items-center gap-2">
            <Clock size={18} className="text-purple-400" /> Reminder Times
          </h2>
          <p className="text-gray-500 text-xs mb-5">Set preferred times for daily reminders</p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { key: 'workoutTime', icon: Dumbbell, label: 'Workout Reminder' },
              { key: 'breakfastTime', icon: Sun, label: 'Breakfast Reminder' },
              { key: 'lunchTime', icon: Apple, label: 'Lunch Reminder' },
              { key: 'dinnerTime', icon: Moon, label: 'Dinner Reminder' },
              { key: 'goalCheckTime', icon: Target, label: 'Goal Check-in' },
            ].map(({ key, icon: Icon, label }) => (
              <div key={key} className={`flex items-center justify-between p-5 rounded-2xl border ${rowBg} transition-all hover:shadow-md`}>
                <div className="flex items-center gap-4">
                  <Icon size={22} className="text-purple-400" />
                  <p className={`font-medium ${darkMode ? 'text-white' : 'text-gray-900'}`}>{label}</p>
                </div>
                <input
                  type="time"
                  value={reminders[key]}
                  onChange={e => setReminders(p => ({ ...p, [key]: e.target.value }))}
                  className={`${input} w-36 text-center`}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Units */}
        <div className={`${card} p-6 transition-all hover:shadow-xl`}>
          <h2 className="text-base font-black uppercase mb-1 flex items-center gap-2">
            <Ruler size={18} className="text-purple-400" /> Units of Measurement
          </h2>
          <p className="text-gray-500 text-xs mb-5">Choose your preferred measurement units</p>

          <div className="flex flex-col gap-4">
            {[
              { key: 'weight', label: 'Weight', options: [{ value: 'kg', label: 'Kilograms (kg)' }, { value: 'lbs', label: 'Pounds (lbs)' }] },
              { key: 'height', label: 'Height', options: [{ value: 'cm', label: 'Centimeters (cm)' }, { value: 'inches', label: 'Inches' }] },
              { key: 'water', label: 'Water / Liquid', options: [{ value: 'ml', label: 'Milliliters (ml)' }, { value: 'oz', label: 'Fluid Ounces (oz)' }] },
            ].map(({ key, label, options }) => (
              <div key={key} className={`flex items-center justify-between p-5 rounded-2xl border ${rowBg} transition-all hover:shadow-md`}>
                <p className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{label}</p>
                <div className="flex gap-2">
                  {options.map(opt => (
                    <UnitBtn 
                      key={opt.value} 
                      value={opt.value} 
                      current={units[key]}
                      onClick={v => setUnits(p => ({ ...p, [key]: v }))} 
                      label={opt.label} 
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Appearance & Email */}
        <div className={`${card} p-6 transition-all hover:shadow-xl`}>
          <h2 className="text-base font-black uppercase mb-1 flex items-center gap-2">
            <Palette size={18} className="text-purple-400" /> Appearance & Email
          </h2>
          <p className="text-gray-500 text-xs mb-5">Customize your experience</p>

          <div className="flex flex-col gap-3">
            {/* Theme */}
            <div className={`flex items-center justify-between p-5 rounded-2xl border ${rowBg} transition-all hover:shadow-md`}>
              <div className="flex items-center gap-4">
                <Palette size={22} className="text-purple-400" />
                <div>
                  <p className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Theme</p>
                  <p className="text-xs text-gray-500">Switch between light and dark mode</p>
                </div>
              </div>
              <Toggle value={darkMode} onChange={toggleTheme} />
            </div>

            {/* Weekly Email */}
            <div className={`flex items-center justify-between p-5 rounded-2xl border ${rowBg} transition-all hover:shadow-md`}>
              <div className="flex items-center gap-4">
                <Mail size={22} className="text-purple-400" />
                <div>
                  <p className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Weekly Summary Email</p>
                  <p className="text-xs text-gray-500">Receive weekly health insights every Monday</p>
                </div>
              </div>
              <Toggle value={weeklyEmail} onChange={setWeeklyEmail} />
            </div>
          </div>
        </div>

        {/* Save Button */}
        <button 
          onClick={saveSettings} 
          disabled={saving}
          className="w-full flex items-center justify-center gap-3 bg-purple-600 hover:bg-purple-500 active:bg-purple-700 text-white font-bold py-4 rounded-2xl transition-all duration-200 uppercase tracking-wider text-sm shadow-lg shadow-purple-500/30 disabled:opacity-70"
        >
          <Save size={18} />
          {saving ? 'Saving Changes...' : 'Save All Settings'}
        </button>

      </div>
    </>
  )
}