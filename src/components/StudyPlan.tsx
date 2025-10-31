import { useState } from 'react'
import { motion } from 'framer-motion'
import { FaCalendarAlt, FaHourglassHalf, FaRocket, FaCheckCircle, FaExclamationCircle } from 'react-icons/fa'
import { useStudyPlan } from '../hooks/useAdaptiveLearning'

interface StudyPlanProps {
  userId: string
  subjectId: string
}

export default function StudyPlan({ userId, subjectId }: StudyPlanProps) {
  const { loading, error, studyPlan, generatePlan, updateProgress } = useStudyPlan()
  const [examDate, setExamDate] = useState('')
  const [hoursPerDay, setHoursPerDay] = useState(2)
  const [showGenerator, setShowGenerator] = useState(true)

  const handleGenerate = async () => {
    await generatePlan(userId, examDate, hoursPerDay, subjectId)
    setShowGenerator(false)
  }

  const handleProgressUpdate = async (percentage: number) => {
    await updateProgress(userId, percentage)
  }

  if (showGenerator && !studyPlan) {
    return (
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-slate-800/60 border border-white/10 rounded-2xl p-8"
        >
          <div className="flex items-center gap-3 mb-6">
            <FaRocket className="text-purple-400 text-2xl" />
            <h2 className="text-3xl font-bold text-white">Generate Study Plan</h2>
          </div>

          <p className="text-gray-400 mb-8">
            Create a personalized study plan based on your exam date and available time.
            The AI will optimize your learning schedule focusing on weak areas.
          </p>

          <div className="space-y-6">
            <div>
              <label className="block text-white font-semibold mb-2">
                <FaCalendarAlt className="inline mr-2" />
                Exam Date
              </label>
              <input
                type="date"
                value={examDate}
                onChange={(e) => setExamDate(e.target.value)}
                className="w-full px-4 py-3 rounded-lg bg-slate-700 border border-slate-600 text-white focus:outline-none focus:ring-2 focus:ring-purple-400"
              />
            </div>

            <div>
              <label className="block text-white font-semibold mb-2">
                <FaHourglassHalf className="inline mr-2" />
                Available Hours Per Day
              </label>
              <input
                type="number"
                min="0.5"
                max="12"
                step="0.5"
                value={hoursPerDay}
                onChange={(e) => setHoursPerDay(parseFloat(e.target.value))}
                className="w-full px-4 py-3 rounded-lg bg-slate-700 border border-slate-600 text-white focus:outline-none focus:ring-2 focus:ring-purple-400"
              />
              <p className="text-gray-400 text-sm mt-2">
                Recommended: 2-4 hours per day for optimal learning
              </p>
            </div>
          </div>

          <button
            onClick={handleGenerate}
            disabled={loading || !examDate}
            className="w-full mt-8 px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:shadow-lg transition disabled:opacity-50"
          >
            {loading ? 'Generating Plan...' : 'Generate Study Plan'}
          </button>

          {error && (
            <p className="text-red-400 mt-4">{error}</p>
          )}
        </motion.div>
      </div>
    )
  }

  if (!studyPlan) {
    return null
  }

  const today = new Date()
  const daysRemaining = Math.ceil(
    (new Date(studyPlan.examDate).getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
  )

  return (
    <div className="max-w-6xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-slate-800/60 border border-white/10 rounded-2xl p-8 mb-6"
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-3xl font-bold text-white mb-2">Your Study Plan</h2>
            <p className="text-gray-400">
              {daysRemaining} days until exam • {studyPlan.averageHoursPerDay} hours/day
            </p>
          </div>
          <div className="text-right">
            <p className="text-gray-400 text-sm mb-1">Progress</p>
            <p className="text-3xl font-bold text-purple-400">{studyPlan.progressPercentage}%</p>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="h-3 bg-slate-700 rounded-full overflow-hidden mb-6">
          <motion.div
            className="h-full bg-gradient-to-r from-purple-500 to-blue-500"
            initial={{ width: 0 }}
            animate={{ width: `${studyPlan.progressPercentage}%` }}
            transition={{ duration: 1 }}
          />
        </div>

        {/* Weak Areas */}
        {studyPlan.weakAreas.length > 0 && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 mb-6">
            <div className="flex items-center gap-2 mb-2">
              <FaExclamationCircle className="text-red-400" />
              <h3 className="text-red-400 font-semibold">Focus Areas</h3>
            </div>
            <p className="text-red-300 text-sm">
              Prioritize these areas for better performance
            </p>
          </div>
        )}

        {/* Mastered Areas */}
        {studyPlan.masteredAreas.length > 0 && (
          <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4 mb-6">
            <div className="flex items-center gap-2 mb-2">
              <FaCheckCircle className="text-green-400" />
              <h3 className="text-green-400 font-semibold">Mastered Topics</h3>
            </div>
            <p className="text-green-300 text-sm">
              Keep practicing these to maintain your level
            </p>
          </div>
        )}
      </motion.div>

      {/* Daily Plans */}
      <div className="space-y-4">
        {studyPlan.dailyPlans.map((plan, index) => {
          const isToday = index === studyPlan.currentDay
          const isPast = index < studyPlan.currentDay
          const isFuture = index > studyPlan.currentDay

          return (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`bg-slate-800/60 border rounded-2xl p-6 ${
                isToday
                  ? 'border-purple-500/50 bg-purple-500/10'
                  : isPast
                  ? 'border-green-500/30'
                  : 'border-white/10'
              }`}
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-xl font-bold text-white">
                      Day {index + 1}
                    </h3>
                    {isToday && (
                      <span className="px-3 py-1 bg-purple-500/20 text-purple-400 rounded-full text-sm font-semibold">
                        Today
                      </span>
                    )}
                    {isPast && (
                      <span className="px-3 py-1 bg-green-500/20 text-green-400 rounded-full text-sm font-semibold">
                        Completed
                      </span>
                    )}
                  </div>
                  <p className="text-gray-400 text-sm">
                    {new Date(plan.date).toLocaleDateString('en-US', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-gray-400 text-sm mb-1">
                    {plan.estimatedHours} hrs
                  </p>
                  <p className={`font-semibold ${
                    plan.priority === 'high' ? 'text-red-400' :
                    plan.priority === 'medium' ? 'text-yellow-400' :
                    'text-blue-400'
                  }`}>
                    {plan.priority.toUpperCase()}
                  </p>
                </div>
              </div>

              <p className="text-white mb-4">{plan.description}</p>

              <div className="flex items-center gap-4 text-sm">
                <div className="flex items-center gap-2 text-gray-400">
                  <FaHourglassHalf />
                  <span>{plan.recommendedQuestions} questions</span>
                </div>
                <div className="flex items-center gap-2 text-gray-400">
                  <FaCalendarAlt />
                  <span>{plan.topics.length} topics</span>
                </div>
              </div>

              {isToday && (
                <button
                  onClick={() => handleProgressUpdate(((index + 1) / studyPlan.dailyPlans.length) * 100)}
                  className="mt-4 w-full px-4 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:shadow-lg transition"
                >
                  Mark Day as Complete
                </button>
              )}
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}

