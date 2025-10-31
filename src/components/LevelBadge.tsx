import { motion } from 'framer-motion'
import { FaMedal, FaGraduationCap, FaAward, FaStar, FaCrown } from 'react-icons/fa'

interface LevelBadgeProps {
  level: number
  levelName: string
  progress: number
  showProgressBar?: boolean
}

const LEVEL_CONFIGS = {
  1: { icon: FaMedal, color: 'from-gray-400 to-gray-600', glowColor: 'gray' },
  2: { icon: FaGraduationCap, color: 'from-blue-400 to-blue-600', glowColor: 'blue' },
  3: { icon: FaAward, color: 'from-purple-400 to-purple-600', glowColor: 'purple' },
  4: { icon: FaStar, color: 'from-yellow-400 to-orange-600', glowColor: 'yellow' },
  5: { icon: FaCrown, color: 'from-yellow-300 to-yellow-500', glowColor: 'yellow' },
}

export default function LevelBadge({ level, levelName, progress, showProgressBar = true }: LevelBadgeProps) {
  const config = LEVEL_CONFIGS[level as keyof typeof LEVEL_CONFIGS] || LEVEL_CONFIGS[1]
  const Icon = config.icon

  return (
    <div className="flex flex-col items-center gap-3">
      {/* Level Badge */}
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className={`relative w-16 h-16 rounded-full bg-gradient-to-br ${config.color} flex items-center justify-center shadow-lg`}
      >
        <Icon className="text-white text-2xl" />
        
        {/* Level Number */}
        <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-white flex items-center justify-center border-2 border-slate-800">
          <span className="text-xs font-bold text-slate-800">{level}</span>
        </div>
        
        {/* Glow Effect */}
        <motion.div
          className={`absolute inset-0 rounded-full bg-gradient-to-br ${config.color} opacity-50 blur-xl`}
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.5, 0.7, 0.5],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      </motion.div>

      {/* Level Name */}
      <div className="text-center">
        <p className="text-white font-semibold text-sm">{levelName}</p>
        {showProgressBar && (
          <div className="mt-2 w-48 h-2 bg-slate-700 rounded-full overflow-hidden">
            <motion.div
              className={`h-full bg-gradient-to-r ${config.color}`}
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 1, ease: 'easeOut' }}
            />
          </div>
        )}
        <p className="text-gray-400 text-xs mt-1">{progress}% to next level</p>
      </div>
    </div>
  )
}

