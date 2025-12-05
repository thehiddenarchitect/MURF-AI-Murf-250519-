import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, Loader, AlertTriangle, CheckCircle, XCircle, Info } from 'lucide-react'
import api from '../utils/api'
import toast from 'react-hot-toast'

const Scanner = () => {
  const [target, setTarget] = useState('')
  const [scanType, setScanType] = useState('vuln')
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState(null)

  const scanTypes = [
    { value: 'port', label: 'Port Scan', description: 'Scan for open ports and services' },
    { value: 'vuln', label: 'Vulnerability Scan', description: 'Check for security vulnerabilities' },
    { value: 'sqli', label: 'SQL Injection', description: 'Test for SQL injection flaws' },
    { value: 'xss', label: 'XSS Testing', description: 'Test for cross-site scripting' },
    { value: 'jwt', label: 'JWT Analysis', description: 'Analyze JWT token security' },
    { value: 'brute', label: 'Brute Force', description: 'Simulate brute force attacks' },
  ]

  const handleScan = async (e) => {
    e.preventDefault()
    if (!target.trim()) return

    setLoading(true)
    try {
      const response = await api.post('/scan', {
        target,
        scan_type: scanType,
        options: {}
      })
      setResults(response.data)
      toast.success('Scan completed!')
    } catch (error) {
      toast.error('Scan failed: ' + (error.response?.data?.detail || error.message))
    } finally {
      setLoading(false)
    }
  }

  const getSeverityIcon = (severity) => {
    switch (severity) {
      case 'critical':
        return <XCircle className="w-5 h-5 text-red-400" />
      case 'high':
        return <AlertTriangle className="w-5 h-5 text-orange-400" />
      case 'medium':
        return <Info className="w-5 h-5 text-yellow-400" />
      case 'low':
        return <CheckCircle className="w-5 h-5 text-green-400" />
      default:
        return <Info className="w-5 h-5 text-gray-400" />
    }
  }

  const getSeverityClass = (severity) => {
    const classes = {
      critical: 'risk-critical',
      high: 'risk-high',
      medium: 'risk-medium',
      low: 'risk-low',
    }
    return classes[severity] || 'bg-gray-500/20 border-gray-500 text-gray-400'
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold neon-text mb-2">Security Scanner</h1>
        <p className="text-gray-400">Perform comprehensive security scans on your targets</p>
      </div>

      {/* Scan Form */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="cyber-card"
      >
        <form onSubmit={handleScan} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Target URL / IP Address
            </label>
            <input
              type="text"
              value={target}
              onChange={(e) => setTarget(e.target.value)}
              placeholder="e.g., example.com or 192.168.1.1"
              className="cyber-input w-full"
              disabled={loading}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Scan Type
            </label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {scanTypes.map((type) => (
                <button
                  key={type.value}
                  type="button"
                  onClick={() => setScanType(type.value)}
                  className={`p-4 rounded-lg border-2 transition-all text-left ${
                    scanType === type.value
                      ? 'border-cyan-500 bg-cyan-500/10'
                      : 'border-gray-700 bg-gray-800 hover:border-gray-600'
                  }`}
                  disabled={loading}
                >
                  <p className="font-semibold text-gray-200">{type.label}</p>
                  <p className="text-xs text-gray-400 mt-1">{type.description}</p>
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || !target.trim()}
            className="cyber-button w-full flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <Loader className="w-5 h-5 animate-spin" />
                <span>Scanning...</span>
              </>
            ) : (
              <>
                <Search className="w-5 h-5" />
                <span>Start Scan</span>
              </>
            )}
          </button>
        </form>
      </motion.div>

      {/* Results */}
      <AnimatePresence>
        {results && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-4"
          >
            {/* Summary Card */}
            <div className="cyber-card">
              <h3 className="text-xl font-semibold mb-4">Scan Results</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <p className="text-sm text-gray-400">Target</p>
                  <p className="text-lg font-semibold text-cyan-400">{results.target}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-400">Scan Type</p>
                  <p className="text-lg font-semibold text-cyan-400">{results.scan_type.toUpperCase()}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-400">Risk Score</p>
                  <p className="text-3xl font-bold text-red-400">{results.risk_score}/100</p>
                </div>
              </div>
            </div>

            {/* Vulnerabilities */}
            {results.result?.vulnerabilities && results.result.vulnerabilities.length > 0 && (
              <div className="cyber-card">
                <h3 className="text-xl font-semibold mb-4 flex items-center">
                  <AlertTriangle className="w-5 h-5 mr-2 text-orange-400" />
                  Vulnerabilities Found ({results.result.vulnerabilities.length})
                </h3>
                <div className="space-y-3">
                  {results.result.vulnerabilities.map((vuln, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className={`p-4 rounded-lg border ${getSeverityClass(vuln.severity)}`}
                    >
                      <div className="flex items-start space-x-3">
                        {getSeverityIcon(vuln.severity)}
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="font-semibold">{vuln.type}</h4>
                            <span className="text-xs px-2 py-1 rounded-full border">
                              {vuln.severity.toUpperCase()}
                            </span>
                          </div>
                          <p className="text-sm text-gray-300">{vuln.description}</p>
                          {vuln.evidence && (
                            <p className="text-xs text-gray-400 mt-2">
                              Evidence: {vuln.evidence}
                            </p>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {/* No Vulnerabilities */}
            {results.result?.vulnerabilities && results.result.vulnerabilities.length === 0 && (
              <div className="cyber-card text-center py-8">
                <CheckCircle className="w-16 h-16 text-green-400 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-green-400 mb-2">All Clear!</h3>
                <p className="text-gray-400">No vulnerabilities detected in this scan.</p>
              </div>
            )}

            {/* Additional Details */}
            {results.result && (
              <div className="cyber-card">
                <h3 className="text-xl font-semibold mb-4">Scan Details</h3>
                <pre className="bg-gray-900 p-4 rounded-lg overflow-x-auto text-sm text-gray-300">
                  {JSON.stringify(results.result, null, 2)}
                </pre>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default Scanner
