import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  FaChartLine,
  FaArrowUp,
  FaExclamationTriangle,
  FaLightbulb,
  FaBook,
  FaSpinner,
  FaArrowDown,
  FaMinus,
} from 'react-icons/fa'
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area } from 'recharts'

interface WeeklyData {
  week: string
  averageScore: number
  consistencyScore: number
  hoursStudied: number
}

interface MonthlyData {
  month: string
  averageScore: number
  totalHours: number
  chaptersCompleted: number
}

interface SubjectImprovement {
  subjectName: string
  previousScore: number
  currentScore: number
  improvement: number
  trend: 'up' | 'down' | 'stable'
}

interface AreaOfConcern {
  area: string
  severity: 'high' | 'medium' | 'low'
  description: string
  suggestion: string
}

interface AIInsight {
  type: 'performance' | 'schedule' | 'strategy'
  title: string
  message: string
  icon: string
}

interface ParentTip {
  title: string
  tip: string
  science: string
}

export default function WeeklyMonthlyInsights() {
  const [timeframe, setTimeframe] = useState<'weekly' | 'monthly'>('weekly')
  const [loading, setLoading] = useState(true)
  const [weeklyData, setWeeklyData] = useState<WeeklyData[]>([])
  const [monthlyData, setMonthlyData] = useState<MonthlyData[]>([])
  const [improvements, setImprovements] = useState<SubjectImprovement[]>([])
  const [concerns, setConcerns] = useState<AreaOfConcern[]>([])
  const [aiInsights, setAiInsights] = useState<AIInsight[]>([])
  const [parentTip, setParentTip] = useState<ParentTip | null>(null)
  const [userId, setUserId] = useState<string>('')

  useEffect(() => {
    fetchUserId()
  }, [])

  useEffect(() => {
    if (userId) {
      fetchInsightsData()
    }
  }, [userId, timeframe])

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

  const fetchInsightsData = async () => {
    setLoading(true)
    try {
      // Fetch performance data
      const [performanceResponse] = await Promise.all([
        fetch(`/api/evaluation/performance?userId=${userId}`),
      ])

      // Generate mock weekly data
      const mockWeeklyData: WeeklyData[] = [
        { week: 'Week 1', averageScore: 68, consistencyScore: 72, hoursStudied: 12 },
        { week: 'Week 2', averageScore: 71, consistencyScore: 75, hoursStudied: 14 },
        { week: 'Week 3', averageScore: 74, consistencyScore: 73, hoursStudied: 16 },
        { week: 'Week 4', averageScore: 77, consistencyScore: 78, hoursStudied: 17 },
        { week: 'Week 5', averageScore: 75, consistencyScore: 80, hoursStudied: 18 },
        { week: 'Week 6', averageScore: 79, consistencyScore: 82, hoursStudied: 19 },
      ]
      setWeeklyData(mockWeeklyData)

      // Generate mock monthly data
      const mockMonthlyData: MonthlyData[] = [
        { month: 'Jul', averageScore: 65, totalHours: 45, chaptersCompleted: 8 },
        { month: 'Aug', averageScore: 68, totalHours: 52, chaptersCompleted: 10 },
        { month: 'Sep', averageScore: 71, totalHours: 58, chaptersCompleted: 12 },
        { month: 'Oct', averageScore: 75, totalHours: 64, chaptersCompleted: 15 },
      ]
      setMonthlyData(mockMonthlyData)

      // Generate subject improvements
      const mockImprovements: SubjectImprovement[] = [
        { subjectName: 'Mathematics', previousScore: 65, currentScore: 82, improvement: 17, trend: 'up' },
        { subjectName: 'Physics', previousScore: 58, currentScore: 70, improvement: 12, trend: 'up' },
        { subjectName: 'Chemistry', previousScore: 72, currentScore: 75, improvement: 3, trend: 'up' },
        { subjectName: 'Biology', previousScore: 80, currentScore: 85, improvement: 5, trend: 'up' },
      ]
      setImprovements(mockImprovements)

      // Generate areas of concern
      const mockConcerns: AreaOfConcern[] = [
        {
          area: 'Physics Numericals',
          severity: 'high',
          description: '70% of errors occur in Physics numerical problems',
          suggestion: 'Try short practice sessions (15-20 mins) focusing on problem-solving approach',
        },
        {
          area: 'Long Answer Questions',
          severity: 'medium',
          description: 'Struggling with long-answer question structure and explanation',
          suggestion: 'Practice writing step-by-step solutions and explaining concepts clearly',
        },
      ]
      setConcerns(mockConcerns)

      // Generate AI insights
      const mockInsights: AIInsight[] = [
        {
          type: 'performance',
          title: 'Long-Answer Difficulty',
          message: 'Your child struggles most with long-answer questions. Practice structured explanations.',
          icon: '📝',
        },
        {
          type: 'schedule',
          title: 'Sunday Breaks Boost Performance',
          message: 'Sunday breaks improve next-day accuracy by 15%. Rest is essential for retention.',
          icon: '💤',
        },
        {
          type: 'strategy',
          title: 'Practice Session Timing',
          message: '70% of errors occur in Physics numericals — try short 15-minute practice sessions.',
          icon: '⚡',
        },
      ]
      setAiInsights(mockInsights)

      // Generate parent tip
      setParentTip({
        title: 'Teaching Boosts Memory',
        tip: "Ask them to explain a topic to you — teaching boosts memory by 50%.",
        science: 'Based on research: The Feynman Technique shows explaining concepts to others solidifies understanding.',
      })

      setLoading(false)
    } catch (error) {
      console.error('Error fetching insights data:', error)
      setLoading(false)
    }
  }

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up':
        return <FaArrowUp className="text-green-500" />
      case 'down':
        return <FaArrowDown className="text-red-500" />
      default:
        return <FaMinus className="text-gray-400" />
    }
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high':
        return 'bg-red-50 border-red-200'
      case 'medium':
        return 'bg-orange-50 border-orange-200'
      case 'low':
        return 'bg-yellow-50 border-yellow-200'
      default:
        return 'bg-gray-50 border-gray-200'
    }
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
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Weekly & Monthly Insights</h2>
            <p className="text-gray-600">Deep dive into learning patterns and progress trends</p>
          </div>
          <div className="flex gap-2 border border-gray-200 rounded-lg p-1">
            <button
              onClick={() => setTimeframe('weekly')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition ${
                timeframe === 'weekly'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              Weekly
            </button>
            <button
              onClick={() => setTimeframe('monthly')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition ${
                timeframe === 'monthly'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              Monthly
            </button>
          </div>
        </div>
      </div>

      {/* Trend Graph */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white border border-gray-200 rounded-lg p-6"
      >
        <h3 className="text-lg font-bold text-gray-900 mb-4">Trend Graph</h3>
        <ResponsiveContainer width="100%" height={300}>
          {timeframe === 'weekly' ? (
            <AreaChart data={weeklyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="week" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Area type="monotone" dataKey="averageScore" stroke="#8B5CF6" fill="#8B5CF6" fillOpacity={0.3} name="Average Score" />
              <Area type="monotone" dataKey="consistencyScore" stroke="#3B82F6" fill="#3B82F6" fillOpacity={0.3} name="Consistency Score" />
              <Area type="monotone" dataKey="hoursStudied" stroke="#10B981" fill="#10B981" fillOpacity={0.3} name="Hours Studied" />
            </AreaChart>
          ) : (
            <BarChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="averageScore" fill="#8B5CF6" name="Average Score" />
              <Bar dataKey="totalHours" fill="#3B82F6" name="Total Hours" />
              <Bar dataKey="chaptersCompleted" fill="#10B981" name="Chapters Completed" />
            </BarChart>
          )}
        </ResponsiveContainer>
      </motion.div>

      {/* Grid Layout */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Most Improved Subjects */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white border border-gray-200 rounded-lg p-6"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
              <FaArrowUp className="text-green-600" />
            </div>
            <h3 className="text-lg font-bold text-gray-900">Most Improved Subjects</h3>
          </div>
          <div className="space-y-4">
            {improvements.map((improvement, index) => (
              <div key={index} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="font-semibold text-gray-900">{improvement.subjectName}</span>
                    {getTrendIcon(improvement.trend)}
                  </div>
                  <div className="text-right">
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-gray-600">Previous: {improvement.previousScore}%</span>
                      <span className="text-lg font-bold text-gray-900">→ {improvement.currentScore}%</span>
                    </div>
                  </div>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-gradient-to-r from-green-500 to-emerald-600 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${improvement.currentScore}%` }}
                  />
                </div>
                <div className="text-right">
                  <span className="text-sm font-semibold text-green-600">+{improvement.improvement}% improvement</span>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Areas Needing Attention */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white border border-gray-200 rounded-lg p-6"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
              <FaExclamationTriangle className="text-red-600" />
            </div>
            <h3 className="text-lg font-bold text-gray-900">Areas Needing Attention</h3>
          </div>
          <div className="space-y-4">
            {concerns.map((concern, index) => (
              <div key={index} className={`border rounded-lg p-4 ${getSeverityColor(concern.severity)}`}>
                <div className="flex items-start justify-between mb-2">
                  <h4 className="font-semibold text-gray-900">{concern.area}</h4>
                  <span className={`px-2 py-1 rounded text-xs font-semibold ${
                    concern.severity === 'high'
                      ? 'bg-red-200 text-red-700'
                      : concern.severity === 'medium'
                      ? 'bg-orange-200 text-orange-700'
                      : 'bg-yellow-200 text-yellow-700'
                  }`}>
                    {concern.severity.toUpperCase()}
                  </span>
                </div>
                <p className="text-sm text-gray-700 mb-2">{concern.description}</p>
                <div className="bg-white border border-gray-200 rounded-lg p-3">
                  <p className="text-xs font-semibold text-gray-900 mb-1">💡 Suggestion:</p>
                  <p className="text-sm text-gray-700">{concern.suggestion}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* AI Insights */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-white border border-gray-200 rounded-lg p-6"
      >
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
            <FaChartLine className="text-blue-600" />
          </div>
          <h3 className="text-lg font-bold text-gray-900">Smart Insights</h3>
        </div>
        <div className="grid md:grid-cols-3 gap-4">
          {aiInsights.map((insight, index) => (
            <div key={index} className="bg-gray-50 border border-gray-200 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-2xl">{insight.icon}</span>
                <h4 className="font-semibold text-gray-900 text-sm">{insight.title}</h4>
              </div>
              <p className="text-sm text-gray-700">{insight.message}</p>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Parent Tip of the Week */}
      {parentTip && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg p-6 text-white"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur flex items-center justify-center">
              <FaLightbulb className="text-2xl" />
            </div>
            <div>
              <h3 className="text-xl font-bold">Parent Tip of the Week</h3>
              <p className="text-purple-100 text-sm">Science-backed advice</p>
            </div>
          </div>
          <div className="space-y-3">
            <h4 className="text-lg font-semibold">{parentTip.title}</h4>
            <p className="text-lg">{parentTip.tip}</p>
            <div className="bg-white/20 backdrop-blur rounded-lg p-4">
              <p className="text-sm text-purple-100">{parentTip.science}</p>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  )
}

