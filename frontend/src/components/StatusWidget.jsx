import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { motion } from 'framer-motion'

const StatusWidget = ({ icon: Icon, title, status, color, isActive = false }) => {
  const glowRef = useRef(null)
  const iconRef = useRef(null)

  useEffect(() => {
    if (isActive && glowRef.current) {
      gsap.to(glowRef.current, {
        scale: 1.2,
        opacity: 0.8,
        duration: 1,
        repeat: -1,
        yoyo: true,
        ease: 'power1.inOut'
      })
    }

    if (isActive && iconRef.current) {
      gsap.to(iconRef.current, {
        rotation: 360,
        duration: 3,
        repeat: -1,
        ease: 'none'
      })
    }

    return () => {
      if (glowRef.current) gsap.killTweensOf(glowRef.current)
      if (iconRef.current) gsap.killTweensOf(iconRef.current)
    }
  }, [isActive])

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ scale: 1.05, y: -5 }}
      className="cyber-card relative overflow-hidden"
    >
      {/* Scan line effect */}
      {isActive && <div className="scan-line" />}
      
      {/* Glow effect */}
      <div
        ref={glowRef}
        className="absolute inset-0 rounded-lg opacity-0"
        style={{
          background: `radial-gradient(circle at center, ${color}20, transparent 70%)`,
        }}
      />

      <div className="relative z-10 flex flex-col items-center text-center space-y-3">
        <div
          className={`w-16 h-16 rounded-full bg-gradient-to-br ${color} flex items-center justify-center relative`}
        >
          <div ref={iconRef}>
            <Icon className="w-8 h-8 text-white" />
          </div>
          {isActive && (
            <div className="absolute inset-0 rounded-full animate-pulse-glow" style={{ borderColor: color }} />
          )}
        </div>
        
        <div>
          <h3 className="font-semibold text-gray-200">{title}</h3>
          <div className="flex items-center justify-center space-x-2 mt-2">
            <div
              className={`w-2 h-2 rounded-full ${
                status === 'operational' ? 'bg-green-500' : 'bg-red-500'
              } ${isActive ? 'animate-pulse-glow' : 'animate-pulse'}`}
            />
            <span className="text-xs text-gray-400 capitalize">{status}</span>
          </div>
        </div>
      </div>
    </motion.div>
  )
}

export default StatusWidget
