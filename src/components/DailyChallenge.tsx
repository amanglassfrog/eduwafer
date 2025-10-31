import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { FaFire, FaTrophy, FaClock, FaCheckCircle } from 'react-icons/fa'
import QuestionDisplay from './QuestionDisplay'
import type { Question, QuestionAnswer } from '../types/question'
import { getTodayChallenge } from '../services/challengeService'

interface DailyChallengeProps {
  challenge?: any
  userId?: string
  onComplete?: () => void
}

export default function DailyChallenge({ challenge: propChallenge, userId, onComplete }: DailyChallengeProps) {
  const [challenge, setChallenge] = useState<any>(propChallenge)
  const [loading, setLoading] = useState(!propChallenge)
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<string, QuestionAnswer>>({})
  const [completed, setCompleted] = useState(false)
  const [timeRemaining, setTimeRemaining] = useState(24 * 60 * 60) // 24 hours in seconds
  const [accuracy, setAccuracy] = useState(0)

  // Fetch challenge if not provided
  useEffect(() => {
    if (!propChallenge) {
      const fetchChallenge = async () => {
        try {
          const result = await getTodayChallenge()
          if (result.success && result.challenge) {
            setChallenge(result.challenge)
          }
        } catch (error) {
          console.error('Error fetching challenge:', error)
        } finally {
          setLoading(false)
        }
      }
      fetchChallenge()
    } else {
      setChallenge(propChallenge)
      setLoading(false)
    }
  }, [propChallenge])

  // Calculate time remaining
  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date()
      const tomorrow = new Date(now)
      tomorrow.setDate(tomorrow.getDate() + 1)
      tomorrow.setHours(0, 0, 0, 0)
      
      const diff = Math.floor((tomorrow.getTime() - now.getTime()) / 1000)
      setTimeRemaining(diff)
    }, 1000)

    return () => clearInterval(interval)
  }, [])

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60
    return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const handleAnswer = (answer: QuestionAnswer) => {
    if (!challenge?.questions || !challenge.questions[currentQuestionIndex]) return
    const question = challenge.questions[currentQuestionIndex]
    setAnswers({
      ...answers,
      [question._id]: answer,
    })
  }

  const handleNext = () => {
    if (challenge?.questions && currentQuestionIndex < challenge.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1)
    }
  }

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1)
    }
  }

  const handleComplete = async () => {
    if (!challenge?.questions) return
    
    // Calculate accuracy
    const correct = challenge.questions.filter((q: Question) => {
      const answer = answers[q._id]
      return answer && checkAnswer(q, answer)
    }).length

    const calculatedAccuracy = (correct / challenge.questions.length) * 100
    setAccuracy(calculatedAccuracy)

    if (calculatedAccuracy >= challenge.minimumAccuracy) {
      setCompleted(true)
      onComplete?.()
    } else {
      alert(`You need at least ${challenge.minimumAccuracy}% accuracy to complete the challenge!`)
    }
  }

  const checkAnswer = (question: Question, answer: QuestionAnswer): boolean => {
    if (!answer) return false

    switch (question.type) {
      case 'mcq':
        return answer.selectedOption === question.correctAnswer
      case 'multiple-select':
        const correctAnswers = question.correctAnswers.sort()
        const selectedAnswers = answer.selectedOptions.sort()
        return JSON.stringify(correctAnswers) === JSON.stringify(selectedAnswers)
      case 'numeric':
        const tolerance = question.tolerance || 0
        return Math.abs((answer.value as number) - question.correctAnswer) <= tolerance
      default:
        return false
    }
  }

  if (loading) {
    return (
      <div className="bg-slate-800/60 border border-white/10 rounded-2xl p-6">
        <div className="text-center text-gray-400 py-8">Loading daily challenge...</div>
      </div>
    )
  }

  if (!challenge || !challenge.questions || challenge.questions.length === 0) {
    return (
      <div className="bg-slate-800/60 border border-white/10 rounded-2xl p-6">
        <div className="text-center py-8">
          <FaFire className="text-gray-500 text-5xl mx-auto mb-4" />
          <p className="text-gray-400 text-lg">No challenge available today.</p>
          <p className="text-gray-500 text-sm mt-2">Check back tomorrow for a new challenge!</p>
        </div>
      </div>
    )
  }

  if (completed) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-gradient-to-r from-green-500/20 to-emerald-500/20 border border-green-500/30 rounded-2xl p-8 text-center"
      >
        <div className="flex justify-center mb-4">
          <div className="w-20 h-20 rounded-full bg-green-500 flex items-center justify-center">
            <FaCheckCircle className="text-white text-4xl" />
          </div>
        </div>
        <h2 className="text-3xl font-bold text-white mb-2">Challenge Completed!</h2>
        <p className="text-gray-300 mb-4">
          Accuracy: {accuracy.toFixed(1)}%
        </p>
        <div className="flex items-center justify-center gap-2 text-yellow-400 text-xl font-bold">
          <FaTrophy />
          <span>+{challenge.pointsReward} points earned!</span>
        </div>
      </motion.div>
    )
  }

  const currentQuestion = challenge.questions[currentQuestionIndex]
  const allAnswered = Object.keys(answers).length === challenge.questions.length

  return (
    <div className="bg-slate-800/60 border border-white/10 rounded-2xl p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-white mb-2 flex items-center gap-2">
            <FaFire className="text-orange-400" />
            Daily Challenge
          </h2>
          <p className="text-gray-400">{challenge.description}</p>
        </div>
        <div className="text-right">
          <div className="flex items-center gap-2 text-orange-400 mb-1">
            <FaClock />
            <span className="font-bold">{formatTime(timeRemaining)}</span>
          </div>
          <p className="text-gray-400 text-sm">Time remaining</p>
        </div>
      </div>

      {/* Progress */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-gray-400 text-sm">
            Question {currentQuestionIndex + 1} of {challenge.questions.length}
          </span>
          <span className="text-yellow-400 font-semibold">
            +{challenge.pointsReward} points
          </span>
        </div>
        <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-orange-500 to-red-500"
            initial={{ width: 0 }}
            animate={{ width: `${((currentQuestionIndex + 1) / challenge.questions.length) * 100}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      </div>

      {/* Question Display */}
      {currentQuestion && (
        <QuestionDisplay
          question={currentQuestion}
          onSubmit={handleAnswer}
          currentQuestion={currentQuestionIndex + 1}
          totalQuestions={challenge.questions.length}
          onNext={handleNext}
          onPrevious={handlePrevious}
        />
      )}

      {/* Complete Button */}
      <div className="flex justify-center mt-6">
        <button
          onClick={handleComplete}
          disabled={!allAnswered}
          className="px-8 py-3 bg-gradient-to-r from-orange-600 to-red-600 text-white rounded-lg hover:shadow-lg transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
        >
          <FaTrophy />
          Complete Challenge
        </button>
      </div>
    </div>
  )
}

