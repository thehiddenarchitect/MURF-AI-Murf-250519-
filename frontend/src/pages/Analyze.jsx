import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { gsap } from 'gsap'
import { Send, Loader, Brain, AlertCircle, CheckCircle, Volume2 } from 'lucide-react'
import api from '../utils/api'
import toast from 'react-hot-toast'
import TypingIndicator from '../components/TypingIndicator'

const Analyze = () => {
  const [command, setCommand] = useState('')
  const [loading, setLoading] = useState(false)
  const [analysis, setAnalysis] = useState(null)
  const [chatHistory, setChatHistory] = useState([])
  const [showTyping, setShowTyping] = useState(false)
  const chatEndRef = useRef(null)
  const inputRef = useRef(null)

  // Auto-scroll to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [chatHistory, showTyping])

  // Animate input on mount
  useEffect(() => {
    if (inputRef.current) {
      gsap.from(inputRef.current, {
        y: 50,
        opacity: 0,
        duration: 0.8,
        ease: 'power3.out'
      })
    }
  }, [])

  const handleAnalyze = async (e) => {
    e.preventDefault()
    if (!command.trim()) return

    const userMessage = { type: 'user', text: command, timestamp: new Date() }
    setChatHistory(prev => [...prev, userMessage])
    setCommand('')
    setShowTyping(true)

    // Simulate typing delay
    await new Promise(resolve => setTimeout(resolve, 1000))

    setLoading(true)
    try {
      const response = await api.post('/analyze', { text: userMessage.text })
      setAnalysis(response.data)
      
      setShowTyping(false)
      
      const aiMessage = {
        type: 'ai',
        brainDecision: response.data.brain_decision, // AI Brain decision
        analysisOutput: response.data.analysis_output, // Scan/analysis results
        audioBase64: response.data.voice_output?.audio_base64, // Extract base64 audio
        responseText: response.data.brain_decision?.response_text, // Voice text
        timestamp: new Date()
      }
      setChatHistory(prev => [...prev, aiMessage])
      
      // Auto-play audio if available
      if (aiMessage.audioBase64) {
        playBase64Audio(aiMessage.audioBase64)
      }
      
      toast.success(`✅ ${response.data.brain_decision?.action || 'Analysis complete'}!`)
    } catch (error) {
      setShowTyping(false)
      toast.error('Analysis failed: ' + (error.response?.data?.detail || error.message))
    } finally {
      setLoading(false)
    }
  }

  const playBase64Audio = (base64Audio) => {
    try {
      // Convert base64 to blob
      const byteCharacters = atob(base64Audio)
      const byteNumbers = new Array(byteCharacters.length)
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i)
      }
      const byteArray = new Uint8Array(byteNumbers)
      const blob = new Blob([byteArray], { type: 'audio/wav' })
      
      // Create audio URL and play
      const url = URL.createObjectURL(blob)
      const audio = new Audio(url)
      audio.play()
      toast.success('🔊 Playing voice response')
    } catch (error) {
      console.error('Audio playback error:', error)
      toast.error('Failed to play audio')
    }
  }

  const playVoiceResponse = async (text) => {
    try {
      const response = await api.post('/tts', { text })
      if (response.data.audio_base64) {
        playBase64Audio(response.data.audio_base64)
      }
    } catch (error) {
      toast.error('Failed to play voice response')
    }
  }

  const getRiskColor = (level) => {
    const colors = {
      critical: 'text-red-400 bg-red-500/20 border-red-500',
      high: 'text-orange-400 bg-orange-500/20 border-orange-500',
      medium: 'text-yellow-400 bg-yellow-500/20 border-yellow-500',
      low: 'text-green-400 bg-green-500/20 border-green-500',
    }
    return colors[level] || 'text-gray-400 bg-gray-500/20 border-gray-500'
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold neon-text mb-2">AI Analysis</h1>
        <p className="text-gray-400">Analyze security commands with AI-powered reasoning</p>
      </div>

      {/* Input Form */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="cyber-card"
      >
        <form onSubmit={handleAnalyze} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Security Command
            </label>
            <textarea
              value={command}
              onChange={(e) => setCommand(e.target.value)}
              placeholder="e.g., scan example.com for SQL injection vulnerabilities"
              className="cyber-input w-full h-24 resize-none"
              disabled={loading}
            />
          </div>
          
          <button
            type="submit"
            disabled={loading || !command.trim()}
            className="cyber-button w-full flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <Loader className="w-5 h-5 animate-spin" />
                <span>Analyzing...</span>
              </>
            ) : (
              <>
                <Send className="w-5 h-5" />
                <span>Analyze Command</span>
              </>
            )}
          </button>
        </form>
      </motion.div>

      {/* Chat History */}
      <div className="space-y-4 min-h-[400px]">
        <AnimatePresence>
          {chatHistory.map((message, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: message.type === 'user' ? 50 : -50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0 }}
              transition={{ type: 'spring', stiffness: 100 }}
              className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {message.type === 'user' ? (
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="max-w-2xl bg-gradient-to-r from-cyan-500/20 to-blue-600/20 border border-cyan-500/50 rounded-lg p-4 backdrop-blur-sm"
                >
                  <p className="text-gray-200">{message.text}</p>
                  <p className="text-xs text-gray-500 mt-2">
                    {message.timestamp.toLocaleTimeString()}
                  </p>
                </motion.div>
              ) : (
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="max-w-3xl cyber-card space-y-4 relative overflow-hidden"
                >
                  {/* Scan line effect */}
                  <div className="scan-line" />
                  
                  {/* Intent & Risk Level */}
                  <motion.div
                    initial={{ x: -20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: 0.1 }}
                    className="flex items-center justify-between"
                  >
                    <div className="flex items-center space-x-3">
                      <Brain className="w-5 h-5 text-cyan-400 animate-pulse" />
                      <div>
                        <p className="text-sm text-gray-400">Intent</p>
                        <p className="text-gray-200 font-medium">{message.brainDecision?.intent || 'Unknown'}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getRiskColor(message.brainDecision?.risk_level || 'low')}`}>
                        {(message.brainDecision?.risk_level || 'low').toUpperCase()}
                      </span>
                      <div className="text-right">
                        <p className="text-sm text-gray-400">Score</p>
                        <p className="text-2xl font-bold text-cyan-400">{message.brainDecision?.security_score || 0}</p>
                      </div>
                    </div>
                  </motion.div>

                  {/* Action & Target */}
                  <motion.div
                    initial={{ x: -20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: 0.2 }}
                    className="bg-gray-700/30 backdrop-blur-sm rounded-lg p-3 border border-gray-700"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-400 mb-1">Action</p>
                        <span className="px-3 py-1 rounded-full text-sm font-medium bg-cyan-500/20 text-cyan-400 border border-cyan-500/50">
                          {message.brainDecision?.action || 'respond'}
                        </span>
                      </div>
                      {message.brainDecision?.target && message.brainDecision.target !== 'none' && (
                        <div className="text-right">
                          <p className="text-sm text-gray-400 mb-1">Target</p>
                          <p className="text-sm text-cyan-400 font-mono">{message.brainDecision.target}</p>
                        </div>
                      )}
                    </div>
                  </motion.div>

                  {/* Attack Simulation */}
                  {message.brainDecision?.attack_simulation && (
                    <motion.div
                      initial={{ x: -20, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      transition={{ delay: 0.3 }}
                      className="bg-orange-500/10 backdrop-blur-sm rounded-lg p-3 border border-orange-500/30"
                    >
                      <p className="text-sm text-orange-400 font-semibold mb-2">Attack Simulation</p>
                      <div className="space-y-1">
                        <p className="text-sm">
                          <span className="text-gray-400">Type:</span>{' '}
                          <span className="text-orange-300 font-semibold">{message.brainDecision.attack_simulation.type}</span>
                        </p>
                        <p className="text-sm text-gray-300">{message.brainDecision.attack_simulation.description}</p>
                      </div>
                    </motion.div>
                  )}

                  {/* Analysis Output */}
                  {message.analysisOutput && message.analysisOutput.type !== 'response' && (
                    <motion.div
                      initial={{ x: -20, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      transition={{ delay: 0.4 }}
                      className="bg-gray-700/30 backdrop-blur-sm rounded-lg p-3 border border-gray-700"
                    >
                      <p className="text-sm text-gray-400 mb-2">Analysis Results</p>
                      <div className="space-y-2">
                        {message.analysisOutput.scan_type && (
                          <p className="text-sm">
                            <span className="text-gray-400">Scan Type:</span>{' '}
                            <span className="text-cyan-400 font-semibold">{message.analysisOutput.scan_type}</span>
                          </p>
                        )}
                        {message.analysisOutput.risk_score !== undefined && (
                          <p className="text-sm">
                            <span className="text-gray-400">Risk Score:</span>{' '}
                            <span className="text-yellow-400 font-bold">{message.analysisOutput.risk_score}/100</span>
                          </p>
                        )}
                      </div>
                    </motion.div>
                  )}

                  {/* Voice Response */}
                  <motion.div
                    initial={{ x: -20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: 0.5 }}
                    className="bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-500/30 rounded-lg p-3 backdrop-blur-sm"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-sm text-gray-400">Voice Response</p>
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => message.audioBase64 && playBase64Audio(message.audioBase64)}
                        className="p-2 rounded-full bg-purple-500/20 hover:bg-purple-500/30 transition-colors"
                        title="Play voice response"
                      >
                        <Volume2 className="w-4 h-4 text-purple-400 animate-pulse" />
                      </motion.button>
                    </div>
                    <p className="text-gray-200 italic">"{message.responseText}"</p>
                    {message.audioBase64 && (
                      <p className="text-xs text-green-400 mt-2">✓ Audio ready</p>
                    )}
                  </motion.div>

                  <p className="text-xs text-gray-500">
                    {message.timestamp.toLocaleTimeString()}
                  </p>
                </motion.div>
              )}
            </motion.div>
          ))}
          
          {/* Typing Indicator */}
          {showTyping && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="flex justify-start"
            >
              <TypingIndicator />
            </motion.div>
          )}
        </AnimatePresence>
        <div ref={chatEndRef} />
      </div>

      {/* Example Commands */}
      {chatHistory.length === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="cyber-card"
        >
          <h3 className="text-lg font-semibold mb-3 text-gray-300">Example Commands</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {[
              'scan example.com for vulnerabilities',
              'test SQL injection on login page',
              'check JWT token security',
              'run port scan on 192.168.1.1',
            ].map((example) => (
              <button
                key={example}
                onClick={() => setCommand(example)}
                className="text-left p-3 bg-gray-700/50 hover:bg-gray-700 rounded-lg transition-colors text-sm text-gray-300"
              >
                {example}
              </button>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  )
}

export default Analyze
