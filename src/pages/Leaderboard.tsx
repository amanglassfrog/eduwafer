import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { FaTrophy, FaUsers, FaChartLine, FaCrown, FaFire } from 'react-icons/fa'
import Top3Cards from '../components/Top3Cards'
import LeaderboardTable from '../components/LeaderboardTable'
import { getLeaderboard, getUserRank, type LeaderboardEntry } from '../services/leaderboardService'

export default function Leaderboard() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([])
  const [selectedType, setSelectedType] = useState<'global' | 'class' | 'subject' | 'school' | 'friends'>('global')
  const [userRank, setUserRank] = useState<any>(null)
  const [selectedClass, setSelectedClass] = useState('10')
  const [selectedSubject, setSelectedSubject] = useState('')

  const userId = '507f1f77bcf86cd799439013' // Demo user ID

  const fetchLeaderboard = async () => {
    setLoading(true)
    setError(null)

    try {
      const options: any = { type: selectedType }
      
      if (selectedType === 'class') {
        options.class = selectedClass
      }
      if (selectedType === 'subject' && selectedSubject) {
        options.subjectId = selectedSubject
      }

      const result = await getLeaderboard(options)

      if (result.success && result.leaderboard) {
        setLeaderboard(result.leaderboard)
      } else {
        setError(result.error || 'Failed to fetch leaderboard')
      }
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const fetchUserRank = async () => {
    try {
      const result = await getUserRank(userId, selectedType)
      if (result.success) {
        setUserRank(result)
      }
    } catch (err) {
      console.error('Error fetching user rank:', err)
    }
  }

  useEffect(() => {
    fetchLeaderboard()
    fetchUserRank()
  }, [selectedType, selectedClass, selectedSubject])

  const top3 = leaderboard.slice(0, 3)
  const rest = leaderboard.slice(3)

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-yellow-500 to-orange-500 flex items-center justify-center">
              <FaTrophy className="text-white text-2xl" />
            </div>
          </div>
          <h1 className="text-4xl font-bold text-white mb-2">Leaderboard</h1>
          <p className="text-gray-400 text-lg">
            See how you rank against other students
          </p>
        </motion.div>

        {/* User Rank Card */}
        {userRank && userRank.rank && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gradient-to-r from-purple-500/20 to-blue-500/20 border border-purple-500/30 rounded-xl p-6 mb-8"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-white font-semibold mb-2">Your Rank</h3>
                <div className="flex items-center gap-4">
                  <div className="text-4xl font-bold text-purple-400">
                    #{userRank.rank}
                  </div>
                  <div className="text-gray-400">
                    out of {userRank.totalUsers} students
                  </div>
                </div>
              </div>
              {userRank.stats && (
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center">
                    <div className="text-gray-400 text-sm">Points</div>
                    <div className="text-white font-semibold">{userRank.stats.points}</div>
                  </div>
                  <div className="text-center">
                    <div className="text-gray-400 text-sm">Accuracy</div>
                    <div className="text-white font-semibold">{userRank.stats.averageAccuracy}%</div>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* Filter Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-wrap gap-3 mb-6"
        >
          {[
            { type: 'global', label: 'Global', icon: FaUsers },
            { type: 'class', label: 'Class', icon: FaChartLine },
            { type: 'subject', label: 'Subject', icon: FaCrown },
            { type: 'school', label: 'School', icon: FaTrophy },
            { type: 'friends', label: 'Friends', icon: FaFire },
          ].map((tab) => {
            const Icon = tab.icon
            return (
              <button
                key={tab.type}
                onClick={() => setSelectedType(tab.type as any)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition ${
                  selectedType === tab.type
                    ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white'
                    : 'bg-slate-800 text-gray-400 hover:bg-slate-700'
                }`}
              >
                <Icon />
                {tab.label}
              </button>
            )
          })}
        </motion.div>

        {/* Class Selection */}
        {selectedType === 'class' && (
          <div className="mb-6">
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="px-4 py-2 bg-slate-800 border border-slate-600 text-white rounded-lg"
            >
              <option value="10">Class 10</option>
              <option value="12">Class 12</option>
            </select>
          </div>
        )}

        {/* Subject Selection */}
        {selectedType === 'subject' && (
          <div className="mb-6">
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="px-4 py-2 bg-slate-800 border border-slate-600 text-white rounded-lg"
            >
              <option value="">Select Subject</option>
              <option value="math">Mathematics</option>
              <option value="physics">Physics</option>
              <option value="chemistry">Chemistry</option>
            </select>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="text-center text-white">Loading leaderboard...</div>
        )}

        {/* Error State */}
        {error && (
          <div className="text-center text-red-400">Error: {error}</div>
        )}

        {/* Top 3 Cards */}
        {!loading && !error && top3.length > 0 && (
          <Top3Cards entries={top3} />
        )}

        {/* Leaderboard Table */}
        {!loading && !error && rest.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h2 className="text-2xl font-bold text-white mb-4">Rankings</h2>
            <LeaderboardTable entries={rest} currentUserId={userId} />
          </motion.div>
        )}

        {/* Empty State */}
        {!loading && !error && leaderboard.length === 0 && (
          <div className="text-center text-gray-400 py-12">
            No leaderboard data available yet.
          </div>
        )}
      </div>
    </div>
  )
}

