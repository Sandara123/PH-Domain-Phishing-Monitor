import mongoose from 'mongoose'

const domainSchema = new mongoose.Schema({
  domain: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    index: true
  },
  registeredDate: Date,
  lastScanned: {
    type: Date,
    default: Date.now
  },
  risk: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'low',
    index: true
  },
  score: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'taken_down', 'whitelisted'],
    default: 'active',
    index: true
  },
  matchedBrand: String,
  similarity: Number,
  reasons: [String],
  whoisData: {
    registrar: String,
    registrantCountry: String,
    createdDate: Date,
    expiryDate: Date,
    nameServers: [String],
    raw: String
  },
  dnsRecords: {
    A: [String],
    AAAA: [String],
    MX: [String],
    NS: [String],
    TXT: [String]
  },
  externalChecks: {
    virusTotal: {
      malicious: Number,
      suspicious: Number,
      clean: Number,
      undetected: Number,
      lastChecked: Date,
      permalink: String
    },
    googleSafeBrowsing: {
      isSafe: Boolean,
      threats: [String],
      lastChecked: Date
    },
    ssl: {
      isValid: Boolean,
      issuer: String,
      validFrom: Date,
      validTo: Date,
      lastChecked: Date
    }
  },
  screenshots: [String],
  reportedBy: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  reportCount: {
    type: Number,
    default: 0
  },
  tags: [String],
  notes: String
}, {
  timestamps: true
})

// Indexes for better performance
domainSchema.index({ domain: 1, risk: 1 })
domainSchema.index({ lastScanned: 1 })
domainSchema.index({ createdAt: -1 })

// Virtual for calculating risk level
domainSchema.virtual('riskLevel').get(function() {
  if (this.score >= 70) return 'high'
  if (this.score >= 40) return 'medium'
  return 'low'
})

export default mongoose.model('Domain', domainSchema)
