import { motion } from 'framer-motion'
import { FaCheckCircle, FaTimes, FaTrophy } from 'react-icons/fa'

interface ChallengeHistoryProps {
  history: Array<{
    date: string
    pointsReward: number
    completed: boolean
    accuracy?: number
    pointsEarned?: number
  }>
}

export default function ChallengeHistory({ history }: ChallengeHistoryProps) {
  const completedCount = history.filter(h => h.completed).length
  const totalRewards = history.filter(h => h.completed).reduce((sum, h) => sum + (h.pointsEarned || 0), 0)
  const completionRate = history.length > 0 ? Math.round((completedCount / history.length) * 100) : 0

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid md:grid-cols-3 gap-4">
        <div className="bg-slate-800/60 border border-white/10 rounded-xl p-6 text-center">
          <p className="text-gray-400 text-sm mb-2">Completed</p>
          <p className="text-3xl font-bold text-green-400">{completedCount}</p>
        </div>
        <div className="bg-slate-800/60 border border-white/10 rounded-xl p-6 text-center">
          <p className="text-gray-400 text-sm mb-2">Completion Rate</p>
          <p className="text-3xl font-bold text-blue-400">{completionRate}%</p>
        </div>
        <div className="bg-slate-800/60 border border-white/10 rounded-xl p-6 text-center">
          <p className="text-gray-400 text-sm mb-2">Total Rewards</p>
          <p className="text-3xl font-bold text-yellow-400">{totalRewards}</p>
        </div>
      </div>

      {/* Calendar View */}
      <div className="bg-slate-800/60 border border-white/10 rounded-2xl p-6">
        <h3 className="text-xl font-bold text-white mb-4">Challenge History</h3>
        <div className="grid grid-cols-7 gap-2">
          {history.map((item, index) => {
            const date = new Date(item.date)
            const day = date.getDate()
            const isToday = new Date().toDateString() === date.toDateString()

            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.05 }}
                className={`aspect-square rounded-lg flex flex-col items-center justify-center p-2 transition ${
                  item.completed
                    ? 'bg-green-500/20 border-2 border-green-500/50'
                    : 'bg-slate-700/50 border-2 border-transparent'
                } ${isToday ? 'ring-2 ring-purple-500' : ''}`}
              >
                <div className="text-xs text-gray-400 mb-1">{day}</div>
                {item.completed ? (
                  <FaCheckCircle className="text-green-400 text-sm" />
                ) : (
                  <FaTimes className="text-gray-500 text-sm" />
                )}
                {item.pointsEarned && (
                  <div className="text-xs text-yellow-400 mt-1 flex items-center gap-1">
                    <FaTrophy className="text-xs" />
                    {item.pointsEarned}
                  </div>
                )}
              </motion.div>
            )
          })}
        </div>
      </div>

      {/* List View */}
      <div className="bg-slate-800/60 border border-white/10 rounded-2xl p-6">
        <h3 className="text-xl font-bold text-white mb-4">Recent Challenges</h3>
        <div className="space-y-3">
          {history.slice(0, 10).map((item, index) => {
            const date = new Date(item.date)
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className={`flex items-center justify-between p-4 rounded-lg ${
                  item.completed ? 'bg-green-500/10' : 'bg-slate-700/50'
                }`}
              >
                <div className="flex items-center gap-3">
                  {item.completed ? (
                    <FaCheckCircle className="text-green-400" />
                  ) : (
                    <FaTimes className="text-gray-500" />
                  )}
                  <div>
                    <p className="text-white font-semibold">
                      {date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                    </p>
                    {item.completed && item.accuracy && (
                      <p className="text-gray-400 text-sm">
                        Accuracy: {item.accuracy.toFixed(1)}%
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {item.completed && item.pointsEarned && (
                    <div className="flex items-center gap-1 text-yellow-400">
                      <FaTrophy />
                      <span className="font-semibold">{item.pointsEarned}</span>
                    </div>
                  )}
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

