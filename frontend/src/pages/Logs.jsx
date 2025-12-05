import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ScrollText, ChevronDown, ChevronUp, CheckCircle, XCircle, Clock } from 'lucide-react'

const Logs = () => {
  const [logs, setLogs] = useState([])
  const [expandedLog, setExpandedLog] = useState(null)
  const [filter, setFilter] = useState('all') // all, success, error

  useEffect(() => {
    // In a real app, you'd fetch logs from an API or local storage
    // For now, we'll use mock data
    const mockLogs = [
      {
        id: 1,
        timestamp: new Date(),
        endpoint: '/analyze',
        method: 'POST',
        status: 'success',
        statusCode: 200,
        duration: 1234,
        request: { text: 'scan example.com for vulnerabilities' },
        response: { intent: 'Perform vulnerability scan', risk_level: 'medium' }
      },
      {
        id: 2,
        timestamp: new Date(Date.now() - 60000),
        endpoint: '/scan',
        method: 'POST',
        status: 'success',
        statusCode: 200,
        duration: 5678,
        request: { target: 'example.com', scan_type: 'vuln' },
        response: { vulnerabilities: [], risk_score: 45 }
      },
      {
        id: 3,
        timestamp: new Date(Date.now() - 120000),
        endpoint: '/health',
        method: 'GET',
        status: 'success',
        statusCode: 200,
        duration: 123,
        request: {},
        response: { status: 'healthy' }
      },
    ]
    setLogs(mockLogs)
  }, [])

  const filteredLogs = logs.filter(log => {
    if (filter === 'all') return true
    return log.status === filter
  })

  const toggleExpand = (logId) => {
    setExpandedLog(expandedLog === logId ? null : logId)
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold neon-text mb-2">API Logs</h1>
        <p className="text-gray-400">Monitor API requests and responses</p>
      </div>

      {/* Filter Buttons */}
      <div className="flex items-center space-x-3">
        <button
          onClick={() => setFilter('all')}
          className={`px-4 py-2 rounded-lg transition-all ${
            filter === 'all'
              ? 'bg-cyan-500 text-white'
              : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
          }`}
        >
          All ({logs.length})
        </button>
        <button
          onClick={() => setFilter('success')}
          className={`px-4 py-2 rounded-lg transition-all ${
            filter === 'success'
              ? 'bg-green-500 text-white'
              : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
          }`}
        >
          Success ({logs.filter(l => l.status === 'success').length})
        </button>
        <button
          onClick={() => setFilter('error')}
          className={`px-4 py-2 rounded-lg transition-all ${
            filter === 'error'
              ? 'bg-red-500 text-white'
              : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
          }`}
        >
          Errors ({logs.filter(l => l.status === 'error').length})
        </button>
      </div>

      {/* Logs List */}
      <div className="space-y-3">
        <AnimatePresence>
          {filteredLogs.map((log) => (
            <motion.div
              key={log.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="cyber-card"
            >
              {/* Log Header */}
              <button
                onClick={() => toggleExpand(log.id)}
                className="w-full flex items-center justify-between hover:bg-gray-700/30 p-2 -m-2 rounded-lg transition-colors"
              >
                <div className="flex items-center space-x-4">
                  {/* Status Icon */}
                  {log.status === 'success' ? (
                    <CheckCircle className="w-5 h-5 text-green-400" />
                  ) : (
                    <XCircle className="w-5 h-5 text-red-400" />
                  )}

                  {/* Method & Endpoint */}
                  <div className="text-left">
                    <div className="flex items-center space-x-2">
                      <span className={`px-2 py-1 rounded text-xs font-semibold ${
                        log.method === 'GET' ? 'bg-blue-500/20 text-blue-400' :
                        log.method === 'POST' ? 'bg-green-500/20 text-green-400' :
                        'bg-gray-500/20 text-gray-400'
                      }`}>
                        {log.method}
                      </span>
                      <span className="text-cyan-400 font-mono">{log.endpoint}</span>
                    </div>
                    <div className="flex items-center space-x-3 mt-1 text-xs text-gray-400">
                      <span className="flex items-center">
                        <Clock className="w-3 h-3 mr-1" />
                        {log.timestamp.toLocaleTimeString()}
                      </span>
                      <span>{log.duration}ms</span>
                      <span className={log.status === 'success' ? 'text-green-400' : 'text-red-400'}>
                        {log.statusCode}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Expand Icon */}
                {expandedLog === log.id ? (
                  <ChevronUp className="w-5 h-5 text-gray-400" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-gray-400" />
                )}
              </button>

              {/* Expanded Details */}
              <AnimatePresence>
                {expandedLog === log.id && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="mt-4 space-y-4 overflow-hidden"
                  >
                    {/* Request */}
                    <div>
                      <h4 className="text-sm font-semibold text-gray-400 mb-2">Request</h4>
                      <pre className="bg-gray-900 p-3 rounded-lg overflow-x-auto text-xs text-gray-300">
                        {JSON.stringify(log.request, null, 2)}
                      </pre>
                    </div>

                    {/* Response */}
                    <div>
                      <h4 className="text-sm font-semibold text-gray-400 mb-2">Response</h4>
                      <pre className="bg-gray-900 p-3 rounded-lg overflow-x-auto text-xs text-gray-300">
                        {JSON.stringify(log.response, null, 2)}
                      </pre>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Empty State */}
        {filteredLogs.length === 0 && (
          <div className="cyber-card text-center py-12">
            <ScrollText className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-400 mb-2">No Logs Found</h3>
            <p className="text-gray-500">
              {filter === 'all' 
                ? 'Start making API requests to see logs here'
                : `No ${filter} logs available`
              }
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

export default Logs
