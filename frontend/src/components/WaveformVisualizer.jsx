import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'

const WaveformVisualizer = ({ isPlaying = false, barCount = 40 }) => {
  const containerRef = useRef(null)

  useEffect(() => {
    if (!containerRef.current) return

    const bars = containerRef.current.querySelectorAll('.waveform-bar')
    
    if (isPlaying) {
      bars.forEach((bar, index) => {
        gsap.to(bar, {
          scaleY: () => 0.3 + Math.random() * 0.7,
          duration: 0.3 + Math.random() * 0.3,
          repeat: -1,
          yoyo: true,
          ease: 'power1.inOut',
          delay: index * 0.02
        })
      })
    } else {
      gsap.to(bars, {
        scaleY: 0.2,
        duration: 0.3
      })
    }

    return () => {
      gsap.killTweensOf(bars)
    }
  }, [isPlaying])

  return (
    <div ref={containerRef} className="flex items-center justify-center space-x-1 h-16">
      {Array.from({ length: barCount }).map((_, i) => (
        <div
          key={i}
          className="waveform-bar w-1 h-full bg-gradient-to-t from-cyan-500 to-blue-500 rounded-full origin-bottom"
          style={{ transform: 'scaleY(0.2)' }}
        />
      ))}
    </div>
  )
}

export default WaveformVisualizer
