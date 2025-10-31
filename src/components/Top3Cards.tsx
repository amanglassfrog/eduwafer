import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { FaTrophy, FaMedal, FaAward } from 'react-icons/fa'
import { getGlobalLeaderboard, type LeaderboardEntry } from '../services/leaderboardService'

interface Top3CardsProps {
  entries?: LeaderboardEntry[]
}

const medals = [
  { icon: FaTrophy, color: 'from-yellow-400 to-yellow-600', bgColor: 'bg-yellow-500/20', borderColor: 'border-yellow-500/50', text: '1st' },
  { icon: FaMedal, color: 'from-gray-300 to-gray-500', bgColor: 'bg-gray-500/20', borderColor: 'border-gray-500/50', text: '2nd' },
  { icon: FaAward, color: 'from-orange-400 to-orange-600', bgColor: 'bg-orange-500/20', borderColor: 'border-orange-500/50', text: '3rd' },
]

export default function Top3Cards({ entries: propEntries }: Top3CardsProps) {
  const [entries, setEntries] = useState<LeaderboardEntry[]>(propEntries || [])
  const [loading, setLoading] = useState(!propEntries || propEntries.length === 0)

  useEffect(() => {
    if (!propEntries || propEntries.length === 0) {
      const fetchData = async () => {
        try {
          const result = await getGlobalLeaderboard(3)
          if (result.success && result.leaderboard && Array.isArray(result.leaderboard)) {
            setEntries(result.leaderboard)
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
      <div className="flex items-end justify-center gap-4 mb-8">
        {[0, 1, 2].map((i) => (
          <div key={i} className="w-56 h-72 bg-white/5 rounded-2xl animate-pulse" />
        ))}
      </div>
    )
  }

  if (!entries || !Array.isArray(entries) || entries.length === 0) {
    return null
  }

  const top3 = entries.slice(0, 3)

  if (top3.length === 0) {
    return null
  }

  return (
    <div className="flex items-end justify-center gap-4 mb-8">
      {top3.map((entry, index) => {
        const medal = medals[index]
        const Icon = medal.icon

        return (
          <motion.div
            key={entry.userId}
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.2 }}
            className={`relative ${medal.bgColor} border-2 ${medal.borderColor} rounded-2xl p-6 ${
              index === 0 ? 'w-64 h-80' : 'w-56 h-72'
            } flex flex-col items-center justify-between`}
          >
            {/* Medal Icon */}
            <div className={`absolute -top-8 w-16 h-16 rounded-full bg-gradient-to-br ${medal.color} flex items-center justify-center shadow-lg`}>
              <Icon className="text-white text-2xl" />
            </div>

            {/* Rank */}
            <div className="mt-4 text-sm font-bold text-white">
              {medal.text} Place
            </div>

            {/* Avatar */}
            <div className="w-20 h-20 rounded-full bg-slate-700 flex items-center justify-center overflow-hidden mb-4">
              {entry.avatar ? (
                <img src={entry.avatar} alt={entry.userName} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-white text-2xl font-bold">
                  {entry.userName.charAt(0).toUpperCase()}
                </div>
              )}
            </div>

            {/* User Name */}
            <h3 className="text-xl font-bold text-white text-center mb-2">
              {entry.userName}
            </h3>

            {/* Stats */}
            <div className="w-full space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-400">Points</span>
                <span className="text-white font-semibold">{entry.points.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-400">Solved</span>
                <span className="text-white font-semibold">{entry.questionsSolved}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-400">Accuracy</span>
                <span className="text-white font-semibold">{entry.averageAccuracy}%</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-400">Streak</span>
                <span className="text-orange-400 font-semibold">{entry.currentStreak} 🔥</span>
              </div>
            </div>

            {/* Podium */}
            <div className={`absolute bottom-0 left-0 right-0 h-2 bg-gradient-to-r ${medal.color} rounded-b-2xl`} />
          </motion.div>
        )
      })}
    </div>
  )
}

