import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { useAuth } from '../context/AuthContext'

export default function SetupProfile() {
  const { user, token, login } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    age: '',
    gender: '',
    height: '',
    weight: ''
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!form.age || !form.gender || !form.height || !form.weight) {
      return setError('Please fill in all fields')
    }

    if (form.age < 10 || form.age > 100) {
      return setError('Please enter a valid age')
    }

    if (form.height < 50 || form.height > 300) {
      return setError('Please enter a valid height in cm')
    }

    if (form.weight < 20 || form.weight > 500) {
      return setError('Please enter a valid weight in kg')
    }

    setLoading(true)

    try {
      const { data } = await axios.put(
        'http://localhost:5003/api/auth/profile',
        {
          name: user.name,
          age: Number(form.age),
          gender: form.gender,
          height: Number(form.height),
          weight: Number(form.weight)
        },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      )

      // update context with new info
      login(data, token)

      navigate('/dashboard')

    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-black min-h-screen flex flex-col items-center justify-center px-4 relative overflow-hidden">

      {/* Glow */}
      <div className="absolute w-[500px] h-[500px] rounded-full bg-green-500/10 blur-[120px] pointer-events-none" />

      {/* Logo */}
      <div className="text-5xl font-black tracking-widest uppercase text-white mb-4 relative z-10">
        Pulse<span className="text-green-400">Fit</span>
      </div>

      <p className="text-gray-500 text-base mb-10 relative z-10">
        Let's set up your profile to personalize your experience.
      </p>

      {/* Card */}
      <div className="relative z-10 w-full max-w-2xl bg-white/5 border border-white/10 rounded-3xl p-12 backdrop-blur-sm">
        <h2 className="text-4xl font-black uppercase text-white mb-2">Your Details</h2>
        <p className="text-gray-500 text-base mb-10">
          This helps us calculate your fitness stats accurately.
        </p>

        {error && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-4 py-3 rounded-xl mb-6">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-6">

          {/* Age */}
          <div>
            <label className="text-sm uppercase tracking-widest text-gray-500 mb-2 block">
              Age
            </label>
            <input
              type="number"
              name="age"
              value={form.age}
              onChange={handleChange}
              placeholder="25"
              min="10"
              max="100"
              required
              className="w-full bg-white/5 border border-white/10 rounded-xl px-5 py-4 text-white text-base placeholder-gray-600 focus:outline-none focus:border-green-400/50 focus:bg-white/10 transition"
            />
          </div>

          {/* Gender */}
          <div>
            <label className="text-sm uppercase tracking-widest text-gray-500 mb-2 block">
              Gender
            </label>
            <div className="flex gap-4">
              {['male', 'female', 'other'].map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setForm({ ...form, gender: g })}
                  className={`flex-1 py-4 rounded-xl border font-bold uppercase text-sm tracking-widest transition ${
                    form.gender === g
                      ? 'bg-green-400 text-black border-green-400'
                      : 'bg-white/5 text-gray-400 border-white/10 hover:border-green-400/40'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          {/* Height & Weight side by side */}
          <div className="flex gap-4">
            <div className="flex-1">
              <label className="text-sm uppercase tracking-widest text-gray-500 mb-2 block">
                Height (cm)
              </label>
              <input
                type="number"
                name="height"
                value={form.height}
                onChange={handleChange}
                placeholder="175"
                min="50"
                max="300"
                required
                className="w-full bg-white/5 border border-white/10 rounded-xl px-5 py-4 text-white text-base placeholder-gray-600 focus:outline-none focus:border-green-400/50 focus:bg-white/10 transition"
              />
            </div>

            <div className="flex-1">
              <label className="text-sm uppercase tracking-widest text-gray-500 mb-2 block">
                Weight (kg)
              </label>
              <input
                type="number"
                name="weight"
                value={form.weight}
                onChange={handleChange}
                placeholder="70"
                min="20"
                max="500"
                required
                className="w-full bg-white/5 border border-white/10 rounded-xl px-5 py-4 text-white text-base placeholder-gray-600 focus:outline-none focus:border-green-400/50 focus:bg-white/10 transition"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-green-400 text-black font-bold py-4 rounded-xl hover:bg-green-300 transition uppercase tracking-wider text-base shadow-[0_0_20px_rgba(74,222,128,0.3)] disabled:opacity-50 disabled:cursor-not-allowed mt-2"
          >
            {loading ? 'Saving...' : 'Continue to Dashboard →'}
          </button>
        </form>
      </div>
    </div>
  )
}