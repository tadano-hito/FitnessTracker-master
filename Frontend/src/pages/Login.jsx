import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { useAuth } from '../context/AuthContext'

export default function Login() {

  const { login } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const { data } = await axios.post(
        'http://localhost:5003/api/auth/login',
        form
      )

      localStorage.setItem('token', data.token)
      login(data, data.token)

      if (!data.age || !data.weight || !data.height || !data.gender) {
        navigate('/setup-profile')
      } else {
        navigate('/dashboard')
      }

    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#07010f] px-4 relative overflow-hidden">

      {/* GLOW EFFECT */}
      <div className="absolute w-[600px] h-[600px] bg-purple-600/20 blur-[150px] rounded-full top-[-200px] left-[-200px]" />
      <div className="absolute w-[500px] h-[500px] bg-fuchsia-600/10 blur-[150px] rounded-full bottom-[-150px] right-[-150px]" />

      {/* BRAND LOGO */}
      <Link
        to="/"
        className="absolute top-8 left-10 text-3xl font-black tracking-widest text-white z-10"
      >
        FULSE <span className="text-purple-500">FIT</span>
      </Link>

      {/* LOGIN CARD */}
      <div className="relative z-10 w-full max-w-xl bg-white/5 border border-white/10 backdrop-blur-2xl rounded-[30px] p-10 shadow-[0_0_50px_rgba(168,85,247,0.15)]">

        <h2 className="text-4xl font-black text-white uppercase mb-2">
          Welcome Back
        </h2>

        <p className="text-gray-400 mb-8">
          Login to continue your fitness journey
        </p>

        {/* ERROR */}
        {error && (
          <div className="mb-6 bg-red-500/10 border border-red-500/30 text-red-400 px-5 py-3 rounded-xl">
            {error}
          </div>
        )}

        {/* FORM */}
        <form onSubmit={handleSubmit} className="space-y-6">

          <div>
            <label className="text-sm text-gray-400 uppercase tracking-widest">
              Email
            </label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="you@example.com"
              className="w-full mt-2 bg-black/30 border border-white/10 rounded-xl px-5 py-4 text-white focus:border-purple-500 outline-none"
              required
            />
          </div>

          <div>
            <label className="text-sm text-gray-400 uppercase tracking-widest">
              Password
            </label>
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="••••••••"
              className="w-full mt-2 bg-black/30 border border-white/10 rounded-xl px-5 py-4 text-white focus:border-purple-500 outline-none"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-purple-600 hover:bg-purple-500 transition text-black font-bold py-4 rounded-xl uppercase tracking-wider shadow-[0_0_25px_rgba(168,85,247,0.4)]"
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>

        </form>

        {/* LINKS */}
        <div className="flex justify-between mt-5 text-sm">
          <Link to="/forgot-password" className="text-gray-400 hover:text-purple-400">
            Forgot password?
          </Link>

          <Link to="/register" className="text-purple-400 hover:text-purple-300">
            Create account
          </Link>
        </div>

      </div>
    </div>
  )
}