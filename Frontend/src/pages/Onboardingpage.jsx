import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { User, Ruler, Weight, Calendar, ChevronRight, ChevronLeft, Check } from 'lucide-react'
import axios from 'axios'

const STEPS = [
  { id: 'gender', label: 'Your Gender', icon: User },
  { id: 'age', label: 'Your Age', icon: Calendar },
  { id: 'height', label: 'Your Height', icon: Ruler },
  { id: 'weight', label: 'Your Weight', icon: Weight },
]

function GenderStep({ value, onChange }) {
  const options = [
    { value: 'male', label: 'Male', emoji: '♂' },
    { value: 'female', label: 'Female', emoji: '♀' },
    { value: 'other', label: 'Other', emoji: '⚧' },
  ]

  return (
    <div className="flex flex-col gap-4">
      {options.map(opt => (
        <button
          key={opt.value}
          type="button"
          onClick={() => onChange(opt.value)}
          className={`flex items-center gap-4 w-full px-6 py-5 rounded-2xl border text-left transition
          ${value === opt.value
            ? 'border-purple-400 bg-purple-400/10 text-white shadow-[0_0_20px_rgba(168,85,247,0.25)]'
            : 'border-white/10 text-gray-400 hover:border-white/30 hover:text-white'
          }`}
        >
          <span className="text-2xl w-8 text-center">{opt.emoji}</span>
          {opt.label}
          {value === opt.value && (
            <span className="ml-auto w-5 h-5 rounded-full bg-purple-400 flex items-center justify-center">
              <Check size={12} className="text-black" />
            </span>
          )}
        </button>
      ))}
    </div>
  )
}

function NumberStep({ value, onChange, unit, min, max, placeholder }) {
  return (
    <div className="flex flex-col items-center gap-6">
      <div className="relative w-full">
        <input
          type="number"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          min={min}
          max={max}
          className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-5 text-white text-3xl font-black text-center focus:border-purple-400 focus:outline-none"
        />
        <span className="absolute right-6 top-1/2 -translate-y-1/2 text-purple-400 font-bold">
          {unit}
        </span>
      </div>
      <p className="text-gray-500 text-sm">
        Enter value between {min} - {max}
      </p>
    </div>
  )
}

export default function OnboardingPage() {
  const navigate = useNavigate()
  const [currentStep, setCurrentStep] = useState(0)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const [formData, setFormData] = useState({
    gender: '',
    age: '',
    height: '',
    weight: '',
  })

  const step = STEPS[currentStep]
  const isLast = currentStep === STEPS.length - 1

  const canProceed = () => {
    const v = formData[step.id]
    if (!v) return false
    if (step.id === 'age') return v >= 10 && v <= 120
    if (step.id === 'height') return v >= 50 && v <= 300
    if (step.id === 'weight') return v >= 10 && v <= 500
    return true
  }

  const handleNext = async () => {
    if (!canProceed()) return

    if (isLast) {
      setSaving(true)
      try {
        await axios.put('/api/user/profile', {
          gender: formData.gender,
          age: Number(formData.age),
          height: Number(formData.height),
          weight: Number(formData.weight),
        })

        navigate('/dashboard')
      } catch (err) {
        setError('Failed to save profile')
        setSaving(false)
      }
      return
    }

    setCurrentStep(s => s + 1)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0b0614] text-white px-6 relative overflow-hidden">

      {/* purple glow */}
      <div className="absolute w-[500px] h-[500px] bg-purple-600/20 blur-[140px] rounded-full" />

      {/* logo */}
      <div className="absolute top-8 left-10 text-2xl font-black">
        Fitness <span className="text-purple-400">Tracker</span>
      </div>

      <div className="w-full max-w-md relative z-10">

        {/* steps */}
        <div className="flex gap-2 justify-center mb-8">
          {STEPS.map((_, i) => (
            <div
              key={i}
              className={`h-1 rounded-full transition-all ${
                i <= currentStep ? 'bg-purple-400 w-8' : 'bg-white/10 w-4'
              }`}
            />
          ))}
        </div>

        {/* title */}
        <div className="text-center mb-10">
          <h1 className="text-3xl font-black uppercase">
            {step.label}
          </h1>
        </div>

        {/* content */}
        <div className="mb-8">
          {step.id === 'gender' && (
            <GenderStep
              value={formData.gender}
              onChange={(v) => setFormData({ ...formData, gender: v })}
            />
          )}

          {step.id !== 'gender' && (
            <NumberStep
              value={formData[step.id]}
              onChange={(v) => setFormData({ ...formData, [step.id]: v })}
              unit={step.id === 'age' ? 'yrs' : step.id === 'height' ? 'cm' : 'kg'}
              min={step.id === 'age' ? 10 : step.id === 'height' ? 50 : 10}
              max={step.id === 'age' ? 120 : step.id === 'height' ? 300 : 500}
              placeholder="Enter value"
            />
          )}
        </div>

        {error && (
          <p className="text-red-400 text-center mb-4">{error}</p>
        )}

        {/* button */}
        <button
          onClick={handleNext}
          disabled={!canProceed() || saving}
          className="w-full h-14 rounded-2xl font-bold uppercase bg-purple-500 hover:bg-purple-400 transition"
        >
          {saving ? 'Saving...' : isLast ? 'Finish' : 'Continue'}
        </button>

      </div>
    </div>
  )
}