import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { FaTrophy, FaFire } from 'react-icons/fa'
import { getGlobalLeaderboard, type LeaderboardEntry } from '../services/leaderboardService'

interface LeaderboardTableProps {
  entries?: LeaderboardEntry[]
  currentUserId?: string
  highlighted?: boolean
}

export default function LeaderboardTable({ entries: propEntries, currentUserId, highlighted = true }: LeaderboardTableProps) {
  const [entries, setEntries] = useState<LeaderboardEntry[]>(propEntries || [])
  const [loading, setLoading] = useState(!propEntries || propEntries.length === 0)

  useEffect(() => {
    if (!propEntries || propEntries.length === 0) {
      const fetchData = async () => {
        try {
          const result = await getGlobalLeaderboard(50)
          if (result.success && result.leaderboard && Array.isArray(result.leaderboard)) {
            // Skip first 3 as they're shown in Top3Cards
            setEntries(result.leaderboard.slice(3))
          } else {
            setEntries([])
          }
        } catch (error) {
          console.error('Error fetching leaderboard:', error)
          setEntries([])
        } finally {
          setLoading(false)
        }
      }
      fetchData()
    } else {
      setEntries(propEntries)
      setLoading(false)
    }
  }, [propEntries])

  if (loading) {
    return (
      <div className="bg-slate-800/60 border border-white/10 rounded-2xl p-6">
        <div className="text-center text-gray-400">Loading leaderboard...</div>
      </div>
    )
  }

  if (!entries || !Array.isArray(entries) || entries.length === 0) {
    return (
      <div className="bg-slate-800/60 border border-white/10 rounded-2xl p-6">
        <div className="text-center text-gray-400 py-8">No leaderboard data available yet.</div>
      </div>
    )
  }
  const getRankBadge = (rank: number) => {
    if (rank === 1) return '🥇'
    if (rank === 2) return '🥈'
    if (rank === 3) return '🥉'
    return rank
  }

  const getRankColor = (rank: number) => {
    if (rank === 1) return 'text-yellow-400'
    if (rank === 2) return 'text-gray-400'
    if (rank === 3) return 'text-orange-400'
    return 'text-gray-500'
  }

  return (
    <div className="bg-slate-800/60 border border-white/10 rounded-2xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-slate-700/50">
            <tr>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Rank</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">User</th>
              <th className="px-6 py-4 text-right text-sm font-semibold text-gray-300">Points</th>
              <th className="px-6 py-4 text-right text-sm font-semibold text-gray-300">Solved</th>
              <th className="px-6 py-4 text-right text-sm font-semibold text-gray-300">Accuracy</th>
              <th className="px-6 py-4 text-right text-sm font-semibold text-gray-300">Streak</th>
            </tr>
          </thead>
          <tbody>
            {entries?.map((entry, index) => {
              const isCurrentUser = currentUserId && entry.userId === currentUserId
              
              return (
                <motion.tr
                  key={entry.userId}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className={`transition ${
                    isCurrentUser && highlighted
                      ? 'bg-purple-500/20 border-l-4 border-purple-500'
                      : 'hover:bg-slate-700/30'
                  }`}
                >
                  {/* Rank */}
                  <td className="px-6 py-4">
                    <div className={`text-xl font-bold ${getRankColor(entry.rank)}`}>
                      {getRankBadge(entry.rank)}
                    </div>
                  </td>

                  {/* User */}
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      {/* Avatar */}
                      <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center overflow-hidden">
                        {entry.avatar ? (
                          <img src={entry.avatar} alt={entry.userName} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-white font-bold">
                            {entry.userName.charAt(0).toUpperCase()}
                          </div>
                        )}
                      </div>

                      {/* Name */}
                      <div>
                        <div className="text-white font-semibold">
                          {entry.userName}
                          {isCurrentUser && highlighted && (
                            <span className="ml-2 text-purple-400 text-sm">(You)</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Points */}
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <FaTrophy className="text-yellow-400" />
                      <span className="text-white font-semibold">{entry.points.toLocaleString()}</span>
                    </div>
                  </td>

                  {/* Questions Solved */}
                  <td className="px-6 py-4 text-right">
                    <span className="text-white">{entry.questionsSolved}</span>
                  </td>

                  {/* Accuracy */}
                  <td className="px-6 py-4 text-right">
                    <span className={`font-semibold ${
                      entry.averageAccuracy >= 80 ? 'text-green-400' :
                      entry.averageAccuracy >= 60 ? 'text-yellow-400' :
                      'text-red-400'
                    }`}>
                      {entry.averageAccuracy}%
                    </span>
                  </td>

                  {/* Streak */}
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <FaFire className="text-orange-400" />
                      <span className="text-white font-semibold">{entry.currentStreak}</span>
                    </div>
                  </td>
                </motion.tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

