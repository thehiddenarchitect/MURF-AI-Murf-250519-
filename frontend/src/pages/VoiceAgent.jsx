import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { gsap } from 'gsap'
import { Mic, MicOff, Volume2, Trash2, User, Bot, Loader } from 'lucide-react'
import api from '../utils/api'
import toast from 'react-hot-toast'
import TypingIndicator from '../components/TypingIndicator'
import WaveformVisualizer from '../components/WaveformVisualizer'

const VoiceAgent = () => {
  const [message, setMessage] = useState('')
  const [conversation, setConversation] = useState([])
  const [loading, setLoading] = useState(false)
  const [isRecording, setIsRecording] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const [selectedVoice, setSelectedVoice] = useState('en-US-natalie')
  const [showTyping, setShowTyping] = useState(false)
  
  const chatEndRef = useRef(null)
  const audioRef = useRef(null)
  const recognitionRef = useRef(null)

  // Auto-scroll to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [conversation, showTyping])

  // Initialize speech recognition
  useEffect(() => {
    if ('webkitSpeechRecognition' in window) {
      const recognition = new window.webkitSpeechRecognition()
      recognition.continuous = false
      recognition.interimResults = false
      recognition.lang = 'en-US'

      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript
        setMessage(transcript)
        setIsRecording(false)
      }

      recognition.onerror = () => {
        setIsRecording(false)
        toast.error('Speech recognition error')
      }

      recognition.onend = () => {
        setIsRecording(false)
      }

      recognitionRef.current = recognition
    }
  }, [])

  const startRecording = () => {
    if (recognitionRef.current) {
      setIsRecording(true)
      recognitionRef.current.start()
    } else {
      toast.error('Speech recognition not supported')
    }
  }

  const stopRecording = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop()
      setIsRecording(false)
    }
  }

  const sendMessage = async (e) => {
    e?.preventDefault()
    if (!message.trim() || loading) return

    const userMsg = {
      role: 'user',
      content: message,
      timestamp: new Date()
    }

    setConversation(prev => [...prev, userMsg])
    setMessage('')
    setShowTyping(true)

    try {
      setLoading(true)

      // Send to voice agent
      const response = await api.post('/voice-agent', {
        message: userMsg.content,
        include_history: true,
        generate_audio: true,
        voice: selectedVoice
      })

      setShowTyping(false)

      const aiMsg = {
        role: 'assistant',
        content: response.data.ai_response,
        timestamp: new Date(),
        model: response.data.model,
        tokens: response.data.tokens_used,
        audioAvailable: response.data.audio_available
      }

      setConversation(prev => [...prev, aiMsg])

      // Auto-play audio if available
      if (response.data.audio_available) {
        playAudioResponse(userMsg.content)
      }

      toast.success('Response received!')
    } catch (error) {
      setShowTyping(false)
      toast.error('Failed to get response: ' + (error.response?.data?.detail || error.message))
    } finally {
      setLoading(false)
    }
  }

  const playAudioResponse = async (originalMessage) => {
    try {
      const response = await api.post('/voice-agent-audio', {
        message: originalMessage,
        include_history: false,
        voice: selectedVoice
      }, {
        responseType: 'blob'
      })

      const audioUrl = URL.createObjectURL(response.data)
      if (audioRef.current) {
        audioRef.current.src = audioUrl
        audioRef.current.play()
        setIsPlaying(true)
      }
    } catch (error) {
      console.error('Audio playback error:', error)
    }
  }

  const clearHistory = async () => {
    try {
      await api.delete('/voice-agent/history')
      setConversation([])
      toast.success('Conversation cleared!')
    } catch (error) {
      toast.error('Failed to clear history')
    }
  }

  const voices = [
    { id: 'en-US-natalie', name: 'Natalie (US Female)' },
    { id: 'en-US-matthew', name: 'Matthew (US Male)' },
    { id: 'en-GB-charles', name: 'Charles (UK Male)' },
    { id: 'en-US-terrell', name: 'Terrell (US Male)' },
  ]

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="space-y-6 max-w-6xl mx-auto"
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold neon-text mb-2 animate-float">Voice Agent</h1>
          <p className="text-gray-400">Chat with AI-powered cybersecurity assistant</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={clearHistory}
          className="px-4 py-2 bg-red-500/20 hover:bg-red-500/30 border border-red-500/50 rounded-lg transition-colors flex items-center space-x-2"
        >
          <Trash2 className="w-4 h-4 text-red-400" />
          <span className="text-red-400">Clear History</span>
        </motion.button>
      </div>

      {/* Voice Selection */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="cyber-card"
      >
        <h3 className="text-lg font-semibold mb-3 flex items-center">
          <Volume2 className="w-5 h-5 mr-2 text-cyan-400" />
          Voice Selection
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {voices.map((voice) => (
            <button
              key={voice.id}
              onClick={() => setSelectedVoice(voice.id)}
              className={`p-3 rounded-lg border-2 transition-all ${
                selectedVoice === voice.id
                  ? 'border-cyan-500 bg-cyan-500/10'
                  : 'border-gray-700 bg-gray-800 hover:border-gray-600'
              }`}
            >
              <p className="text-sm font-medium text-gray-200">{voice.name}</p>
            </button>
          ))}
        </div>
      </motion.div>

      {/* Chat Area */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="cyber-card min-h-[500px] flex flex-col"
      >
        {/* Messages */}
        <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-2">
          {conversation.length === 0 && (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <Bot className="w-16 h-16 text-cyan-400 mx-auto mb-4 animate-pulse" />
                <p className="text-gray-400">Start a conversation with your AI assistant</p>
                <p className="text-sm text-gray-500 mt-2">Ask about security, vulnerabilities, or platform features</p>
              </div>
            </div>
          )}

          <AnimatePresence>
            {conversation.map((msg, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: msg.role === 'user' ? 50 : -50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                transition={{ type: 'spring', stiffness: 100 }}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.role === 'user' ? (
                  <div className="flex items-start space-x-3 max-w-2xl">
                    <div className="bg-gradient-to-r from-cyan-500/20 to-blue-600/20 border border-cyan-500/50 rounded-lg p-4 backdrop-blur-sm">
                      <p className="text-gray-200">{msg.content}</p>
                      <p className="text-xs text-gray-500 mt-2">
                        {msg.timestamp.toLocaleTimeString()}
                      </p>
                    </div>
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center flex-shrink-0">
                      <User className="w-5 h-5 text-white" />
                    </div>
                  </div>
                ) : (
                  <div className="flex items-start space-x-3 max-w-3xl">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center flex-shrink-0 animate-pulse">
                      <Bot className="w-5 h-5 text-white" />
                    </div>
                    <div className="cyber-card flex-1 relative overflow-hidden">
                      <div className="scan-line" />
                      <p className="text-gray-200 mb-2">{msg.content}</p>
                      <div className="flex items-center justify-between text-xs text-gray-500">
                        <span>{msg.timestamp.toLocaleTimeString()}</span>
                        <div className="flex items-center space-x-2">
                          <span>{msg.model}</span>
                          <span>•</span>
                          <span>{msg.tokens} tokens</span>
                          {msg.audioAvailable && (
                            <>
                              <span>•</span>
                              <Volume2 className="w-3 h-3 text-cyan-400" />
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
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
                <div className="flex items-start space-x-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center animate-pulse">
                    <Bot className="w-5 h-5 text-white" />
                  </div>
                  <TypingIndicator />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div ref={chatEndRef} />
        </div>

        {/* Audio Player */}
        {isPlaying && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="mb-4 bg-gray-900/50 rounded-lg p-3 border border-cyan-500/20"
          >
            <WaveformVisualizer isPlaying={isPlaying} barCount={40} />
            <audio
              ref={audioRef}
              onEnded={() => setIsPlaying(false)}
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              className="w-full mt-2"
              controls
            />
          </motion.div>
        )}

        {/* Input Area */}
        <form onSubmit={sendMessage} className="flex items-center space-x-3">
          <motion.button
            type="button"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={isRecording ? stopRecording : startRecording}
            className={`p-3 rounded-full transition-all ${
              isRecording
                ? 'bg-red-500 animate-pulse-glow'
                : 'bg-gray-700 hover:bg-gray-600'
            }`}
          >
            {isRecording ? (
              <MicOff className="w-5 h-5 text-white" />
            ) : (
              <Mic className="w-5 h-5 text-cyan-400" />
            )}
          </motion.button>

          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={isRecording ? 'Listening...' : 'Type your message or use voice...'}
            className="cyber-input flex-1"
            disabled={loading || isRecording}
          />

          <motion.button
            type="submit"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            disabled={loading || !message.trim()}
            className="cyber-button px-6 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <Loader className="w-5 h-5 animate-spin" />
            ) : (
              'Send'
            )}
          </motion.button>
        </form>
      </motion.div>

      {/* Tips */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="cyber-card bg-gradient-to-r from-purple-500/10 to-pink-500/10 border-purple-500/30"
      >
        <h3 className="text-lg font-semibold mb-3 text-purple-400">Tips</h3>
        <ul className="space-y-2 text-sm text-gray-300">
          <li className="flex items-start">
            <span className="text-cyan-400 mr-2">•</span>
            <span>Click the microphone to use voice input</span>
          </li>
          <li className="flex items-start">
            <span className="text-cyan-400 mr-2">•</span>
            <span>Ask about security topics, vulnerabilities, or platform features</span>
          </li>
          <li className="flex items-start">
            <span className="text-cyan-400 mr-2">•</span>
            <span>Responses are automatically converted to speech</span>
          </li>
          <li className="flex items-start">
            <span className="text-cyan-400 mr-2">•</span>
            <span>Conversation history is maintained for context</span>
          </li>
        </ul>
      </motion.div>
    </motion.div>
  )
}

export default VoiceAgent
