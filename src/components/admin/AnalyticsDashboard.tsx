import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'
import {
  FaChartLine,
  FaBook,
  FaQuestionCircle,
  FaUsers,
  FaRobot,
  FaCheckCircle,
  FaTimesCircle,
  FaSpinner,
  FaArrowRight,
} from 'react-icons/fa'

interface AverageScore {
  subjectId: string
  subjectName: string
  averageScore: number
  totalAttempts: number
}

interface MostAttemptedChapter {
  chapterId: string
  chapterTitle: string
  chapterNumber: number
  subjectName: string
  attemptCount: number
  uniqueUsers: number
}

interface MostMissedQuestion {
  questionId: string
  questionText: string
  difficulty: string
  chapterTitle: string
  subjectName: string
  missCount: number
  uniqueUsers: number
  averageMarks: number
}

interface EngagementData {
  byDay: Array<{ date: string; count: number }>
  byHour: Array<{ hour: number; count: number }>
}

interface AIInsight {
  type: string
  title: string
  message: string
  action: string
  data: any
  priority: 'high' | 'medium' | 'low'
}

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4']

export default function AnalyticsDashboard() {
  const [selectedClass, setSelectedClass] = useState<number>(10)
  const [loading, setLoading] = useState(false)
  const [averageScores, setAverageScores] = useState<AverageScore[]>([])
  const [mostAttemptedChapters, setMostAttemptedChapters] = useState<MostAttemptedChapter[]>([])
  const [mostMissedQuestions, setMostMissedQuestions] = useState<MostMissedQuestion[]>([])
  const [engagementData, setEngagementData] = useState<EngagementData | null>(null)
  const [aiInsights, setAiInsights] = useState<AIInsight[]>([])
  const [selectedChart, setSelectedChart] = useState<string | null>(null)
  const [generatingQuestions, setGeneratingQuestions] = useState<string | null>(null)

  useEffect(() => {
    fetchAllData()
  }, [selectedClass])

  const fetchAllData = async () => {
    setLoading(true)
    try {
      await Promise.all([
        fetchAverageScores(),
        fetchMostAttemptedChapters(),
        fetchMostMissedQuestions(),
        fetchEngagement(),
        fetchAIInsights(),
      ])
    } finally {
      setLoading(false)
    }
  }

  const fetchAverageScores = async () => {
    try {
      const response = await fetch(`/api/analytics/average-scores?class=${selectedClass}`)
      if (response.ok) {
        const data = await response.json()
        setAverageScores(data.data || [])
      }
    } catch (error) {
      console.error('Error fetching average scores:', error)
    }
  }

  const fetchMostAttemptedChapters = async () => {
    try {
      const response = await fetch(`/api/analytics/most-attempted-chapters?class=${selectedClass}&limit=10`)
      if (response.ok) {
        const data = await response.json()
        setMostAttemptedChapters(data.data || [])
      }
    } catch (error) {
      console.error('Error fetching most attempted chapters:', error)
    }
  }

  const fetchMostMissedQuestions = async () => {
    try {
      const response = await fetch(`/api/analytics/most-missed-questions?class=${selectedClass}&limit=10`)
      if (response.ok) {
        const data = await response.json()
        setMostMissedQuestions(data.data || [])
      }
    } catch (error) {
      console.error('Error fetching most missed questions:', error)
    }
  }

  const fetchEngagement = async () => {
    try {
      const response = await fetch(`/api/analytics/engagement?class=${selectedClass}&days=30`)
      if (response.ok) {
        const data = await response.json()
        setEngagementData(data.data || null)
      }
    } catch (error) {
      console.error('Error fetching engagement:', error)
    }
  }

  const fetchAIInsights = async () => {
    try {
      const response = await fetch(`/api/analytics/ai-insights?class=${selectedClass}`)
      if (response.ok) {
        const data = await response.json()
        setAiInsights(data.insights || [])
      }
    } catch (error) {
      console.error('Error fetching AI insights:', error)
    }
  }

  const handleGenerateQuestions = async (insight: AIInsight) => {
    if (insight.action !== 'generate_questions') return

    setGeneratingQuestions(insight.data.chapterId)
    try {
      // First, generate questions via AI
      const generateResponse = await fetch('/api/ai/generate-questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chapterId: insight.data.chapterId,
          type: 'subjective',
          difficulty: insight.data.difficulty,
          count: insight.data.count,
          reason: insight.data.reason,
        }),
      })

      if (generateResponse.ok) {
        const generateData = await generateResponse.json()
        alert(`Successfully generated ${generateData.questions?.length || 0} questions for ${insight.data.chapterName}!`)
        
        // Remove the insight from the list
        setAiInsights((prev) => prev.filter((i) => i.data.chapterId !== insight.data.chapterId))
        
        // Refresh data
        await fetchAllData()
      } else {
        const errorData = await generateResponse.json()
        alert('Error: ' + (errorData.message || 'Failed to generate questions'))
      }
    } catch (error) {
      console.error('Error generating questions:', error)
      alert('Failed to generate questions: ' + (error as Error).message)
    } finally {
      setGeneratingQuestions(null)
    }
  }

  const formatHour = (hour: number) => {
    return `${hour}:00`
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Analytics & Insights</h1>
          <p className="text-gray-600 mt-1">Performance dashboard and AI-powered recommendations</p>
        </div>
        <div className="flex items-center gap-4">
          <label className="text-sm font-medium text-gray-700">Class:</label>
          <select
            value={selectedClass}
            onChange={(e) => setSelectedClass(parseInt(e.target.value))}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value={9}>Class 9</option>
            <option value={10}>Class 10</option>
            <option value={11}>Class 11</option>
            <option value={12}>Class 12</option>
          </select>
        </div>
      </div>

      {/* AI Insights Section */}
      {aiInsights.length > 0 && (
        <div className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200 rounded-lg p-6">
          <div className="flex items-center gap-3 mb-4">
            <FaRobot className="text-purple-600 text-2xl" />
            <h2 className="text-2xl font-bold text-gray-900">AI Insights & Recommendations</h2>
          </div>
          <div className="space-y-4">
            {aiInsights.map((insight, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                className={`bg-white border-2 rounded-lg p-4 ${
                  insight.priority === 'high' ? 'border-red-300' : insight.priority === 'medium' ? 'border-yellow-300' : 'border-blue-300'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span
                        className={`px-2 py-1 rounded text-xs font-semibold ${
                          insight.priority === 'high' ? 'bg-red-100 text-red-800' : insight.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' : 'bg-blue-100 text-blue-800'
                        }`}
                      >
                        {insight.priority.toUpperCase()}
                      </span>
                      <h3 className="font-bold text-gray-900">{insight.title}</h3>
                    </div>
                    <p className="text-gray-700 mb-3">{insight.message}</p>
                    {insight.action === 'generate_questions' && (
                      <button
                        onClick={() => handleGenerateQuestions(insight)}
                        disabled={generatingQuestions === insight.data.chapterId}
                        className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-400 transition"
                      >
                        {generatingQuestions === insight.data.chapterId ? (
                          <>
                            <FaSpinner className="animate-spin" />
                            Generating...
                          </>
                        ) : (
                          <>
                            <FaCheckCircle />
                            Yes, Generate Questions
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Charts Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <FaSpinner className="animate-spin text-4xl text-blue-600" />
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {/* Average Scores per Subject */}
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                <FaChartLine className="text-blue-600" />
                Average Scores per Subject
              </h3>
              <button
                onClick={() => setSelectedChart(selectedChart === 'average-scores' ? null : 'average-scores')}
                className="text-sm text-blue-600 hover:text-blue-800"
              >
                {selectedChart === 'average-scores' ? 'Hide Details' : 'View Details'}
              </button>
            </div>
            {averageScores.length > 0 ? (
              <>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={averageScores}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="subjectName" angle={-45} textAnchor="end" height={80} />
                    <YAxis />
                    <Tooltip formatter={(value: number) => `${value.toFixed(1)}%`} />
                    <Bar dataKey="averageScore" fill="#3b82f6" name="Average Score (%)" />
                  </BarChart>
                </ResponsiveContainer>
                {selectedChart === 'average-scores' && (
                  <div className="mt-4 space-y-2">
                    {averageScores.map((score) => (
                      <div key={score.subjectId} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                        <span className="font-medium text-gray-900">{score.subjectName}</span>
                        <span className="text-gray-700">
                          {score.averageScore.toFixed(1)}% ({score.totalAttempts} attempts)
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-gray-400">
                No data available
              </div>
            )}
          </div>

          {/* Most Attempted Chapters */}
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                <FaBook className="text-green-600" />
                Most Attempted Chapters
              </h3>
              <button
                onClick={() => setSelectedChart(selectedChart === 'attempted-chapters' ? null : 'attempted-chapters')}
                className="text-sm text-blue-600 hover:text-blue-800"
              >
                {selectedChart === 'attempted-chapters' ? 'Hide Details' : 'View Details'}
              </button>
            </div>
            {mostAttemptedChapters.length > 0 ? (
              <>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={mostAttemptedChapters.slice(0, 5)} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" />
                    <YAxis dataKey="chapterTitle" type="category" width={120} />
                    <Tooltip />
                    <Bar dataKey="attemptCount" fill="#10b981" name="Attempts" />
                  </BarChart>
                </ResponsiveContainer>
                {selectedChart === 'attempted-chapters' && (
                  <div className="mt-4 space-y-2">
                    {mostAttemptedChapters.map((chapter) => (
                      <div key={chapter.chapterId} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                        <div>
                          <span className="font-medium text-gray-900">{chapter.chapterTitle}</span>
                          <span className="text-sm text-gray-500 ml-2">({chapter.subjectName})</span>
                        </div>
                        <span className="text-gray-700">{chapter.attemptCount} attempts</span>
                      </div>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-gray-400">
                No data available
              </div>
            )}
          </div>

          {/* Most Missed Questions */}
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                <FaQuestionCircle className="text-red-600" />
                Most Missed Questions
              </h3>
              <button
                onClick={() => setSelectedChart(selectedChart === 'missed-questions' ? null : 'missed-questions')}
                className="text-sm text-blue-600 hover:text-blue-800"
              >
                {selectedChart === 'missed-questions' ? 'Hide Details' : 'View Details'}
              </button>
            </div>
            {mostMissedQuestions.length > 0 ? (
              <>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={mostMissedQuestions.slice(0, 5)}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="chapterTitle" angle={-45} textAnchor="end" height={80} />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="missCount" fill="#ef4444" name="Misses" />
                  </BarChart>
                </ResponsiveContainer>
                {selectedChart === 'missed-questions' && (
                  <div className="mt-4 space-y-2 max-h-60 overflow-y-auto">
                    {mostMissedQuestions.map((question) => (
                      <div key={question.questionId} className="p-2 bg-gray-50 rounded">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-medium text-gray-900 text-sm">{question.chapterTitle}</span>
                          <span className="text-xs text-gray-500">{question.missCount} misses</span>
                        </div>
                        <p className="text-xs text-gray-600 line-clamp-2">{question.questionText}</p>
                      </div>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-gray-400">
                No data available
              </div>
            )}
          </div>

          {/* Student Engagement */}
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                <FaUsers className="text-purple-600" />
                Student Engagement
              </h3>
            </div>
            {engagementData && engagementData.byHour.length > 0 ? (
              <>
                <div className="mb-6">
                  <h4 className="text-sm font-semibold text-gray-700 mb-2">Activity by Hour</h4>
                  <ResponsiveContainer width="100%" height={200}>
                    <LineChart data={engagementData.byHour}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="hour" tickFormatter={formatHour} />
                      <YAxis />
                      <Tooltip labelFormatter={(value) => `${value}:00`} />
                      <Line type="monotone" dataKey="count" stroke="#8b5cf6" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-gray-700 mb-2">Activity by Day (Last 30 Days)</h4>
                  <ResponsiveContainer width="100%" height={200}>
                    <LineChart data={engagementData.byDay.slice(-7)}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} />
                      <YAxis />
                      <Tooltip labelFormatter={(value) => new Date(value).toLocaleDateString()} />
                      <Line type="monotone" dataKey="count" stroke="#06b6d4" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </>
            ) : (
              <div className="h-[400px] flex items-center justify-center text-gray-400">
                No engagement data available
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

