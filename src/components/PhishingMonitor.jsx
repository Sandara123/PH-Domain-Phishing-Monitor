import React, { useState, useEffect, useRef } from 'react'
import { Shield, AlertTriangle, Search, RefreshCw, Database, TrendingUp, FileText, Download, CheckCircle2, XCircle } from 'lucide-react'
import { analyzeDomain, calculateSimilarity } from '../utils'
import { exportToPDF, exportToCSV, exportToJSON } from '../utils/exportUtils'

const PhishingMonitor = () => {
  const [domains, setDomains] = useState([])
  const [filteredDomains, setFilteredDomains] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [filterRisk, setFilterRisk] = useState('all')
  const [isScanning, setIsScanning] = useState(false)
  const [stats, setStats] = useState({ total:0, high:0, medium:0, low:0 })
  const [showExportMenu, setShowExportMenu] = useState(false)
  const [isExporting, setIsExporting] = useState(false)
  const [toast, setToast] = useState(null)
  const exportMenuRef = useRef(null)

  // Close export menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (exportMenuRef.current && !exportMenuRef.current.contains(event.target)) {
        setShowExportMenu(false)
      }
    }
    
    const handleEscapeKey = (event) => {
      if (event.key === 'Escape') {
        setShowExportMenu(false)
        setToast(null)
      }
    }
    
    if (showExportMenu) {
      document.addEventListener('mousedown', handleClickOutside)
      document.addEventListener('touchstart', handleClickOutside)
      document.addEventListener('keydown', handleEscapeKey)
    }
    
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('touchstart', handleClickOutside)
      document.removeEventListener('keydown', handleEscapeKey)
    }
  }, [showExportMenu])

  const simulateScan = async () => {
    setIsScanning(true)
    try{
      const res = await fetch('/api/scan')
      if(res.ok){
        const json = await res.json()
        setDomains(json)
        setFilteredDomains(json)
        setStats({ total: json.length, high: json.filter(d=>d.risk==='high').length, medium: json.filter(d=>d.risk==='medium').length, low: json.filter(d=>d.risk==='low').length })
      } else {
        throw new Error('server')
      }
    }catch(e){
      // fallback to client-side simulation
      const mock = [
        'bdo-online-banking.ph','gcash-verify.ph','metrobank-secure.ph','globe-rewards.ph','bpi-update2024.ph',
        'paymaya-confirm.ph','lazada-promo.ph','smart-verification.ph','shopee-account.ph','techstartup.ph',
        'manila-coffee.ph','philippine-exports.ph','bdo0nline.ph','gc4sh-app.ph','metr0bank.ph','securebpi.ph',
        'foodpanda-delivery.ph','grab-ph.ph','union-bank-secure.ph','lto-renewal.ph'
      ]
      const analyzed = mock.map(d=>analyzeDomain(d))
      setDomains(analyzed)
      setFilteredDomains(analyzed)
      setStats({ total: analyzed.length, high: analyzed.filter(d=>d.risk==='high').length, medium: analyzed.filter(d=>d.risk==='medium').length, low: analyzed.filter(d=>d.risk==='low').length })
    } finally {
      setIsScanning(false)
    }
  }

  useEffect(()=>{ simulateScan() }, [])

  useEffect(()=>{
    let filtered = domains
    if(searchTerm) filtered = filtered.filter(d=> d.domain.toLowerCase().includes(searchTerm.toLowerCase()) || (d.matchedBrand||'').toLowerCase().includes(searchTerm.toLowerCase()))
    if(filterRisk !== 'all') filtered = filtered.filter(d=> d.risk === filterRisk)
    setFilteredDomains(filtered)
  }, [searchTerm, filterRisk, domains])

  const getRiskColor = (risk) => {
    switch(risk){
      case 'high': return 'bg-red-100 text-red-800 border-red-300'
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-300'
      case 'low': return 'bg-green-100 text-green-800 border-green-300'
      default: return 'bg-gray-100 text-gray-800 border-gray-300'
    }
  }

  const showToast = (message, type = 'success') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 4000)
  }

  const handleExport = async (format) => {
    setIsExporting(true)
    setShowExportMenu(false)
    
    try {
      let result
      switch(format) {
        case 'pdf':
          result = exportToPDF(filteredDomains)
          break
        case 'csv':
          result = exportToCSV(filteredDomains)
          break
        case 'json':
          result = exportToJSON(filteredDomains)
          break
        default:
          throw new Error('Invalid export format')
      }
      
      if (result.success) {
        showToast(`${format.toUpperCase()} exported successfully! (${filteredDomains.length} domains)`, 'success')
      } else {
        showToast(`Export failed: ${result.message}`, 'error')
      }
    } catch (error) {
      console.error('Export error:', error)
      showToast(`Export failed: ${error.message}`, 'error')
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      {/* Header */}
      <header className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white shadow-lg sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 sm:py-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <div className="p-2 rounded-lg bg-white/10 backdrop-blur-sm">
                <Shield strokeWidth={1.5} className="w-6 h-6 sm:w-8 sm:h-8" />
              </div>
              <div className="flex-1 sm:flex-initial">
                <h1 className="text-xl sm:text-2xl md:text-3xl font-bold">PH Phishing Domain Monitor</h1>
                <p className="text-blue-100 text-xs sm:text-sm">Real-time monitoring of suspicious .PH domains</p>
              </div>
            </div>
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <button 
                onClick={simulateScan} 
                disabled={isScanning} 
                className="flex items-center justify-center gap-2 bg-white text-blue-600 px-4 py-2 sm:px-5 sm:py-2.5 rounded-lg font-semibold hover:bg-blue-50 transition disabled:opacity-50 disabled:cursor-not-allowed w-full sm:w-auto shadow-md hover:shadow-lg"
              >
                <RefreshCw className={`w-4 h-4 ${isScanning? 'animate-spin':''}`} />
                <span>{isScanning? 'Scanning...':'Scan Now'}</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6 sm:mb-8">
          <div className="bg-white p-4 sm:p-6 rounded-xl shadow-md border-l-4 border-blue-500 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between">
              <div className="min-w-0">
                <p className="text-gray-600 text-xs sm:text-sm font-medium">Total Domains</p>
                <p className="text-2xl sm:text-3xl font-bold text-gray-800 mt-1">{stats.total}</p>
              </div>
              <Database className="w-8 h-8 sm:w-10 sm:h-10 text-blue-500 opacity-80 flex-shrink-0" />
            </div>
          </div>
          <div className="bg-white p-4 sm:p-6 rounded-xl shadow-md border-l-4 border-red-500 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between">
              <div className="min-w-0">
                <p className="text-gray-600 text-xs sm:text-sm font-medium">High Risk</p>
                <p className="text-2xl sm:text-3xl font-bold text-red-600 mt-1">{stats.high}</p>
              </div>
              <AlertTriangle className="w-8 h-8 sm:w-10 sm:h-10 text-red-500 opacity-80 flex-shrink-0" />
            </div>
          </div>
          <div className="bg-white p-4 sm:p-6 rounded-xl shadow-md border-l-4 border-yellow-500 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between">
              <div className="min-w-0">
                <p className="text-gray-600 text-xs sm:text-sm font-medium">Medium Risk</p>
                <p className="text-2xl sm:text-3xl font-bold text-yellow-600 mt-1">{stats.medium}</p>
              </div>
              <TrendingUp className="w-8 h-8 sm:w-10 sm:h-10 text-yellow-500 opacity-80 flex-shrink-0" />
            </div>
          </div>
          <div className="bg-white p-4 sm:p-6 rounded-xl shadow-md border-l-4 border-green-500 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between">
              <div className="min-w-0">
                <p className="text-gray-600 text-xs sm:text-sm font-medium">Low Risk</p>
                <p className="text-2xl sm:text-3xl font-bold text-green-600 mt-1">{stats.low}</p>
              </div>
              <Shield className="w-8 h-8 sm:w-10 sm:h-10 text-green-500 opacity-80 flex-shrink-0" />
            </div>
          </div>
        </div>

        {/* Search and Filter */}
        <div className="bg-white rounded-xl shadow-md p-4 sm:p-6 mb-6">
          <div className="flex flex-col gap-3 sm:gap-4">
            <div className="flex-1">
              <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                  <Search className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
                <input 
                  type="text" 
                  placeholder="Search domains or brands..." 
                  value={searchTerm} 
                  onChange={(e)=>setSearchTerm(e.target.value)} 
                  className="w-full pl-10 sm:pl-11 pr-4 py-2.5 sm:py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-sm sm:text-base transition-shadow" 
                />
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <select 
                value={filterRisk} 
                onChange={(e)=>setFilterRisk(e.target.value)} 
                className="flex-1 sm:flex-initial px-4 py-2.5 sm:py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none bg-white text-sm sm:text-base transition-shadow"
              >
                <option value="all">All Risk Levels</option>
                <option value="high">High Risk</option>
                <option value="medium">Medium Risk</option>
                <option value="low">Low Risk</option>
              </select>

              <div className="relative" ref={exportMenuRef}>
                <button 
                  onClick={() => setShowExportMenu(!showExportMenu)}
                  disabled={isExporting}
                  className="flex items-center justify-center gap-2 px-4 py-2.5 sm:py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-medium text-sm sm:text-base shadow-md hover:shadow-lg w-full sm:w-auto disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isExporting ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <Download className="w-4 h-4" />
                  )}
                  <span>{isExporting ? 'Exporting...' : 'Export'}</span>
                </button>
                {showExportMenu && !isExporting && (
                  <div className="absolute right-0 mt-2 w-52 sm:w-56 bg-white rounded-xl shadow-2xl border border-gray-200 z-20 overflow-hidden">
                    <div className="p-2 sm:p-3">
                      <div className="px-3 py-2 border-b border-gray-100 mb-1">
                        <p className="text-xs sm:text-sm text-gray-600 font-semibold uppercase tracking-wide">Select Format:</p>
                        <p className="text-xs text-gray-500 mt-0.5">{filteredDomains.length} domain{filteredDomains.length !== 1 ? 's' : ''} selected</p>
                      </div>
                      <button 
                        onClick={() => handleExport('pdf')}
                        disabled={isExporting}
                        className="w-full text-left px-3 sm:px-4 py-2.5 sm:py-3 text-sm sm:text-base hover:bg-red-50 active:bg-red-100 rounded-lg flex items-center gap-2.5 sm:gap-3 transition-colors group disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <FileText className="w-5 h-5 sm:w-6 sm:h-6 text-red-600 group-hover:scale-110 transition-transform" />
                        <span className="font-medium text-gray-800">PDF Report</span>
                      </button>
                      <button 
                        onClick={() => handleExport('csv')}
                        disabled={isExporting}
                        className="w-full text-left px-3 sm:px-4 py-2.5 sm:py-3 text-sm sm:text-base hover:bg-green-50 active:bg-green-100 rounded-lg flex items-center gap-2.5 sm:gap-3 transition-colors group disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <Database className="w-5 h-5 sm:w-6 sm:h-6 text-green-600 group-hover:scale-110 transition-transform" />
                        <span className="font-medium text-gray-800">CSV Data</span>
                      </button>
                      <button 
                        onClick={() => handleExport('json')}
                        disabled={isExporting}
                        className="w-full text-left px-3 sm:px-4 py-2.5 sm:py-3 text-sm sm:text-base hover:bg-blue-50 active:bg-blue-100 rounded-lg flex items-center gap-2.5 sm:gap-3 transition-colors group disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <FileText className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600 group-hover:scale-110 transition-transform" />
                        <span className="font-medium text-gray-800">JSON Data</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Results Table */}
        <div className="bg-white rounded-xl shadow-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px]">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-4 sm:px-6 py-3 sm:py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Domain</th>
                  <th className="px-4 sm:px-6 py-3 sm:py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Risk Level</th>
                  <th className="px-4 sm:px-6 py-3 sm:py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider hidden md:table-cell">Matched Brand</th>
                  <th className="px-4 sm:px-6 py-3 sm:py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider hidden lg:table-cell">Registered</th>
                  <th className="px-4 sm:px-6 py-3 sm:py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredDomains.map((domain, idx) => (
                  <tr key={idx} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 sm:px-6 py-3 sm:py-4">
                      <div className="font-medium text-gray-900 break-all text-sm sm:text-base">{domain.domain}</div>
                      <div className="text-xs sm:text-sm text-gray-500 md:hidden mt-1">{domain.matchedBrand && `Similar to: ${domain.matchedBrand}`}</div>
                    </td>
                    <td className="px-4 sm:px-6 py-3 sm:py-4">
                      <span className={`inline-flex px-2 sm:px-3 py-1 rounded-full text-xs font-semibold border ${getRiskColor(domain.risk)}`}>
                        {domain.risk.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-4 sm:px-6 py-3 sm:py-4 hidden md:table-cell">
                      {domain.matchedBrand ? (
                        <div>
                          <div className="font-medium text-gray-900 text-sm">{domain.matchedBrand}</div>
                          <div className="text-xs text-gray-500">{domain.similarity}% similar</div>
                        </div>
                      ) : (<span className="text-gray-400 text-sm">-</span>)}
                    </td>
                    <td className="px-4 sm:px-6 py-3 sm:py-4 text-xs sm:text-sm text-gray-600 hidden lg:table-cell">{domain.registeredDate}</td>
                    <td className="px-4 sm:px-6 py-3 sm:py-4">
                      <details className="cursor-pointer group">
                        <summary className="text-blue-600 hover:text-blue-800 font-medium text-xs sm:text-sm list-none flex items-center gap-1">
                          <span>View Reasons</span>
                          <span className="transition-transform group-open:rotate-180">▼</span>
                        </summary>
                        <ul className="mt-2 text-xs sm:text-sm text-gray-600 space-y-1 bg-gray-50 p-3 rounded-lg">
                          {domain.reasons.map((r,i)=> (<li key={i} className="flex items-start gap-2"><span className="text-blue-500 mt-1 flex-shrink-0">•</span><span>{r}</span></li>))}
                        </ul>
                      </details>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {filteredDomains.length === 0 && (
            <div className="text-center py-12 sm:py-16 text-gray-500 px-4">
              <div className="mx-auto mb-4 flex justify-center">
                <Shield strokeWidth={1.5} className="w-12 h-12 sm:w-16 sm:h-16 text-gray-400" />
              </div>
              <p className="text-base sm:text-lg font-medium">No domains found</p>
              <p className="text-xs sm:text-sm mt-1">Try adjusting your filters or run a new scan</p>
            </div>
          )}
        </div>

        {/* Info Section */}
        <div className="mt-6 sm:mt-8 bg-blue-50 border border-blue-200 rounded-xl p-4 sm:p-6">
          <h3 className="font-semibold text-blue-900 mb-2 flex items-center gap-2 text-sm sm:text-base">
            <AlertTriangle className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" />
            <span>About This Monitor</span>
          </h3>
          <p className="text-xs sm:text-sm text-blue-800 leading-relaxed">
            This demo monitors simulated newly-registered <strong>.PH</strong> domains for potential phishing attempts targeting Philippine brands. Similarity matching and pattern analysis are used to highlight suspicious domains. For production, integrate a WHOIS/WHOIS-RWS API and passive DNS feeds for accurate registration data and hosting info.
          </p>
        </div>
      </main>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-4 right-4 left-4 sm:left-auto sm:w-96 z-50 animate-slide-up">
          <div className={`flex items-start gap-3 p-4 rounded-xl shadow-2xl border-2 backdrop-blur-sm ${
            toast.type === 'success' 
              ? 'bg-green-50 border-green-500 text-green-900' 
              : 'bg-red-50 border-red-500 text-red-900'
          }`}>
            <div className="flex-shrink-0 mt-0.5">
              {toast.type === 'success' ? (
                <CheckCircle2 className="w-5 h-5 sm:w-6 sm:h-6 text-green-600" />
              ) : (
                <XCircle className="w-5 h-5 sm:w-6 sm:h-6 text-red-600" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm sm:text-base font-semibold mb-0.5">
                {toast.type === 'success' ? 'Export Successful!' : 'Export Failed'}
              </p>
              <p className="text-xs sm:text-sm opacity-90 break-words">{toast.message}</p>
            </div>
            <button 
              onClick={() => setToast(null)}
              className="flex-shrink-0 text-gray-500 hover:text-gray-700 transition mt-0.5"
              aria-label="Close"
            >
              <XCircle className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default PhishingMonitor
