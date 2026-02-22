import mongoose from 'mongoose'

const alertSchema = new mongoose.Schema({
  domain: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Domain',
    required: true,
    index: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  type: {
    type: String,
    enum: ['sms', 'email', 'in-app'],
    required: true
  },
  message: {
    type: String,
    required: true
  },
  subject: String,
  status: {
    type: String,
    enum: ['sent', 'failed', 'pending'],
    default: 'pending'
  },
  error: String,
  sentAt: Date
}, {
  timestamps: true
})

// Index for querying user's alerts
alertSchema.index({ user: 1, createdAt: -1 })

export default mongoose.model('Alert', alertSchema)
