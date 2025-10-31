import { motion, AnimatePresence } from 'framer-motion'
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
  FaFileAlt
} from 'react-icons/fa'

interface Achievement {
  _id: string
  name: string
  description: string
  badgeIcon: string
  category: string
  rarity: 'common' | 'rare' | 'epic' | 'legendary'
  pointsReward: number
}

interface AchievementNotificationProps {
  achievement: Achievement
  isVisible: boolean
  onClose: () => void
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

const rarityColors = {
  common: 'border-gray-400 bg-gray-900/50',
  rare: 'border-blue-400 bg-blue-900/50',
  epic: 'border-purple-400 bg-purple-900/50',
  legendary: 'border-yellow-400 bg-yellow-900/50',
}

const rarityGlow = {
  common: 'shadow-gray-400/50',
  rare: 'shadow-blue-400/50',
  epic: 'shadow-purple-400/50',
  legendary: 'shadow-yellow-400/50',
}

export default function AchievementNotification({ 
  achievement, 
  isVisible, 
  onClose 
}: AchievementNotificationProps) {
  const Icon = iconMap[achievement.badgeIcon] || FaTrophy

  return (
    <AnimatePresence>
      {isVisible && (
        <>
          {/* Confetti Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 pointer-events-none z-50"
          >
            {[...Array(50)].map((_, i) => (
              <motion.div
                key={i}
                initial={{
                  x: '50vw',
                  y: '50vh',
                  opacity: 1,
                }}
                animate={{
                  x: Math.random() * window.innerWidth,
                  y: Math.random() * window.innerHeight,
                  opacity: 0,
                }}
                transition={{
                  duration: 3,
                  ease: 'easeOut',
                }}
                className="absolute w-2 h-2 rounded-full"
                style={{
                  backgroundColor: ['#FFD700', '#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A'][i % 5],
                }}
              />
            ))}
          </motion.div>

          {/* Achievement Popup */}
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.5 }}
            className="fixed inset-0 flex items-center justify-center z-50 pointer-events-none"
          >
            <motion.div
              initial={{ y: 100 }}
              animate={{ y: 0 }}
              exit={{ y: 100 }}
              className={`pointer-events-auto relative p-8 rounded-2xl border-2 ${rarityColors[achievement.rarity]} ${rarityGlow[achievement.rarity]} shadow-2xl`}
            >
              {/* Background Glow */}
              <motion.div
                className={`absolute inset-0 rounded-2xl ${rarityGlow[achievement.rarity]}`}
                animate={{
                  boxShadow: [
                    `0 0 20px 10px ${rarityGlow[achievement.rarity]}`,
                    `0 0 40px 20px ${rarityGlow[achievement.rarity]}`,
                    `0 0 20px 10px ${rarityGlow[achievement.rarity]}`,
                  ],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              />

              {/* Content */}
              <div className="relative z-10 text-center">
                {/* Badge Icon */}
                <motion.div
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 200, damping: 15 }}
                  className="mb-4 flex justify-center"
                >
                  <div className={`w-24 h-24 rounded-full ${rarityColors[achievement.rarity]} flex items-center justify-center`}>
                    <Icon className="text-5xl text-white" />
                  </div>
                </motion.div>

                {/* Title */}
                <motion.h2
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  className="text-3xl font-bold text-white mb-2"
                >
                  Achievement Unlocked!
                </motion.h2>

                {/* Achievement Name */}
                <motion.h3
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  className="text-2xl font-semibold text-white mb-2"
                >
                  {achievement.name}
                </motion.h3>

                {/* Description */}
                <motion.p
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.4 }}
                  className="text-gray-300 mb-4"
                >
                  {achievement.description}
                </motion.p>

                {/* Points Reward */}
                <motion.div
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.5 }}
                  className="flex items-center justify-center gap-2 text-xl font-bold text-yellow-400"
                >
                  <FaTrophy />
                  <span>+{achievement.pointsReward} points</span>
                </motion.div>

                {/* Close Button */}
                <motion.button
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.6 }}
                  onClick={onClose}
                  className="mt-6 px-6 py-2 bg-white/20 hover:bg-white/30 text-white rounded-lg transition"
                >
                  Awesome!
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

