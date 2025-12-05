import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Swords, Loader, AlertTriangle, Shield, CheckCircle } from 'lucide-react'
import api from '../utils/api'
import toast from 'react-hot-toast'

const AttackSim = () => {
  const [target, setTarget] = useState('')
  const [attackType, setAttackType] = useState('sqli')
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState(null)
  const [simulationLogs, setSimulationLogs] = useState([])

  const attackTypes = [
    { value: 'sqli', label: 'SQL Injection', description: 'Test SQL injection vulnerabilities', color: 'from-red-500 to-orange-600' },
    { value: 'xss', label: 'XSS Attack', description: 'Test cross-site scripting', color: 'from-orange-500 to-yellow-600' },
    { value: 'brute', label: 'Brute Force', description: 'Simulate brute force attack', color: 'from-purple-500 to-pink-600' },
    { value: 'csrf', label: 'CSRF', description: 'Test CSRF vulnerabilities', color: 'from-blue-500 to-cyan-600' },
    { value: 'xxe', label: 'XXE', description: 'Test XML external entity', color: 'from-green-500 to-emerald-600' },
  ]

  const handleSimulate = async (e) => {
    e.preventDefault()
    if (!target.trim()) return

    setLoading(true)
    const logEntry = {
      timestamp: new Date(),
      target,
      attackType,
      status: 'running'
    }
    setSimulationLogs(prev => [logEntry, ...prev])

    try {
      const response = await api.post('/attack-sim', {
        target,
        scan_type: attackType,
        options: {}
      })
      setResults(response.data)
      
      // Update log
      setSimulationLogs(prev => prev.map((log, index) => 
        index === 0 ? { ...log, status: 'completed', result: response.data } : log
      ))
      
      toast.success('Attack simulation completed!')
    } catch (error) {
      setSimulationLogs(prev => prev.map((log, index) => 
        index === 0 ? { ...log, status: 'failed', error: error.message } : log
      ))
      toast.error('Simulation failed: ' + (error.response?.data?.detail || error.message))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold neon-text mb-2">Attack Simulator</h1>
        <p className="text-gray-400">Simulate various attack scenarios for security testing</p>
      </div>

      {/* Warning Banner */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-red-500/10 border border-red-500/50 rounded-lg p-4 flex items-start space-x-3"
      >
        <AlertTriangle className="w-6 h-6 text-red-400 flex-shrink-0 mt-1" />
        <div>
          <h3 className="font-semibold text-red-400 mb-1">Authorization Required</h3>
          <p className="text-sm text-gray-300">
            Only perform attack simulations on systems you own or have explicit permission to test.
            Unauthorized testing is illegal and unethical.
          </p>
        </div>
      </motion.div>

      {/* Simulation Form */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="cyber-card"
      >
        <form onSubmit={handleSimulate} className="space-y-4">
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
              Attack Type
            </label>
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-3">
              {attackTypes.map((type) => (
                <button
                  key={type.value}
                  type="button"
                  onClick={() => setAttackType(type.value)}
                  className={`p-4 rounded-lg border-2 transition-all ${
                    attackType === type.value
                      ? 'border-cyan-500 bg-cyan-500/10'
                      : 'border-gray-700 bg-gray-800 hover:border-gray-600'
                  }`}
                  disabled={loading}
                >
                  <div className={`w-12 h-12 mx-auto mb-2 rounded-full bg-gradient-to-br ${type.color} flex items-center justify-center`}>
                    <Swords className="w-6 h-6 text-white" />
                  </div>
                  <p className="font-semibold text-gray-200 text-sm">{type.label}</p>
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
                <span>Simulating Attack...</span>
              </>
            ) : (
              <>
                <Swords className="w-5 h-5" />
                <span>Start Simulation</span>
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
            {/* Summary */}
            <div className="cyber-card">
              <h3 className="text-xl font-semibold mb-4 flex items-center">
                <Shield className="w-5 h-5 mr-2 text-cyan-400" />
                Simulation Results
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <p className="text-sm text-gray-400">Target</p>
                  <p className="text-lg font-semibold text-cyan-400">{results.target}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-400">Attack Type</p>
                  <p className="text-lg font-semibold text-cyan-400">{results.attack_type.toUpperCase()}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-400">Status</p>
                  <div className="flex items-center space-x-2">
                    {results.simulation_result?.success ? (
                      <>
                        <AlertTriangle className="w-5 h-5 text-red-400" />
                        <span className="text-lg font-semibold text-red-400">Vulnerable</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle className="w-5 h-5 text-green-400" />
                        <span className="text-lg font-semibold text-green-400">Secure</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Detailed Results */}
            <div className="cyber-card">
              <h3 className="text-xl font-semibold mb-4">Detailed Analysis</h3>
              <pre className="bg-gray-900 p-4 rounded-lg overflow-x-auto text-sm text-gray-300">
                {JSON.stringify(results.simulation_result, null, 2)}
              </pre>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Simulation Logs */}
      {simulationLogs.length > 0 && (
        <div className="cyber-card">
          <h3 className="text-xl font-semibold mb-4 flex items-center">
            <ScrollText className="w-5 h-5 mr-2 text-cyan-400" />
            Simulation Logs
          </h3>
          <div className="space-y-2">
            {simulationLogs.map((log, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className={`p-3 rounded-lg border ${
                  log.status === 'completed' ? 'border-green-500/30 bg-green-500/10' :
                  log.status === 'failed' ? 'border-red-500/30 bg-red-500/10' :
                  'border-yellow-500/30 bg-yellow-500/10'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={`w-2 h-2 rounded-full ${
                      log.status === 'completed' ? 'bg-green-500' :
                      log.status === 'failed' ? 'bg-red-500' :
                      'bg-yellow-500 animate-pulse'
                    }`} />
                    <div>
                      <p className="text-sm font-medium text-gray-200">
                        {log.attackType.toUpperCase()} on {log.target}
                      </p>
                      <p className="text-xs text-gray-400">
                        {log.timestamp.toLocaleTimeString()}
                      </p>
                    </div>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    log.status === 'completed' ? 'bg-green-500/20 text-green-400' :
                    log.status === 'failed' ? 'bg-red-500/20 text-red-400' :
                    'bg-yellow-500/20 text-yellow-400'
                  }`}>
                    {log.status.toUpperCase()}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default AttackSim
