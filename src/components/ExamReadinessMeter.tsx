import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  FaCheckCircle,
  FaClock,
  FaBullseye,
  FaSpinner,
  FaCalendar,
  FaExclamationTriangle,
} from 'react-icons/fa'

interface SubjectReadiness {
  subjectName: string
  syllabusCompleted: number
  averageAccuracy: number
  readinessScore: number
  status: 'ready' | 'moderate' | 'needs-attention'
  confidence: 'high' | 'medium' | 'low'
}

interface ExamReadiness {
  overallReadiness: number
  confidenceLevel: 'high' | 'medium' | 'low'
  predictedScore: { min: number; max: number }
  daysRemaining: number
  subjects: SubjectReadiness[]
  recommendations: string[]
}

export default function ExamReadinessMeter() {
  const [readiness, setReadiness] = useState<ExamReadiness | null>(null)
  const [loading, setLoading] = useState(true)
  const [userId, setUserId] = useState<string>('')

  useEffect(() => {
    fetchUserId()
  }, [])

  useEffect(() => {
    if (userId) {
      fetchReadinessData()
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

  const fetchReadinessData = async () => {
    setLoading(true)
    try {
      // Fetch student profile for exam date
      const [profileResponse] = await Promise.all([
        fetch(`/api/student-profile/${userId}`),
      ])

      let examDate = new Date()
      let examDaysRemaining = 90

      if (profileResponse.ok) {
        const profileData = await profileResponse.json()
        if (profileData.success && profileData.profile?.examDate) {
          examDate = new Date(profileData.profile.examDate)
          const now = new Date()
          examDaysRemaining = Math.ceil((examDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
        }
      }

      // Generate mock readiness data
      const mockSubjects: SubjectReadiness[] = [
        {
          subjectName: 'Mathematics',
          syllabusCompleted: 85,
          averageAccuracy: 82,
          readinessScore: 84,
          status: 'ready',
          confidence: 'high',
        },
        {
          subjectName: 'Physics',
          syllabusCompleted: 72,
          averageAccuracy: 68,
          readinessScore: 70,
          status: 'moderate',
          confidence: 'medium',
        },
        {
          subjectName: 'Chemistry',
          syllabusCompleted: 78,
          averageAccuracy: 75,
          readinessScore: 77,
          status: 'moderate',
          confidence: 'medium',
        },
        {
          subjectName: 'Biology',
          syllabusCompleted: 90,
          averageAccuracy: 88,
          readinessScore: 89,
          status: 'ready',
          confidence: 'high',
        },
      ]

      const overallReadiness = Math.round(
        mockSubjects.reduce((sum, s) => sum + s.readinessScore, 0) / mockSubjects.length
      )

      // Determine confidence level
      let confidenceLevel: 'high' | 'medium' | 'low' = 'medium'
      if (overallReadiness >= 80) confidenceLevel = 'high'
      else if (overallReadiness < 60) confidenceLevel = 'low'

      // Calculate predicted score range based on readiness
      const predictedScore = {
        min: Math.round(overallReadiness * 0.9),
        max: Math.round(overallReadiness * 1.1),
      }

      const recommendations = [
        'Focus on Physics numerical problems - practice daily',
        'Review Chemistry formulas and reactions regularly',
        'Maintain consistent study schedule with 15-minute revision sessions',
      ]

      setReadiness({
        overallReadiness,
        confidenceLevel,
        predictedScore,
        daysRemaining: examDaysRemaining,
        subjects: mockSubjects,
        recommendations,
      })

      setLoading(false)
    } catch (error) {
      console.error('Error fetching readiness data:', error)
      setLoading(false)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ready':
        return 'text-green-600'
      case 'moderate':
        return 'text-yellow-600'
      case 'needs-attention':
        return 'text-red-600'
      default:
        return 'text-gray-600'
    }
  }

  const getStatusBgColor = (status: string) => {
    switch (status) {
      case 'ready':
        return 'bg-green-50 border-green-200'
      case 'moderate':
        return 'bg-yellow-50 border-yellow-200'
      case 'needs-attention':
        return 'bg-red-50 border-red-200'
      default:
        return 'bg-gray-50 border-gray-200'
    }
  }

  const getConfidenceColor = (confidence: string) => {
    switch (confidence) {
      case 'high':
        return 'text-green-600'
      case 'medium':
        return 'text-yellow-600'
      case 'low':
        return 'text-red-600'
      default:
        return 'text-gray-600'
    }
  }

  const getConfidenceGradient = (confidence: string) => {
    switch (confidence) {
      case 'high':
        return 'from-green-500 to-emerald-600'
      case 'medium':
        return 'from-yellow-500 to-orange-600'
      case 'low':
        return 'from-red-500 to-rose-600'
      default:
        return 'from-gray-500 to-gray-600'
    }
  }

  const CircularProgress = ({ percentage, size = 180 }: { percentage: number; size?: number }) => {
    const radius = size / 2 - 10
    const circumference = 2 * Math.PI * radius
    const offset = circumference - (percentage / 100) * circumference

    return (
      <div className="relative" style={{ width: size, height: size }}>
        <svg className="transform -rotate-90" width={size} height={size}>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="currentColor"
            strokeWidth="12"
            fill="transparent"
            className="text-gray-200"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="currentColor"
            strokeWidth="12"
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            className={`text-blue-600 transition-all duration-500`}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-4xl font-bold text-gray-900">{percentage}%</span>
          <span className="text-sm text-gray-600">Ready</span>
        </div>
      </div>
    )
  }

  const ConfidenceMeter = ({ level }: { level: string }) => {
    const getPercentage = () => {
      switch (level) {
        case 'high':
          return 85
        case 'medium':
          return 60
        case 'low':
          return 35
        default:
          return 50
      }
    }

    const getLabel = () => {
      switch (level) {
        case 'high':
          return 'High Confidence'
        case 'medium':
          return 'Moderate Confidence'
        case 'low':
          return 'Low Confidence'
        default:
          return 'Unknown'
      }
    }

    return (
      <div className="flex items-center gap-4">
        <div className="flex-1 bg-gray-200 rounded-full h-3">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${getPercentage()}%` }}
            transition={{ duration: 1, ease: 'easeOut' }}
            className={`h-3 rounded-full bg-gradient-to-r ${getConfidenceGradient(level)}`}
          />
        </div>
        <span className="text-sm font-semibold text-gray-700">{getLabel()}</span>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <FaSpinner className="animate-spin text-4xl text-blue-600" />
      </div>
    )
  }

  if (!readiness) {
    return (
      <div className="text-center py-12 bg-white border border-gray-200 rounded-lg">
        <FaCalendar className="text-4xl mx-auto mb-3 text-gray-400" />
        <p className="text-gray-600">No exam readiness data available</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">School/Exam Readiness Meter</h2>
            <p className="text-gray-600">Track your preparation status and predicted performance</p>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 bg-blue-50 border border-blue-200 rounded-lg">
            <FaClock className="text-blue-600" />
            <span className="text-sm font-semibold text-gray-900">{readiness.daysRemaining} Days to Exam</span>
          </div>
        </div>
      </div>

      {/* Overall Readiness Card */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Circular Progress + Prediction */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white border border-gray-200 rounded-lg p-8"
        >
          <div className="flex flex-col items-center mb-6">
            <CircularProgress percentage={readiness.overallReadiness} />
          </div>

          <div className="space-y-4">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <FaBullseye className="text-blue-600" />
                <h3 className="font-semibold text-gray-900">AI Predicted Outcome</h3>
              </div>
              <p className="text-sm text-gray-700">
                If consistency continues, estimated exam performance:{' '}
                <span className="font-bold text-blue-600">
                  {readiness.predictedScore.min}–{readiness.predictedScore.max}%
                </span>
              </p>
            </div>

            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
              <h4 className="font-semibold text-gray-900 mb-3">Confidence Meter</h4>
              <ConfidenceMeter level={readiness.confidenceLevel} />
            </div>
          </div>
        </motion.div>

        {/* Subject-wise Readiness */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white border border-gray-200 rounded-lg p-6"
        >
          <h3 className="text-lg font-bold text-gray-900 mb-4">Subject-wise Readiness</h3>
          <div className="space-y-4">
            {readiness.subjects.map((subject, index) => (
              <div key={index} className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="font-semibold text-gray-900">{subject.subjectName}</span>
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getStatusColor(subject.status)} ${getStatusBgColor(subject.status)}`}>
                      {subject.status === 'ready' ? 'Ready' : subject.status === 'moderate' ? 'Moderate' : 'Needs Attention'}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-lg font-bold text-gray-900">{subject.readinessScore}%</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-gray-50 rounded-lg p-3">
                    <p className="text-xs text-gray-600 mb-1">Syllabus</p>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 bg-gray-200 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full bg-gradient-to-r ${getConfidenceGradient(subject.confidence)}`}
                          style={{ width: `${subject.syllabusCompleted}%` }}
                        />
                      </div>
                      <span className="text-xs font-semibold text-gray-900">{subject.syllabusCompleted}%</span>
                    </div>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-3">
                    <p className="text-xs text-gray-600 mb-1">Accuracy</p>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 bg-gray-200 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full bg-gradient-to-r ${getConfidenceGradient(subject.confidence)}`}
                          style={{ width: `${subject.averageAccuracy}%` }}
                        />
                      </div>
                      <span className="text-xs font-semibold text-gray-900">{subject.averageAccuracy}%</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Recommendations */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-white border border-gray-200 rounded-lg p-6"
      >
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
            <FaExclamationTriangle className="text-purple-600" />
          </div>
          <h3 className="text-lg font-bold text-gray-900">AI Recommendations</h3>
        </div>
        <div className="space-y-3">
          {readiness.recommendations.map((recommendation, index) => (
            <div key={index} className="flex items-start gap-3 bg-purple-50 border border-purple-200 rounded-lg p-4">
              <div className="w-6 h-6 rounded-full bg-purple-600 text-white flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-xs font-bold">{index + 1}</span>
              </div>
              <p className="text-sm text-gray-700">{recommendation}</p>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  )
}

