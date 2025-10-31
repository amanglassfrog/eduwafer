import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FaScroll,
  FaClock,
  FaPlay,
  FaCheckCircle,
  FaChartLine,
  FaRobot,
  FaTrophy,
  FaExclamationTriangle,
  FaArrowLeft,
  FaLightbulb,
  FaSpinner,
  FaCalendarAlt,
  FaFlag,
} from 'react-icons/fa'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts'
import QuestionDisplay from './QuestionDisplay'
import { Question, QuestionAnswer } from '../types/question'

interface Test {
  _id: string
  title: string
  subjectId: {
    _id: string
    name: string
    class: number
  }
  class: number
  duration: number
  difficultyMix: {
    easy: number
    medium: number
    hard: number
  }
  totalMarks: number
  questions: Array<{
    questionId: string | Question
    section: 'A' | 'B' | 'C'
    marks: number
    order: number
  }>
  assignedTo?: string[]
  createdAt: string
}

interface TestAttempt {
  _id?: string
  testId: string
  userId: string
  answers: Record<string, QuestionAnswer>
  timeSpent: Record<string, number> // questionId -> seconds
  submittedAt?: Date
  score?: number
  totalMarks?: number
}

interface AnalysisReport {
  strengths: string[]
  weaknesses: string[]
  timePerQuestion: Array<{ questionId: string; timeSpent: number; questionNumber: number }>
  nextFocusChapter: string
  percentile: number
  score: number
  totalMarks: number
  chapterPerformance: Array<{ chapter: string; score: number; total: number }>
  difficultyBreakdown: {
    easy: { correct: number; total: number }
    medium: { correct: number; total: number }
    hard: { correct: number; total: number }
  }
}

export default function MockTests() {
  const [activeTab, setActiveTab] = useState<'assigned' | 'practice'>('assigned')
  const [assignedTests, setAssignedTests] = useState<Test[]>([])
  const [practiceTests, setPracticeTests] = useState<Test[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedTest, setSelectedTest] = useState<Test | null>(null)
  const [testAttempt, setTestAttempt] = useState<TestAttempt | null>(null)
  const [showAnalysis, setShowAnalysis] = useState(false)
  const [analysisReport, setAnalysisReport] = useState<AnalysisReport | null>(null)
  const [studentProfile, setStudentProfile] = useState<any>(null)

  useEffect(() => {
    fetchStudentProfile()
    fetchTests()
  }, [activeTab])

  const fetchStudentProfile = async () => {
    try {
      const userData = localStorage.getItem('user')
      if (!userData) return

      const user = JSON.parse(userData)
      const userId = user._id || user.id

      const response = await fetch(`/api/student-profile/${userId}`)
      if (response.ok) {
        const data = await response.json()
        if (data.success && data.profile) {
          setStudentProfile(data.profile)
        }
      }
    } catch (error) {
      console.error('Error fetching profile:', error)
    }
  }

  const fetchTests = async () => {
    setLoading(true)
    try {
      const userData = localStorage.getItem('user')
      if (!userData) return

      const user = JSON.parse(userData)
      const userId = user._id || user.id

      if (activeTab === 'assigned') {
        // Fetch tests assigned to this user
        const response = await fetch(`/api/tests?assignedTo=${userId}`)
        if (response.ok) {
          const data = await response.json()
          setAssignedTests(data.tests || [])
        }
      } else {
        // Fetch practice tests (AI-recommended based on student profile)
        const profile = studentProfile
        if (profile) {
          const response = await fetch(
            `/api/tests/recommended?class=${profile.class}&board=${profile.board}&subjects=${profile.subjects?.map((s: any) => s._id || s).join(',')}`
          )
          if (response.ok) {
            const data = await response.json()
            setPracticeTests(data.tests || [])
          } else {
            // Fallback: fetch all tests for their class
            const fallbackResponse = await fetch(`/api/tests?class=${profile.class}`)
            if (fallbackResponse.ok) {
              const data = await fallbackResponse.json()
              setPracticeTests(data.tests || [])
            }
          }
        }
      }
    } catch (error) {
      console.error('Error fetching tests:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleStartTest = (test: Test) => {
    setSelectedTest(test)
    setTestAttempt({
      testId: test._id,
      userId: '', // Will be set from localStorage
      answers: {},
      timeSpent: {},
    })
  }

  const handleSubmitTest = async (attempt: TestAttempt) => {
    try {
      const userData = localStorage.getItem('user')
      if (!userData) return

      const user = JSON.parse(userData)
      const userId = user._id || user.id

      // Submit test attempt
      const response = await fetch('/api/tests/attempt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...attempt,
          userId,
        }),
      })

      if (response.ok) {
        const data = await response.json()
        // Generate AI analysis
        await generateAnalysis(attempt, data.score || 0, data.totalMarks || selectedTest?.totalMarks || 0)
      }
    } catch (error) {
      console.error('Error submitting test:', error)
    }
  }

  const generateAnalysis = async (attempt: TestAttempt, score: number, totalMarks: number) => {
    try {
      const response = await fetch('/api/ai/test-analysis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          testId: attempt.testId,
          userId: attempt.userId,
          answers: attempt.answers,
          timeSpent: attempt.timeSpent,
          score,
          totalMarks,
        }),
      })

      if (response.ok) {
        const data = await response.json()
        setAnalysisReport(data.analysis)
        setShowAnalysis(true)
      }
    } catch (error) {
      console.error('Error generating analysis:', error)
    }
  }

  if (selectedTest && testAttempt) {
    return (
      <TestAttemptView
        test={selectedTest}
        attempt={testAttempt}
        onUpdateAttempt={(updated) => setTestAttempt(updated)}
        onSubmit={handleSubmitTest}
        onBack={() => {
          setSelectedTest(null)
          setTestAttempt(null)
        }}
      />
    )
  }

  if (showAnalysis && analysisReport) {
    return (
      <AnalysisReportView
        report={analysisReport}
        test={selectedTest!}
        onBack={() => {
          setShowAnalysis(false)
          setAnalysisReport(null)
          setSelectedTest(null)
          setTestAttempt(null)
        }}
      />
    )
  }

  const tests = activeTab === 'assigned' ? assignedTests : practiceTests

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Mock Tests</h2>

        {/* Tabs */}
        <div className="flex items-center gap-2 border-b border-gray-200">
          <button
            type="button"
            onClick={() => setActiveTab('assigned')}
            className={`px-6 py-3 font-semibold transition border-b-2 ${
              activeTab === 'assigned'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            Assigned Tests
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('practice')}
            className={`px-6 py-3 font-semibold transition border-b-2 ${
              activeTab === 'practice'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            Practice Tests
          </button>
        </div>
      </div>

      {/* Test Cards */}
      {loading ? (
        <div className="flex items-center justify-center min-h-[400px]">
          <FaSpinner className="animate-spin text-4xl text-blue-600" />
        </div>
      ) : tests.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-lg p-12 text-center">
          <FaScroll className="text-gray-400 text-5xl mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No Tests Available</h3>
          <p className="text-gray-600">
            {activeTab === 'assigned'
              ? 'No tests have been assigned to you yet.'
              : 'No practice tests available. Check back later!'}
          </p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tests.map((test) => (
            <TestCard key={test._id} test={test} onAttempt={() => handleStartTest(test)} />
          ))}
        </div>
      )}
    </div>
  )
}

// Test Card Component
function TestCard({ test, onAttempt }: { test: Test; onAttempt: () => void }) {
  const getDifficultyColor = (mix: { easy: number; medium: number; hard: number }) => {
    const avg = (mix.easy + mix.medium * 2 + mix.hard * 3) / 100
    if (avg < 1.5) return 'bg-green-100 text-green-700'
    if (avg < 2.5) return 'bg-yellow-100 text-yellow-700'
    return 'bg-red-100 text-red-700'
  }

  const getDifficultyLabel = (mix: { easy: number; medium: number; hard: number }) => {
    const avg = (mix.easy + mix.medium * 2 + mix.hard * 3) / 100
    if (avg < 1.5) return 'Easy'
    if (avg < 2.5) return 'Medium'
    return 'Hard'
  }

  const questionCount = test.questions.length
  const chapters = new Set(
    test.questions
      .map((q) => {
        const question = typeof q.questionId === 'object' ? q.questionId : null
        return question && 'chapterId' in question ? (question.chapterId as any)?.toString() : null
      })
      .filter((c) => c)
  )

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-lg transition"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="text-lg font-bold text-gray-900 mb-2">{test.title}</h3>
          <p className="text-sm text-gray-600">
            {test.subjectId?.name || 'Subject'} • Class {test.class}
          </p>
        </div>
      </div>

      <div className="space-y-3 mb-4">
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <FaClock className="text-gray-400" />
          <span>{test.duration} minutes</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <FaFlag className="text-gray-400" />
          <span className={`px-2 py-1 rounded text-xs font-semibold ${getDifficultyColor(test.difficultyMix)}`}>
            {getDifficultyLabel(test.difficultyMix)}
          </span>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <FaScroll className="text-gray-400" />
          <span>{questionCount} questions • {test.totalMarks} marks</span>
        </div>
        {chapters.size > 0 && (
          <div className="text-sm text-gray-600">
            <span className="font-medium">Chapters:</span> {chapters.size} covered
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={onAttempt}
        className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-semibold flex items-center justify-center gap-2"
      >
        <FaPlay />
        Attempt Test
      </button>
    </motion.div>
  )
}

// Test Attempt View Component
function TestAttemptView({
  test,
  attempt,
  onUpdateAttempt,
  onSubmit,
  onBack,
}: {
  test: Test
  attempt: TestAttempt
  onUpdateAttempt: (attempt: TestAttempt) => void
  onSubmit: (attempt: TestAttempt) => void
  onBack: () => void
}) {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [timeRemaining, setTimeRemaining] = useState(test.duration * 60) // seconds
  const [questionStartTime, setQuestionStartTime] = useState(Date.now())
  const [reviewedQuestions, setReviewedQuestions] = useState<Set<number>>(new Set())

  const questions = test.questions
    .map((q) => {
      const question = typeof q.questionId === 'object' ? q.questionId : null
      return question
    })
    .filter((q) => q) as Question[]

  useEffect(() => {
    // Timer
    const interval = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 0) {
          clearInterval(interval)
          handleAutoSubmit()
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    // Track time spent on current question
    const now = Date.now()
    const timeSpent = Math.floor((now - questionStartTime) / 1000)

    if (currentQuestionIndex > 0 && questions[currentQuestionIndex - 1]) {
      const prevQuestion = questions[currentQuestionIndex - 1]
      const newTimeSpent = { ...attempt.timeSpent }
      newTimeSpent[prevQuestion._id] = (newTimeSpent[prevQuestion._id] || 0) + timeSpent
      onUpdateAttempt({ ...attempt, timeSpent: newTimeSpent })
    }

    setQuestionStartTime(Date.now())
  }, [currentQuestionIndex])

  const handleAnswer = (answer: QuestionAnswer) => {
    const question = questions[currentQuestionIndex]
    onUpdateAttempt({
      ...attempt,
      answers: {
        ...attempt.answers,
        [question._id]: answer,
      },
    })
  }

  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1)
    }
  }

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1)
    }
  }

  const handleMarkReview = () => {
    const newReviewed = new Set(reviewedQuestions)
    if (newReviewed.has(currentQuestionIndex)) {
      newReviewed.delete(currentQuestionIndex)
    } else {
      newReviewed.add(currentQuestionIndex)
    }
    setReviewedQuestions(newReviewed)
  }

  const handleAutoSubmit = () => {
    onSubmit(attempt)
  }

  const handleSubmit = () => {
    // Track time for current question
    const now = Date.now()
    const timeSpent = Math.floor((now - questionStartTime) / 1000)
    const question = questions[currentQuestionIndex]
    const finalTimeSpent = {
      ...attempt.timeSpent,
      [question._id]: (attempt.timeSpent[question._id] || 0) + timeSpent,
    }

    onSubmit({ ...attempt, timeSpent: finalTimeSpent, submittedAt: new Date() })
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const currentQuestion = questions[currentQuestionIndex]
  const answeredCount = Object.keys(attempt.answers).length
  const progress = (answeredCount / questions.length) * 100

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="sticky top-0 bg-white border-b border-gray-200 z-10 p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={onBack}
              className="p-2 hover:bg-gray-100 rounded-lg transition"
            >
              <FaArrowLeft className="text-gray-600" />
            </button>
            <div>
              <h2 className="text-xl font-bold text-gray-900">{test.title}</h2>
              <p className="text-sm text-gray-600">
                {test.subjectId?.name} • {questions.length} questions • {test.totalMarks} marks
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className={`px-4 py-2 rounded-lg font-semibold ${
              timeRemaining < 300 ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'
            }`}>
              <FaClock className="inline mr-2" />
              {formatTime(timeRemaining)}
            </div>
            <div className="px-4 py-2 bg-gray-100 rounded-lg">
              <span className="font-semibold text-gray-900">
                {answeredCount} / {questions.length}
              </span>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-blue-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Question Navigation */}
      <div className="bg-gray-50 border-b border-gray-200 p-4">
        <div className="flex items-center gap-2 flex-wrap">
          {questions.map((q, idx) => {
            const isAnswered = attempt.answers[q._id] !== undefined
            const isReviewed = reviewedQuestions.has(idx)
            const isCurrent = idx === currentQuestionIndex

            return (
              <button
                key={q._id}
                type="button"
                onClick={() => setCurrentQuestionIndex(idx)}
                className={`w-10 h-10 rounded-lg text-sm font-semibold transition ${
                  isCurrent
                    ? 'bg-blue-600 text-white ring-2 ring-blue-300'
                    : isAnswered
                    ? 'bg-green-500 text-white'
                    : isReviewed
                    ? 'bg-yellow-500 text-white'
                    : 'bg-white border border-gray-300 text-gray-700 hover:border-blue-400'
                }`}
              >
                {idx + 1}
              </button>
            )
          })}
        </div>
      </div>

      {/* Question Display */}
      <div className="max-w-4xl mx-auto p-6">
        <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
          <QuestionDisplay
            question={currentQuestion}
            onSubmit={handleAnswer}
            showTimer={false}
            allowHints={false}
            currentQuestion={currentQuestionIndex + 1}
            totalQuestions={questions.length}
            onNext={handleNext}
            onPrevious={handlePrevious}
            onMarkReview={handleMarkReview}
            loading={false}
          />
        </div>

        {/* Navigation Buttons */}
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={handlePrevious}
            disabled={currentQuestionIndex === 0}
            className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition"
          >
            Previous
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleMarkReview}
              className={`px-4 py-2 rounded-lg transition ${
                reviewedQuestions.has(currentQuestionIndex)
                  ? 'bg-yellow-500 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              {reviewedQuestions.has(currentQuestionIndex) ? 'Reviewed' : 'Mark for Review'}
            </button>
            {currentQuestionIndex < questions.length - 1 ? (
              <button
                type="button"
                onClick={handleNext}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
              >
                Next
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmit}
                className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-semibold"
              >
                Submit Test
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

// Analysis Report View Component
function AnalysisReportView({
  report,
  test,
  onBack,
}: {
  report: AnalysisReport
  test: Test
  onBack: () => void
}) {
  const timeChartData = report.timePerQuestion.map((item) => ({
    name: `Q${item.questionNumber}`,
    time: item.timeSpent,
  }))

  const difficultyData = [
    { name: 'Easy', correct: report.difficultyBreakdown.easy.correct, total: report.difficultyBreakdown.easy.total },
    { name: 'Medium', correct: report.difficultyBreakdown.medium.correct, total: report.difficultyBreakdown.medium.total },
    { name: 'Hard', correct: report.difficultyBreakdown.hard.correct, total: report.difficultyBreakdown.hard.total },
  ]

  const chapterData = report.chapterPerformance.map((cp) => ({
    name: cp.chapter,
    score: Math.round((cp.score / cp.total) * 100),
  }))

  const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6']

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={onBack}
              className="p-2 hover:bg-gray-100 rounded-lg transition"
            >
              <FaArrowLeft className="text-gray-600" />
            </button>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Test Analysis Report</h2>
              <p className="text-gray-600 mt-1">{test.title}</p>
            </div>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold text-blue-600">
              {Math.round((report.score / report.totalMarks) * 100)}%
            </div>
            <div className="text-sm text-gray-500">
              {report.score} / {report.totalMarks} marks
            </div>
          </div>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid md:grid-cols-4 gap-4">
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <div className="flex items-center gap-3 mb-2">
            <FaTrophy className="text-yellow-500 text-xl" />
            <span className="font-semibold text-gray-900">Percentile</span>
          </div>
          <div className="text-3xl font-bold text-gray-900">{report.percentile}</div>
          <div className="text-sm text-gray-500">among 200 peers</div>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <div className="flex items-center gap-3 mb-2">
            <FaCheckCircle className="text-green-500 text-xl" />
            <span className="font-semibold text-gray-900">Score</span>
          </div>
          <div className="text-3xl font-bold text-gray-900">{report.score}</div>
          <div className="text-sm text-gray-500">out of {report.totalMarks}</div>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <div className="flex items-center gap-3 mb-2">
            <FaLightbulb className="text-blue-500 text-xl" />
            <span className="font-semibold text-gray-900">Next Focus</span>
          </div>
          <div className="text-lg font-bold text-gray-900 truncate">{report.nextFocusChapter}</div>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <div className="flex items-center gap-3 mb-2">
            <FaChartLine className="text-purple-500 text-xl" />
            <span className="font-semibold text-gray-900">Performance</span>
          </div>
          <div className="text-3xl font-bold text-gray-900">
            {report.strengths.length > report.weaknesses.length ? 'Good' : 'Needs Work'}
          </div>
        </div>
      </div>

      {/* Strengths & Weaknesses */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
            <FaCheckCircle className="text-green-600" />
            Strengths
          </h3>
          <div className="space-y-2">
            {report.strengths.length > 0 ? (
              report.strengths.map((strength, idx) => (
                <div key={idx} className="flex items-start gap-2 p-3 bg-green-50 rounded-lg">
                  <FaCheckCircle className="text-green-600 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">{strength}</span>
                </div>
              ))
            ) : (
              <p className="text-gray-500">No specific strengths identified</p>
            )}
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
            <FaExclamationTriangle className="text-red-600" />
            Weaknesses
          </h3>
          <div className="space-y-2">
            {report.weaknesses.length > 0 ? (
              report.weaknesses.map((weakness, idx) => (
                <div key={idx} className="flex items-start gap-2 p-3 bg-red-50 rounded-lg">
                  <FaExclamationTriangle className="text-red-600 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">{weakness}</span>
                </div>
              ))
            ) : (
              <p className="text-gray-500">No specific weaknesses identified</p>
            )}
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Time Spent Chart */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Time Spent per Question</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={timeChartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="time" fill="#3B82F6" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Difficulty Performance */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Performance by Difficulty</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={difficultyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="correct" fill="#10B981" name="Correct" />
              <Bar dataKey="total" fill="#E5E7EB" name="Total" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Chapter Performance */}
      {chapterData.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Chapter Performance</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chapterData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="score" fill="#8B5CF6" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Next Focus Chapter */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
        <div className="flex items-start gap-4">
          <FaRobot className="text-blue-600 text-2xl mt-1" />
          <div className="flex-1">
            <h3 className="text-lg font-bold text-blue-900 mb-2">AI Recommendation</h3>
            <p className="text-blue-800 mb-4">
              Based on your performance, focus on: <strong>{report.nextFocusChapter}</strong>
            </p>
            <button
              type="button"
              onClick={() => {
                // Navigate to chapter
                window.location.href = '/dashboard?section=subjects'
              }}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
            >
              Study {report.nextFocusChapter}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

