import { levenshteinDistance, calculateSimilarity, analyzeDomain } from '../utils'

describe('levenshteinDistance and similarity', ()=>{
  test('distance zero for same strings', ()=>{
    expect(levenshteinDistance('test','test')).toBe(0)
  })

  test('similarity full for same strings', ()=>{
    expect(calculateSimilarity('bdo','bdo')).toBeCloseTo(100)
  })

  test('similarity lower for different strings', ()=>{
    const sim = calculateSimilarity('bdo','bd0')
    expect(sim).toBeLessThan(100)
  })
})

describe('analyzeDomain', ()=>{
  test('detects exact brand match as high', ()=>{
    const r = analyzeDomain('bdo.ph')
    expect(r.risk).toBe('high')
    expect(r.reasons.some(s=>s.includes('Exact match'))).toBe(true)
  })

  test('flags suspicious keywords', ()=>{
    const r = analyzeDomain('secure-login-bpi.ph')
    expect(r.reasons.some(s=>s.includes('Contains phishing keyword'))).toBe(true)
  })
})
