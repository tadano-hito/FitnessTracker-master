import User from '../models/User.js'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import crypto from 'crypto'
import sendEmail from '../config/sendEmail.js'
import cloudinary from '../config/cloudinary.js'
import Notification from '../models/Notification.js'
import { triggerNotificationsForUser } from '../config/notificationCron.js'

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '7d'
  })
}

// @route POST /api/auth/register
export const register = async (req, res) => {
  const { name, email, password } = req.body
  try {
    const exists = await User.findOne({ email })
    if (exists) {
      return res.status(400).json({ message: 'User already exists' })
    }
    const hashed = await bcrypt.hash(password, 10)
    const user = await User.create({ name, email, password: hashed })
    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      age: user.age,
      weight: user.weight,
      height: user.height,
      gender: user.gender,
      token: generateToken(user._id)
    })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

// @route POST /api/auth/login
export const login = async (req, res) => {
  const { email, password } = req.body
  try {
    const user = await User.findOne({ email })
    if (!user) return res.status(400).json({ message: 'Invalid credentials' })

    const match = await bcrypt.compare(password, user.password)
    if (!match) return res.status(400).json({ message: 'Invalid credentials' })

    // ── Trigger notifications if not yet generated today ──
    const todayStart = new Date()
    todayStart.setHours(0, 0, 0, 0)
    const alreadyNotified = await Notification.findOne({
      user: user._id,
      createdAt: { $gte: todayStart }
    })
    if (!alreadyNotified) {
      triggerNotificationsForUser(user).catch(err =>
        console.error('Notification trigger error:', err.message)
      )
    }

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      age: user.age,
      weight: user.weight,
      height: user.height,
      gender: user.gender,
      token: generateToken(user._id)
    })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}


// @route GET /api/auth/me
export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password')
    res.json(user)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

// ✅ THIS WAS MISSING — @route POST /api/auth/google
export const googleAuth = async (req, res) => {
  const { name, email, googleId, profilePicture } = req.body
  try {
    let user = await User.findOne({ email })

    if (user) {
      // User already exists, just return token
      return res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        profilePicture: user.profilePicture,
        age: user.age,
        weight: user.weight,
        height: user.height,
        gender: user.gender,
        token: generateToken(user._id)
      })
    }

    // New user via Google — create with random password
    user = await User.create({
      name,
      email,
      googleId,
      profilePicture,
      password: await bcrypt.hash(crypto.randomBytes(16).toString('hex'), 10)
    })

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      profilePicture: user.profilePicture,
      age: user.age,
      weight: user.weight,
      height: user.height,
      gender: user.gender,
      token: generateToken(user._id)
    })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

// @route POST /api/auth/forgot-password
export const forgotPassword = async (req, res) => {
  const { email } = req.body
  try {
    const user = await User.findOne({ email })
    if (!user) {
      return res.status(404).json({ message: 'No account with that email found' })
    }
    const resetToken = crypto.randomBytes(32).toString('hex')
    const hashed = crypto.createHash('sha256').update(resetToken).digest('hex')
    user.resetPasswordToken = hashed
    user.resetPasswordExpire = Date.now() + 15 * 60 * 1000
    await user.save()
    const resetUrl = `http://localhost:5173/reset-password/${resetToken}`
    await sendEmail({
  to: user.email,
  subject: 'PulseFit — Password Reset Request',
  html: `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
</head>
<body style="margin:0;padding:0;background:#0a0a0a;font-family:'Segoe UI',Arial,sans-serif;color:#ffffff;">
 
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#0a0a0a;padding:40px 20px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;">
 
          <!-- HEADER -->
          <tr>
            <td style="background:linear-gradient(135deg,#0d0d0d,#1a1a2e);border:1px solid rgba(255,255,255,0.08);border-radius:16px 16px 0 0;padding:32px 40px;text-align:center;">
              <h1 style="margin:0;font-size:28px;font-weight:900;letter-spacing:2px;color:#ffffff;">
                PULSE<span style="color:#4ade80;">FIT</span>
              </h1>
              <p style="margin:8px 0 0;color:#6b7280;font-size:13px;letter-spacing:1px;text-transform:uppercase;">
                Account Security
              </p>
            </td>
          </tr>
 
          <!-- BODY -->
          <tr>
            <td style="background:#111111;border-left:1px solid rgba(255,255,255,0.08);border-right:1px solid rgba(255,255,255,0.08);padding:40px;">
 
              <!-- Icon -->
              <div style="text-align:center;margin-bottom:24px;">
                <div style="display:inline-block;background:rgba(74,222,128,0.08);border:1px solid rgba(74,222,128,0.2);border-radius:50%;width:64px;height:64px;line-height:64px;font-size:28px;text-align:center;">
                  🔐
                </div>
              </div>
 
              <h2 style="margin:0 0 8px;font-size:22px;font-weight:900;color:#ffffff;text-align:center;">
                Password Reset Request
              </h2>
              <p style="margin:0 0 24px;color:#6b7280;font-size:14px;text-align:center;line-height:1.6;">
                We received a request to reset your PulseFit password.<br/>
                Click the button below to create a new one.
              </p>
 
              <!-- Expiry warning -->
              <div style="background:rgba(250,204,21,0.06);border:1px solid rgba(250,204,21,0.2);border-radius:12px;padding:14px 20px;margin-bottom:28px;text-align:center;">
                <p style="margin:0;color:#facc15;font-size:13px;font-weight:600;">
                  ⏰ This link expires in <strong>15 minutes</strong>
                </p>
              </div>
 
              <!-- CTA Button -->
              <div style="text-align:center;margin-bottom:32px;">
                <a href="${resetUrl}"
                  style="display:inline-block;background:#4ade80;color:#000000;font-weight:900;font-size:14px;text-decoration:none;padding:16px 40px;border-radius:12px;letter-spacing:1px;text-transform:uppercase;">
                  Reset Password →
                </a>
              </div>
 
              <!-- Divider -->
              <div style="border-top:1px solid rgba(255,255,255,0.06);margin-bottom:24px;"></div>
 
              <!-- Safety note -->
              <div style="background:rgba(244,63,94,0.05);border:1px solid rgba(244,63,94,0.15);border-radius:12px;padding:16px 20px;">
                <p style="margin:0;color:#f43f5e;font-size:12px;font-weight:700;margin-bottom:4px;">
                  🛡️ Didn't request this?
                </p>
                <p style="margin:0;color:#6b7280;font-size:12px;line-height:1.6;">
                  If you didn't request a password reset, you can safely ignore this email. Your password will remain unchanged and this link will expire automatically.
                </p>
              </div>
 
            </td>
          </tr>
 
          <!-- FOOTER -->
          <tr>
            <td style="background:#0d0d0d;border:1px solid rgba(255,255,255,0.08);border-radius:0 0 16px 16px;padding:24px 40px;text-align:center;">
              <p style="margin:0 0 4px;color:#374151;font-size:12px;">
                This email was sent by PulseFit for account security purposes.
              </p>
              <p style="margin:0;color:#374151;font-size:12px;">
                © 2026 PulseFit. All rights reserved.
              </p>
            </td>
          </tr>
 
        </table>
      </td>
    </tr>
  </table>
 
</body>
</html>
  `
  })
    res.json({ message: 'Reset link sent to your email' })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

// @route POST /api/auth/reset-password/:token
export const resetPassword = async (req, res) => {
  const { token } = req.params
  const { password } = req.body
  try {
    const hashed = crypto.createHash('sha256').update(token).digest('hex')
    const user = await User.findOne({
      resetPasswordToken: hashed,
      resetPasswordExpire: { $gt: Date.now() }
    })
    if (!user) {
      return res.status(400).json({ message: 'Invalid or expired reset token' })
    }
    user.password = await bcrypt.hash(password, 10)
    user.resetPasswordToken = null
    user.resetPasswordExpire = null
    await user.save()
    res.json({ message: 'Password reset successful' })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

// @route PUT /api/auth/profile
export const updateProfile = async (req, res) => {
  try {
    const { name, age, weight, height, gender } = req.body
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { name, age, weight, height, gender },
      { new: true }
    ).select('-password')
    res.json(user)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

// @route POST /api/auth/profile/picture
export const uploadProfilePicture = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' })
    }
    const result = await new Promise((resolve, reject) => {
      cloudinary.uploader.upload_stream(
        {
          folder: 'pulsefit/profiles',
          transformation: [{ width: 400, height: 400, crop: 'fill' }]
        },
        (error, result) => {
          if (error) reject(error)
          else resolve(result)
        }
      ).end(req.file.buffer)
    })
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { profilePicture: result.secure_url },
      { new: true }
    ).select('-password')
    res.json({ profilePicture: user.profilePicture })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }

}
// Yeh function apne authController.js mein paste karo — baaki functions ke saath

export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find({})
      .select('-password -__v -resetPasswordToken -resetPasswordExpire')
      .sort({ createdAt: -1 })

    res.json({ users, total: users.length })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
}