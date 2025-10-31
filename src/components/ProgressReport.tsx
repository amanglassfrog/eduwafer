import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  FaChartLine,
  FaClock,
  FaBookOpen,
  FaBullseye,
  FaRobot,
  FaSpinner,
  FaCheckCircle,
  FaExclamationTriangle,
  FaLightbulb,
  FaTrophy,
  FaFire,
  FaArrowUp,
} from 'react-icons/fa'
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Cell } from 'recharts'

interface WeeklyData {
  date: string
  hours: number
  chapters: number
  questions: number
}

interface SubjectMastery {
  subjectId: string
  subjectName: string
  masteryLevel: number
  chaptersComplete: number
  totalChapters: number
  averageAccuracy: number
  timeSpent: number
}

interface UserProgress {
  weeklyData: WeeklyData[]
  subjectMastery: SubjectMastery[]
  overallMastery: number
  questionsAttempted: number
  totalAccuracy: number
  totalTimeSpent: number
  currentStreak: number
}

interface AIInsight {
  type: 'suggestion' | 'warning' | 'encouragement'
  message: string
  action?: string
}

export default function ProgressReport() {
  const [loading, setLoading] = useState(true)
  const [progress, setProgress] = useState<UserProgress | null>(null)
  const [aiInsights, setAiInsights] = useState<AIInsight[]>([])
  const [prediction, setPrediction] = useState<{ score: number; message: string } | null>(null)
  const [bestStudyTime, setBestStudyTime] = useState<string>('')
  const [userId, setUserId] = useState<string>('')

  useEffect(() => {
    fetchUserId()
  }, [])

  useEffect(() => {
    if (userId) {
      fetchProgressData()
      generateAIInsights()
      calculatePrediction()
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

  const fetchProgressData = async () => {
    setLoading(true)
    try {
      // Fetch user performance data
      const [performanceResponse, masteryResponse, streakResponse] = await Promise.all([
        fetch(`/api/adaptive-learning/chapter-mastery?userId=${userId}`),
        fetch(`/api/evaluation/performance?userId=${userId}`),
        fetch(`/api/gamification/streak/${userId}`),
      ])

      let weeklyData: WeeklyData[] = []
      let subjectMastery: SubjectMastery[] = []
      let overallMastery = 0
      let questionsAttempted = 0
      let totalAccuracy = 0
      let totalTimeSpent = 0
      let currentStreak = 0

      if (masteryResponse.ok) {
        const masteryData = await masteryResponse.json()
        if (masteryData.success && masteryData.mastery) {
          overallMastery = masteryData.mastery.masteryLevel || 0
        }
      }

      if (performanceResponse.ok) {
        const perfData = await performanceResponse.json()
        if (perfData.success) {
          questionsAttempted = perfData.questionsAttempted || 0
          totalAccuracy = perfData.averageAccuracy || 0
        }
      }

      if (streakResponse.ok) {
        const streakData = await streakResponse.json()
        if (streakData.success && streakData.streak) {
          currentStreak = streakData.streak.currentStreak || 0
        }
      }

      // Generate mock weekly data (in production, this would come from UserPerformance model)
      const today = new Date()
      weeklyData = Array.from({ length: 7 }, (_, i) => {
        const date = new Date(today)
        date.setDate(date.getDate() - (6 - i))
        return {
          date: date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
          hours: Math.random() * 3 + 0.5,
          chapters: Math.floor(Math.random() * 3) + 1,
          questions: Math.floor(Math.random() * 20) + 5,
        }
      })

      // Mock subject mastery data
      subjectMastery = [
        { subjectId: 'math', subjectName: 'Mathematics', masteryLevel: 72, chaptersComplete: 8, totalChapters: 12, averageAccuracy: 75, timeSpent: 24 },
        { subjectId: 'physics', subjectName: 'Physics', masteryLevel: 65, chaptersComplete: 6, totalChapters: 10, averageAccuracy: 68, timeSpent: 18 },
        { subjectId: 'chemistry', subjectName: 'Chemistry', masteryLevel: 58, chaptersComplete: 5, totalChapters: 9, averageAccuracy: 62, timeSpent: 15 },
        { subjectId: 'bio', subjectName: 'Biology', masteryLevel: 82, chaptersComplete: 10, totalChapters: 11, averageAccuracy: 85, timeSpent: 28 },
      ]

      totalTimeSpent = subjectMastery.reduce((sum, sub) => sum + sub.timeSpent, 0)

      setProgress({
        weeklyData,
        subjectMastery,
        overallMastery,
        questionsAttempted,
        totalAccuracy,
        totalTimeSpent,
        currentStreak,
      })
    } catch (error) {
      console.error('Error fetching progress data:', error)
    } finally {
      setLoading(false)
    }
  }

  const generateAIInsights = async () => {
    try {
      if (!progress) return

      // Generate AI insights based on progress data
      const weakSubject = progress.subjectMastery.sort((a, b) => a.masteryLevel - b.masteryLevel)[0]
      const strongSubject = progress.subjectMastery.sort((a, b) => b.masteryLevel - a.masteryLevel)[0]

      const insights: AIInsight[] = []

      // Warning for weak subjects
      if (weakSubject.averageAccuracy < 60) {
        insights.push({
          type: 'warning',
          message: `Focus on ${weakSubject.subjectName} — your average accuracy is ${weakSubject.averageAccuracy}%.`,
          action: 'View Study Plan',
        })
      }

      // Suggestion for subjects with low mastery
      const lowMasterySubjects = progress.subjectMastery.filter((s) => s.masteryLevel < 50)
      if (lowMasterySubjects.length > 0) {
        insights.push({
          type: 'suggestion',
          message: `Consider spending more time on ${lowMasterySubjects.map((s) => s.subjectName).join(' and ')} to improve your mastery level.`,
        })
      }

      // Encouragement for strong subjects
      if (strongSubject.averageAccuracy > 80) {
        insights.push({
          type: 'encouragement',
          message: `Great work in ${strongSubject.subjectName}! You're excelling with ${strongSubject.averageAccuracy}% accuracy.`,
        })
      }

      // Streak encouragement
      if (progress.currentStreak >= 7) {
        insights.push({
          type: 'encouragement',
          message: `Amazing! You're on a ${progress.currentStreak}-day streak. Keep it up!`,
        })
      }

      setAiInsights(insights)
    } catch (error) {
      console.error('Error generating AI insights:', error)
    }
  }

  const calculatePrediction = async () => {
    try {
      if (!progress) return

      // Calculate estimated score based on current performance
      const estimatedScore = progress.totalAccuracy * 0.9 // Conservative estimate
      const message =
        estimatedScore >= 80
          ? 'Excellent progress! Keep up the momentum!'
          : estimatedScore >= 60
          ? 'Good progress! Focus on weak areas to boost your score.'
          : 'Room for improvement. Create a focused study plan.'

      setPrediction({
        score: Math.round(estimatedScore),
        message,
      })

      // Determine best study time (mock data for now)
      const studyHours = [6, 8, 10, 12, 14, 16, 18, 20]
      const bestHour = studyHours[Math.floor(Math.random() * studyHours.length)]
      setBestStudyTime(`${bestHour >= 12 ? bestHour - 12 : bestHour}:00 ${bestHour >= 12 ? 'PM' : 'AM'}`)
    } catch (error) {
      console.error('Error calculating prediction:', error)
    }
  }

  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'warning':
        return <FaExclamationTriangle className="text-orange-500" />
      case 'suggestion':
        return <FaLightbulb className="text-blue-500" />
      case 'encouragement':
        return <FaTrophy className="text-green-500" />
      default:
        return <FaLightbulb className="text-gray-500" />
    }
  }

  const getInsightColor = (type: string) => {
    switch (type) {
      case 'warning':
        return 'bg-orange-50 border-orange-200'
      case 'suggestion':
        return 'bg-blue-50 border-blue-200'
      case 'encouragement':
        return 'bg-green-50 border-green-200'
      default:
        return 'bg-gray-50 border-gray-200'
    }
  }

  // Trigger AI insights generation when progress changes
  useEffect(() => {
    if (progress) {
      generateAIInsights()
      calculatePrediction()
    }
  }, [progress?.subjectMastery, progress?.totalAccuracy])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <FaSpinner className="animate-spin text-4xl text-blue-600" />
      </div>
    )
  }

  if (!progress) {
    return (
      <div className="text-center py-12 text-gray-500">
        <FaChartLine className="text-4xl mx-auto mb-2 opacity-50" />
        <p>No progress data available yet</p>
      </div>
    )
  }

  const radarData = progress.subjectMastery.map((subject) => ({
    subject: subject.subjectName,
    mastery: subject.masteryLevel,
    accuracy: subject.averageAccuracy,
  }))

  const colors = ['#8B5CF6', '#3B82F6', '#10B981', '#F59E0B']

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Progress Report</h2>
        <p className="text-gray-600">Track your learning journey and get AI-powered insights</p>
      </div>

      {/* Overview Cards */}
      <div className="grid md:grid-cols-4 gap-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 flex items-center justify-center">
              <FaBullseye className="text-white" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Overall Mastery</p>
              <p className="text-2xl font-bold text-gray-900">{progress.overallMastery}%</p>
            </div>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-full bg-gradient-to-r from-green-500 to-emerald-500 flex items-center justify-center">
              <FaClock className="text-white" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Time Spent</p>
              <p className="text-2xl font-bold text-gray-900">{progress.totalTimeSpent}h</p>
            </div>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-full bg-gradient-to-r from-orange-500 to-red-500 flex items-center justify-center">
              <FaBookOpen className="text-white" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Questions</p>
              <p className="text-2xl font-bold text-gray-900">{progress.questionsAttempted}</p>
            </div>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center">
              <FaFire className="text-white" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Current Streak</p>
              <p className="text-2xl font-bold text-gray-900">{progress.currentStreak} days</p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Weekly Progress Graph */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white border border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">Weekly Activity</h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={progress.weeklyData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis yAxisId="left" />
            <YAxis yAxisId="right" orientation="right" />
            <Tooltip />
            <Legend />
            <Line yAxisId="left" type="monotone" dataKey="hours" stroke="#8B5CF6" strokeWidth={2} name="Hours" />
            <Line yAxisId="left" type="monotone" dataKey="chapters" stroke="#3B82F6" strokeWidth={2} name="Chapters" />
            <Line yAxisId="right" type="monotone" dataKey="questions" stroke="#10B981" strokeWidth={2} name="Questions" />
          </LineChart>
        </ResponsiveContainer>
      </motion.div>

      {/* Subject Mastery */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white border border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">Subject-wise Mastery Level</h3>
        <div className="space-y-4">
          {progress.subjectMastery.map((subject, index) => (
            <div key={subject.subjectId} className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: colors[index] }} />
                  <span className="font-semibold text-gray-900">{subject.subjectName}</span>
                  <span className="text-sm text-gray-600">
                    ({subject.chaptersComplete}/{subject.totalChapters} chapters)
                  </span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-sm text-gray-600">
                    {subject.averageAccuracy}% accuracy
                  </span>
                  <span className="text-lg font-bold text-gray-900">{subject.masteryLevel}%</span>
                </div>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div
                  className="h-3 rounded-full transition-all duration-500"
                  style={{
                    width: `${subject.masteryLevel}%`,
                    backgroundColor: colors[index],
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Prediction Meter */}
      {prediction && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-gradient-to-r from-blue-500 to-indigo-600 rounded-lg p-6 text-white">
          <div className="flex items-center gap-3 mb-4">
            <FaBullseye className="text-2xl" />
            <h3 className="text-xl font-bold">Performance Prediction</h3>
          </div>
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-lg font-semibold">At current pace, estimated score:</span>
                <span className="text-3xl font-bold">{prediction.score}%</span>
              </div>
              <div className="w-full bg-white/20 rounded-full h-6">
                <div
                  className="bg-white rounded-full h-6 transition-all duration-500 flex items-center justify-end pr-2"
                  style={{
                    width: `${prediction.score}%`,
                  }}
                />
              </div>
            </div>
            <p className="text-blue-100">{prediction.message}</p>
          </div>
        </motion.div>
      )}

      {/* AI Insights */}
      {aiInsights.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white border border-gray-200 rounded-lg p-6">
          <div className="flex items-center gap-3 mb-4">
            <FaRobot className="text-2xl text-blue-600" />
            <h3 className="text-lg font-bold text-gray-900">AI Insights</h3>
          </div>
          <div className="space-y-3">
            {aiInsights.map((insight, index) => (
              <div key={index} className={`border rounded-lg p-4 ${getInsightColor(insight.type)}`}>
                <div className="flex items-start gap-3">
                  {getInsightIcon(insight.type)}
                  <div className="flex-1">
                    <p className="text-sm text-gray-900">{insight.message}</p>
                    {insight.action && (
                      <button className="mt-2 text-sm font-semibold text-blue-600 hover:text-blue-700">
                        {insight.action} →
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
            {bestStudyTime && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <FaLightbulb className="text-blue-500 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-gray-900 mb-1">Best Study Time</p>
                    <p className="text-sm text-gray-700">
                      You perform best in early morning sessions. Try studying around {bestStudyTime} for optimal retention!
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </div>
  )
}

