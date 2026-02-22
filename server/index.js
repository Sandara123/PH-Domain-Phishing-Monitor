import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import rateLimit from 'express-rate-limit'
import path from 'path'
import { fileURLToPath } from 'url'

// Import config
import connectDB from './config/database.js'
import logger from './config/logger.js'
import errorHandler from './middleware/errorHandler.js'
import { protect, authorize } from './middleware/auth.js'

// Import controllers
import * as authController from './controllers/authController.js'
import * as domainController from './controllers/domainController.js'

// Import utils
import { analyzeDomain } from './utils/domainAnalyzer.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()
const PORT = process.env.PORT || 5000

// Connect to database
connectDB()

// Security middleware
app.use(helmet({
  contentSecurityPolicy: false, // Disable for development
  crossOriginEmbedderPolicy: false
}))

// CORS configuration
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true
}))

// Body parser
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

// Rate limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
  message: 'Too many requests from this IP, please try again later',
  standardHeaders: true,
  legacyHeaders: false
})

app.use('/api/', limiter)

// Logging middleware
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.path} - ${req.ip}`)
  next()
})

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    success: true, 
    message: 'Server is running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV
  })
})

// ===== AUTHENTICATION ROUTES =====
app.post('/api/auth/register', authController.register)
app.post('/api/auth/login', authController.login)
app.get('/api/auth/me', protect, authController.getMe)
app.put('/api/auth/profile', protect, authController.updateProfile)

// ===== DOMAIN ROUTES =====
// Quick scan endpoint (backward compatible, no auth required for demo)
app.get('/api/scan', async (req, res) => {
  try {
    const mockDomains = [
      'bdo-online-banking.ph', 'gcash-verify.ph', 'metrobank-secure.ph',
      'globe-rewards.ph', 'bpi-update2024.ph', 'paymaya-confirm.ph',
      'lazada-promo.ph', 'smart-verification.ph', 'shopee-account.ph',
      'techstartup.ph', 'manila-coffee.ph', 'philippine-exports.ph',
      'bdo0nline.ph', 'gc4sh-app.ph', 'metr0bank.ph', 'securebpi.ph',
      'foodpanda-delivery.ph', 'grab-ph.ph', 'union-bank-secure.ph', 'lto-renewal.ph'
    ]

    const analyzed = mockDomains.map(d => analyzeDomain(d))
    res.json(analyzed)
  } catch (error) {
    logger.error(`Quick scan error: ${error.message}`)
    res.status(500).json({ 
      success: false, 
      message: 'Failed to analyze domains' 
    })
  }
})

// Protected domain routes
app.post('/api/domains/scan', protect, domainController.scanDomains)
app.get('/api/domains/stats', protect, domainController.getStats)
app.get('/api/domains', protect, domainController.getDomains)
app.get('/api/domains/:id', protect, domainController.getDomain)

// Admin/Analyst only routes
app.post('/api/domains/whitelist', 
  protect, 
  authorize('admin', 'analyst'), 
  domainController.addToWhitelist
)
app.post('/api/domains/blacklist', 
  protect, 
  authorize('admin', 'analyst'), 
  domainController.addToBlacklist
)

// Serve static files (for production)
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../dist')))
  
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../dist/index.html'))
  })
}

// Error handler (must be last)
app.use(errorHandler)

// Start server
const server = app.listen(PORT, () => {
  logger.info(`🚀 Server running in ${process.env.NODE_ENV} mode on port ${PORT}`)
  logger.info(`📡 API available at http://localhost:${PORT}/api`)
  if (process.env.NODE_ENV === 'development') {
    logger.info(`🎨 Frontend running at ${process.env.CLIENT_URL}`)
  }
})

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  logger.error(`Unhandled Rejection: ${err.message}`)
  // Close server & exit process
  server.close(() => process.exit(1))
})

export default app
