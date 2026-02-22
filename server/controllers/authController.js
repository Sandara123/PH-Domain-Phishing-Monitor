import User from '../models/User.js'
import { generateToken } from '../middleware/auth.js'
import { sendWelcomeEmail } from '../utils/emailService.js'
import logger from '../config/logger.js'

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
export const register = async (req, res) => {
  try {
    const { email, password, name } = req.body

    // Check if user exists
    const userExists = await User.findOne({ email })
    if (userExists) {
      return res.status(400).json({
        success: false,
        message: 'Email already registered'
      })
    }

    // Create user
    const user = await User.create({
      email,
      password,
      name,
      role: 'viewer' // Default role
    })

    // Send welcome email (non-blocking)
    sendWelcomeEmail(user).catch(err => 
      logger.error(`Failed to send welcome email: ${err.message}`)
    )

    // Generate token
    const token = generateToken(user._id)

    res.status(201).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    })
  } catch (error) {
    logger.error(`Registration error: ${error.message}`)
    res.status(500).json({
      success: false,
      message: 'Server error during registration'
    })
  }
}

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
export const login = async (req, res) => {
  try {
    const { email, password } = req.body

    // Validate input
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password'
      })
    }

    // Check for user (include password field)
    const user = await User.findOne({ email }).select('+password')

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      })
    }

    // Check if account is locked
    if (user.isLocked()) {
      return res.status(423).json({
        success: false,
        message: 'Account is temporarily locked due to multiple failed login attempts'
      })
    }

    // Check password
    const isMatch = await user.comparePassword(password)

    if (!isMatch) {
      // Increment login attempts
      await user.incLoginAttempts()
      
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      })
    }

    // Reset login attempts on successful login
    if (user.loginAttempts > 0) {
      await user.resetLoginAttempts()
    }

    // Update last login
    user.lastLogin = Date.now()
    await user.save()

    // Generate token
    const token = generateToken(user._id)

    res.json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    })
  } catch (error) {
    logger.error(`Login error: ${error.message}`)
    res.status(500).json({
      success: false,
      message: 'Server error during login'
    })
  }
}

// @desc    Get current user
// @route   GET /api/auth/me
// @access  Private
export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id)

    res.json({
      success: true,
      user
    })
  } catch (error) {
    logger.error(`Get user error: ${error.message}`)
    res.status(500).json({
      success: false,
      message: 'Server error'
    })
  }
}

// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
export const updateProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id)

    const { name, phoneNumber, notificationPreferences } = req.body

    if (name) user.name = name
    if (phoneNumber) user.phoneNumber = phoneNumber
    if (notificationPreferences) {
      user.notificationPreferences = {
        ...user.notificationPreferences,
        ...notificationPreferences
      }
    }

    await user.save()

    res.json({
      success: true,
      user
    })
  } catch (error) {
    logger.error(`Update profile error: ${error.message}`)
    res.status(500).json({
      success: false,
      message: 'Server error'
    })
  }
}

export default { register, login, getMe, updateProfile }
