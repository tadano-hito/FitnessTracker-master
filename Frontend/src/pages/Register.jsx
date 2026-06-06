import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { useAuth } from '../context/AuthContext'

export default function Register() {

  const { login } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  })

  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    const nameRegex = /^[a-zA-Z\s]{3,}$/
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{6,}$/

    if (!nameRegex.test(form.name)) {
      return setError('Name must be at least 3 characters long')
    }

    if (!emailRegex.test(form.email)) {
      return setError('Invalid email format')
    }

    if (!passwordRegex.test(form.password)) {
      return setError('Password must include uppercase, lowercase & number')
    }

    if (form.password !== form.confirmPassword) {
      return setError('Passwords do not match')
    }

    setLoading(true)

    try {
      const { data } = await axios.post(
        'http://localhost:5003/api/auth/register',
        {
          name: form.name,
          email: form.email,
          password: form.password
        }
      )

      localStorage.setItem('token', data.token)
      login(data, data.token)

      navigate('/setup-profile')

    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#07010f] px-4 relative overflow-hidden">

      {/* PURPLE GLOW */}
      <div className="absolute w-[600px] h-[600px] bg-purple-600/20 blur-[150px] rounded-full top-[-200px] left-[-200px]" />
      <div className="absolute w-[500px] h-[500px] bg-fuchsia-600/10 blur-[150px] rounded-full bottom-[-150px] right-[-150px]" />

      {/* LOGO */}
      <Link
        to="/"
        className="absolute top-8 left-10 text-3xl font-black tracking-widest text-white z-10"
      >
        PULSE <span className="text-purple-500">FIT</span>
      </Link>

      {/* CARD */}
      <div className="relative z-10 w-full max-w-2xl bg-white/5 border border-white/10 backdrop-blur-2xl rounded-[30px] p-10 shadow-[0_0_50px_rgba(168,85,247,0.15)]">

        <h2 className="text-4xl font-black text-white uppercase mb-2">
          Create Account
        </h2>

        <p className="text-gray-400 mb-8">
          Start your fitness journey today
        </p>

        {/* ERROR */}
        {error && (
          <div className="mb-6 bg-red-500/10 border border-red-500/30 text-red-400 px-5 py-3 rounded-xl">
            {error}
          </div>
        )}

        {/* FORM */}
        <form onSubmit={handleSubmit} className="space-y-6">

          <input
            type="text"
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Full Name"
            className="w-full bg-black/40 border border-white/10 rounded-xl px-5 py-4 text-white placeholder:text-white/35 focus:border-purple-500 outline-none"
            required
          />

          <input
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            placeholder="Email Address"
            className="w-full bg-black/40 border border-white/10 rounded-xl px-5 py-4 text-white placeholder:text-white/35 focus:border-purple-500 outline-none"
            required
          />

          <input
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            placeholder="Password"
            className="w-full bg-black/40 border border-white/10 rounded-xl px-5 py-4 text-white placeholder:text-white/35 focus:border-purple-500 outline-none"
            required
          />

          <input
            type="password"
            name="confirmPassword"
            value={form.confirmPassword}
            onChange={handleChange}
            placeholder="Confirm Password"
            className="w-full bg-black/40 border border-white/10 rounded-xl px-5 py-4 text-white placeholder:text-white/35 focus:border-purple-500 outline-none"
            required
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-purple-600 hover:bg-purple-500 transition text-white font-bold py-4 rounded-xl uppercase tracking-wider shadow-[0_0_25px_rgba(168,85,247,0.4)]"
          >
            {loading ? 'Creating account...' : 'Create Account'}
          </button>

        </form>

        {/* LOGIN LINK */}
        <p className="text-center text-gray-500 mt-8">
          Already have an account?{' '}
          <Link to="/login" className="text-purple-400 hover:text-purple-300 font-semibold">
            Login
          </Link>
        </p>

      </div>
    </div>
  )
}