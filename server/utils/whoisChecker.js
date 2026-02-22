import whois from 'whois-json'
import logger from '../config/logger.js'

export const checkWHOIS = async (domain) => {
  try {
    const results = await whois(domain, {
      follow: 3,
      timeout: 10000
    })

    if (!results) {
      return null
    }

    // Parse and structure the WHOIS data
    return {
      registrar: results.registrar || results['Registrar Name'] || 'Unknown',
      registrantCountry: results.registrantCountry || results['Registrant Country'] || 'Unknown',
      createdDate: parseDate(results.createdDate || results['Creation Date']),
      expiryDate: parseDate(results.expiryDate || results['Registry Expiry Date']),
      nameServers: parseNameServers(results.nameServer || results['Name Server']),
      raw: JSON.stringify(results, null, 2)
    }
  } catch (error) {
    logger.error(`WHOIS lookup error for ${domain}: ${error.message}`)
    return null
  }
}

const parseDate = (dateStr) => {
  if (!dateStr) return null
  
  try {
    const date = new Date(dateStr)
    return date.toString() !== 'Invalid Date' ? date : null
  } catch (error) {
    return null
  }
}

const parseNameServers = (ns) => {
  if (!ns) return []
  
  if (Array.isArray(ns)) {
    return ns.map(n => n.toLowerCase().trim())
  }
  
  if (typeof ns === 'string') {
    return [ns.toLowerCase().trim()]
  }
  
  return []
}

export const calculateDomainAge = (createdDate) => {
  if (!createdDate) return null
  
  const now = new Date()
  const created = new Date(createdDate)
  const diffTime = Math.abs(now - created)
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  
  return {
    days: diffDays,
    months: Math.floor(diffDays / 30),
    years: Math.floor(diffDays / 365)
  }
}
