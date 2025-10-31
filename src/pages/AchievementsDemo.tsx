import { useState } from 'react'
import { motion } from 'framer-motion'
import { FaTrophy, FaMedal } from 'react-icons/fa'
import AchievementShowcase from '../components/AchievementShowcase'
import AchievementNotification from '../components/AchievementNotification'
import { useAchievements } from '../hooks/useAchievements'
import { initializeAchievements } from '../services/achievementService'

export default function AchievementsDemo() {
  const userId = '507f1f77bcf86cd799439013'
  const { loading, error, achievements, newAchievement, checkForAchievements, dismissAchievement } = useAchievements(userId)
  const [initializing, setInitializing] = useState(false)

  const handleInitialize = async () => {
    setInitializing(true)
    try {
      await initializeAchievements()
      alert('Achievements initialized!')
    } catch (err) {
      alert('Failed to initialize achievements')
    } finally {
      setInitializing(false)
    }
  }

  const handleTriggerAchievement = async (action: string) => {
    await checkForAchievements(action, {})
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6">
      <div className="max-w-7xl mx-auto">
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
          <h1 className="text-4xl font-bold text-white mb-2">Achievements & Badges</h1>
          <p className="text-gray-400 text-lg">
            Earn badges by completing challenges and reaching milestones
          </p>
        </motion.div>

        {/* Initialize Button */}
        <div className="mb-6 flex justify-center">
          <button
            onClick={handleInitialize}
            disabled={initializing}
            className="px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:shadow-lg transition disabled:opacity-50"
          >
            {initializing ? 'Initializing...' : 'Initialize Achievements'}
          </button>
        </div>

        {/* Stats Overview */}
        {achievements.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid md:grid-cols-3 gap-6 mb-8"
          >
            <div className="bg-slate-800/60 border border-white/10 rounded-xl p-6 text-center">
              <p className="text-gray-400 text-sm mb-2">Total Achievements</p>
              <p className="text-3xl font-bold text-white">{achievements.length}</p>
            </div>
            <div className="bg-slate-800/60 border border-white/10 rounded-xl p-6 text-center">
              <p className="text-gray-400 text-sm mb-2">Earned</p>
              <p className="text-3xl font-bold text-green-400">
                {achievements.filter(a => a.earned).length}
              </p>
            </div>
            <div className="bg-slate-800/60 border border-white/10 rounded-xl p-6 text-center">
              <p className="text-gray-400 text-sm mb-2">Completion</p>
              <p className="text-3xl font-bold text-yellow-400">
                {Math.round((achievements.filter(a => a.earned).length / achievements.length) * 100)}%
              </p>
            </div>
          </motion.div>
        )}

        {/* Test Triggers */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-slate-800/60 border border-white/10 rounded-xl p-6 mb-8"
        >
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <FaMedal className="text-yellow-400" />
            Test Achievement Triggers
          </h2>
          <div className="grid md:grid-cols-3 gap-3">
            <button
              onClick={() => handleTriggerAchievement('question_answered')}
              className="px-4 py-2 bg-blue-500/20 hover:bg-blue-500/30 border border-blue-500/30 rounded-lg text-white transition"
            >
              Answer Question
            </button>
            <button
              onClick={() => handleTriggerAchievement('chapter_completed')}
              className="px-4 py-2 bg-green-500/20 hover:bg-green-500/30 border border-green-500/30 rounded-lg text-white transition"
            >
              Complete Chapter
            </button>
            <button
              onClick={() => handleTriggerAchievement('streak_updated')}
              className="px-4 py-2 bg-orange-500/20 hover:bg-orange-500/30 border border-orange-500/30 rounded-lg text-white transition"
            >
              Update Streak
            </button>
          </div>
        </motion.div>

        {/* Achievements Showcase */}
        {loading ? (
          <div className="text-center text-white">Loading achievements...</div>
        ) : error ? (
          <div className="text-center text-red-400">Error: {error}</div>
        ) : achievements.length > 0 ? (
          <AchievementShowcase achievements={achievements} />
        ) : (
          <div className="text-center text-gray-400">
            No achievements available. Please initialize achievements first.
          </div>
        )}

        {/* Achievement Notification */}
        {newAchievement && (
          <AchievementNotification
            achievement={newAchievement}
            isVisible={true}
            onClose={dismissAchievement}
          />
        )}
      </div>
    </div>
  )
}

