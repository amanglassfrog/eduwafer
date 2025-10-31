import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FaCalendarAlt,
  FaCheckCircle,
  FaClock,
  FaExclamationTriangle,
  FaRocket,
  FaRobot,
  FaFire,
  FaTrophy,
  FaPlay,
  FaQuestionCircle,
  FaArrowLeft,
  FaLightbulb,
  FaRedo,
} from 'react-icons/fa'
import { getUserStudyPlan } from '../services/adaptiveLearningService'

interface DailyPlan {
  date: string
  topics: string[]
  estimatedHours: number
  recommendedQuestions: number
  priority: 'high' | 'medium' | 'low'
  description: string
  morningTasks?: any[]
  afternoonTasks?: any[]
  eveningTasks?: any[]
  completedTasks?: string[]
}

interface StudyPlan {
  _id: string
  userId: string
  examDate: string
  totalDays: number
  currentDay: number
  progressPercentage: number
  dailyPlans: DailyPlan[]
  status: 'active' | 'completed' | 'paused'
}

interface DayStatus {
  date: string
  status: 'completed' | 'pending' | 'missed'
  plan?: DailyPlan
}

export default function StudyPlanViewer() {
  const [studyPlan, setStudyPlan] = useState<StudyPlan | null>(null)
  const [selectedDate, setSelectedDate] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [streak, setStreak] = useState(0)
  const [aiSuggestion, setAISuggestion] = useState<string>('')
  const [showDayDetail, setShowDayDetail] = useState(false)
  const [currentView, setCurrentView] = useState<'calendar' | 'day-detail'>('calendar')

  useEffect(() => {
    fetchStudyPlan()
    fetchStreak()
  }, [])

  const fetchStudyPlan = async () => {
    setLoading(true)
    try {
      const userData = localStorage.getItem('user')
      if (!userData) {
        setLoading(false)
        return
      }

      const user = JSON.parse(userData)
      const userId = user._id || user.id
      if (!userId) {
        setLoading(false)
        return
      }

      const response = await getUserStudyPlan(userId)
      if (response.success && response.studyPlan) {
        setStudyPlan(response.studyPlan)
      }
    } catch (error) {
      console.error('Error fetching study plan:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchStreak = async () => {
    try {
      const userData = localStorage.getItem('user')
      if (!userData) return

      const user = JSON.parse(userData)
      const userId = user._id || user.id

      const response = await fetch(`/api/gamification/streak/${userId}`)
      if (response.ok) {
        const data = await response.json()
        setStreak(data.streak?.currentStreak || 0)
      }
    } catch (error) {
      console.error('Error fetching streak:', error)
    }
  }

  const getDayStatus = (date: string, index: number): 'completed' | 'pending' | 'missed' => {
    if (!studyPlan) return 'pending'

    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const planDate = new Date(date)
    planDate.setHours(0, 0, 0, 0)

    const dailyPlan = studyPlan.dailyPlans[index]
    const completedTasks = dailyPlan?.completedTasks || []

    // If past date and has completed tasks
    if (planDate < today && completedTasks.length > 0) {
      return 'completed'
    }

    // If past date and no completed tasks
    if (planDate < today && (!completedTasks || completedTasks.length === 0)) {
      return 'missed'
    }

    // If today or future
    return 'pending'
  }

  const getCalendarDays = (): DayStatus[] => {
    if (!studyPlan) return []

    return studyPlan.dailyPlans.map((plan, index) => ({
      date: plan.date,
      status: getDayStatus(plan.date, index),
      plan,
    }))
  }

  const handleDateClick = async (dayStatus: DayStatus) => {
    setSelectedDate(dayStatus.date)
    setShowDayDetail(true)
    setCurrentView('day-detail')

    // Check if it's a missed day and generate AI suggestion
    if (dayStatus.status === 'missed') {
      await generateCatchUpSuggestion(dayStatus)
    }
  }

  const generateCatchUpSuggestion = async (dayStatus: DayStatus) => {
    try {
      const response = await fetch('/api/ai/catch-up-suggestion', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          missedDate: dayStatus.date,
          currentDay: studyPlan?.currentDay || 0,
          upcomingPlans: studyPlan?.dailyPlans.slice(studyPlan.currentDay || 0, (studyPlan?.currentDay || 0) + 3).map(p => ({
            date: p.date,
            estimatedHours: p.estimatedHours,
            description: p.description,
          })) || [],
        }),
      })

      if (response.ok) {
        const data = await response.json()
        setAISuggestion(data.suggestion || '')
      }
    } catch (error) {
      console.error('Error generating catch-up suggestion:', error)
    }
  }

  const markDayComplete = async (date: string) => {
    try {
      const userData = localStorage.getItem('user')
      if (!userData) return

      const user = JSON.parse(userData)
      const userId = user._id || user.id

      const response = await fetch(`/api/study-plan/progress/${userId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          completedTask: { date, completed: true },
        }),
      })

      if (response.ok) {
        await fetchStudyPlan()
        await fetchStreak()
      }
    } catch (error) {
      console.error('Error marking day complete:', error)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <FaClock className="animate-spin text-4xl text-blue-600" />
      </div>
    )
  }

  if (!studyPlan) {
    return (
      <div className="bg-white border border-gray-200 rounded-lg p-12 text-center">
        <FaCalendarAlt className="text-gray-400 text-5xl mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-gray-900 mb-2">No Study Plan Found</h3>
        <p className="text-gray-600 mb-6">Generate a study plan to get started!</p>
        <button
          type="button"
          onClick={() => {
            // Navigate to study plan generator page
            window.location.href = '/study-plan'
          }}
          className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
        >
          Generate Study Plan
        </button>
      </div>
    )
  }

  if (currentView === 'day-detail' && selectedDate) {
    const dayIndex = studyPlan.dailyPlans.findIndex((p) => p.date === selectedDate)
    const dayPlan = studyPlan.dailyPlans[dayIndex]
    const dayStatus = getDayStatus(selectedDate, dayIndex)

    return (
      <DayDetailView
        dayPlan={dayPlan}
        dayIndex={dayIndex}
        dayStatus={dayStatus}
        aiSuggestion={aiSuggestion}
        onBack={() => {
          setCurrentView('calendar')
          setShowDayDetail(false)
          setSelectedDate(null)
        }}
        onMarkComplete={() => markDayComplete(selectedDate)}
        onStartStudy={() => {
          // This would be handled by the parent component - Dashboard
          // We'll use a custom event or callback prop if needed
          console.log('Start Study clicked - navigate to subjects')
        }}
      />
    )
  }

  const calendarDays = getCalendarDays()
  const completedCount = calendarDays.filter((d) => d.status === 'completed').length
  const missedCount = calendarDays.filter((d) => d.status === 'missed').length
  const pendingCount = calendarDays.filter((d) => d.status === 'pending').length

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Study Plan</h2>
            <p className="text-gray-600 mt-1 flex items-center gap-2">
              <FaRobot className="text-blue-600" />
              Generated by Admin — personalized for you by AI.
            </p>
          </div>
          <div className="flex items-center gap-4">
            {/* Streak Counter */}
            <div className="flex items-center gap-2 px-4 py-2 bg-orange-50 border border-orange-200 rounded-lg">
              <FaFire className="text-orange-600" />
              <span className="font-semibold text-gray-900">{streak} Day Streak</span>
            </div>
            {/* Progress */}
            <div className="text-right">
              <div className="text-sm text-gray-500">Progress</div>
              <div className="text-xl font-bold text-gray-900">{Math.round(studyPlan.progressPercentage)}%</div>
            </div>
          </div>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-6 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-green-500 rounded"></div>
            <span className="text-gray-600">Completed ({completedCount})</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-yellow-500 rounded"></div>
            <span className="text-gray-600">Pending ({pendingCount})</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-red-500 rounded"></div>
            <span className="text-gray-600">Missed ({missedCount})</span>
          </div>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <div className="grid grid-cols-7 gap-2">
          {/* Weekday headers */}
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
            <div key={day} className="text-center text-sm font-semibold text-gray-600 py-2">
              {day}
            </div>
          ))}

          {/* Calendar days */}
          {calendarDays.map((dayStatus, index) => {
            const date = new Date(dayStatus.date)
            const dayNumber = date.getDate()
            const isToday = date.toDateString() === new Date().toDateString()

            let bgColor = 'bg-gray-50'
            let borderColor = 'border-gray-200'
            let textColor = 'text-gray-900'

            if (dayStatus.status === 'completed') {
              bgColor = 'bg-green-50'
              borderColor = 'border-green-300'
              textColor = 'text-green-900'
            } else if (dayStatus.status === 'missed') {
              bgColor = 'bg-red-50'
              borderColor = 'border-red-300'
              textColor = 'text-red-900'
            } else if (dayStatus.status === 'pending') {
              bgColor = 'bg-yellow-50'
              borderColor = 'border-yellow-300'
              textColor = 'text-yellow-900'
            }

            if (isToday) {
              borderColor = 'border-blue-500 border-2'
            }

            return (
              <button
                key={index}
                onClick={() => handleDateClick(dayStatus)}
                className={`${bgColor} ${borderColor} ${textColor} p-3 rounded-lg hover:shadow-md transition text-left group`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className={`font-semibold ${isToday ? 'text-blue-600' : ''}`}>{dayNumber}</span>
                  {dayStatus.status === 'completed' && (
                    <FaCheckCircle className="text-green-600 text-xs" />
                  )}
                  {dayStatus.status === 'missed' && (
                    <FaExclamationTriangle className="text-red-600 text-xs" />
                  )}
                </div>
                {dayStatus.plan && (
                  <div className="text-xs opacity-75">
                    {dayStatus.plan.estimatedHours}h
                  </div>
                )}
                {isToday && (
                  <div className="text-xs text-blue-600 font-semibold mt-1">Today</div>
                )}
              </button>
            )
          })}
        </div>
      </div>

      {/* Weekly Summary */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">This Week's Summary</h3>
        <div className="grid md:grid-cols-3 gap-4">
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <FaCheckCircle className="text-green-600" />
              <span className="font-semibold text-gray-900">Completed</span>
            </div>
            <div className="text-2xl font-bold text-green-600">{completedCount}</div>
          </div>
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <FaClock className="text-yellow-600" />
              <span className="font-semibold text-gray-900">Pending</span>
            </div>
            <div className="text-2xl font-bold text-yellow-600">{pendingCount}</div>
          </div>
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <FaExclamationTriangle className="text-red-600" />
              <span className="font-semibold text-gray-900">Missed</span>
            </div>
            <div className="text-2xl font-bold text-red-600">{missedCount}</div>
          </div>
        </div>
      </div>
    </div>
  )
}

// Day Detail View Component
function DayDetailView({
  dayPlan,
  dayIndex,
  dayStatus,
  aiSuggestion,
  onBack,
  onMarkComplete,
  onStartStudy,
}: {
  dayPlan: DailyPlan
  dayIndex: number
  dayStatus: 'completed' | 'pending' | 'missed'
  aiSuggestion: string
  onBack: () => void
  onMarkComplete: () => void
  onStartStudy: () => void
}) {
  const [showQuiz, setShowQuiz] = useState(false)
  const [quizQuestions, setQuizQuestions] = useState<any[]>([])

  useEffect(() => {
    if (showQuiz) {
      fetchQuizQuestions()
    }
  }, [showQuiz])

  const fetchQuizQuestions = async () => {
    try {
      // Fetch questions based on day plan topics
      const topicIds = dayPlan.topics || []
      if (topicIds.length === 0) return

      const response = await fetch(`/api/questions?topicIds=${topicIds.join(',')}&limit=${dayPlan.recommendedQuestions || 5}`)
      if (response.ok) {
        const data = await response.json()
        setQuizQuestions(data.questions || [])
      }
    } catch (error) {
      console.error('Error fetching quiz questions:', error)
    }
  }

  const date = new Date(dayPlan.date)
  const isToday = date.toDateString() === new Date().toDateString()

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-4">
            <button
              onClick={onBack}
              className="p-2 hover:bg-gray-100 rounded-lg transition"
            >
              <FaArrowLeft className="text-gray-600" />
            </button>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                Day {dayIndex + 1} - {date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
              </h2>
              {isToday && (
                <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-semibold mt-2 inline-block">
                  Today
                </span>
              )}
            </div>
          </div>
          <div className="flex items-center gap-3">
            {dayStatus === 'completed' && (
              <div className="flex items-center gap-2 px-4 py-2 bg-green-100 text-green-700 rounded-lg">
                <FaCheckCircle />
                <span className="font-semibold">Completed</span>
              </div>
            )}
            {dayStatus === 'missed' && (
              <div className="flex items-center gap-2 px-4 py-2 bg-red-100 text-red-700 rounded-lg">
                <FaExclamationTriangle />
                <span className="font-semibold">Missed</span>
              </div>
            )}
          </div>
        </div>

        {/* AI Catch-up Suggestion */}
        {dayStatus === 'missed' && aiSuggestion && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4"
          >
            <div className="flex items-start gap-3">
              <FaRobot className="text-blue-600 text-xl mt-1" />
              <div className="flex-1">
                <h3 className="font-semibold text-blue-900 mb-2">AI Catch-up Suggestion</h3>
                <p className="text-blue-800">{aiSuggestion}</p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Day Plan Details */}
        <div className="space-y-4">
          <div className="flex items-center gap-4 text-sm text-gray-600">
            <div className="flex items-center gap-2">
              <FaClock className="text-gray-500" />
              <span>{dayPlan.estimatedHours} hours</span>
            </div>
            <div className="flex items-center gap-2">
              <FaQuestionCircle className="text-gray-500" />
              <span>{dayPlan.recommendedQuestions} questions</span>
            </div>
            <div className={`px-3 py-1 rounded-full text-xs font-semibold ${
              dayPlan.priority === 'high' ? 'bg-red-100 text-red-700' :
              dayPlan.priority === 'medium' ? 'bg-yellow-100 text-yellow-700' :
              'bg-green-100 text-green-700'
            }`}>
              {dayPlan.priority} priority
            </div>
          </div>

          {dayPlan.description && (
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-gray-700">{dayPlan.description}</p>
            </div>
          )}
        </div>
      </div>

      {/* Tasks Breakdown */}
      {(dayPlan.morningTasks || dayPlan.afternoonTasks || dayPlan.eveningTasks) && (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Today's Schedule</h3>
          <div className="space-y-4">
            {dayPlan.morningTasks && dayPlan.morningTasks.length > 0 && (
              <div>
                <h4 className="font-semibold text-gray-700 mb-2 flex items-center gap-2">
                  <FaLightbulb className="text-yellow-500" />
                  Morning Session
                </h4>
                <div className="space-y-2 pl-6">
                  {dayPlan.morningTasks.map((task: any, idx: number) => (
                    <div key={idx} className="text-gray-600">
                      • {task.topic || task.subject || 'Study session'}
                    </div>
                  ))}
                </div>
              </div>
            )}
            {dayPlan.afternoonTasks && dayPlan.afternoonTasks.length > 0 && (
              <div>
                <h4 className="font-semibold text-gray-700 mb-2 flex items-center gap-2">
                  <FaClock className="text-orange-500" />
                  Afternoon Session
                </h4>
                <div className="space-y-2 pl-6">
                  {dayPlan.afternoonTasks.map((task: any, idx: number) => (
                    <div key={idx} className="text-gray-600">
                      • {task.topic || task.subject || 'Practice session'}
                    </div>
                  ))}
                </div>
              </div>
            )}
            {dayPlan.eveningTasks && dayPlan.eveningTasks.length > 0 && (
              <div>
                <h4 className="font-semibold text-gray-700 mb-2 flex items-center gap-2">
                  <FaRedo className="text-purple-500" />
                  Evening Session
                </h4>
                <div className="space-y-2 pl-6">
                  {dayPlan.eveningTasks.map((task: any, idx: number) => (
                    <div key={idx} className="text-gray-600">
                      • {task.topic || task.subject || 'Revision session'}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <div className="flex items-center gap-4">
          {dayStatus !== 'completed' && (
            <>
              <button
                onClick={onStartStudy}
                className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition flex items-center justify-center gap-2 font-semibold"
              >
                <FaPlay />
                Start Study
              </button>
              <button
                onClick={() => setShowQuiz(true)}
                className="flex-1 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition flex items-center justify-center gap-2 font-semibold"
              >
                <FaQuestionCircle />
                Post-Study Quiz
              </button>
            </>
          )}
          {dayStatus === 'pending' && (
            <button
              onClick={onMarkComplete}
              className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition flex items-center justify-center gap-2 font-semibold"
            >
              <FaCheckCircle />
              Mark Complete
            </button>
          )}
        </div>
      </div>

      {/* Quiz Modal */}
      <AnimatePresence>
        {showQuiz && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setShowQuiz(false)}
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-gray-900">Post-Study Quiz</h3>
                <button
                  onClick={() => setShowQuiz(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ×
                </button>
              </div>
              {quizQuestions.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <FaQuestionCircle className="text-4xl mx-auto mb-2 opacity-50" />
                  <p>No quiz questions available for this day</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {quizQuestions.map((q, idx) => (
                    <div key={q._id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-semibold text-gray-900">Question {idx + 1}</span>
                        <span className="text-sm text-gray-500">{q.marks} marks</span>
                      </div>
                      <p className="text-gray-700">{q.questionText}</p>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

