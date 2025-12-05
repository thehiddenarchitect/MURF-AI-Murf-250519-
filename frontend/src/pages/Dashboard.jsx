import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { gsap } from 'gsap'
import { Activity, Shield, Brain, Mic, TrendingUp, AlertTriangle, Zap } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import api from '../utils/api'
import toast from 'react-hot-toast'
import StatusWidget from '../components/StatusWidget'
import AnimatedChart from '../components/AnimatedChart'

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalScans: 12,
    vulnerabilitiesFound: 8,
    avgRiskScore: 45,
    lastScanTime: new Date()
  })
  const statsRef = useRef(null)

  // Fetch health data with React Query
  const { data: healthData, isLoading } = useQuery({
    queryKey: ['health'],
    queryFn: async () => {
      const response = await api.get('/health')
      return response.data
    },
    refetchInterval: 30000, // Refetch every 30 seconds
    onError: () => {
      toast.error('Failed to fetch backend status')
    }
  })

  // Animate stats on mount
  useEffect(() => {
    if (statsRef.current) {
      const statElements = statsRef.current.querySelectorAll('.stat-value')
      statElements.forEach((el, index) => {
        gsap.from(el, {
          textContent: 0,
          duration: 2,
          delay: index * 0.2,
          ease: 'power2.out',
          snap: { textContent: 1 },
          onUpdate: function() {
            el.textContent = Math.ceil(this.targets()[0].textContent)
          }
        })
      })
    }
  }, [])

  const componentCards = [
    {
      name: 'AI Brain',
      status: healthData?.components?.ai_brain || 'unknown',
      icon: Brain,
      color: 'from-purple-500 to-pink-600',
      isActive: healthData?.components?.ai_brain === 'operational'
    },
    {
      name: 'Scanner',
      status: healthData?.components?.scanner || 'unknown',
      icon: Shield,
      color: 'from-cyan-500 to-blue-600',
      isActive: healthData?.components?.scanner === 'operational'
    },
    {
      name: 'Attack Simulator',
      status: healthData?.components?.attack_simulator || 'unknown',
      icon: AlertTriangle,
      color: 'from-orange-500 to-red-600',
      isActive: healthData?.components?.attack_simulator === 'operational'
    },
    {
      name: 'TTS Engine',
      status: healthData?.components?.tts || 'unknown',
      icon: Mic,
      color: 'from-green-500 to-emerald-600',
      isActive: healthData?.components?.tts === 'operational'
    }
  ]

  const statCards = [
    { label: 'Total Scans', value: stats.totalScans, icon: Activity, color: 'text-cyan-400', gradient: 'from-cyan-500 to-blue-600' },
    { label: 'Vulnerabilities', value: stats.vulnerabilitiesFound, icon: AlertTriangle, color: 'text-red-400', gradient: 'from-red-500 to-orange-600' },
    { label: 'Avg Risk Score', value: stats.avgRiskScore, icon: TrendingUp, color: 'text-yellow-400', gradient: 'from-yellow-500 to-orange-600' },
  ]

  // Mock data for chart
  const chartData = [
    { name: 'Mon', value: 30 },
    { name: 'Tue', value: 45 },
    { name: 'Wed', value: 28 },
    { name: 'Thu', value: 60 },
    { name: 'Fri', value: 42 },
    { name: 'Sat', value: 35 },
    { name: 'Sun', value: 50 },
  ]

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="space-y-6"
    >
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-4xl font-bold neon-text mb-2 animate-float">Dashboard</h1>
        <p className="text-gray-400">Monitor your security operations in real-time</p>
      </motion.div>

      {/* Stats Grid */}
      <div ref={statsRef} className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {statCards.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            whileHover={{ scale: 1.05, y: -5 }}
            className="cyber-card relative overflow-hidden group"
          >
            {/* Animated gradient background */}
            <div className={`absolute inset-0 bg-gradient-to-br ${stat.gradient} opacity-0 group-hover:opacity-10 transition-opacity duration-300`} />
            
            <div className="relative z-10 flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm mb-1">{stat.label}</p>
                <p className={`text-4xl font-bold ${stat.color} stat-value`}>
                  {stat.label === 'Avg Risk Score' ? `${stat.value}` : stat.value}
                </p>
                {stat.label === 'Avg Risk Score' && (
                  <span className="text-sm text-gray-500">/100</span>
                )}
              </div>
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
              >
                <stat.icon className={`w-16 h-16 ${stat.color} opacity-20`} />
              </motion.div>
            </div>

            {/* Pulse effect */}
            <motion.div
              className={`absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r ${stat.gradient}`}
              animate={{ scaleX: [0, 1, 0] }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
            />
          </motion.div>
        ))}
      </div>

      {/* Component Status */}
      <div>
        <motion.h2
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="text-2xl font-semibold mb-4 flex items-center"
        >
          <Zap className="w-6 h-6 mr-2 text-cyan-400 animate-pulse" />
          System Components
        </motion.h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {componentCards.map((component, index) => (
            <motion.div
              key={component.name}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.1 }}
            >
              <StatusWidget {...component} />
            </motion.div>
          ))}
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Vulnerability Trend */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="cyber-card"
        >
          <h3 className="text-xl font-semibold mb-4 flex items-center">
            <TrendingUp className="w-5 h-5 mr-2 text-cyan-400" />
            Vulnerability Trend
          </h3>
          <AnimatedChart data={chartData} type="area" color="#06b6d4" />
        </motion.div>

        {/* Risk Score History */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
          className="cyber-card"
        >
          <h3 className="text-xl font-semibold mb-4 flex items-center">
            <Activity className="w-5 h-5 mr-2 text-purple-400" />
            Risk Score History
          </h3>
          <AnimatedChart data={chartData} type="line" color="#a855f7" />
        </motion.div>
      </div>

      {/* Recent Activity */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="cyber-card"
      >
        <h2 className="text-xl font-semibold mb-4 flex items-center">
          <Activity className="w-5 h-5 mr-2 text-cyan-400 animate-pulse" />
          Recent Activity
        </h2>
        <div className="space-y-3">
          {[
            { text: 'System initialized', time: 'Just now', color: 'cyan' },
            { text: 'Backend health check passed', time: '2 min ago', color: 'green' },
            { text: 'All components operational', time: '5 min ago', color: 'blue' },
          ].map((item, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.6 + index * 0.1 }}
              whileHover={{ x: 5 }}
              className="flex items-center justify-between p-3 bg-gray-700/30 backdrop-blur-sm rounded-lg border border-gray-700 hover:border-cyan-500/50 transition-all"
            >
              <div className="flex items-center space-x-3">
                <div className={`w-2 h-2 bg-${item.color}-400 rounded-full animate-pulse-glow`} />
                <div>
                  <p className="text-sm text-gray-300">{item.text}</p>
                  <p className="text-xs text-gray-500">{item.time}</p>
                </div>
              </div>
              <motion.div
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 2, repeat: Infinity }}
                className={`w-8 h-8 rounded-full bg-${item.color}-500/10 flex items-center justify-center`}
              >
                <Activity className={`w-4 h-4 text-${item.color}-400`} />
              </motion.div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </motion.div>
  )
}

export default Dashboard
