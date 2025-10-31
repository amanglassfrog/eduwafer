import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  FaTrophy,
  FaFire,
  FaChartLine,
  FaCrown,
  FaMedal,
  FaStar,
  FaAward,
  FaSpinner,
  FaArrowUp,
  FaRobot,
  FaCoins,
} from 'react-icons/fa'

interface LeaderboardEntry {
  userId: string
  name: string
  points: number
  streak: number
  level: number
  accuracy: number
  rank: number
  avatar?: string
  improvement?: number // Percentage improvement
}

interface UserStats {
  rank: number
  totalPoints: number
  streak: number
  level: number
  levelName: string
  progress: number
  coins: number
  nextTierPoints: number
  pointsNeeded: number
}

interface TopStreaker {
  userId: string
  name: string
  streak: number
  longestStreak: number
  avatar?: string
}

interface MostImproved {
  userId: string
  name: string
  improvement: number
  currentPoints: number
  previousPoints: number
  avatar?: string
}

export default function LeaderboardRewards() {
  const [loading, setLoading] = useState(true)
  const [userStats, setUserStats] = useState<UserStats | null>(null)
  const [topStreakers, setTopStreakers] = useState<TopStreaker[]>([])
  const [mostImproved, setMostImproved] = useState<MostImproved[]>([])
  const [consistencyLeaderboard, setConsistencyLeaderboard] = useState<LeaderboardEntry[]>([])
  const [aiMotivation, setAiMotivation] = useState<string>('')
  const [userId, setUserId] = useState<string>('')

  useEffect(() => {
    fetchUserId()
  }, [])

  useEffect(() => {
    if (userId) {
      fetchAllData()
      generateAIMotivation()
    }
  }, [userId])

  const fetchUserId = () => {
    try {
      const userData = localStorage.getItem('user')
      if (userData) {
        const user = JSON.parse(userData)
        setUserId(user._id || user.id)
      }
    } catch (error) {
      console.error('Error fetching user ID:', error)
    }
  }

  const fetchAllData = async () => {
    setLoading(true)
    try {
      await Promise.all([
        fetchUserStats(),
        fetchTopStreakers(),
        fetchMostImproved(),
        fetchConsistencyLeaderboard(),
      ])
    } catch (error) {
      console.error('Error fetching leaderboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchUserStats = async () => {
    try {
      const [statsResponse, pointsResponse] = await Promise.all([
        fetch(`/api/gamification/stats/${userId}`),
        fetch(`/api/leaderboard/rank/${userId}?type=consistency`),
      ])

      if (statsResponse.ok) {
        const statsData = await statsResponse.json()
        if (statsData.success && statsData.stats) {
          const stats = statsData.stats

          // Calculate next tier points
          const tierThresholds = [
            { name: 'Bronze', points: 0 },
            { name: 'Silver', points: 500 },
            { name: 'Gold', points: 1500 },
            { name: 'Platinum', points: 3500 },
            { name: 'Diamond', points: 7000 },
          ]

          let nextTier = tierThresholds.find((t) => stats.points < t.points) || tierThresholds[tierThresholds.length - 1]
          let pointsNeeded = nextTier.points - stats.points

          setUserStats({
            rank: statsData.rank || 0,
            totalPoints: stats.points || 0,
            streak: stats.streak?.currentStreak || 0,
            level: stats.level || 1,
            levelName: stats.levelName || 'Beginner',
            progress: stats.progress || 0,
            coins: stats.coins || 0,
            nextTierPoints: nextTier.points,
            pointsNeeded: pointsNeeded > 0 ? pointsNeeded : 0,
          })
        }
      }
    } catch (error) {
      console.error('Error fetching user stats:', error)
    }
  }

  const fetchTopStreakers = async () => {
    try {
      const response = await fetch('/api/leaderboard/streakers?limit=5')
      if (response.ok) {
        const data = await response.json()
        if (data.success) {
          setTopStreakers(data.streakers || [])
        } else {
          // Fallback: fetch from streak data
          const fallbackResponse = await fetch('/api/leaderboard?type=streak&limit=5')
          if (fallbackResponse.ok) {
            const fallbackData = await fallbackResponse.json()
            setTopStreakers(
              (fallbackData.leaderboard || []).map((entry: any) => ({
                userId: entry.userId,
                name: entry.name,
                streak: entry.streak || 0,
                longestStreak: entry.longestStreak || entry.streak || 0,
                avatar: entry.avatar,
              }))
            )
          }
        }
      }
    } catch (error) {
      console.error('Error fetching top streakers:', error)
    }
  }

  const fetchMostImproved = async () => {
    try {
      const response = await fetch('/api/leaderboard/most-improved?limit=5')
      if (response.ok) {
        const data = await response.json()
        if (data.success) {
          setMostImproved(data.improved || [])
        }
      }
    } catch (error) {
      console.error('Error fetching most improved:', error)
    }
  }

  const fetchConsistencyLeaderboard = async () => {
    try {
      const response = await fetch('/api/leaderboard?type=consistency&limit=20')
      if (response.ok) {
        const data = await response.json()
        if (data.success && data.leaderboard) {
          setConsistencyLeaderboard(data.leaderboard)
        }
      }
    } catch (error) {
      console.error('Error fetching consistency leaderboard:', error)
    }
  }

  const generateAIMotivation = async () => {
    try {
      if (!userStats) return

      const response = await fetch('/api/ai/motivational-nudge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          currentPoints: userStats.totalPoints,
          streak: userStats.streak,
          level: userStats.level,
          pointsNeeded: userStats.pointsNeeded,
          nextTierPoints: userStats.nextTierPoints,
          rank: userStats.rank,
        }),
      })

      if (response.ok) {
        const data = await response.json()
        setAiMotivation(data.message || '')
      }
    } catch (error) {
      console.error('Error generating AI motivation:', error)
    }
  }

  const getLevelBadge = (level: number) => {
    if (level >= 5) return { icon: FaCrown, color: 'text-yellow-500', name: 'Master' }
    if (level >= 4) return { icon: FaStar, color: 'text-purple-500', name: 'Expert' }
    if (level >= 3) return { icon: FaAward, color: 'text-blue-500', name: 'Scholar' }
    if (level >= 2) return { icon: FaMedal, color: 'text-green-500', name: 'Learner' }
    return { icon: FaMedal, color: 'text-gray-500', name: 'Beginner' }
  }

  const getTierColor = (points: number) => {
    if (points >= 7000) return 'from-purple-500 to-indigo-600'
    if (points >= 3500) return 'from-blue-500 to-cyan-600'
    if (points >= 1500) return 'from-yellow-500 to-orange-600'
    if (points >= 500) return 'from-gray-400 to-gray-600'
    return 'from-amber-600 to-orange-700'
  }

  const getTierName = (points: number) => {
    if (points >= 7000) return 'Diamond'
    if (points >= 3500) return 'Platinum'
    if (points >= 1500) return 'Gold'
    if (points >= 500) return 'Silver'
    return 'Bronze'
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <FaSpinner className="animate-spin text-4xl text-blue-600" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Leaderboard & Rewards</h2>
        <p className="text-gray-600">Ranked by consistency, streaks, and overall improvement</p>
      </div>

      {/* User Stats Card */}
      {userStats && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className={`bg-gradient-to-r ${getTierColor(userStats.totalPoints)} rounded-lg p-6 text-white`}
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <FaTrophy className="text-xl" />
                <h3 className="text-xl font-bold">Your Stats</h3>
              </div>
              <p className="text-white/80 text-sm">Rank #{userStats.rank} • {getTierName(userStats.totalPoints)} Tier</p>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold">{userStats.totalPoints.toLocaleString()}</div>
              <div className="text-sm text-white/80">XP Points</div>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-4 mb-4">
            <div className="bg-white/20 rounded-lg p-4 backdrop-blur">
              <div className="flex items-center gap-2 mb-1">
                <FaFire className="text-orange-300" />
                <span className="text-sm font-semibold">Streak</span>
              </div>
              <div className="text-2xl font-bold">{userStats.streak} days</div>
            </div>
            <div className="bg-white/20 rounded-lg p-4 backdrop-blur">
              <div className="flex items-center gap-2 mb-1">
                <FaCoins className="text-yellow-300" />
                <span className="text-sm font-semibold">Coins</span>
              </div>
              <div className="text-2xl font-bold">{userStats.coins}</div>
            </div>
            <div className="bg-white/20 rounded-lg p-4 backdrop-blur">
              <div className="flex items-center gap-2 mb-1">
                <FaCrown className="text-yellow-300" />
                <span className="text-sm font-semibold">Level</span>
              </div>
              <div className="text-2xl font-bold">{userStats.level}</div>
            </div>
          </div>

          {/* Progress to Next Tier */}
          {userStats.pointsNeeded > 0 && (
            <div className="bg-white/20 rounded-lg p-4 backdrop-blur">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-semibold">Progress to {getTierName(userStats.nextTierPoints)} Tier</span>
                <span className="text-sm">{userStats.pointsNeeded} XP needed</span>
              </div>
              <div className="w-full bg-white/30 rounded-full h-3">
                <div
                  className="bg-white rounded-full h-3 transition-all duration-500"
                  style={{
                    width: `${Math.min(100, ((userStats.totalPoints % userStats.nextTierPoints) / userStats.pointsNeeded) * 100)}%`,
                  }}
                />
              </div>
            </div>
          )}

          {/* AI Motivation */}
          {aiMotivation && (
            <div className="mt-4 bg-white/20 rounded-lg p-4 backdrop-blur border border-white/30">
              <div className="flex items-start gap-2">
                <FaRobot className="text-white mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm font-semibold mb-1">AI Suggestion</p>
                  <p className="text-sm text-white/90">{aiMotivation}</p>
                </div>
              </div>
            </div>
          )}
        </motion.div>
      )}

      {/* Top Cards */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Top 5 Streakers */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white border border-gray-200 rounded-lg p-6"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-gradient-to-r from-orange-500 to-red-500 flex items-center justify-center">
              <FaFire className="text-white" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-900">Top 5 Streakers</h3>
              <p className="text-sm text-gray-600">Longest active streaks</p>
            </div>
          </div>
          {topStreakers.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <FaFire className="text-4xl mx-auto mb-2 opacity-50" />
              <p>No streak data available yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {topStreakers.map((streaker, index) => (
                <div
                  key={streaker.userId}
                  className="flex items-center gap-4 p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition"
                >
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-r from-orange-500 to-red-500 flex items-center justify-center text-white font-bold text-sm">
                    {index + 1}
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-gray-900">{streaker.name}</p>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <FaFire className="text-orange-500" />
                      <span>{streaker.streak} day streak</span>
                    </div>
                  </div>
                  {streaker.userId === userId && (
                    <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs font-semibold">You</span>
                  )}
                </div>
              ))}
            </div>
          )}
        </motion.div>

        {/* Most Improved Students */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white border border-gray-200 rounded-lg p-6"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-gradient-to-r from-green-500 to-emerald-500 flex items-center justify-center">
              <FaChartLine className="text-white" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-900">Most Improved</h3>
              <p className="text-sm text-gray-600">Biggest progress this week</p>
            </div>
          </div>
          {mostImproved.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <FaChartLine className="text-4xl mx-auto mb-2 opacity-50" />
              <p>No improvement data available yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {mostImproved.map((student, index) => (
                <div
                  key={student.userId}
                  className="flex items-center gap-4 p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition"
                >
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-r from-green-500 to-emerald-500 flex items-center justify-center text-white font-bold text-sm">
                    {index + 1}
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-gray-900">{student.name}</p>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <FaArrowUp className="text-green-500" />
                      <span>+{student.improvement}% improvement</span>
                    </div>
                  </div>
                  {student.userId === userId && (
                    <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs font-semibold">You</span>
                  )}
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>

      {/* Consistency Leaderboard */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white border border-gray-200 rounded-lg p-6"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 flex items-center justify-center">
              <FaTrophy className="text-white" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-900">Consistency Leaderboard</h3>
              <p className="text-sm text-gray-600">Ranked by consistency, not just marks</p>
            </div>
          </div>
        </div>

        {consistencyLeaderboard.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <FaTrophy className="text-4xl mx-auto mb-2 opacity-50" />
            <p>No leaderboard data available yet</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Rank</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Student</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">XP Points</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Streak</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Level</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Accuracy</th>
                </tr>
              </thead>
              <tbody>
                {consistencyLeaderboard.map((entry, index) => {
                  const BadgeIcon = getLevelBadge(entry.level).icon
                  const isCurrentUser = entry.userId === userId

                  return (
                    <motion.tr
                      key={entry.userId}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className={`border-b border-gray-100 hover:bg-gray-50 transition ${
                        isCurrentUser ? 'bg-blue-50 border-blue-200' : ''
                      }`}
                    >
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-2">
                          {index < 3 ? (
                            <div
                              className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-white ${
                                index === 0
                                  ? 'bg-gradient-to-r from-yellow-400 to-yellow-600'
                                  : index === 1
                                  ? 'bg-gradient-to-r from-gray-400 to-gray-600'
                                  : 'bg-gradient-to-r from-orange-400 to-orange-600'
                              }`}
                            >
                              {index === 0 ? <FaCrown /> : index === 1 ? <FaMedal /> : <FaAward />}
                            </div>
                          ) : (
                            <span className="text-gray-600 font-semibold">#{entry.rank}</span>
                          )}
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 flex items-center justify-center text-white font-semibold">
                            {entry.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-semibold text-gray-900">{entry.name}</p>
                            {isCurrentUser && (
                              <span className="text-xs text-blue-600 font-semibold">You</span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-2">
                          <FaCoins className="text-yellow-500" />
                          <span className="font-semibold text-gray-900">{entry.points.toLocaleString()}</span>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-2">
                          <FaFire className="text-orange-500" />
                          <span className="font-semibold text-gray-900">{entry.streak} days</span>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-2">
                          <BadgeIcon className={getLevelBadge(entry.level).color} />
                          <span className="text-sm text-gray-700">{getLevelBadge(entry.level).name}</span>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <span className="font-semibold text-gray-900">{entry.accuracy}%</span>
                      </td>
                    </motion.tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </motion.div>
    </div>
  )
}

