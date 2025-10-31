import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { FaFire, FaTrophy, FaCalendarAlt } from 'react-icons/fa'
import DailyChallenge from '../components/DailyChallenge'
import ChallengeHistory from '../components/ChallengeHistory'
import { getTodayChallenge, getChallengeHistory, getChallengeStreak, completeChallenge } from '../services/challengeService'

export default function Challenges() {
  const userId = '507f1f77bcf86cd799439013' // Demo user ID
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [challenge, setChallenge] = useState<any>(null)
  const [history, setHistory] = useState<any[]>([])
  const [streak, setStreak] = useState<any>(null)
  const [showHistory, setShowHistory] = useState(false)

  const fetchChallenge = async () => {
    setLoading(true)
    setError(null)

    try {
      const result = await getTodayChallenge()

      if (result.success && result.challenge) {
        setChallenge(result.challenge)
      } else {
        setError(result.error || 'No challenge available')
      }
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const fetchHistory = async () => {
    try {
      const result = await getChallengeHistory(userId, 30)
      if (result.success && result.history) {
        setHistory(result.history)
      }
    } catch (err) {
      console.error('Error fetching history:', err)
    }
  }

  const fetchStreak = async () => {
    try {
      const result = await getChallengeStreak(userId)
      if (result.success) {
        setStreak(result)
      }
    } catch (err) {
      console.error('Error fetching streak:', err)
    }
  }

  useEffect(() => {
    fetchChallenge()
    fetchHistory()
    fetchStreak()
  }, [])

  const handleComplete = async () => {
    if (challenge) {
      // Complete challenge
      const result = await completeChallenge(userId, challenge._id)
      
      if (result.success) {
        // Refresh data
        await fetchChallenge()
        await fetchHistory()
        await fetchStreak()
      }
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center">
              <FaFire className="text-white text-2xl" />
            </div>
          </div>
          <h1 className="text-4xl font-bold text-white mb-2">Daily Challenges</h1>
          <p className="text-gray-400 text-lg">
            Complete daily challenges to earn points and maintain your streak!
          </p>
        </motion.div>

        {/* Streak Display */}
        {streak && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gradient-to-r from-orange-500/20 to-red-500/20 border border-orange-500/30 rounded-xl p-6 mb-6"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-white font-semibold mb-2">Challenge Streak</h3>
                <div className="flex items-center gap-2">
                  <FaFire className="text-orange-400 text-2xl" />
                  <span className="text-3xl font-bold text-orange-400">{streak.streak || 0}</span>
                  <span className="text-gray-400">days</span>
                </div>
              </div>
              {streak.streak >= 7 && (
                <div className="text-right">
                  <p className="text-yellow-400 font-semibold">7-Day Bonus Unlocked!</p>
                  <p className="text-gray-400 text-sm">+100 bonus points</p>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* History Toggle */}
        <div className="flex justify-end mb-6">
          <button
            onClick={() => setShowHistory(!showHistory)}
            className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-white transition"
          >
            <FaCalendarAlt />
            {showHistory ? 'Hide' : 'Show'} History
          </button>
        </div>

        {/* Challenge History */}
        {showHistory && history.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <ChallengeHistory history={history} />
          </motion.div>
        )}

        {/* Daily Challenge */}
        {loading ? (
          <div className="text-center text-white">Loading challenge...</div>
        ) : error ? (
          <div className="text-center text-red-400">Error: {error}</div>
        ) : challenge ? (
          <DailyChallenge challenge={challenge} userId={userId} onComplete={handleComplete} />
        ) : (
          <div className="text-center text-gray-400 py-12">
            No challenge available. Please try again later.
          </div>
        )}
      </div>
    </div>
  )
}

