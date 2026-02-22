import Domain from '../models/Domain.js'
import Whitelist from '../models/Whitelist.js'
import Blacklist from '../models/Blacklist.js'
import Alert from '../models/Alert.js'
import { analyzeDomain } from '../utils/domainAnalyzer.js'
import { checkWHOIS } from '../utils/whoisChecker.js'
import { checkDNS } from '../utils/dnsChecker.js'
import { sendAlertEmail } from '../utils/emailService.js'
import logger from '../config/logger.js'

// @desc    Scan domains
// @route   POST /api/domains/scan
// @access  Private
export const scanDomains = async (req, res) => {
  try {
    const { domains: domainList, checkWho is, checkDns, sendAlerts } = req.body

    if (!domainList || !Array.isArray(domainList) || domainList.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide an array of domains to scan'
      })
    }

    const results = []

    for (const domain of domainList) {
      try {
        // Check if domain is whitelisted
        const isWhitelisted = await Whitelist.findOne({ domain: domain.toLowerCase() })
        if (isWhitelisted) {
          results.push({
            domain,
            status: 'whitelisted',
            message: 'Domain is whitelisted'
          })
          continue
        }

        // Analyze domain
        const analysis = analyzeDomain(domain)

        // Check if domain already exists
        let domainDoc = await Domain.findOne({ domain: domain.toLowerCase() })

        if (domainDoc) {
          // Update existing domain
          domainDoc.risk = analysis.risk
          domainDoc.score = analysis.score
          domainDoc.reasons = analysis.reasons
          domainDoc.matchedBrand = analysis.matchedBrand
          domainDoc.similarity = analysis.similarity
          domainDoc.lastScanned = Date.now()
        } else {
          // Create new domain document
          domainDoc = new Domain({
            domain: domain.toLowerCase(),
            risk: analysis.risk,
            score: analysis.score,
            reasons: analysis.reasons,
            matchedBrand: analysis.matchedBrand,
            similarity: analysis.similarity,
            registeredDate: analysis.registeredDate,
            status: 'active'
          })
        }

        // Perform additional checks if requested
        if (checkWhois) {
          const whoisData = await checkWHOIS(domain)
          if (whoisData) {
            domainDoc.whoisData = whoisData
          }
        }

        if (checkDns) {
          const dnsRecords = await checkDNS(domain)
          if (dnsRecords) {
            domainDoc.dnsRecords = dnsRecords
          }
        }

        await domainDoc.save()

        // Send alerts if requested and risk is high enough
        if (sendAlerts && (analysis.risk === 'high' || analysis.risk === 'medium')) {
          // Find users who want to receive alerts
          const User = (await import('../models/User.js')).default
          const usersToAlert = await User.find({
            'notificationPreferences.email': true,
            $or: [
              { 'notificationPreferences.alertLevel': 'all' },
              { 'notificationPreferences.alertLevel': 'medium-high', risk: { $in: ['medium', 'high'] } },
              { 'notificationPreferences.alertLevel': 'high', risk: 'high' }
            ]
          })

          for (const user of usersToAlert) {
            sendAlertEmail(user, domainDoc, analysis.risk).catch(err =>
              logger.error(`Failed to send alert email: ${err.message}`)  
            )

            // Log alert
            await Alert.create({
              domain: domainDoc._id,
              user: user._id,
              type: 'email',
              message: `${analysis.risk.toUpperCase()} risk domain detected: ${domain}`,
              subject: `🚨 ${analysis.risk.toUpperCase()} Risk Domain Detected`,
              status: 'sent',
              sentAt: Date.now()
            })
          }
        }

        results.push({
          domain,
          status: 'scanned',
          ...analysis,
          id: domainDoc._id
        })
      } catch (error) {
        logger.error(`Error scanning domain ${domain}: ${error.message}`)
        results.push({
          domain,
          status: 'error',
          message: error.message
        })
      }
    }

    res.json({
      success: true,
      results,
      scanned: results.length
    })
  } catch (error) {
    logger.error(`Scan domains error: ${error.message}`)
    res.status(500).json({
      success: false,
      message: 'Server error during domain scan'
    })
  }
}

// @desc    Get all domains
// @route   GET /api/domains
// @access  Private
export const getDomains = async (req, res) => {
  try {
    const { 
      risk, 
      status, 
      search, 
      page = 1, 
      limit = 20,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query

    const query = {}

    if (risk) query.risk = risk
    if (status) query.status = status
    if (search) {
      query.$or = [
        { domain: { $regex: search, $options: 'i' } },
        { matchedBrand: { $regex: search, $options: 'i' } }
      ]
    }

    const sort = { [sortBy]: sortOrder === 'desc' ? -1 : 1 }

    const domains = await Domain.find(query)
      .sort(sort)
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit))

    const total = await Domain.countDocuments(query)

    res.json({
      success: true,
      domains,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    })
  } catch (error) {
    logger.error(`Get domains error: ${error.message}`)
    res.status(500).json({
      success: false,
      message: 'Server error'
    })
  }
}

// @desc    Get single domain
// @route   GET /api/domains/:id
// @access  Private
export const getDomain = async (req, res) => {
  try {
    const domain = await Domain.findById(req.params.id)

    if (!domain) {
      return res.status(404).json({
        success: false,
        message: 'Domain not found'
      })
    }

    res.json({
      success: true,
      domain
    })
  } catch (error) {
    logger.error(`Get domain error: ${error.message}`)
    res.status(500).json({
      success: false,
      message: 'Server error'
    })
  }
}

// @desc    Get domain statistics
// @route   GET /api/domains/stats
// @access  Private
export const getStats = async (req, res) => {
  try {
    const total = await Domain.countDocuments()
    const high = await Domain.countDocuments({ risk: 'high' })
    const medium = await Domain.countDocuments({ risk: 'medium' })
    const low = await Domain.countDocuments({ risk: 'low' })
    const active = await Domain.countDocuments({ status: 'active' })

    // Get recent domains
    const recentDomains = await Domain.find()
      .sort({ createdAt: -1 })
      .limit(10)
      .select('domain risk score createdAt')

    // Get top brands targeted
    const brandStats = await Domain.aggregate([
      { $match: { matchedBrand: { $ne: null, $ne: '' } } },
      { $group: { _id: '$matchedBrand', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ])

    res.json({
      success: true,
      stats: {
        total,
        high,
        medium,
        low,
        active,
        recentDomains,
        topBrandsTargeted: brandStats
      }
    })
  } catch (error) {
    logger.error(`Get stats error: ${error.message}`)
    res.status(500).json({
      success: false,
      message: 'Server error'
    })
  }
}

// @desc    Add domain to whitelist
// @route   POST /api/domains/whitelist
// @access  Private (Admin/Analyst only)
export const addToWhitelist = async (req, res) => {
  try {
    const { domain, reason } = req.body

    const exists = await Whitelist.findOne({ domain: domain.toLowerCase() })
    if (exists) {
      return res.status(400).json({
        success: false,
        message: 'Domain already whitelisted'
      })
    }

    const whitelist = await Whitelist.create({
      domain: domain.toLowerCase(),
      reason,
      addedBy: req.user.id
    })

    // Update domain status if it exists
    await Domain.updateOne(
      { domain: domain.toLowerCase() },
      { status: 'whitelisted' }
    )

    res.status(201).json({
      success: true,
      whitelist
    })
  } catch (error) {
    logger.error(`Add to whitelist error: ${error.message}`)
    res.status(500).json({
      success: false,
      message: 'Server error'
    })
  }
}

// @desc    Add domain to blacklist
// @route   POST /api/domains/blacklist
// @access  Private (Admin/Analyst only)
export const addToBlacklist = async (req, res) => {
  try {
    const { domain, reason, severity } = req.body

    const exists = await Blacklist.findOne({ domain: domain.toLowerCase() })
    if (exists) {
      return res.status(400).json({
        success: false,
        message: 'Domain already blacklisted'
      })
    }

    const blacklist = await Blacklist.create({
      domain: domain.toLowerCase(),
      reason,
      severity: severity || 'high',
      addedBy: req.user.id
    })

    // Update domain if it exists
    await Domain.updateOne(
      { domain: domain.toLowerCase() },
      { status: 'taken_down', risk: 'high', score: 100 }
    )

    res.status(201).json({
      success: true,
      blacklist
    })
  } catch (error) {
    logger.error(`Add to blacklist error: ${error.message}`)
    res.status(500).json({
      success: false,
      message: 'Server error'
    })
  }
}

export default {
  scanDomains,
  getDomains,
  getDomain,
  getStats,
  addToWhitelist,
  addToBlacklist
}
