import logger from '../config/logger.js'

const phBrands = [
  'bdo', 'bpi', 'metrobank', 'gcash', 'paymaya', 'maya', 'globe', 'smart', 'pldt',
  'lazada', 'shopee', 'foodpanda', 'grab', 'angkas', 'unionbank', 'rcbc',
  'security-bank', 'landbank', 'pnb', 'chinabank', 'eastwest', 'philhealth',
  'sss', 'pagibig', 'bir', 'lto', 'dfa', 'psa', 'dti', 'dost', 'deped',
  'dilg', 'doh', 'dole', 'denr', 'da', 'dnd', 'dfa', 'doj', 'dswd',
  'nbi', 'pnp', 'comelec', 'csc', 'coa', 'ombudsman', 'pcgg', 'pdic',
  'sec', 'bsp', 'peza', 'boa', 'marina', 'lra', 'ncr', 'mmda'
]

const suspiciousKeywords = [
  'verify', 'secure', 'update', 'login', 'account', 'confirm', 'validate',
  'suspend', 'locked', 'urgent', 'action', 'required', 'expires', 'limited',
  'winning', 'promo', 'reward', 'claim', 'free', 'bonus', 'gift', 'prize'
]

const topLevelDomainRisk = {
  '.ph': 0,      // Legitimate PH domain
  '.com.ph': 0,  // Legitimate PH commercial
  '.com': 5,     // Common but lower trust
  '.net': 5,
  '.org': 3,
  '.xyz': 20,    // High risk TLDs
  '.top': 20,
  '.win': 20,
  '.tk': 25,
  '.ml': 25,
  '.ga': 25,
  '.cf': 25,
  '.gq': 25
}

export function levenshteinDistance(str1, str2) {
  const a = (str1 || '').toLowerCase()
  const b = (str2 || '').toLowerCase()
  const matrix = Array.from({ length: b.length + 1 }, (_, i) => Array(a.length + 1).fill(0))
  
  for (let i = 0; i <= b.length; i++) matrix[i][0] = i
  for (let j = 0; j <= a.length; j++) matrix[0][j] = j
  
  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1]
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j] + 1
        )
      }
    }
  }
  
  return matrix[b.length][a.length]
}

export function calculateSimilarity(s1, s2) {
  const distance = levenshteinDistance((s1 || ''), (s2 || ''))
  const maxLength = Math.max((s1 || '').length, (s2 || '').length) || 1
  return ((maxLength - distance) / maxLength) * 100
}

export function calculateRiskScore(domain) {
  let score = 0
  const factors = []
  
  const clean = domain.toLowerCase()
    .replace(/\.ph$/, '')
    .replace(/\.com\.ph$/, '')
    .replace(/https?:\/\//, '')
    .replace(/www\./, '')
    .trim()

  // Factor 1: Brand similarity (0-40 points)
  let maxSimilarity = 0
  let matchedBrand = ''
  
  for (const brand of phBrands) {
    const similarity = calculateSimilarity(clean, brand)
    
    if (similarity > maxSimilarity) {
      maxSimilarity = similarity
      matchedBrand = brand
    }
    
    // Exact match with established brand = HIGH RISK
    if (clean === brand && !domain.endsWith('.ph')) {
      score += 40
      factors.push(`Exact brand match: ${brand} (40 pts)`)
      break
    }
    
    // High similarity (typosquatting)
    if (similarity >= 80 && similarity < 100) {
      const points = Math.round((similarity - 79) * 2)
      score += points
      factors.push(`${Math.round(similarity)}% similar to ${brand} (${points} pts)`)
    }
    
    // Contains brand keyword
    if (clean.includes(brand) && clean !== brand) {
      score += 15
      factors.push(`Contains brand keyword: ${brand} (15 pts)`)
    }
  }

  // Factor 2: Suspicious keywords (0-20 points)
  const foundKeywords = []
  for (const keyword of suspiciousKeywords) {
    if (clean.includes(keyword)) {
      foundKeywords.push(keyword)
    }
  }
  
  if (foundKeywords.length > 0) {
    const points = Math.min(foundKeywords.length * 5, 20)
    score += points
    factors.push(`Phishing keywords: ${foundKeywords.join(', ')} (${points} pts)`)
  }

  // Factor 3: Domain structure (0-15 points)
  // Multiple numbers
  const numberMatches = clean.match(/\d/g)
  if (numberMatches && numberMatches.length >= 3) {
    score += 10
    factors.push(`Contains ${numberMatches.length} numbers (10 pts)`)
  }
  
  // Multiple hyphens
  const hyphenMatches = clean.match(/-/g)
  if (hyphenMatches && hyphenMatches.length >= 2) {
    score += 8
    factors.push(`Multiple hyphens detected (8 pts)`)
  }
  
  // Unusually long domain
  if (clean.length > 20) {
    score += 7
    factors.push(`Unusually long domain name (7 pts)`)
  }

  // Special characters
  if (clean.match(/[^a-z0-9-]/)) {
    score += 10
    factors.push(`Special characters detected (10 pts)`)
  }

  // Factor 4: Homograph attack (0-15 points)
  const homographChars = ['0', 'o', '1', 'l', 'i', 'vv', 'w', 'rn', 'm']
  let homographCount = 0
  
  for (const char of homographChars) {
    if (clean.includes(char)) homographCount++
  }
  
  if (homographCount >= 3) {
    score += 15
    factors.push(`Possible homograph attack (15 pts)`)
  }

  // Factor 5: Domain age (estimated, 0-10 points)
  // This would be populated from WHOIS data in real implementation
  // For now, we'll add a placeholder
  
  // Cap score at 100
  score = Math.min(score, 100)

  // Determine risk level
  let risk = 'low'
  if (score >= 70) risk = 'high'
  else if (score >= 40) risk = 'medium'

  // If no threats detected
  if (factors.length === 0) {
    factors.push('No immediate threats detected')
  }

  return {
    score,
    risk,
    reasons: factors,
    matchedBrand: matchedBrand || null,
    similarity: maxSimilarity.toFixed(1)
  }
}

export function analyzeDomain(domain) {
  try {
    const { score, risk, reasons, matchedBrand, similarity } = calculateRiskScore(domain)
    
    return {
      domain,
      risk,
      score,
      reasons,
      matchedBrand,
      similarity,
      registeredDate: new Date(Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1000),
      status: 'active'
    }
  } catch (error) {
    logger.error(`Domain analysis error for ${domain}: ${error.message}`)
    return {
      domain,
      risk: 'low',
      score: 0,
      reasons: ['Analysis failed'],
      matchedBrand: null,
      similarity: '0.0',
      registeredDate: new Date(),
      status: 'active'
    }
  }
}

export const analyzeDomainWithExternalAPIs = async (domain, options = {}) => {
  const basicAnalysis = analyzeDomain(domain)
  
  // These would be filled by external API calls
  const externalChecks = {}

  // WHOIS check (if enabled)
  if (options.checkWhois) {
    // Implemented in controller
    externalChecks.whois = null
  }

  // DNS check (if enabled)
  if (options.checkDNS) {
    // Implemented in controller
    externalChecks.dns = null
  }

  // VirusTotal check (if enabled and API key available)
  if (options.checkVirusTotal && process.env.VIRUSTOTAL_API_KEY) {
    // Implemented in controller
    externalChecks.virusTotal = null
  }

  return {
    ...basicAnalysis,
    externalChecks
  }
}

export default {
  levenshteinDistance,
  calculateSimilarity,
  calculateRiskScore,
  analyzeDomain,
  analyzeDomainWithExternalAPIs
}
