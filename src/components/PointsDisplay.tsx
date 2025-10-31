import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FaCoins, FaTrophy } from 'react-icons/fa'

interface PointsDisplayProps {
  points: number
  coins: number
  showAnimation?: boolean
}

export default function PointsDisplay({ points, coins, showAnimation = true }: PointsDisplayProps) {
  const [displayPoints, setDisplayPoints] = useState(points)
  const [showGainAnimation, setShowGainAnimation] = useState(false)

  useEffect(() => {
    if (showAnimation && points > displayPoints) {
      // Show gain animation
      setShowGainAnimation(true)
      setTimeout(() => setShowGainAnimation(false), 2000)
    }
    
    // Animate points counting up
    const duration = 500
    const steps = 30
    const increment = (points - displayPoints) / steps
    const stepDuration = duration / steps
    
    let currentStep = 0
    const timer = setInterval(() => {
      currentStep++
      setDisplayPoints((prev) => {
        const next = prev + increment
        return next >= points ? points : next
      })
      
      if (currentStep >= steps) {
        clearInterval(timer)
      }
    }, stepDuration)
    
    return () => clearInterval(timer)
  }, [points, displayPoints, showAnimation])

  return (
    <div className="flex items-center gap-4">
      {/* Points */}
      <motion.div
        initial={{ scale: 0.9 }}
        animate={{ scale: 1 }}
        className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-500/20 to-blue-500/20 rounded-lg border border-purple-500/30"
      >
        <FaTrophy className="text-yellow-400" />
        <span className="text-white font-bold text-lg">
          {Math.floor(displayPoints)}
        </span>
        <span className="text-gray-400 text-sm">pts</span>
      </motion.div>

      {/* Coins */}
      <motion.div
        initial={{ scale: 0.9 }}
        animate={{ scale: 1 }}
        className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-yellow-500/20 to-orange-500/20 rounded-lg border border-yellow-500/30"
      >
        <FaCoins className="text-yellow-400" />
        <span className="text-white font-bold text-lg">{coins}</span>
        <span className="text-gray-400 text-sm">coins</span>
      </motion.div>

      {/* Gain Animation */}
      <AnimatePresence>
        {showGainAnimation && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-0 left-1/2 transform -translate-x-1/2"
          >
            <div className="text-green-400 font-bold text-xl drop-shadow-lg">
              +{points - displayPoints} points!
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

