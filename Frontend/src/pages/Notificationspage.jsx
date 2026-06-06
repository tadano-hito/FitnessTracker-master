import { useState, useEffect, useCallback } from 'react'
import axios from 'axios'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import { 
  Bell, Check, Trash2, CheckCheck, RefreshCw,
  Droplet, Moon, Dumbbell, Target, Flame, Apple 
} from 'lucide-react'

const API = 'http://localhost:5003/api'

const typeStyles = {
  water:    { 
    icon: Droplet, 
    color: '#22d3ee', 
    bg: 'rgba(34,211,238,0.08)',  
    border: 'rgba(34,211,238,0.2)',  
    label: 'Water'    
  },
  sleep:    { 
    icon: Moon, 
    color: '#a78bfa', 
    bg: 'rgba(167,139,250,0.08)', 
    border: 'rgba(167,139,250,0.2)', 
    label: 'Sleep'    
  },
  workout:  { 
    icon: Dumbbell, 
    color: '#4ade80', 
    bg: 'rgba(74,222,128,0.08)',  
    border: 'rgba(74,222,128,0.2)',  
    label: 'Workout'  
  },
  goal:     { 
    icon: Target, 
    color: '#facc15', 
    bg: 'rgba(250,204,21,0.08)',  
    border: 'rgba(250,204,21,0.2)',  
    label: 'Goals'    
  },
  streak:   { 
    icon: Flame, 
    color: '#f97316', 
    bg: 'rgba(249,115,22,0.08)',  
    border: 'rgba(249,115,22,0.2)',  
    label: 'Streak'   
  },
  nutrition:{ 
    icon: Apple, 
    color: '#f59e0b', 
    bg: 'rgba(245,158,11,0.08)',  
    border: 'rgba(245,158,11,0.2)',  
    label: 'Nutrition'},
  general:  { 
    icon: Bell, 
    color: '#9ca3af', 
    bg: 'rgba(156,163,175,0.08)', 
    border: 'rgba(156,163,175,0.2)', 
    label: 'General'  
  },
}

const timeAgo = (date) => {
  const diff = (Date.now() - new Date(date)) / 1000
  if (diff < 60)    return 'just now'
  if (diff < 3600)  return `${Math.floor(diff / 60)}m ago`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
  return `${Math.floor(diff / 86400)}d ago`
}

export default function NotificationsPage() {
  const { token }    = useAuth()
  const { darkMode } = useTheme()

  const [notifications, setNotifications] = useState([])
  const [loading,       setLoading]       = useState(true)
  const [filter,        setFilter]        = useState('all')

  const card = `${darkMode ? 'bg-white/5 border-white/10' : 'bg-white border-gray-200'} border rounded-2xl`

  const fetchNotifications = useCallback(async () => {
    setLoading(true)
    try {
      const { data } = await axios.get(`${API}/notifications`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      setNotifications(data.data || [])
    } catch { }
    finally { setLoading(false) }
  }, [token])

  useEffect(() => { fetchNotifications() }, [fetchNotifications])

  const markRead = async (id) => {
    try {
      await axios.put(`${API}/notifications/${id}/read`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      })
      setNotifications(n => n.map(x => x._id === id ? { ...x, read: true } : x))
    } catch { }
  }

  const markAllRead = async () => {
    try {
      await axios.put(`${API}/notifications/read-all`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      })
      setNotifications(n => n.map(x => ({ ...x, read: true })))
    } catch { }
  }

  const deleteOne = async (id) => {
    try {
      await axios.delete(`${API}/notifications/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      setNotifications(n => n.filter(x => x._id !== id))
    } catch { }
  }

  const clearAll = async () => {
    try {
      await axios.delete(`${API}/notifications/clear-all`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      setNotifications([])
    } catch { }
  }

  const filtered = notifications.filter(n => {
    if (filter === 'all')    return true
    if (filter === 'unread') return !n.read
    return n.type === filter
  })

  const unreadCount = notifications.filter(n => !n.read).length

  const filters = [
    { key: 'all',       label: 'All',       icon: Bell },
    { key: 'unread',    label: 'Unread',    icon: Bell }, // or use AlertCircle if you prefer
    { key: 'water',     label: 'Water',     icon: Droplet },
    { key: 'sleep',     label: 'Sleep',     icon: Moon },
    { key: 'workout',   label: 'Workout',   icon: Dumbbell },
    { key: 'nutrition', label: 'Nutrition', icon: Apple },
    { key: 'goal',      label: 'Goals',     icon: Target },
    { key: 'streak',    label: 'Streak',    icon: Flame },
  ]

  return (
    <>
      {/* Header */}
      <div className="mb-8 flex items-start justify-between flex-wrap gap-3">
        <div>
          <p className="text-gray-500 text-xs uppercase tracking-widest mb-1">Your</p>
          <h1 className="text-2xl md:text-3xl font-black uppercase flex items-center gap-3">
            <Bell size={26} className="text-purple-400" /> Notifications
          </h1>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <button onClick={fetchNotifications}
            className={`p-2 rounded-xl border transition ${darkMode ? 'border-white/10 hover:bg-white/5 text-gray-400 hover:text-white' : 'border-gray-200 hover:bg-gray-50 text-gray-500'}`}>
            <RefreshCw size={16} />
          </button>
          {unreadCount > 0 && (
            <button onClick={markAllRead}
              className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold transition border"
              style={{ background: 'rgba(167,139,250,0.08)', color: '#a78bfa', borderColor: 'rgba(167,139,250,0.2)' }}>
              <CheckCheck size={14} /> Mark all read
            </button>
          )}
          {notifications.length > 0 && (
            <button onClick={clearAll}
              className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold transition border"
              style={{ background: 'rgba(244,63,94,0.08)', color: '#f87171', borderColor: 'rgba(244,63,94,0.2)' }}>
              <Trash2 size={14} /> Clear all
            </button>
          )}
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        {[
          { label: 'Total',  value: notifications.length, color: '#a78bfa' },
          { label: 'Unread', value: unreadCount, color: '#f87171' },
          { label: 'Today',  value: notifications.filter(n => new Date(n.createdAt) > new Date(Date.now() - 86400000)).length, color: '#4ade80' },
          { label: 'Read',   value: notifications.filter(n => n.read).length, color: '#6b7280' },
        ].map(({ label, value, color }) => (
          <div key={label} className={`${card} p-4 text-center`}>
            <p className="text-gray-500 text-xs uppercase tracking-widest mb-1">{label}</p>
            <p className="text-2xl font-black" style={{ color }}>{value}</p>
          </div>
        ))}
      </div>

      {/* Filter pills */}
      <div className="flex gap-2 flex-wrap mb-6">
        {filters.map(f => {
          const Icon = f.icon
          return (
            <button 
              key={f.key} 
              onClick={() => setFilter(f.key)}
              className={`px-4 py-2 rounded-full text-sm font-medium border transition flex items-center gap-2
                ${filter === f.key
                  ? 'bg-purple-500 text-white border-purple-500'
                  : darkMode
                    ? 'border-white/10 text-gray-400 hover:text-white hover:border-white/30'
                    : 'border-gray-200 text-gray-500 hover:text-gray-900'}`}
            >
              <Icon size={16} />
              <span>{f.label}</span>
              {f.key === 'unread' && unreadCount > 0 && (
                <span className="bg-red-500 text-white text-xs rounded-full px-1.5 py-0.5 ml-1 leading-none">
                  {unreadCount}
                </span>
              )}
            </button>
          )
        })}
      </div>

      {/* List */}
      {loading ? (
        <div className="flex items-center justify-center h-48">
          <div className="w-8 h-8 border-2 border-purple-400 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className={`${card} p-12 flex flex-col items-center justify-center text-center`}>
          <Bell size={48} className="mb-4 opacity-20" />
          <p className="font-bold text-lg text-gray-500">
            {filter === 'unread' ? 'All caught up! 🎉' : 'No notifications here'}
          </p>
          <p className="text-gray-600 text-sm mt-2">
            {filter === 'unread' ? 'You have no unread notifications.' : `No ${filter} notifications yet.`}
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {filtered.map(n => {
            const style = typeStyles[n.type] || typeStyles.general
            const Icon = style.icon
            return (
              <div key={n._id}
                className={`${card} p-4 transition group`}
                style={!n.read ? { background: style.bg, borderColor: style.border } : {}}>
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0"
                    style={{ background: style.bg, border: `1px solid ${style.border}` }}>
                    <Icon size={22} style={{ color: style.color }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span className="text-xs font-bold px-2 py-0.5 rounded-full"
                        style={{ background: style.bg, color: style.color, border: `1px solid ${style.border}` }}>
                        {style.label}
                      </span>
                      {!n.read && (
                        <span className="text-xs font-bold px-2 py-0.5 rounded-full"
                          style={{ background: 'rgba(244,63,94,0.1)', color: '#f87171', border: '1px solid rgba(244,63,94,0.2)' }}>
                          New
                        </span>
                      )}
                      <span className="text-xs text-gray-500 ml-auto">{timeAgo(n.createdAt)}</span>
                    </div>
                    <p className={`text-sm leading-relaxed ${n.read ? 'text-gray-400' : darkMode ? 'text-white' : 'text-gray-900'}`}>
                      {n.message}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition">
                    {!n.read && (
                      <button onClick={() => markRead(n._id)}
                        className="p-2 rounded-xl transition hover:bg-green-400/10" title="Mark as read">
                        <Check size={14} style={{ color: '#4ade80' }} />
                      </button>
                    )}
                    <button onClick={() => deleteOne(n._id)}
                      className="p-2 rounded-xl transition hover:bg-red-400/10" title="Delete">
                      <Trash2 size={14} style={{ color: '#f87171' }} />
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </>
  )
}