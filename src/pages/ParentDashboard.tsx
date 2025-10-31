import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  FaUser,
  FaChartLine,
  FaCheckCircle,
  FaClock,
  FaFire,
  FaLightbulb,
  FaBullseye,
  FaBook,
  FaBookOpen,
  FaSpinner,
  FaBell,
  FaCommentAlt,
  FaCalendar,
  FaComments,
} from 'react-icons/fa'
import DailyReportCards from '../components/DailyReportCards'
import WeeklyMonthlyInsights from '../components/WeeklyMonthlyInsights'
import ExamReadinessMeter from '../components/ExamReadinessMeter'
import CommunicationHub from '../components/CommunicationHub'

interface StudentPerformance {
  overallProgress: number
  predictedScore: number
  syllabusCompleted: number
  onTrack: boolean
}

interface SubjectSummary {
  subjectName: string
  progress: number
  mastery: number
  recentTestScore: number
  trend: 'up' | 'down' | 'stable'
}

interface StudyConsistency {
  currentStreak: number
  longestStreak: number
  lastLogin: string
  avgStudyDuration: number
  weeklyHours: number
}

interface AIInsight {
  type: 'performance' | 'schedule' | 'action'
  title: string
  message: string
  priority: 'high' | 'medium' | 'low'
}

interface SuggestedAction {
  subject: string
  action: string
  reason: string
  estimatedTime: string
}

export default function ParentDashboard() {
  const [activeTab, setActiveTab] = useState<'overview' | 'reports' | 'insights' | 'readiness' | 'communication'>('overview')
  const [loading, setLoading] = useState(true)
  const [studentName, setStudentName] = useState('Your Child')
  const [parentName, setParentName] = useState('Parent')
  const [performance, setPerformance] = useState<StudentPerformance | null>(null)
  const [subjects, setSubjects] = useState<SubjectSummary[]>([])
  const [consistency, setConsistency] = useState<StudyConsistency | null>(null)
  const [aiInsights, setAiInsights] = useState<AIInsight[]>([])
  const [suggestedAction, setSuggestedAction] = useState<SuggestedAction | null>(null)
  const [userId, setUserId] = useState<string>('')

  useEffect(() => {
    fetchUserId()
  }, [])

  useEffect(() => {
    if (userId) {
      fetchDashboardData()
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

  const fetchDashboardData = async () => {
    setLoading(true)
    try {
      // Fetch student profile
      const [profileResponse, statsResponse, streakResponse] = await Promise.all([
        fetch(`/api/student-profile/${userId}`),
        fetch(`/api/gamification/stats/${userId}`),
        fetch(`/api/gamification/streak/${userId}`),
      ])

      if (profileResponse.ok) {
        const profileData = await profileResponse.json()
        if (profileData.success && profileData.profile) {
          setStudentName(profileData.profile.name || 'Your Child')
          // In a real app, you'd fetch parent name from parent profile
          setParentName('Parent')
        }
      }

      // Fetch performance data
      const [masteryResponse, performanceResponse] = await Promise.all([
        fetch(`/api/adaptive-learning/chapter-mastery?userId=${userId}`),
        fetch(`/api/evaluation/performance?userId=${userId}`),
      ])

      let overallMastery = 0
      let totalAccuracy = 0
      let questionsAttempted = 0

      if (masteryResponse.ok) {
        const masteryData = await masteryResponse.json()
        if (masteryData.success && masteryData.mastery) {
          overallMastery = masteryData.mastery.masteryLevel || 0
        }
      }

      if (performanceResponse.ok) {
        const perfData = await performanceResponse.json()
        if (perfData.success) {
          totalAccuracy = perfData.averageAccuracy || 0
          questionsAttempted = perfData.questionsAttempted || 0
        }
      }

      // Set performance
      const predictedScore = Math.round(totalAccuracy * 0.95) // Conservative prediction
      setPerformance({
        overallProgress: overallMastery,
        predictedScore,
        syllabusCompleted: Math.round(overallMastery),
        onTrack: predictedScore >= 70,
      })

      // Mock subject summary (in production, fetch from ChapterMastery)
      const mockSubjects: SubjectSummary[] = [
        { subjectName: 'Mathematics', progress: 80, mastery: 78, recentTestScore: 85, trend: 'up' },
        { subjectName: 'Physics', progress: 65, mastery: 68, recentTestScore: 70, trend: 'stable' },
        { subjectName: 'Chemistry', progress: 72, mastery: 70, recentTestScore: 75, trend: 'up' },
        { subjectName: 'Biology', progress: 90, mastery: 88, recentTestScore: 92, trend: 'up' },
        { subjectName: 'English', progress: 85, mastery: 82, recentTestScore: 88, trend: 'up' },
      ]
      setSubjects(mockSubjects)

      // Set consistency data
      let currentStreak = 0
      let lastLogin = 'Today'
      if (streakResponse.ok) {
        const streakData = await streakResponse.json()
        if (streakData.success && streakData.streak) {
          currentStreak = streakData.streak.currentStreak || 0
          const lastActive = streakData.streak.lastActiveDate
          if (lastActive) {
            const date = new Date(lastActive)
            const now = new Date()
            const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24))
            if (diffDays === 0) lastLogin = 'Today'
            else if (diffDays === 1) lastLogin = 'Yesterday'
            else lastLogin = `${diffDays} days ago`
          }
        }
      }

      setConsistency({
        currentStreak,
        longestStreak: currentStreak + 2, // Mock
        lastLogin,
        avgStudyDuration: 2.5,
        weeklyHours: 17.5,
      })

      // Generate AI insights
      generateAIInsights(predictedScore, currentStreak, mockSubjects)
      
      // Generate suggested action
      const weakSubjects = mockSubjects.filter((s) => s.progress < 70)
      if (weakSubjects.length > 0) {
        setSuggestedAction({
          subject: weakSubjects[0].subjectName,
          action: `Quick 10-minute ${weakSubjects[0].subjectName.toLowerCase()} recap`,
          reason: 'This subject needs reinforcement. Evening review improves long-term retention.',
          estimatedTime: '10 minutes',
        })
      }

      setLoading(false)
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
      setLoading(false)
    }
  }

  const generateAIInsights = async (predictedScore: number, streak: number, subjects: SubjectSummary[]) => {
    try {
      const strongSubject = subjects.sort((a, b) => b.mastery - a.mastery)[0]
      const weakSubject = subjects.sort((a, b) => a.mastery - b.mastery)[0]
      const improvedSubjects = subjects.filter((s) => s.trend === 'up')

      const insights: AIInsight[] = []

      // Performance insight
      if (predictedScore >= 80) {
        insights.push({
          type: 'performance',
          title: 'Excellent Progress',
          message: `Your child is on track for a ${predictedScore}% predicted score! They're excelling in ${strongSubject.subjectName} with ${strongSubject.mastery}% mastery.`,
          priority: 'high',
        })
      } else if (predictedScore < 60) {
        insights.push({
          type: 'performance',
          title: 'Needs Attention',
          message: `${weakSubject.subjectName} needs more focus (${weakSubject.mastery}% mastery). Consider scheduling extra practice sessions.`,
          priority: 'high',
        })
      }

      // Schedule insight
      if (streak >= 10) {
        insights.push({
          type: 'schedule',
          title: 'Great Consistency',
          message: 'Your child maintains excellent study habits with consistent daily practice. Keep encouraging this routine!',
          priority: 'medium',
        })
      } else if (streak < 3) {
        insights.push({
          type: 'schedule',
          title: 'Study Routine',
          message: 'Establishing a daily study routine would significantly improve learning outcomes. Start with just 30 minutes a day.',
          priority: 'high',
        })
      }

      // Additional insights
      if (improvedSubjects.length >= 3) {
        insights.push({
          type: 'performance',
          title: 'Strong Improvement',
          message: `Revision scores have improved by 15-20% this week across ${improvedSubjects.map((s) => s.subjectName).join(', ')}.`,
          priority: 'medium',
        })
      }

      // Best study time insight (mock)
      insights.push({
        type: 'schedule',
        title: 'Optimal Study Time',
        message: 'Your child performs best in morning sessions (7-9 AM). Consider scheduling important topics during this window.',
        priority: 'low',
      })

      setAiInsights(insights)
    } catch (error) {
      console.error('Error generating AI insights:', error)
    }
  }

  const getInsightColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'bg-blue-50 border-blue-200'
      case 'medium':
        return 'bg-green-50 border-green-200'
      case 'low':
        return 'bg-gray-50 border-gray-200'
      default:
        return 'bg-gray-50 border-gray-200'
    }
  }

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up':
        return <FaChartLine className="text-green-500" />
      case 'down':
        return <FaChartLine className="text-red-500 rotate-180" />
      default:
        return <FaChartLine className="text-gray-400" />
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <FaSpinner className="animate-spin text-4xl text-blue-600" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-8 py-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Hi {parentName} 👋
            </h1>
            <p className="text-gray-600">
              Here's {studentName}'s learning snapshot
            </p>
          </div>
          <div className="flex items-center gap-4">
            <button className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition">
              <FaBell />
              <span>Notifications</span>
            </button>
            <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white hover:bg-blue-700 rounded-lg transition">
              <FaCommentAlt />
              <span>Contact Teacher</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto p-8">
        {/* Tab Navigation */}
        <div className="bg-white border border-gray-200 rounded-lg mb-6">
          <div className="flex border-b border-gray-200">
            <button
              onClick={() => setActiveTab('overview')}
              className={`flex items-center gap-2 px-6 py-3 text-sm font-medium ${
                activeTab === 'overview'
                  ? 'border-b-2 border-blue-600 text-blue-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <FaChartLine />
              Overview
            </button>
            <button
              onClick={() => setActiveTab('reports')}
              className={`flex items-center gap-2 px-6 py-3 text-sm font-medium ${
                activeTab === 'reports'
                  ? 'border-b-2 border-blue-600 text-blue-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <FaCalendar />
              Daily Reports
            </button>
            <button
              onClick={() => setActiveTab('insights')}
              className={`flex items-center gap-2 px-6 py-3 text-sm font-medium ${
                activeTab === 'insights'
                  ? 'border-b-2 border-blue-600 text-blue-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <FaChartLine />
              Insights
            </button>
            <button
              onClick={() => setActiveTab('readiness')}
              className={`flex items-center gap-2 px-6 py-3 text-sm font-medium ${
                activeTab === 'readiness'
                  ? 'border-b-2 border-blue-600 text-blue-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <FaBullseye />
              Exam Readiness
            </button>
            <button
              onClick={() => setActiveTab('communication')}
              className={`flex items-center gap-2 px-6 py-3 text-sm font-medium ${
                activeTab === 'communication'
                  ? 'border-b-2 border-blue-600 text-blue-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <FaComments />
              Communication
            </button>
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === 'reports' ? (
          <DailyReportCards />
        ) : activeTab === 'insights' ? (
          <WeeklyMonthlyInsights />
        ) : activeTab === 'readiness' ? (
          <ExamReadinessMeter />
        ) : activeTab === 'communication' ? (
          <CommunicationHub />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Performance Card */}
          <div className="lg:col-span-2 space-y-6">
            {/* Performance Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white border border-gray-200 rounded-lg p-6"
            >
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-full bg-gradient-to-r from-blue-500 to-indigo-600 flex items-center justify-center">
                  <FaBullseye className="text-white text-xl" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900">Performance Overview</h2>
                  <p className="text-sm text-gray-600">Overall learning progress</p>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex-1">
                  {performance && (
                    <>
                      <div className="mb-4">
                        <div className="flex items-end gap-2 mb-2">
                          <span className="text-4xl font-bold text-gray-900">{performance.overallProgress}%</span>
                          <span className="text-lg text-gray-600 mb-1">Syllabus Completed</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-3">
                          <div
                            className="bg-gradient-to-r from-blue-500 to-indigo-600 h-3 rounded-full transition-all duration-500"
                            style={{ width: `${performance.overallProgress}%` }}
                          />
                        </div>
                      </div>
                      <div className={`flex items-center gap-2 px-4 py-3 rounded-lg ${
                        performance.onTrack ? 'bg-green-50 border border-green-200' : 'bg-orange-50 border border-orange-200'
                      }`}>
                        <FaCheckCircle className={performance.onTrack ? 'text-green-600' : 'text-orange-600'} />
                        <div>
                          <p className="font-semibold text-gray-900">
                            {performance.onTrack ? 'On Track' : 'Needs Focus'}
                          </p>
                          <p className="text-sm text-gray-600">
                            Predicted Score: <span className="font-bold">{performance.predictedScore}%</span> 📈
                          </p>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </motion.div>

            {/* Subject Summary */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white border border-gray-200 rounded-lg p-6"
            >
              <h3 className="text-lg font-bold text-gray-900 mb-4">Subject Summary</h3>
              <div className="space-y-4">
                {subjects.map((subject, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="font-semibold text-gray-900 w-28">{subject.subjectName}</span>
                        <span className="text-sm text-gray-600">{subject.recentTestScore}%</span>
                        {getTrendIcon(subject.trend)}
                      </div>
                      <div className="text-right">
                        <span className="text-sm font-semibold text-gray-900">{subject.progress}%</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 bg-gray-200 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full transition-all duration-500 ${
                            subject.progress >= 80
                              ? 'bg-gradient-to-r from-green-500 to-emerald-600'
                              : subject.progress >= 60
                              ? 'bg-gradient-to-r from-blue-500 to-indigo-600'
                              : 'bg-gradient-to-r from-orange-500 to-red-600'
                          }`}
                          style={{ width: `${subject.progress}%` }}
                        />
                      </div>
                      <span className="text-xs text-gray-500 w-12">{subject.mastery}% mastery</span>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            {/* Study Consistency */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white border border-gray-200 rounded-lg p-6"
            >
              <div className="flex items-center gap-3 mb-4">
                <FaClock className="text-blue-600" />
                <h3 className="text-lg font-bold text-gray-900">Study Consistency</h3>
              </div>
              {consistency && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <FaFire className="text-orange-500" />
                      <span className="text-sm text-gray-600">Current Streak</span>
                    </div>
                    <span className="text-xl font-bold text-gray-900">{consistency.currentStreak} days</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Longest Streak</span>
                    <span className="font-semibold text-gray-900">{consistency.longestStreak} days</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Last Active</span>
                    <span className="font-semibold text-gray-900">{consistency.lastLogin}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Weekly Hours</span>
                    <span className="font-semibold text-gray-900">{consistency.weeklyHours}h</span>
                  </div>
                </div>
              )}
            </motion.div>

            {/* AI Insights Box */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-white border border-gray-200 rounded-lg p-6"
            >
              <div className="flex items-center gap-3 mb-4">
                <FaLightbulb className="text-yellow-500" />
                <h3 className="text-lg font-bold text-gray-900">AI Insights</h3>
              </div>
              <div className="space-y-3">
                {aiInsights.slice(0, 3).map((insight, index) => (
                  <div key={index} className={`border rounded-lg p-4 ${getInsightColor(insight.priority)}`}>
                    <p className="text-xs font-semibold text-gray-700 mb-1">{insight.title}</p>
                    <p className="text-sm text-gray-700">{insight.message}</p>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Suggested Action */}
            {suggestedAction && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg p-6 text-white"
              >
                <div className="flex items-center gap-3 mb-3">
                  <FaBook className="text-xl" />
                  <h3 className="text-lg font-bold">Suggested Action</h3>
                </div>
                <p className="text-sm mb-2">{suggestedAction.action}</p>
                <p className="text-xs text-purple-100 mb-3">{suggestedAction.reason}</p>
                <div className="flex items-center justify-between bg-white/20 rounded-lg p-3">
                  <span className="text-sm">Estimated Time</span>
                  <span className="font-bold">{suggestedAction.estimatedTime}</span>
                </div>
              </motion.div>
            )}
          </div>
        </div>
        )}
      </div>
    </div>
  )
}

