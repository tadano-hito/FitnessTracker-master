import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'

const StarDisplay = ({ rating }) => (
  <div className="flex gap-0.5">
    {[1, 2, 3, 4, 5].map(s => (
      <svg key={s} width="14" height="14" viewBox="0 0 24 24" fill={s <= rating ? '#a855f7' : 'none'}
        stroke={s <= rating ? '#a855f7' : '#4b5563'} strokeWidth="2">
        <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26" />
      </svg>
    ))}
  </div>
)

const getCategoryColor = (cat) => {
  if (cat === 'Bug Report') return { bg: 'bg-red-500/10', text: 'text-red-400', border: 'border-red-500/20' }
  if (cat === 'Feature Request') return { bg: 'bg-blue-500/10', text: 'text-blue-400', border: 'border-blue-500/20' }
  return { bg: 'bg-purple-500/10', text: 'text-purple-400', border: 'border-purple-500/20' }
}

const getInitials = (name) => {
  if (!name) return 'U'
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
}

const avatarColors = [
  'from-purple-500 to-violet-600',
  'from-pink-500 to-rose-600',
  'from-blue-500 to-cyan-600',
  'from-emerald-500 to-teal-600',
  'from-amber-500 to-orange-600',
]

export default function LandingPage() {
  const isLoggedIn = localStorage.getItem('token')
  const [feedbacks, setFeedbacks] = useState([])
  const [feedbackLoading, setFeedbackLoading] = useState(true)
  const [activeIdx, setActiveIdx] = useState(0)
  const [showAbout, setShowAbout] = useState(false)

  useEffect(() => {
    const fetchFeedbacks = async () => {
      try {
        const res = await axios.get('http://localhost:5003/api/feedback')
        const good = (res.data.data || []).filter(f => f.rating >= 1 && f.message?.trim())
        setFeedbacks(good.slice(0, 12))
      } catch (err) {
        console.error('Could not load feedback:', err)
      } finally {
        setFeedbackLoading(false)
      }
    }
    fetchFeedbacks()
  }, [])

  useEffect(() => {
    if (feedbacks.length === 0) return
    const interval = setInterval(() => {
      setActiveIdx(prev => (prev + 1) % feedbacks.length)
    }, 4000)
    return () => clearInterval(interval)
  }, [feedbacks.length])

  const cards = [
    { title: "Blood Pressure", img: "https://images.unsplash.com/photo-1607962837359-5e7e89f86776?q=80&w=1200", link: "/bloodpressurepage" },
    { title: "Nutrition", img: "https://images.unsplash.com/photo-1490645935967-10de6ba17061?q=80&w=1200", link: "/nutritionpage" },
    { title: "Workout", img: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=1200", link: "/workoutpage" },
    { title: "Goal Tracking", img: "https://images.unsplash.com/photo-1518611012118-696072aa579a?q=80&w=1200", link: "/goalpage" },
    { title: "Water Intake", img: "https://images.unsplash.com/photo-1523362628745-0c100150b504?q=80&w=1200", link: "/waterintakepage" },
    { title: "Sleep", img: "https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?q=80&w=1200", link: "/sleeppage" },
  ]

  return (
    <div className="bg-[#07010f] overflow-hidden text-white">

      {/* ================= HERO ================= */}
      <section className="relative min-h-screen flex flex-col overflow-hidden">

        {/* NAVBAR */}
        <nav className="relative z-50 w-full">
          <div className="max-w-7xl mx-auto px-6 lg:px-12 py-6 flex justify-between items-center">
            <h1 className="text-3xl font-black tracking-widest">
              PULSE<span className="text-purple-500">FIT</span>
            </h1>
            <div className="hidden lg:flex gap-10 text-sm uppercase tracking-widest text-gray-300">
              <a href="#features" className="hover:text-purple-400 cursor-pointer transition">Features</a>
              <a href="#testimonials" className="hover:text-purple-400 cursor-pointer transition">Reviews</a>
              <a href="#about" className="hover:text-purple-400 cursor-pointer transition">About</a>
              <Link to="/login" className="hover:text-purple-400 transition">Login</Link>
            </div>
            {isLoggedIn ? (
              <Link
                to="/dashboard"
                className="bg-purple-600 hover:bg-purple-500 px-6 py-3 rounded-full text-white font-bold shadow-[0_0_25px_rgba(168,85,247,0.5)] transition"
              >
                Dashboard →
              </Link>
            ) : (
              <Link
                to="/register"
                className="bg-purple-600 hover:bg-purple-500 px-6 py-3 rounded-full text-white font-bold shadow-[0_0_25px_rgba(168,85,247,0.5)] transition"
              >
                Join Now
              </Link>
            )}
          </div>
        </nav>

        {/* HERO BODY — split layout */}
        <div className="flex-1 flex items-center max-w-7xl mx-auto w-full px-6 lg:px-12 py-12 lg:py-0 gap-12 lg:gap-20">

          {/* LEFT — text */}
          <div className="flex-1 z-10">

            {/* Badge */}
            <div className="inline-flex items-center gap-2 bg-purple-500/10 border border-purple-500/25 rounded-full px-4 py-1.5 text-purple-400 text-xs font-bold uppercase tracking-widest mb-8">
              <span className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-pulse" />
              Your Health. Your Journey.
            </div>

            {/* Headline */}
            <h2 className="text-6xl xl:text-8xl font-black leading-[0.9] uppercase tracking-tight mb-6">
              Train<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-fuchsia-400 to-violet-300">
                Smarter.
              </span><br />
              Live Better.
            </h2>

            <p className="text-gray-400 text-lg leading-relaxed max-w-md mb-10">
              Track workouts, nutrition, sleep, and more — all in one place. Built for people who take their health seriously.
            </p>

            {/* Buttons */}
            <div className="flex flex-wrap gap-4">
              <Link
                to="/register"
                className="bg-purple-600 hover:bg-purple-500 text-white font-bold px-8 py-4 rounded-full shadow-[0_0_30px_rgba(168,85,247,0.45)] hover:shadow-[0_0_50px_rgba(168,85,247,0.65)] transition-all text-sm uppercase tracking-wider"
              >
                Get Started Free →
              </Link>
              <button
                onClick={() => setShowAbout(prev => !prev)}
                className="border border-white/15 hover:border-purple-500/50 text-white font-bold px-8 py-4 rounded-full transition-all text-sm uppercase tracking-wider hover:bg-purple-500/5 flex items-center gap-2"
              >
                {showAbout ? 'Close' : 'Learn More'}
                <svg
                  width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"
                  style={{ transform: showAbout ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.3s ease' }}
                >
                  <path d="M6 9l6 6 6-6"/>
                </svg>
              </button>
            </div>

            {/* Expandable About blurb */}
            <div
              style={{
                maxHeight: showAbout ? '400px' : '0px',
                opacity: showAbout ? 1 : 0,
                overflow: 'hidden',
                transition: 'max-height 0.6s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
              }}
            >
              <div className="mt-8 pt-8 border-t border-white/8">
                <p className="text-xs text-purple-400 uppercase tracking-widest font-bold mb-3">About PulseFit</p>
                <p className="text-gray-400 text-sm leading-relaxed max-w-md">
                  PulseFit was built with one goal in mind — to give everyone a single, beautiful place to understand their body. Whether you are a beginner starting your fitness journey or someone managing a health condition, PulseFit adapts to your needs. Track six key health metrics, see your progress over time, and make smarter decisions every day.
                </p>
                <a href="#about" className="inline-flex items-center gap-1.5 text-purple-400 hover:text-purple-300 text-xs font-bold uppercase tracking-widest mt-4 transition">
                  Read full story
                  <svg width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
                </a>
              </div>
            </div>

          </div>

          {/* RIGHT — image */}
          <div className="hidden lg:block flex-1 relative">

            {/* Glow behind image */}
            <div className="absolute inset-0 bg-purple-600/20 blur-[100px] rounded-full scale-75" />

            {/* Image frame */}
            <div className="relative rounded-[40px] overflow-hidden border border-white/10 shadow-[0_0_60px_rgba(168,85,247,0.2)]">
              <img
                src="https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=1400&auto=format&fit=crop"
                alt="Gym"
                className="w-full h-[600px] object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#07010f]/70 via-transparent to-transparent" />
              <div className="absolute inset-0 bg-gradient-to-l from-transparent to-[#07010f]/20" />
            </div>
          </div>

        </div>

        {/* Background ambient glows */}
        <div className="absolute top-[-100px] left-[-200px] w-[700px] h-[700px] bg-purple-700/15 rounded-full blur-[160px] pointer-events-none" />
        <div className="absolute bottom-[-200px] right-[-100px] w-[500px] h-[500px] bg-fuchsia-700/10 rounded-full blur-[140px] pointer-events-none" />

      </section>

      {/* ================= TRACK YOUR HEALTH CARDS (UNCHANGED) ================= */}
      <section id="features" className="py-24 px-6 lg:px-12 bg-[#07010f]">
        <div className="text-center mb-20">
          <p className="text-purple-400 tracking-[0.3em] uppercase">Health Features</p>
          <h2 className="text-6xl font-black mt-4">
            TRACK YOUR <span className="text-purple-500">HEALTH</span>
          </h2>
        </div>

        <div className="max-w-7xl mx-auto grid md:grid-cols-2 xl:grid-cols-3 gap-8">
          {cards.map((item, i) => (
            <Link
              key={i}
              to={isLoggedIn ? item.link : '/login'}
              className="group bg-white/5 border border-white/10 rounded-[30px] overflow-hidden hover:border-purple-500/40 transition-all hover:-translate-y-2"
            >
              <div className="h-[260px] overflow-hidden">
                <img src={item.img} className="w-full h-full object-cover group-hover:scale-110 transition duration-700" alt={item.title} />
              </div>
              <div className="p-8">
                <h3 className="text-2xl font-bold mb-2">{item.title}</h3>
                <p className="text-gray-400 text-sm">Track your {item.title.toLowerCase()} easily with smart analytics.</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ================= FEEDBACK / TESTIMONIALS ================= */}
      <section id="testimonials" className="py-28 px-6 lg:px-12 relative overflow-hidden bg-[#07010f]">

        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-purple-900/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-20 right-20 w-64 h-64 bg-violet-800/8 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute bottom-20 left-20 w-48 h-48 bg-purple-800/8 rounded-full blur-2xl pointer-events-none" />

        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-6 mb-20">
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-purple-500/40 to-transparent" />
            <div className="text-center">
              <p className="text-purple-400 tracking-[0.3em] uppercase text-sm mb-3">Real Users. Real Results.</p>
              <h2 className="text-5xl lg:text-6xl font-black">
                WHAT PEOPLE <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-violet-300">SAY</span>
              </h2>
            </div>
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-purple-500/40 to-transparent" />
          </div>

          {feedbackLoading && (
            <div className="flex justify-center items-center py-24">
              <div className="flex gap-2">
                {[0,1,2].map(i => (
                  <div key={i} className="w-2 h-2 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
                ))}
              </div>
            </div>
          )}

          {!feedbackLoading && feedbacks.length === 0 && (
            <div className="text-center py-24">
              <div className="w-20 h-20 rounded-full bg-purple-500/10 border border-purple-500/20 flex items-center justify-center mx-auto mb-6">
                <svg width="32" height="32" fill="none" stroke="#a855f7" strokeWidth="1.5" viewBox="0 0 24 24">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                </svg>
              </div>
              <p className="text-gray-400 text-lg">No feedback yet. Be the first to share your experience!</p>
              {isLoggedIn && (
                <Link to="/dashboard" className="mt-6 inline-block bg-purple-600 hover:bg-purple-500 px-8 py-3 rounded-full text-sm font-bold transition">
                  Go to Dashboard →
                </Link>
              )}
            </div>
          )}

          {!feedbackLoading && feedbacks.length > 0 && (
            <>
              <div className="grid grid-cols-3 gap-4 mb-16 max-w-2xl mx-auto">
                {[
                  { label: 'Total Reviews', value: feedbacks.length },
                  { label: 'Avg Rating', value: (feedbacks.reduce((a, f) => a + f.rating, 0) / feedbacks.length).toFixed(1) + ' ★' },
                  { label: '5 Star Reviews', value: feedbacks.filter(f => f.rating === 5).length },
                ].map((stat, i) => (
                  <div key={i} className="text-center bg-white/3 border border-white/8 rounded-2xl py-5 px-4">
                    <p className="text-3xl font-black text-purple-400 mb-1">{stat.value}</p>
                    <p className="text-gray-500 text-xs uppercase tracking-widest">{stat.label}</p>
                  </div>
                ))}
              </div>

              <div className="columns-1 md:columns-2 xl:columns-3 gap-6 space-y-6">
                {feedbacks.map((fb, i) => {
                  const cat = getCategoryColor(fb.category)
                  const avatarGrad = avatarColors[i % avatarColors.length]
                  const isActive = i === activeIdx
                  return (
                    <div
                      key={fb._id || i}
                      className={`break-inside-avoid rounded-2xl border p-6 transition-all duration-500 ${
                        isActive
                          ? 'bg-purple-950/40 border-purple-500/50 shadow-[0_0_30px_rgba(168,85,247,0.15)]'
                          : 'bg-white/3 border-white/8 hover:border-purple-500/30 hover:bg-white/5'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3 mb-4">
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${avatarGrad} flex items-center justify-center text-white text-sm font-bold flex-shrink-0`}>
                            {getInitials(fb.username)}
                          </div>
                          <div>
                            <p className="text-sm font-bold text-white leading-tight">{fb.username || 'Anonymous'}</p>
                            <p className="text-xs text-gray-500 mt-0.5">
                              {new Date(fb.createdAt).toLocaleDateString('en', { month: 'short', day: 'numeric', year: 'numeric' })}
                            </p>
                          </div>
                        </div>
                        <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border flex-shrink-0 ${cat.bg} ${cat.text} ${cat.border}`}>
                          {fb.category === 'Feature Request' ? '🚀 Feature' : fb.category === 'Bug Report' ? '🐛 Bug' : '💬 General'}
                        </span>
                      </div>

                      <div className="mb-3">
                        <StarDisplay rating={fb.rating} />
                      </div>

                      <p className="text-gray-300 text-sm leading-relaxed">
                        "{fb.message}"
                      </p>

                      {isActive && (
                        <div className="mt-4 h-px bg-gradient-to-r from-purple-500/60 via-violet-400/40 to-transparent" />
                      )}
                    </div>
                  )
                })}
              </div>

              <div className="flex justify-center gap-2 mt-12">
                {feedbacks.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveIdx(i)}
                    className={`transition-all duration-300 rounded-full ${
                      i === activeIdx
                        ? 'w-6 h-2 bg-purple-500'
                        : 'w-2 h-2 bg-white/20 hover:bg-white/40'
                    }`}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      </section>


      {/* ================= ABOUT / HOW IT WORKS ================= */}
      <section id="about" className="py-28 px-6 lg:px-12 bg-[#07010f] relative overflow-hidden">

        {/* bg glow */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-purple-800/10 rounded-full blur-[130px] pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-fuchsia-800/8 rounded-full blur-[120px] pointer-events-none" />

        <div className="max-w-7xl mx-auto relative z-10">

          {/* Heading */}
          <div className="text-center mb-20">
            <p className="text-purple-400 tracking-[0.3em] uppercase text-sm mb-3">Learn More</p>
            <h2 className="text-5xl lg:text-6xl font-black">
              ABOUT <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-violet-300">PULSEFIT</span>
            </h2>
            <p className="text-gray-400 mt-6 text-lg max-w-2xl mx-auto leading-relaxed">
              PulseFit is a comprehensive health tracking platform designed to help you stay on top of every aspect of your wellbeing — from what you eat to how you sleep.
            </p>
          </div>

          {/* Mission + Vision cards */}
          <div className="grid md:grid-cols-2 gap-6 mb-16">
            <div className="bg-white/3 border border-white/8 rounded-[28px] p-10 hover:border-purple-500/30 transition-all">
              <div className="w-12 h-12 rounded-2xl bg-purple-500/15 border border-purple-500/25 flex items-center justify-center mb-6">
                <svg width="22" height="22" fill="none" stroke="#a855f7" strokeWidth="2" viewBox="0 0 24 24">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                </svg>
              </div>
              <h3 className="text-xl font-black uppercase tracking-wide mb-3">Our Mission</h3>
              <p className="text-gray-400 leading-relaxed text-sm">
                To make personal health tracking simple, insightful, and accessible for everyone. We believe that understanding your own body is the first step to living better — and PulseFit gives you the tools to do exactly that.
              </p>
            </div>
            <div className="bg-white/3 border border-white/8 rounded-[28px] p-10 hover:border-purple-500/30 transition-all">
              <div className="w-12 h-12 rounded-2xl bg-purple-500/15 border border-purple-500/25 flex items-center justify-center mb-6">
                <svg width="22" height="22" fill="none" stroke="#a855f7" strokeWidth="2" viewBox="0 0 24 24">
                  <circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>
                </svg>
              </div>
              <h3 className="text-xl font-black uppercase tracking-wide mb-3">Our Vision</h3>
              <p className="text-gray-400 leading-relaxed text-sm">
                A world where every person has real-time awareness of their health — where small daily habits lead to massive long-term results. PulseFit is built to be your lifelong health companion, not just another app.
              </p>
            </div>
          </div>

          {/* How it works — 4 steps */}
          <div className="mb-6">
            <p className="text-center text-white font-black uppercase tracking-widest text-sm mb-12">How It Works</p>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {[
                {
                  step: '01',
                  title: 'Create Account',
                  desc: 'Sign up in seconds. Set up your profile with your age, weight, height, and fitness goals.',
                  icon: (
                    <svg width="22" height="22" fill="none" stroke="#a855f7" strokeWidth="2" viewBox="0 0 24 24">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
                    </svg>
                  )
                },
                {
                  step: '02',
                  title: 'Log Daily Data',
                  desc: 'Track your workouts, meals, water intake, sleep, blood pressure, and more — all in one place.',
                  icon: (
                    <svg width="22" height="22" fill="none" stroke="#a855f7" strokeWidth="2" viewBox="0 0 24 24">
                      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                    </svg>
                  )
                },
                {
                  step: '03',
                  title: 'View Analytics',
                  desc: 'See your trends over time with smart charts. Understand patterns and spot areas to improve.',
                  icon: (
                    <svg width="22" height="22" fill="none" stroke="#a855f7" strokeWidth="2" viewBox="0 0 24 24">
                      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
                    </svg>
                  )
                },
                {
                  step: '04',
                  title: 'Hit Your Goals',
                  desc: 'Set targets, track progress, and celebrate wins. PulseFit keeps you accountable every day.',
                  icon: (
                    <svg width="22" height="22" fill="none" stroke="#a855f7" strokeWidth="2" viewBox="0 0 24 24">
                      <circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>
                    </svg>
                  )
                },
              ].map((item, i) => (
                <div key={i} className="relative bg-white/3 border border-white/8 rounded-[24px] p-7 hover:border-purple-500/30 hover:bg-white/5 transition-all group">
                  {/* Step number */}
                  <span className="absolute top-5 right-6 text-4xl font-black text-white/5 group-hover:text-white/8 transition select-none">
                    {item.step}
                  </span>
                  <div className="w-11 h-11 rounded-xl bg-purple-500/15 border border-purple-500/20 flex items-center justify-center mb-5">
                    {item.icon}
                  </div>
                  <h4 className="font-black text-white uppercase tracking-wide text-sm mb-2">{item.title}</h4>
                  <p className="text-gray-500 text-sm leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* What makes us different */}
          <div className="mt-16 bg-purple-950/30 border border-purple-500/20 rounded-[28px] p-10">
            <h3 className="text-xl font-black uppercase tracking-widest text-center mb-10">What Makes PulseFit Different</h3>
            <div className="grid md:grid-cols-3 gap-8">
              {[
                { title: 'All-in-One', desc: 'No need for 6 different apps. Blood pressure, nutrition, workouts, sleep, water, and goals — all under one roof.', icon: '◈' },
                { title: 'Privacy First', desc: 'Your health data belongs to you. We never sell or share your personal information with third parties.', icon: '◉' },
                { title: 'Always Improving', desc: 'We actively listen to user feedback and ship new features regularly. Your suggestions shape the product.', icon: '◎' },
              ].map((item, i) => (
                <div key={i} className="flex gap-4">
                  <span className="text-purple-500 text-2xl mt-0.5 flex-shrink-0">{item.icon}</span>
                  <div>
                    <p className="text-white font-bold text-sm uppercase tracking-wide mb-1">{item.title}</p>
                    <p className="text-gray-500 text-sm leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </section>

      {/* ================= FOOTER ================= */}
      <footer className="bg-[#07010f] border-t border-white/8">

        {/* CTA band */}
        <div className="py-20 px-6 text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-purple-900/10 pointer-events-none" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-purple-700/15 rounded-full blur-[100px] pointer-events-none" />
          <div className="relative z-10">
            <p className="text-purple-400 tracking-[0.3em] uppercase text-sm mb-4">Ready to Start?</p>
            <h2 className="text-5xl font-black mb-8">
              JOIN <span className="text-purple-500">PULSEFIT</span> TODAY
            </h2>
            {!isLoggedIn && (
              <Link
                to="/register"
                className="inline-block bg-purple-600 hover:bg-purple-500 px-10 py-4 rounded-full font-bold text-lg shadow-[0_0_40px_rgba(168,85,247,0.4)] hover:shadow-[0_0_60px_rgba(168,85,247,0.6)] transition-all text-white"
              >
                Get Started Free →
              </Link>
            )}
            {isLoggedIn && (
              <Link
                to="/dashboard"
                className="inline-block bg-purple-600 hover:bg-purple-500 px-10 py-4 rounded-full font-bold text-lg shadow-[0_0_40px_rgba(168,85,247,0.4)] hover:shadow-[0_0_60px_rgba(168,85,247,0.6)] transition-all text-white"
              >
                Go to Dashboard →
              </Link>
            )}
          </div>
        </div>

        {/* Footer links */}
        <div className="border-t border-white/8 px-6 lg:px-12 py-14">
          <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12">

            {/* Brand col */}
            <div className="md:col-span-1">
              <h3 className="text-2xl font-black tracking-widest mb-4">
                PULSE<span className="text-purple-500">FIT</span>
              </h3>
              <p className="text-gray-500 text-sm leading-relaxed">
                Your all-in-one health tracker. Monitor what matters, every single day.
              </p>
            </div>

            {/* Track col */}
            <div>
              <p className="text-white font-bold uppercase tracking-widest text-xs mb-5">Track</p>
              <ul className="space-y-3">
                {cards.map((c, i) => (
                  <li key={i}>
                    <Link
                      to={isLoggedIn ? c.link : '/login'}
                      className="text-gray-500 hover:text-purple-400 text-sm transition"
                    >
                      {c.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Account col */}
            <div>
              <p className="text-white font-bold uppercase tracking-widest text-xs mb-5">Account</p>
              <ul className="space-y-3">
                {!isLoggedIn && (
                  <>
                    <li><Link to="/login" className="text-gray-500 hover:text-purple-400 text-sm transition">Login</Link></li>
                    <li><Link to="/register" className="text-gray-500 hover:text-purple-400 text-sm transition">Register</Link></li>
                  </>
                )}
                {isLoggedIn && (
                  <>
                    <li><Link to="/dashboard" className="text-gray-500 hover:text-purple-400 text-sm transition">Dashboard</Link></li>
                    <li><Link to="/setup-profile" className="text-gray-500 hover:text-purple-400 text-sm transition">Profile</Link></li>
                  </>
                )}
              </ul>
            </div>

            {/* App info col */}
            <div>
              <p className="text-white font-bold uppercase tracking-widest text-xs mb-5">About</p>
              <ul className="space-y-3">
                <li><a href="#features" className="text-gray-500 hover:text-purple-400 text-sm transition">Features</a></li>
                <li><a href="#testimonials" className="text-gray-500 hover:text-purple-400 text-sm transition">Reviews</a></li>
                <li><a href="#about" className="text-gray-500 hover:text-purple-400 text-sm transition">About Us</a></li>
              </ul>
            </div>

          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-white/5 px-6 lg:px-12 py-6">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-3">
            <p className="text-gray-600 text-xs">
              © {new Date().getFullYear()} PulseFit. All rights reserved.
            </p>
            <p className="text-gray-700 text-xs">
              Built for people who take their health seriously.
            </p>
          </div>
        </div>

      </footer>

    </div>
  )
}