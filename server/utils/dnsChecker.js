import dns from 'dns/promises'
import logger from '../config/logger.js'

export const checkDNS = async (domain) => {
  try {
    const dnsRecords = {
      A: [],
      AAAA: [],
      MX: [],
      NS: [],
      TXT: []
    }

    // Get A records
    try {
      dnsRecords.A = await dns.resolve4(domain)
    } catch (e) {
      logger.debug(`No A records for ${domain}`)
    }

    // Get AAAA records (IPv6)
    try {
      dnsRecords.AAAA = await dns.resolve6(domain)
    } catch (e) {
      logger.debug(`No AAAA records for ${domain}`)
    }

    // Get MX records
    try {
      const mx = await dns.resolveMx(domain)
      dnsRecords.MX = mx.map(m => `${m.priority} ${m.exchange}`)
    } catch (e) {
      logger.debug(`No MX records for ${domain}`)
    }

    // Get NS records
    try {
      dnsRecords.NS = await dns.resolveNs(domain)
    } catch (e) {
      logger.debug(`No NS records for ${domain}`)
    }

    // Get TXT records
    try {
      const txt = await dns.resolveTxt(domain)
      dnsRecords.TXT = txt.map(t => t.join(''))
    } catch (e) {
      logger.debug(`No TXT records for ${domain}`)
    }

    return dnsRecords
  } catch (error) {
    logger.error(`DNS lookup error for ${domain}: ${error.message}`)
    return null
  }
}

export const checkDomainReachability = async (domain) => {
  try {
    await dns.resolve4(domain)
    return true
  } catch (error) {
    return false
  }
}
