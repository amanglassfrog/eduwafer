import { useState } from 'react'
import { motion } from 'framer-motion'
import { FaTrophy, FaFire, FaCoins, FaMedal } from 'react-icons/fa'
import PointsDisplay from '../components/PointsDisplay'
import LevelBadge from '../components/LevelBadge'
import StreakCounter from '../components/StreakCounter'
import { useGamification } from '../hooks/useGamification'

export default function GamificationDemo() {
  // Demo user ID
  const userId = '507f1f77bcf86cd799439013'
  
  const {
    loading,
    error,
    stats,
    awardPointsToUser,
    trackUserStreak,
    freezeUserStreak,
  } = useGamification(userId)

  const [showGainAnimation, setShowGainAnimation] = useState(false)

  const handleCorrectAnswer = async (difficulty: 'easy' | 'medium' | 'hard') => {
    const points = difficulty === 'easy' ? 10 : difficulty === 'medium' ? 15 : 20
    await awardPointsToUser(`Correct ${difficulty} answer`, points)
    setShowGainAnimation(true)
    setTimeout(() => setShowGainAnimation(false), 2000)
  }

  const handleTrackStreak = async () => {
    await trackUserStreak(15, 5)
  }

  const handleFreezeStreak = async () => {
    await freezeUserStreak()
  }

  if (loading && !stats) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading gamification stats...</div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
        <div className="text-red-400 text-xl">Error: {error}</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-yellow-500 to-orange-500 flex items-center justify-center">
              <FaTrophy className="text-white text-2xl" />
            </div>
          </div>
          <h1 className="text-4xl font-bold text-white mb-2">Gamification System</h1>
          <p className="text-gray-400 text-lg">
            Earn points, level up, and maintain your streak!
          </p>
        </motion.div>

        {/* Stats Display */}
        {stats && (
          <div className="grid md:grid-cols-3 gap-6 mb-8">
            {/* Points & Coins */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-slate-800/60 border border-white/10 rounded-2xl p-6"
            >
              <h3 className="text-gray-400 text-sm mb-4">Points & Coins</h3>
              <PointsDisplay points={stats.points} coins={stats.coins} />
            </motion.div>

            {/* Level Badge */}
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-slate-800/60 border border-white/10 rounded-2xl p-6 flex items-center justify-center"
            >
              <LevelBadge
                level={stats.level}
                levelName={stats.levelName}
                progress={stats.progress}
              />
            </motion.div>

            {/* Streak Counter */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-slate-800/60 border border-white/10 rounded-2xl p-6"
            >
              <h3 className="text-gray-400 text-sm mb-4">Daily Streak</h3>
              <StreakCounter
                currentStreak={stats.streak}
                longestStreak={stats.longestStreak}
                canFreeze={stats.coins >= 5}
                onFreeze={handleFreezeStreak}
              />
            </motion.div>
          </div>
        )}

        {/* Point Earning Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-slate-800/60 border border-white/10 rounded-2xl p-8 mb-6"
        >
          <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
            <FaMedal className="text-yellow-400" />
            Point Earning Actions
          </h2>

          <div className="grid md:grid-cols-2 gap-4">
            <button
              onClick={() => handleCorrectAnswer('easy')}
              className="p-4 bg-green-500/20 hover:bg-green-500/30 border border-green-500/30 rounded-lg transition text-left"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-white font-semibold">Correct Easy Answer</span>
                <span className="text-green-400 font-bold">+10 pts</span>
              </div>
              <p className="text-gray-400 text-sm">Base points × 1x multiplier</p>
            </button>

            <button
              onClick={() => handleCorrectAnswer('medium')}
              className="p-4 bg-yellow-500/20 hover:bg-yellow-500/30 border border-yellow-500/30 rounded-lg transition text-left"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-white font-semibold">Correct Medium Answer</span>
                <span className="text-yellow-400 font-bold">+15 pts</span>
              </div>
              <p className="text-gray-400 text-sm">Base points × 1.5x multiplier</p>
            </button>

            <button
              onClick={() => handleCorrectAnswer('hard')}
              className="p-4 bg-red-500/20 hover:bg-red-500/30 border border-red-500/30 rounded-lg transition text-left"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-white font-semibold">Correct Hard Answer</span>
                <span className="text-red-400 font-bold">+20 pts</span>
              </div>
              <p className="text-gray-400 text-sm">Base points × 2x multiplier</p>
            </button>

            <button
              onClick={handleTrackStreak}
              className="p-4 bg-orange-500/20 hover:bg-orange-500/30 border border-orange-500/30 rounded-lg transition text-left"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-white font-semibold">Complete Daily Activity</span>
                <span className="text-orange-400 font-bold">+5 pts</span>
              </div>
              <p className="text-gray-400 text-sm">Answer ≥5 questions or study ≥15 min</p>
            </button>
          </div>
        </motion.div>

        {/* Level System Info */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-slate-800/60 border border-white/10 rounded-2xl p-8"
        >
          <h2 className="text-2xl font-bold text-white mb-6">Level System</h2>

          <div className="space-y-3">
            {[
              { level: 1, name: 'Beginner', range: '0-500', icon: FaMedal, color: 'text-gray-400' },
              { level: 2, name: 'Learner', range: '501-1500', icon: FaTrophy, color: 'text-blue-400' },
              { level: 3, name: 'Scholar', range: '1501-3500', icon: FaTrophy, color: 'text-purple-400' },
              { level: 4, name: 'Expert', range: '3501-7000', icon: FaTrophy, color: 'text-yellow-400' },
              { level: 5, name: 'Master', range: '7000+', icon: FaTrophy, color: 'text-yellow-300' },
            ].map((level) => (
              <div
                key={level.level}
                className="flex items-center gap-4 p-4 bg-slate-700/50 rounded-lg"
              >
                <level.icon className={`text-2xl ${level.color}`} />
                <div className="flex-1">
                  <p className="text-white font-semibold">Level {level.level}: {level.name}</p>
                  <p className="text-gray-400 text-sm">{level.range} points</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  )
}

