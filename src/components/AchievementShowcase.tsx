import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  FaCertificate, 
  FaTrophy, 
  FaGraduationCap, 
  FaFire, 
  FaCrown, 
  FaStar, 
  FaBolt,
  FaHandsHelping,
  FaComments,
  FaCat,
  FaFileAlt,
  FaLock
} from 'react-icons/fa'
import { getUserAchievements } from '../services/achievementService'

interface Achievement {
  _id: string
  name: string
  description: string
  badgeIcon: string
  category: 'learning' | 'consistency' | 'performance' | 'social' | 'exploration'
  rarity: 'common' | 'rare' | 'epic' | 'legendary'
  pointsReward: number
  earned: boolean
  progress: number
  target: number
  earnedAt?: Date
}

interface AchievementShowcaseProps {
  achievements?: Achievement[]
  userId?: string
}

const iconMap: Record<string, any> = {
  FaCertificate,
  FaTrophy,
  FaGraduationCap,
  FaFire,
  FaCrown,
  FaStar,
  FaBolt,
  FaHandsHelping,
  FaComments,
  FaCat,
  FaFileAlt,
}

const categoryColors = {
  learning: 'from-blue-500 to-cyan-500',
  consistency: 'from-orange-500 to-red-500',
  performance: 'from-purple-500 to-pink-500',
  social: 'from-green-500 to-emerald-500',
  exploration: 'from-yellow-500 to-orange-500',
}

const rarityColors = {
  common: 'border-gray-400 bg-gray-900/50',
  rare: 'border-blue-400 bg-blue-900/50',
  epic: 'border-purple-400 bg-purple-900/50',
  legendary: 'border-yellow-400 bg-yellow-900/50',
}

const rarityLabels = {
  common: 'Common',
  rare: 'Rare',
  epic: 'Epic',
  legendary: 'Legendary',
}

export default function AchievementShowcase({ achievements: propAchievements, userId }: AchievementShowcaseProps) {
  const [achievements, setAchievements] = useState<Achievement[]>(propAchievements || [])
  const [loading, setLoading] = useState(!propAchievements || propAchievements.length === 0)

  useEffect(() => {
    // Only fetch if userId is a valid MongoDB ObjectId (24 hex characters)
    const isValidObjectId = userId && /^[0-9a-fA-F]{24}$/.test(userId)
    
    if ((!propAchievements || propAchievements.length === 0) && isValidObjectId) {
      const fetchData = async () => {
        try {
          const result = await getUserAchievements(userId!)
          if (result.success && result.achievements && Array.isArray(result.achievements)) {
            setAchievements(result.achievements)
          } else {
            setAchievements([])
          }
        } catch (error) {
          console.error('Error fetching achievements:', error)
          setAchievements([])
        } finally {
          setLoading(false)
        }
      }
      fetchData()
    } else if (propAchievements) {
      setAchievements(propAchievements)
      setLoading(false)
    } else {
      setLoading(false)
    }
  }, [propAchievements, userId])

  if (loading) {
    return (
      <div className="space-y-8">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-48 bg-white/5 rounded-xl animate-pulse" />
          ))}
        </div>
      </div>
    )
  }

  if (!achievements || !Array.isArray(achievements) || achievements.length === 0) {
    return (
      <div className="text-center py-12">
        <FaTrophy className="text-gray-500 text-5xl mx-auto mb-4" />
        <p className="text-gray-400 text-lg">No achievements available yet.</p>
        <p className="text-gray-500 text-sm mt-2">Start learning to unlock achievements!</p>
      </div>
    )
  }

  const groupedAchievements = achievements.reduce((acc, achievement) => {
    if (!acc[achievement.category]) {
      acc[achievement.category] = []
    }
    acc[achievement.category].push(achievement)
    return acc
  }, {} as Record<string, Achievement[]>)

  const categoryNames = {
    learning: 'Learning Milestones',
    consistency: 'Consistency',
    performance: 'Performance',
    social: 'Social',
    exploration: 'Exploration',
  }

  return (
    <div className="space-y-8">
      {Object.entries(groupedAchievements).map(([category, items]) => (
        <div key={category}>
          <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-3">
            <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${categoryColors[category as keyof typeof categoryColors]} flex items-center justify-center`}>
              <FaTrophy className="text-white text-sm" />
            </div>
            {categoryNames[category as keyof typeof categoryNames]}
          </h2>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {items.map((achievement, index) => {
              const Icon = iconMap[achievement.badgeIcon] || FaTrophy
              const progressPercent = (achievement.progress / achievement.target) * 100

              return (
                <motion.div
                  key={achievement._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className={`relative p-6 rounded-xl border-2 transition ${
                    achievement.earned
                      ? `${rarityColors[achievement.rarity]}`
                      : 'border-gray-600 bg-slate-800/50 grayscale'
                  }`}
                >
                  {/* Lock Icon */}
                  {!achievement.earned && (
                    <div className="absolute top-4 right-4">
                      <FaLock className="text-gray-500" />
                    </div>
                  )}

                  {/* Badge Icon */}
                  <div className="flex justify-center mb-4">
                    <div className={`w-16 h-16 rounded-full flex items-center justify-center ${
                      achievement.earned
                        ? rarityColors[achievement.rarity]
                        : 'bg-gray-700'
                    }`}>
                      <Icon className={`text-3xl ${achievement.earned ? 'text-white' : 'text-gray-500'}`} />
                    </div>
                  </div>

                  {/* Achievement Info */}
                  <div className="text-center mb-4">
                    <h3 className={`font-bold text-lg mb-1 ${achievement.earned ? 'text-white' : 'text-gray-400'}`}>
                      {achievement.name}
                    </h3>
                    <p className={`text-sm ${achievement.earned ? 'text-gray-300' : 'text-gray-500'}`}>
                      {achievement.description}
                    </p>
                  </div>

                  {/* Progress Bar */}
                  {!achievement.earned && (
                    <div className="mb-2">
                      <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
                        <motion.div
                          className="h-full bg-gradient-to-r from-purple-500 to-blue-500"
                          initial={{ width: 0 }}
                          animate={{ width: `${progressPercent}%` }}
                          transition={{ duration: 1 }}
                        />
                      </div>
                      <p className="text-xs text-gray-400 mt-1 text-center">
                        {achievement.progress} / {achievement.target}
                      </p>
                    </div>
                  )}

                  {/* Rewards */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className={`text-sm font-semibold ${achievement.earned ? 'text-yellow-400' : 'text-gray-500'}`}>
                        {rarityLabels[achievement.rarity]}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <FaTrophy className={`text-sm ${achievement.earned ? 'text-yellow-400' : 'text-gray-500'}`} />
                      <span className={`text-sm font-semibold ${achievement.earned ? 'text-yellow-400' : 'text-gray-500'}`}>
                        {achievement.pointsReward}
                      </span>
                    </div>
                  </div>

                  {/* Earned Date */}
                  {achievement.earned && achievement.earnedAt && (
                    <p className="text-xs text-gray-400 text-center mt-2">
                      Earned {new Date(achievement.earnedAt).toLocaleDateString()}
                    </p>
                  )}
                </motion.div>
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}

