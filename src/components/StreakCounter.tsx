import { useState } from 'react'
import { motion } from 'framer-motion'
import { FaFire, FaSnowflake } from 'react-icons/fa'

interface StreakCounterProps {
  currentStreak: number
  longestStreak: number
  canFreeze?: boolean
  onFreeze?: () => void
}

export default function StreakCounter({ 
  currentStreak, 
  longestStreak, 
  canFreeze = false,
  onFreeze 
}: StreakCounterProps) {
  const [isFreezing, setIsFreezing] = useState(false)

  const handleFreeze = async () => {
    if (!onFreeze) return
    
    setIsFreezing(true)
    try {
      await onFreeze()
    } finally {
      setIsFreezing(false)
    }
  }

  return (
    <div className="flex items-center gap-3">
      {/* Streak Display */}
      <motion.div
        initial={{ scale: 0.9 }}
        animate={{ scale: 1 }}
        className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-orange-500/20 to-red-500/20 rounded-lg border border-orange-500/30"
      >
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            rotate: [0, 5, -5, 0],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        >
          <FaFire className="text-orange-400 text-xl" />
        </motion.div>
        <div>
          <p className="text-white font-bold text-lg">{currentStreak}</p>
          <p className="text-gray-400 text-xs">day streak</p>
        </div>
      </motion.div>

      {/* Longest Streak */}
      {longestStreak > currentStreak && (
        <div className="text-gray-400 text-sm">
          Best: {longestStreak}
        </div>
      )}

      {/* Freeze Button */}
      {canFreeze && (
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleFreeze}
          disabled={isFreezing}
          className="flex items-center gap-2 px-3 py-2 bg-blue-500/20 hover:bg-blue-500/30 border border-blue-500/30 rounded-lg transition disabled:opacity-50"
        >
          <FaSnowflake className="text-blue-400" />
          <span className="text-white text-sm font-semibold">
            {isFreezing ? 'Freezing...' : 'Freeze (5 coins)'}
          </span>
        </motion.button>
      )}
    </div>
  )
}

