import mongoose from 'mongoose'

const feedbackSchema = new mongoose.Schema({
  username:  { type: String, default: 'Anonymous' },
  email:     { type: String, default: '' },
  category:  {
    type: String,
    enum: ['General Feedback', 'Bug Report', 'Feature Request'],
    default: 'General Feedback'
  },
  rating:    { type: Number, min: 1, max: 5, required: true },
  message:   { type: String, required: true, trim: true },
  createdAt: { type: Date, default: Date.now }
})

const Feedback = mongoose.model('Feedback', feedbackSchema)

export default Feedback