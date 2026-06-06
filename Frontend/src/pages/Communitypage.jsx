import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import {
  Users, Search, X, Trophy, Flame, Dumbbell,
  Target, Calendar, UserPlus, UserCheck, Crown,
  Medal, Award, Zap
} from 'lucide-react'

const API = 'http://localhost:5003/api'

const rankStyle = {
  1: { bg: 'rgba(250,204,21,0.12)', border: 'rgba(250,204,21,0.3)',  color: '#facc15', icon: Crown },
  2: { bg: 'rgba(156,163,175,0.12)',border: 'rgba(156,163,175,0.3)', color: '#9ca3af', icon: Medal },
  3: { bg: 'rgba(249,115,22,0.12)', border: 'rgba(249,115,22,0.3)',  color: '#f97316', icon: Award },
}

function Avatar({ user, size = 48 }) {
  const initials = user.name ? user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0,2) : '?'
  return (
    <div className="rounded-full overflow-hidden flex items-center justify-center shrink-0"
      style={{ width: size, height: size, background: 'rgba(167,139,250,0.15)', border: '2px solid rgba(167,139,250,0.25)' }}>
      {user.profilePicture
        ? <img src={user.profilePicture} alt={user.name} className="w-full h-full object-cover" />
        : <span className="font-black" style={{ fontSize: size * 0.3, color: '#a78bfa' }}>{initials}</span>}
    </div>
  )
}

function BadgePill({ badge }) {
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold border"
      style={{ background: `${badge.color}12`, color: badge.color, borderColor: `${badge.color}30` }}>
      {badge.emoji} {badge.label}
    </span>
  )
}

function StatChip({ icon: Icon, value, label, color }) {
  return (
    <div className="flex flex-col items-center gap-0.5 px-2 py-2 rounded-xl"
      style={{ background: `${color}10`, border: `1px solid ${color}20` }}>
      <Icon size={12} style={{ color }} />
      <p className="text-sm font-black leading-none" style={{ color }}>{value}</p>
      <p className="text-xs text-gray-500 leading-none">{label}</p>
    </div>
  )
}

function LeaderboardRow({ user: u, rank, isMe, isFollowing, onFollow, darkMode }) {
  const rs    = rankStyle[rank]
  const RIcon = rs?.icon
  return (
    <div className="flex items-center gap-3 p-3 md:p-4 rounded-2xl border transition-all duration-200 hover:-translate-y-0.5"
      style={{
        background:   rs ? rs.bg   : isMe ? 'rgba(167,139,250,0.06)' : darkMode ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)',
        borderColor:  rs ? rs.border : isMe ? 'rgba(167,139,250,0.2)' : darkMode ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)',
        boxShadow:    rs ? `0 4px 20px ${rs.color}15` : 'none',
      }}>
      <div className="w-7 text-center shrink-0">
        {rs ? <RIcon size={18} style={{ color: rs.color, margin: '0 auto' }} /> : <span className="text-xs font-black text-gray-500">#{rank}</span>}
      </div>
      <Avatar user={u} size={40} />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5 flex-wrap">
          <p className="text-sm font-black truncate">{u.name}</p>
          {isMe && <span className="text-xs font-bold px-1.5 py-0.5 rounded-full shrink-0" style={{ background: 'rgba(167,139,250,0.15)', color: '#a78bfa', border: '1px solid rgba(167,139,250,0.3)' }}>You</span>}
        </div>
        {u.badges?.length > 0 && (
          <div className="flex gap-1 mt-1 flex-wrap">
            {u.badges.slice(0,2).map(b => <BadgePill key={b.id} badge={b} />)}
            {u.badges.length > 2 && <span className="text-xs text-gray-500">+{u.badges.length - 2}</span>}
          </div>
        )}
      </div>
      <div className="flex items-center gap-1 shrink-0">
        <Flame size={14} className="text-orange-400" />
        <span className="text-base font-black" style={{ color: u.streak > 0 ? '#f97316' : '#6b7280' }}>{u.streak}</span>
        <span className="text-xs text-gray-500 hidden sm:inline">days</span>
      </div>
      {!isMe && (
        <button onClick={() => onFollow(u._id)}
          className="shrink-0 flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold border transition-all duration-200 hover:scale-105 active:scale-95"
          style={isFollowing
            ? { background: 'rgba(167,139,250,0.1)', color: '#a78bfa', borderColor: 'rgba(167,139,250,0.3)' }
            : { background: 'rgba(167,139,250,0.08)', color: '#a78bfa', borderColor: 'rgba(167,139,250,0.2)' }}>
          {isFollowing ? <UserCheck size={12} /> : <UserPlus size={12} />}
          <span className="hidden sm:inline">{isFollowing ? 'Following' : 'Follow'}</span>
        </button>
      )}
    </div>
  )
}

function UserCard({ user: u, rank, isMe, isFollowing, onFollow, darkMode }) {
  return (
    <div className="relative rounded-2xl border p-4 transition-all duration-200 hover:-translate-y-1 hover:shadow-xl group"
      style={{
        background: darkMode ? 'linear-gradient(135deg,rgba(255,255,255,0.04),rgba(255,255,255,0.02))' : 'linear-gradient(135deg,rgba(255,255,255,0.95),rgba(249,246,255,0.9))',
        borderColor: isMe ? 'rgba(167,139,250,0.3)' : darkMode ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.07)',
        boxShadow: isMe ? '0 0 20px rgba(167,139,250,0.1)' : 'none',
      }}>
      <div className="absolute top-0 left-0 right-0 h-0.5 rounded-t-2xl opacity-0 group-hover:opacity-100 transition-opacity"
        style={{ background: 'linear-gradient(90deg,transparent,#a78bfa,transparent)' }} />
      {rank <= 3 && (
        <div className="absolute top-3 right-3">
          {rank === 1 && <Crown size={16} style={{ color: '#facc15', filter: 'drop-shadow(0 0 6px rgba(250,204,21,0.5))' }} />}
          {rank === 2 && <Medal size={16} style={{ color: '#9ca3af' }} />}
          {rank === 3 && <Award size={16} style={{ color: '#f97316' }} />}
        </div>
      )}
      <div className="flex items-center gap-3 mb-3">
        <Avatar user={u} size={44} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <p className="text-sm font-black truncate">{u.name}</p>
            {isMe && <span className="text-xs font-bold px-1.5 py-0.5 rounded-full shrink-0" style={{ background: 'rgba(167,139,250,0.15)', color: '#a78bfa', border: '1px solid rgba(167,139,250,0.3)', fontSize: '9px' }}>YOU</span>}
          </div>
          <p className="text-xs text-gray-500 capitalize">{u.gender || 'Member'}</p>
          <p className="text-xs text-gray-600">Joined {new Date(u.createdAt).toLocaleDateString('en', { month: 'short', year: 'numeric' })}</p>
        </div>
      </div>
      <div className="grid grid-cols-4 gap-1.5 mb-3">
        <StatChip icon={Flame}    value={u.streak}        label="Streak"   color="#f97316" />
        <StatChip icon={Dumbbell} value={u.workouts}      label="Workouts" color="#4ade80" />
        <StatChip icon={Target}   value={u.goalsAchieved} label="Goals"    color="#a78bfa" />
        <StatChip icon={Calendar} value={u.daysActive}    label="Days"     color="#22d3ee" />
      </div>
      {u.badges?.length > 0 && (
        <div className="flex gap-1 flex-wrap mb-3">
          {u.badges.slice(0,3).map(b => <BadgePill key={b.id} badge={b} />)}
          {u.badges.length > 3 && <span className="text-xs text-gray-500 self-center">+{u.badges.length - 3}</span>}
        </div>
      )}
      {!isMe && (
        <button onClick={() => onFollow(u._id)}
          className="w-full flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold border transition-all duration-200 hover:opacity-90 active:scale-95"
          style={isFollowing
            ? { background: 'rgba(167,139,250,0.1)', color: '#a78bfa', borderColor: 'rgba(167,139,250,0.3)' }
            : { background: 'linear-gradient(135deg,rgba(124,58,237,0.15),rgba(167,139,250,0.1))', color: '#a78bfa', borderColor: 'rgba(167,139,250,0.25)' }}>
          {isFollowing ? <UserCheck size={12} /> : <UserPlus size={12} />}
          {isFollowing ? 'Following' : 'Follow'}
        </button>
      )}
    </div>
  )
}

export default function CommunityPage() {
  const { token, user: me } = useAuth()
  const { darkMode }        = useTheme()
  const navigate            = useNavigate()

  const [users,       setUsers]       = useState([])
  const [leaderboard, setLeaderboard] = useState([])
  const [following,   setFollowing]   = useState([])
  const [myFollowers, setMyFollowers] = useState(0)
  const [loading,     setLoading]     = useState(true)
  const [lbLoading,   setLbLoading]   = useState(true)
  const [q,           setQ]           = useState('')
  const [sort,        setSort]        = useState('streak')
  const [view,        setView]        = useState('leaderboard')

  const fetchAll = useCallback(async () => {
    if (!token) return
    setLoading(true); setLbLoading(true)
    try {
      const [usersRes, lbRes, followRes, meRes] = await Promise.all([
        axios.get(`${API}/community/users?sort=${sort}${q ? `&q=${q}` : ''}`, { headers: { Authorization: `Bearer ${token}` } }),
        axios.get(`${API}/community/leaderboard`, { headers: { Authorization: `Bearer ${token}` } }),
        axios.get(`${API}/community/following`,   { headers: { Authorization: `Bearer ${token}` } }),
        axios.get(`${API}/auth/me`,               { headers: { Authorization: `Bearer ${token}` } }),
      ])
      setUsers(usersRes.data.data || [])
      setLeaderboard(lbRes.data.data?.slice(0, 10) || [])
      setFollowing((followRes.data.following || []).map(id => id.toString()))
      setMyFollowers(meRes.data.followers?.length || 0)
    } catch (err) { console.error(err) }
    finally { setLoading(false); setLbLoading(false) }
  }, [token, sort, q])

  useEffect(() => {
    if (!token) { navigate('/login'); return }
    fetchAll()
  }, [token, fetchAll, navigate])

  const handleFollow = async (userId) => {
    try {
      await axios.post(`${API}/community/follow/${userId}`, {}, { headers: { Authorization: `Bearer ${token}` } })
      setFollowing(prev => prev.includes(userId) ? prev.filter(id => id !== userId) : [...prev, userId])
      // update followers count
      setMyFollowers(prev => following.includes(userId) ? prev - 1 : prev)
      fetchAll()
    } catch (err) { console.error(err) }
  }

  const card = `${darkMode ? 'bg-white/5 border-white/10' : 'bg-white border-gray-200'} border rounded-2xl`
  const totalUsers  = users.length
  const topStreak   = leaderboard[0]?.streak || 0
  const myStats     = users.find(u => u._id?.toString() === me?._id?.toString())
  const myRank      = leaderboard.findIndex(u => u._id?.toString() === me?._id?.toString()) + 1

  const sortOptions = [
    { value: 'streak',   label: 'Streak',      icon: Flame    },
    { value: 'workouts', label: 'Workouts',    icon: Dumbbell },
    { value: 'goals',    label: 'Goals',       icon: Target   },
    { value: 'active',   label: 'Days Active', icon: Calendar },
    { value: 'name',     label: 'Name',        icon: Users    },
    { value: 'newest',   label: 'Newest',      icon: Zap      },
  ]

  return (
    <>
      {/* HEADER */}
      <div className="mb-6 flex items-start justify-between flex-wrap gap-3">
        <div>
          <p className="text-gray-500 text-xs uppercase tracking-widest mb-1">Browse</p>
          <h1 className="text-2xl md:text-3xl font-black uppercase flex items-center gap-3">
            <Users size={26} className="text-purple-400" /> Community
          </h1>
        </div>
        <div className="flex items-center gap-2 p-1 rounded-xl border"
          style={{ background: darkMode ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)', borderColor: darkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)' }}>
          {[{ key: 'leaderboard', label: 'Leaderboard', icon: Trophy }, { key: 'grid', label: 'All Members', icon: Users }].map(({ key, label, icon: Icon }) => (
            <button key={key} onClick={() => setView(key)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all duration-200"
              style={view === key
                ? { background: 'linear-gradient(135deg,#7c3aed,#a78bfa)', color: '#fff', boxShadow: '0 2px 12px rgba(124,58,237,0.3)' }
                : { color: darkMode ? '#6b7280' : '#9ca3af' }}>
              <Icon size={13} /> {label}
            </button>
          ))}
        </div>
      </div>

      {/* STAT CARDS — now 5 cards including Followers + Following */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-5">
        {[
          { label: 'Members',    value: totalUsers,         color: '#a78bfa', icon: Users     },
          { label: 'Followers',  value: myFollowers,        color: '#f472b6', icon: Users     },
          { label: 'Following',  value: following.length,   color: '#22d3ee', icon: UserCheck },
          { label: 'Top Streak', value: `${topStreak}d`,    color: '#f97316', icon: Flame     },
          { label: 'Your Rank',  value: myRank ? `#${myRank}` : '--', color: '#facc15', icon: Trophy },
        ].map(({ label, value, color, icon: Icon }) => (
          <div key={label} className={`${card} p-4 relative overflow-hidden`}>
            <div className="absolute -top-4 -right-4 w-16 h-16 rounded-full opacity-10 blur-xl" style={{ background: color }} />
            <div className="flex items-center gap-1.5 mb-1.5">
              <Icon size={12} style={{ color }} />
              <p className="text-xs text-gray-500 uppercase tracking-widest">{label}</p>
            </div>
            <p className="text-2xl font-black" style={{ color }}>{value}</p>
          </div>
        ))}
      </div>

      {/* MY STATS BANNER */}
      {myStats && (
        <div className="mb-5 p-4 md:p-5 rounded-2xl border relative overflow-hidden"
          style={{ background: 'linear-gradient(135deg,rgba(124,58,237,0.1),rgba(167,139,250,0.05))', borderColor: 'rgba(167,139,250,0.25)' }}>
          <div className="absolute -top-8 -right-8 w-32 h-32 rounded-full opacity-10 blur-3xl" style={{ background: '#a78bfa' }} />
          <div className="flex items-center gap-3 flex-wrap">
            <Avatar user={myStats} size={48} />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <p className="text-base font-black">{myStats.name}</p>
                <span className="text-xs font-bold px-2 py-0.5 rounded-full" style={{ background: 'rgba(167,139,250,0.2)', color: '#a78bfa', border: '1px solid rgba(167,139,250,0.3)' }}>You</span>
                {myRank > 0 && myRank <= 3 && (
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full" style={{ background: 'rgba(250,204,21,0.15)', color: '#facc15', border: '1px solid rgba(250,204,21,0.3)' }}>
                    🏆 Rank #{myRank}
                  </span>
                )}
              </div>
              <div className="flex gap-1 flex-wrap">
                {myStats.badges?.slice(0, 3).map(b => <BadgePill key={b.id} badge={b} />)}
              </div>
            </div>
            <div className="flex gap-2 flex-wrap">
              <StatChip icon={Flame}    value={myStats.streak}        label="Streak"   color="#f97316" />
              <StatChip icon={Dumbbell} value={myStats.workouts}      label="Workouts" color="#4ade80" />
              <StatChip icon={Target}   value={myStats.goalsAchieved} label="Goals"    color="#a78bfa" />
              <StatChip icon={Calendar} value={myStats.daysActive}    label="Days"     color="#22d3ee" />
            </div>
          </div>
        </div>
      )}

      {/* SEARCH + SORT */}
      <div className={`${card} p-3 md:p-4 mb-5`}>
        <div className="flex gap-2 flex-wrap">
          <div className="relative flex-1 min-w-40">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
            <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search by name…"
              className={`w-full ${darkMode ? 'bg-white/5 border-white/10 text-white placeholder-gray-600' : 'bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-400'} border rounded-xl pl-8 pr-4 py-2 text-sm focus:outline-none focus:border-purple-400/50 transition`} />
            {q && <button onClick={() => setQ('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-red-400"><X size={12} /></button>}
          </div>
          <div className="flex gap-1.5 flex-wrap">
            {sortOptions.map(({ value, label, icon: Icon }) => (
              <button key={value} onClick={() => setSort(value)}
                className="flex items-center gap-1 px-2.5 py-2 rounded-xl text-xs font-bold border transition-all"
                style={sort === value
                  ? { background: 'linear-gradient(135deg,rgba(124,58,237,0.2),rgba(167,139,250,0.15))', color: '#a78bfa', borderColor: 'rgba(167,139,250,0.4)' }
                  : { color: darkMode ? '#6b7280' : '#9ca3af', borderColor: darkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)', background: 'transparent' }}>
                <Icon size={10} />
                <span className="hidden sm:inline">{label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* LEADERBOARD */}
      {view === 'leaderboard' && (
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Trophy size={15} className="text-yellow-400" />
            <h2 className="text-sm font-black uppercase tracking-widest">Top 10 Leaderboard</h2>
            <span className="text-xs text-gray-500">— ranked by streak</span>
          </div>
          {lbLoading ? (
            <div className="flex flex-col gap-3">
              {[...Array(5)].map((_, i) => <div key={i} className={`${darkMode ? 'bg-white/5' : 'bg-gray-100'} rounded-2xl h-16 animate-pulse`} />)}
            </div>
          ) : leaderboard.length === 0 ? (
            <div className={`${card} p-16 flex flex-col items-center justify-center text-gray-500`}>
              <Trophy size={48} className="mb-4 opacity-20" />
              <p className="text-sm">No data yet. Start logging to climb the leaderboard!</p>
            </div>
          ) : (
            <div className="flex flex-col gap-2.5">
              {leaderboard.map((u, i) => (
                <LeaderboardRow key={u._id} user={u} rank={i+1}
                  isMe={u._id?.toString() === me?._id?.toString()}
                  isFollowing={following.includes(u._id?.toString())}
                  onFollow={handleFollow} darkMode={darkMode} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* GRID */}
      {view === 'grid' && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Users size={15} className="text-purple-400" />
              <h2 className="text-sm font-black uppercase tracking-widest">All Members</h2>
            </div>
            <span className="text-xs text-gray-500">{users.length} members</span>
          </div>
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {[...Array(8)].map((_, i) => <div key={i} className={`${darkMode ? 'bg-white/5' : 'bg-gray-100'} rounded-2xl h-56 animate-pulse`} />)}
            </div>
          ) : users.length === 0 ? (
            <div className={`${card} p-16 flex flex-col items-center justify-center text-gray-500`}>
              <Users size={48} className="mb-4 opacity-20" />
              <p className="text-sm">{q ? 'No members match your search.' : 'No members yet.'}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {users.map((u, i) => (
                <UserCard key={u._id} user={u} rank={i+1}
                  isMe={u._id?.toString() === me?._id?.toString()}
                  isFollowing={following.includes(u._id?.toString())}
                  onFollow={handleFollow} darkMode={darkMode} />
              ))}
            </div>
          )}
        </div>
      )}
    </>
  )
}