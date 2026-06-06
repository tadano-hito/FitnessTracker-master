import { useState } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'

export default function ForgotPassword() {

  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      await axios.post(
        'http://localhost:5003/api/auth/forgot-password',
        { email }
      )

      setSuccess(true)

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
        FITNESS <span className="text-purple-500">TRACKER</span>
      </Link>

      {/* CARD */}
      <div className="relative z-10 w-full max-w-xl bg-white/5 border border-white/10 backdrop-blur-2xl rounded-[30px] p-10 shadow-[0_0_50px_rgba(168,85,247,0.15)]">

        {/* SUCCESS STATE */}
        {success ? (
          <div className="text-center">

            <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-4xl">
              📧
            </div>

            <h2 className="text-3xl font-black text-white uppercase mb-3">
              Check Your Email
            </h2>

            <p className="text-gray-400 mb-8">
              Reset link sent to <span className="text-purple-400">{email}</span>
            </p>

            <Link
              to="/login"
              className="text-purple-400 hover:text-purple-300 font-semibold"
            >
              Back to Login
            </Link>

          </div>
        ) : (
          <>
            <h2 className="text-4xl font-black text-white uppercase mb-2">
              Forgot Password
            </h2>

            <p className="text-gray-400 mb-8">
              Enter your email and we’ll send a reset link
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
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full bg-black/30 border border-white/10 rounded-xl px-5 py-4 text-white focus:border-purple-500 outline-none"
                required
              />

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-purple-600 hover:bg-purple-500 transition text-black font-bold py-4 rounded-xl uppercase tracking-wider shadow-[0_0_25px_rgba(168,85,247,0.4)]"
              >
                {loading ? 'Sending...' : 'Send Reset Link'}
              </button>

            </form>

            {/* LOGIN LINK */}
            <p className="text-center text-gray-500 mt-8">
              Remember password?{' '}
              <Link to="/login" className="text-purple-400 hover:text-purple-300 font-semibold">
                Login
              </Link>
            </p>
          </>
        )}

      </div>
    </div>
  )
}