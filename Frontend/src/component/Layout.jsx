import { useState, useEffect, useRef, useCallback } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import axios from 'axios'
import {
  LayoutDashboard, Droplet, Moon, HeartPulse,
  Dumbbell, Apple, Target, User, LogOut, Menu, X,
  FileDown, Bell, Settings, Check, Trash2, CheckCheck, Sparkles
} from 'lucide-react'
import { RiCommunityLine } from 'react-icons/ri'

const API = 'http://localhost:5003/api'

const navLinks = [
  { icon: LayoutDashboard, label: 'Dashboard',      path: '/dashboard'     },
  { icon: Droplet,         label: 'Water Intake',   path: '/water'         },
  { icon: Moon,            label: 'Sleep',           path: '/sleep'         },
  { icon: HeartPulse,      label: 'Blood Pressure',  path: '/blood-pressure'},
  { icon: Dumbbell,        label: 'Workouts',        path: '/WorkoutPage'   },
  { icon: Apple,           label: 'Nutrition',       path: '/nutrition'     },
  { icon: Target,          label: 'Goals',           path: '/GoalPage'      },
  { icon: User,            label: 'Profile',         path: '/profile'       },
  { icon: RiCommunityLine, label: 'Community',       path: '/Communitypage' },
  { icon: FileDown,        label: 'Export Report',   path: '/export'        },
  { icon: Bell,            label: 'Notifications',   path: '/notifications' },
  { icon: Settings,        label: 'Settings',        path: '/settings'      },
  { icon: Sparkles, label: 'AI Coach', path: '/ai-coach' }
]

// ── Notification type styles ─────────────────────────────────
const typeStyles = {
  water:    { color: '#22d3ee', bg: 'rgba(34,211,238,0.08)',  border: 'rgba(34,211,238,0.2)',  emoji: '💧' },
  sleep:    { color: '#a78bfa', bg: 'rgba(167,139,250,0.08)', border: 'rgba(167,139,250,0.2)', emoji: '😴' },
  workout:  { color: '#4ade80', bg: 'rgba(74,222,128,0.08)',  border: 'rgba(74,222,128,0.2)',  emoji: '🏋️' },
  goal:     { color: '#facc15', bg: 'rgba(250,204,21,0.08)',  border: 'rgba(250,204,21,0.2)',  emoji: '🎯' },
  streak:   { color: '#f97316', bg: 'rgba(249,115,22,0.08)',  border: 'rgba(249,115,22,0.2)',  emoji: '🔥' },
  nutrition:{ color: '#f59e0b', bg: 'rgba(245,158,11,0.08)',  border: 'rgba(245,158,11,0.2)',  emoji: '🥗' },
  general:  { color: '#9ca3af', bg: 'rgba(156,163,175,0.08)', border: 'rgba(156,163,175,0.2)', emoji: '🔔' },
}

const timeAgo = (date) => {
  const diff = (Date.now() - new Date(date)) / 1000
  if (diff < 60)    return 'just now'
  if (diff < 3600)  return `${Math.floor(diff / 60)}m ago`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
  return `${Math.floor(diff / 86400)}d ago`
}

// ── Notification Dropdown ────────────────────────────────────
function NotificationPanel({ token, darkMode, onClose, onCountChange }) {
  const [notifications, setNotifications] = useState([])
  const [loading,       setLoading]       = useState(true)
  const panelRef = useRef(null)

  const fetchNotifications = useCallback(async () => {
    try {
      const { data } = await axios.get(`${API}/notifications`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      const notifs = data.data || []
      setNotifications(notifs)
      onCountChange(notifs.filter(n => !n.read).length)
    } catch { }
    finally { setLoading(false) }
  }, [token])

  useEffect(() => { fetchNotifications() }, [fetchNotifications])

  useEffect(() => {
    const h = e => { if (panelRef.current && !panelRef.current.contains(e.target)) onClose() }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [])

  const markRead = async (id) => {
    try {
      await axios.put(`${API}/notifications/${id}/read`, {}, { headers: { Authorization: `Bearer ${token}` } })
      setNotifications(n => {
        const updated = n.map(x => x._id === id ? { ...x, read: true } : x)
        onCountChange(updated.filter(x => !x.read).length)
        return updated
      })
    } catch { }
  }

  const markAllRead = async () => {
    try {
      await axios.put(`${API}/notifications/read-all`, {}, { headers: { Authorization: `Bearer ${token}` } })
      setNotifications(n => n.map(x => ({ ...x, read: true })))
      onCountChange(0)
    } catch { }
  }

  const deleteNotif = async (id) => {
    try {
      await axios.delete(`${API}/notifications/${id}`, { headers: { Authorization: `Bearer ${token}` } })
      setNotifications(n => {
        const updated = n.filter(x => x._id !== id)
        onCountChange(updated.filter(x => !x.read).length)
        return updated
      })
    } catch { }
  }

  const unread = notifications.filter(n => !n.read).length

  return (
    <div ref={panelRef}
      className="absolute top-12 right-0 z-50 w-80 rounded-2xl overflow-hidden shadow-2xl"
      style={{
        background: darkMode ? '#110a1f' : '#ffffff',
        border: '1px solid rgba(168,85,247,0.2)',
        boxShadow: '0 20px 60px rgba(0,0,0,0.4), 0 0 0 1px rgba(168,85,247,0.1)',
        animation: 'dropIn 0.2s cubic-bezier(0.34,1.56,0.64,1)',
      }}>

      {/* Header */}
      <div style={{ background: 'linear-gradient(135deg, rgba(124,58,237,0.3), rgba(11,6,20,0.9))', borderBottom: '1px solid rgba(168,85,247,0.15)' }}
        className="px-4 py-3 flex items-center justify-between">
        <div>
          <p className="text-white font-black text-sm uppercase tracking-widest">Notifications</p>
          {unread > 0 && <p className="text-xs mt-0.5" style={{ color: '#a78bfa' }}>{unread} unread</p>}
        </div>
        {unread > 0 && (
          <button onClick={markAllRead}
            className="flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-lg transition"
            style={{ background: 'rgba(167,139,250,0.1)', color: '#a78bfa', border: '1px solid rgba(167,139,250,0.2)' }}>
            <CheckCheck size={11} /> All read
          </button>
        )}
      </div>

      {/* List */}
      <div className="max-h-80 overflow-y-auto">
        {loading ? (
          <div className="flex items-center justify-center h-20">
            <div className="w-5 h-5 border-2 border-purple-400 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : notifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-24 text-gray-500">
            <Bell size={22} className="mb-1.5 opacity-30" />
            <p className="text-xs">All caught up! 🎉</p>
          </div>
        ) : (
          notifications.map(n => {
            const style = typeStyles[n.type] || typeStyles.general
            return (
              <div key={n._id}
                className="px-4 py-3 transition cursor-pointer group relative"
                style={{ borderBottom: '1px solid rgba(255,255,255,0.04)', background: n.read ? 'transparent' : style.bg }}
                onClick={() => !n.read && markRead(n._id)}>
                <div className="flex items-start gap-3">
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center text-sm shrink-0"
                    style={{ background: style.bg, border: `1px solid ${style.border}` }}>
                    {style.emoji}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`text-xs leading-snug ${n.read ? 'text-gray-500' : 'text-white font-medium'}`}>
                      {n.message}
                    </p>
                    <p className="text-xs mt-0.5" style={{ color: '#4b5563' }}>{timeAgo(n.createdAt)}</p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition">
                    {!n.read && (
                      <button onClick={e => { e.stopPropagation(); markRead(n._id) }}
                        className="p-1 rounded hover:bg-white/10 transition">
                        <Check size={11} style={{ color: '#4ade80' }} />
                      </button>
                    )}
                    <button onClick={e => { e.stopPropagation(); deleteNotif(n._id) }}
                      className="p-1 rounded hover:bg-red-500/10 transition">
                      <Trash2 size={11} style={{ color: '#f87171' }} />
                    </button>
                  </div>
                </div>
                {!n.read && (
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full"
                    style={{ background: style.color }} />
                )}
              </div>
            )
          })
        )}
      </div>

      {/* Footer */}
      {notifications.length > 0 && (
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', background: darkMode ? 'rgba(255,255,255,0.02)' : '#f9fafb' }}
          className="px-4 py-2 text-center">
          <Link to="/notifications" onClick={onClose}
            className="text-xs font-bold transition" style={{ color: '#a78bfa' }}>
            View all notifications →
          </Link>
        </div>
      )}

      <style>{`
        @keyframes dropIn {
          from { opacity: 0; transform: translateY(-8px) scale(0.97); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }
      `}</style>
    </div>
  )
}

// ════════════════════════════════════════════════════════════
//  MAIN LAYOUT
// ════════════════════════════════════════════════════════════
export default function Layout({ children }) {
  const { token, logout }          = useAuth()
  const { darkMode, toggleTheme }  = useTheme()
  const navigate                   = useNavigate()
  const location                   = useLocation()

  const [sidebarOpen,       setSidebarOpen]       = useState(true)   // desktop collapse
  const [mobileOpen,        setMobileOpen]        = useState(false)  // mobile drawer
  const [showNotifications, setShowNotifications] = useState(false)
  const [unreadCount,       setUnreadCount]       = useState(0)

  // Fetch initial unread count
  useEffect(() => {
    if (!token) return
    axios.get(`${API}/notifications/unread-count`, {
      headers: { Authorization: `Bearer ${token}` }
    }).then(r => setUnreadCount(r.data.count || 0)).catch(() => {})
  }, [token])

  // Close mobile sidebar on route change
  useEffect(() => { setMobileOpen(false) }, [location.pathname])

  // Close mobile sidebar on resize to desktop
  useEffect(() => {
    const onResize = () => { if (window.innerWidth >= 1024) setMobileOpen(false) }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  // Lock body scroll when mobile sidebar is open
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [mobileOpen])

  const handleLogout = () => { logout(); navigate('/') }

  // Sidebar nav content (shared between desktop + mobile)
  const SidebarNav = ({ showLabels }) => (
    <>
      {/* Logo */}
      <div className="flex items-center justify-between px-4 py-5"
        style={{ borderBottom: '1px solid rgba(168,85,247,0.12)' }}>
        {showLabels && (
          <span className="text-lg font-black tracking-widest">
            PULSE<span style={{ color: '#a78bfa' }}>FIT</span>
          </span>
        )}
        {/* Desktop toggle */}
        <button
          onClick={() => setSidebarOpen(p => !p)}
          className="hidden lg:flex items-center justify-center w-7 h-7 rounded-lg transition hover:bg-white/10 ml-auto"
          style={{ color: '#6b7280' }}>
          {sidebarOpen ? <X size={16} /> : <Menu size={16} />}
        </button>
        {/* Mobile close */}
        <button
          onClick={() => setMobileOpen(false)}
          className="lg:hidden flex items-center justify-center w-7 h-7 rounded-lg transition hover:bg-white/10 ml-auto"
          style={{ color: '#6b7280' }}>
          <X size={16} />
        </button>
      </div>

      {/* Nav links */}
      <nav className="flex-1 py-3 flex flex-col gap-0.5 px-2 overflow-y-auto">
        {navLinks.map(link => {
          const Icon   = link.icon
          const active = location.pathname === link.path
          const isExport = link.path === '/export'

          return (
            <Link key={link.path} to={link.path}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group relative
                ${active
                  ? 'bg-purple-500/10 border border-purple-500/20'
                  : isExport
                    ? darkMode ? 'hover:bg-green-500/10' : 'hover:bg-green-50'
                    : darkMode ? 'hover:bg-white/5' : 'hover:bg-gray-100'
                }`}
              style={{ color: active ? '#a78bfa' : isExport ? '#4ade80' : darkMode ? '#9ca3af' : '#6b7280' }}>

              {/* Active indicator */}
              {active && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-r-full"
                  style={{ background: '#a78bfa' }} />
              )}

              <Icon size={17} style={{ color: active ? '#a78bfa' : isExport ? '#4ade80' : 'inherit', flexShrink: 0 }} />
              {showLabels && (
                <span className="text-sm font-medium truncate"
                  style={{ color: active ? '#a78bfa' : isExport ? '#4ade80' : 'inherit' }}>
                  {link.label}
                </span>
              )}

              {/* Notification badge on bell */}
              {link.path === '/notifications' && unreadCount > 0 && showLabels && (
                <span className="ml-auto text-xs font-black px-1.5 py-0.5 rounded-full"
                  style={{ background: '#f43f5e', color: '#fff', fontSize: '10px' }}>
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </Link>
          )
        })}
      </nav>

      {/* Footer */}
      <div className="px-2 py-3 flex flex-col gap-1"
        style={{ borderTop: '1px solid rgba(168,85,247,0.12)' }}>
        <button onClick={toggleTheme}
          className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition ${darkMode ? 'hover:bg-white/5 text-gray-400' : 'hover:bg-gray-100 text-gray-500'}`}>
          <span className="text-base">{darkMode ? '☀️' : '🌙'}</span>
          {showLabels && <span className="text-sm font-medium">{darkMode ? 'Light Mode' : 'Dark Mode'}</span>}
        </button>
        <button onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl transition hover:bg-red-500/10 hover:text-red-400"
          style={{ color: darkMode ? '#6b7280' : '#9ca3af' }}>
          <LogOut size={17} style={{ flexShrink: 0 }} />
          {showLabels && <span className="text-sm font-medium">Logout</span>}
        </button>
      </div>
    </>
  )

  return (
    <div className={`${darkMode ? 'bg-[#0b0614] text-white' : 'bg-gray-50 text-gray-900'} min-h-screen flex transition-colors duration-300`}>

      {/* Background glow */}
      <div className="fixed w-[600px] h-[600px] rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(124,58,237,0.15) 0%, transparent 70%)', top: '-100px', left: '-100px' }} />

      {/* ══ MOBILE OVERLAY — blur + dim ══ */}
      <div
        onClick={() => setMobileOpen(false)}
        className="fixed inset-0 z-30 lg:hidden transition-all duration-300"
        style={{
          background: mobileOpen ? 'rgba(0,0,0,0.6)' : 'transparent',
          backdropFilter: mobileOpen ? 'blur(6px)' : 'none',
          pointerEvents: mobileOpen ? 'auto' : 'none',
          opacity: mobileOpen ? 1 : 0,
        }}
      />

      {/* ══ MOBILE SIDEBAR — slides in from left ══ */}
      <aside
        className="fixed z-40 top-0 left-0 h-screen w-64 flex flex-col lg:hidden transition-transform duration-300 ease-out"
        style={{
          transform: mobileOpen ? 'translateX(0)' : 'translateX(-100%)',
          background: darkMode
            ? 'linear-gradient(180deg, #110a1f 0%, #0b0614 100%)'
            : '#ffffff',
          borderRight: '1px solid rgba(168,85,247,0.15)',
          boxShadow: mobileOpen ? '4px 0 30px rgba(0,0,0,0.5)' : 'none',
        }}>
        <SidebarNav showLabels={true} />
      </aside>

      {/* ══ DESKTOP SIDEBAR — always visible, collapsible ══ */}
      <aside
        className="hidden lg:flex fixed z-20 top-0 left-0 h-screen flex-col transition-all duration-300"
        style={{
          width: sidebarOpen ? '256px' : '76px',
          background: darkMode
            ? 'linear-gradient(180deg, rgba(255,255,255,0.04) 0%, rgba(255,255,255,0.02) 100%)'
            : 'rgba(255,255,255,0.9)',
          borderRight: `1px solid ${darkMode ? 'rgba(168,85,247,0.1)' : 'rgba(0,0,0,0.08)'}`,
          backdropFilter: 'blur(20px)',
        }}>
        <SidebarNav showLabels={sidebarOpen} />
      </aside>

      {/* ══ MAIN CONTENT ══ */}
      <main
        className="flex-1 min-h-screen transition-all duration-300"
        style={{ marginLeft: window.innerWidth >= 1024 ? (sidebarOpen ? '256px' : '76px') : '0px' }}>

        {/* Top bar — mobile hamburger + bell */}
        <div className="sticky top-0 z-20 flex items-center justify-between px-4 py-3 lg:px-6 lg:py-4"
          style={{
            background: darkMode ? 'rgba(11,6,20,0.85)' : 'rgba(249,250,251,0.85)',
            backdropFilter: 'blur(16px)',
            borderBottom: `1px solid ${darkMode ? 'rgba(168,85,247,0.08)' : 'rgba(0,0,0,0.06)'}`,
          }}>

          {/* Left — hamburger (mobile) + logo (mobile) */}
          <div className="flex items-center gap-3 lg:hidden">
            <button onClick={() => setMobileOpen(true)}
              className="w-9 h-9 rounded-xl flex items-center justify-center transition hover:bg-white/10"
              style={{ border: '1px solid rgba(168,85,247,0.2)', color: '#a78bfa' }}>
              <Menu size={18} />
            </button>
            <span className="text-base font-black tracking-widest">
              PULSE<span style={{ color: '#a78bfa' }}>FIT</span>
            </span>
          </div>

          {/* Right — Bell */}
          <div className="ml-auto relative">
            <button
              onClick={() => setShowNotifications(p => !p)}
              className="w-9 h-9 rounded-xl flex items-center justify-center transition hover:bg-white/5 relative"
              style={{ border: `1px solid ${showNotifications ? 'rgba(168,85,247,0.4)' : 'rgba(168,85,247,0.15)'}`, background: showNotifications ? 'rgba(168,85,247,0.1)' : 'transparent' }}>
              <Bell size={17} style={{ color: unreadCount > 0 ? '#a78bfa' : '#6b7280' }} />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full flex items-center justify-center font-black"
                  style={{ background: '#f43f5e', color: '#fff', fontSize: '9px', boxShadow: '0 0 8px rgba(244,63,94,0.5)' }}>
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            {showNotifications && (
              <NotificationPanel
                token={token}
                darkMode={darkMode}
                onClose={() => setShowNotifications(false)}
                onCountChange={setUnreadCount}
              />
            )}
          </div>
        </div>

        {/* Page content */}
        <div className="p-4 lg:p-6">
          {children}
        </div>
      </main>
    </div>
  )
}
