import { useState, useRef } from 'react'
import { motion } from 'framer-motion'
import { Mic, Volume2, Loader, Play, Pause, Download } from 'lucide-react'
import api from '../utils/api'
import toast from 'react-hot-toast'
import WaveformVisualizer from '../components/WaveformVisualizer'

const Voice = () => {
  const [text, setText] = useState('')
  const [voice, setVoice] = useState('en-US-natalie')
  const [loading, setLoading] = useState(false)
  const [audioUrl, setAudioUrl] = useState(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const audioRef = useRef(null)

  const voices = [
    { value: 'en-US-natalie', label: 'Natalie (US Female)' },
    { value: 'en-US-matthew', label: 'Matthew (US Male)' },
    { value: 'en-GB-charles', label: 'Charles (UK Male)' },
    { value: 'en-US-terrell', label: 'Terrell (US Male)' },
  ]

  const handleGenerateSpeech = async (e) => {
    e.preventDefault()
    if (!text.trim()) return

    setLoading(true)
    try {
      const response = await api.post('/tts', { text, voice })
      
      // Handle base64 audio response
      if (response.data.audio_base64) {
        // Convert base64 to blob
        const byteCharacters = atob(response.data.audio_base64)
        const byteNumbers = new Array(byteCharacters.length)
        for (let i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i)
        }
        const byteArray = new Uint8Array(byteNumbers)
        const blob = new Blob([byteArray], { type: 'audio/wav' })
        
        const url = URL.createObjectURL(blob)
        setAudioUrl(url)
        toast.success('🔊 Speech generated successfully!')
      } else {
        toast.error('No audio data received')
      }
    } catch (error) {
      toast.error('TTS generation failed: ' + (error.response?.data?.detail || error.message))
    } finally {
      setLoading(false)
    }
  }

  const togglePlayPause = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause()
      } else {
        audioRef.current.play()
      }
      setIsPlaying(!isPlaying)
    }
  }

  const handleDownload = () => {
    if (audioUrl) {
      const a = document.createElement('a')
      a.href = audioUrl
      a.download = 'speech.mp3'
      a.click()
    }
  }

  const exampleTexts = [
    'Beginning vulnerability scan on example dot com. Looking for security weaknesses now.',
    'Testing login page for SQL injection. Checking database security.',
    'Analyzing JWT token security. Checking for weak algorithms and expiration.',
    'Starting port scan on target. Checking for open ports and services.',
  ]

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold neon-text mb-2">Voice Synthesis</h1>
        <p className="text-gray-400">Convert text to speech using Murf Falcon TTS</p>
      </div>

      {/* TTS Form */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="cyber-card"
      >
        <form onSubmit={handleGenerateSpeech} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Text to Speak
            </label>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Enter text to convert to speech..."
              className="cyber-input w-full h-32 resize-none"
              disabled={loading}
            />
            <p className="text-xs text-gray-500 mt-1">
              {text.length} characters
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Voice Selection
            </label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {voices.map((v) => (
                <button
                  key={v.value}
                  type="button"
                  onClick={() => setVoice(v.value)}
                  className={`p-3 rounded-lg border-2 transition-all ${
                    voice === v.value
                      ? 'border-cyan-500 bg-cyan-500/10'
                      : 'border-gray-700 bg-gray-800 hover:border-gray-600'
                  }`}
                  disabled={loading}
                >
                  <Mic className="w-5 h-5 mx-auto mb-2 text-cyan-400" />
                  <p className="text-sm font-medium text-gray-200">{v.label}</p>
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || !text.trim()}
            className="cyber-button w-full flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <Loader className="w-5 h-5 animate-spin" />
                <span>Generating Speech...</span>
              </>
            ) : (
              <>
                <Volume2 className="w-5 h-5" />
                <span>Generate Speech</span>
              </>
            )}
          </button>
        </form>
      </motion.div>

      {/* Audio Player */}
      {audioUrl && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="cyber-card relative overflow-hidden"
        >
          {/* Scan line effect when playing */}
          {isPlaying && <div className="scan-line" />}
          
          <h3 className="text-lg font-semibold mb-4 flex items-center">
            <Volume2 className="w-5 h-5 mr-2 text-cyan-400 animate-pulse" />
            Audio Player
          </h3>
          
          <div className="space-y-4">
            {/* Waveform Visualizer */}
            <div className="bg-gray-900/50 rounded-lg p-4 border border-cyan-500/20">
              <WaveformVisualizer isPlaying={isPlaying} barCount={50} />
            </div>

            {/* Custom Audio Controls */}
            <div className="flex items-center space-x-4">
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={togglePlayPause}
                className="w-14 h-14 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg hover:shadow-cyan-500/50 transition-all"
              >
                {isPlaying ? (
                  <Pause className="w-7 h-7 text-white" />
                ) : (
                  <Play className="w-7 h-7 text-white ml-1" />
                )}
              </motion.button>
              
              <div className="flex-1">
                <audio
                  ref={audioRef}
                  src={audioUrl}
                  onEnded={() => setIsPlaying(false)}
                  onPlay={() => setIsPlaying(true)}
                  onPause={() => setIsPlaying(false)}
                  className="w-full"
                  controls
                />
              </div>

              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={handleDownload}
                className="p-3 rounded-lg bg-gray-700 hover:bg-gray-600 transition-colors border border-cyan-500/30"
                title="Download Audio"
              >
                <Download className="w-5 h-5 text-cyan-400" />
              </motion.button>
            </div>

            {/* Transcription */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="bg-gray-700/30 backdrop-blur-sm rounded-lg p-4 border border-gray-700"
            >
              <p className="text-sm text-gray-400 mb-2">Transcription</p>
              <p className="text-gray-200">{text}</p>
            </motion.div>
          </div>
        </motion.div>
      )}

      {/* Example Texts */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="cyber-card"
      >
        <h3 className="text-lg font-semibold mb-3 text-gray-300">Example Texts</h3>
        <div className="space-y-2">
          {exampleTexts.map((example, index) => (
            <button
              key={index}
              onClick={() => setText(example)}
              className="w-full text-left p-3 bg-gray-700/50 hover:bg-gray-700 rounded-lg transition-colors text-sm text-gray-300"
            >
              {example}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Voice Optimization Tips */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="cyber-card bg-gradient-to-r from-purple-500/10 to-pink-500/10 border-purple-500/30"
      >
        <h3 className="text-lg font-semibold mb-3 text-purple-400">Voice Optimization Tips</h3>
        <ul className="space-y-2 text-sm text-gray-300">
          <li className="flex items-start">
            <span className="text-cyan-400 mr-2">•</span>
            <span>Keep sentences short (under 20 words) for better clarity</span>
          </li>
          <li className="flex items-start">
            <span className="text-cyan-400 mr-2">•</span>
            <span>Use "dot" instead of "." for URLs (e.g., "example dot com")</span>
          </li>
          <li className="flex items-start">
            <span className="text-cyan-400 mr-2">•</span>
            <span>Avoid special characters and emojis</span>
          </li>
          <li className="flex items-start">
            <span className="text-cyan-400 mr-2">•</span>
            <span>Use plain language instead of technical jargon</span>
          </li>
        </ul>
      </motion.div>
    </div>
  )
}

export default Voice
