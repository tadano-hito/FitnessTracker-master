import mongoose from 'mongoose'

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  profilePicture: {
    type: String,
    default: ''
  },
  age:    { type: Number },
  weight: { type: Number },
  height: { type: Number },
  gender: {
    type: String,
    enum: ['male', 'female', 'other']
  },
  darkMode: {
    type: Boolean,
    default: true
  },
  resetPasswordToken:  { type: String, default: null },
  resetPasswordExpire: { type: Date,   default: null },


  following: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  followers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],

  // Settings fields (add these too)
  weeklyEmailEnabled: { type: Boolean, default: false },
  notifPrefs: {
    water:     { type: Boolean, default: true },
    sleep:     { type: Boolean, default: true },
    workout:   { type: Boolean, default: true },
    nutrition: { type: Boolean, default: true },
    goal:      { type: Boolean, default: true },
    streak:    { type: Boolean, default: true },
  },
  reminders: {
    workoutTime:   { type: String, default: '07:00' },
    breakfastTime: { type: String, default: '08:00' },
    lunchTime:     { type: String, default: '13:00' },
    dinnerTime:    { type: String, default: '19:00' },
    goalCheckTime: { type: String, default: '20:00' },
  },
  units: {
    weight: { type: String, default: 'kg' },
    height: { type: String, default: 'cm' },
    water:  { type: String, default: 'ml' },
  },

}, { timestamps: true })

export default mongoose.model('User', userSchema)