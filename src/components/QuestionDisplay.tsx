import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import katex from 'katex'
import 'katex/dist/katex.min.css'
import { BlockMath } from 'react-katex'
import { 
  FaClock, 
  FaLightbulb, 
  FaBookmark, 
  FaCheck, 
  FaTimes,
  FaChevronLeft,
  FaChevronRight,
  FaImage
} from 'react-icons/fa'
import type { Question, QuestionAnswer } from '../types/question'

interface QuestionDisplayProps {
  question: Question
  onSubmit: (answer: QuestionAnswer) => void
  showTimer?: boolean
  allowHints?: boolean
  currentQuestion?: number
  totalQuestions?: number
  timeLimit?: number // in seconds
  onPrevious?: () => void
  onNext?: () => void
  onMarkReview?: () => void
  loading?: boolean
}

export default function QuestionDisplay({
  question,
  onSubmit,
  showTimer = false,
  allowHints = true,
  currentQuestion = 1,
  totalQuestions = 1,
  timeLimit,
  onPrevious,
  onNext,
  onMarkReview,
  loading = false,
}: QuestionDisplayProps) {
  // Validate question object
  if (!question || !question.type || !question.difficulty) {
    return (
      <div className="text-center text-gray-400 p-8">
        <p>Invalid question data. Please try again.</p>
      </div>
    )
  }

  const [answer, setAnswer] = useState<any>({})
  const [timeRemaining, setTimeRemaining] = useState(timeLimit || 0)
  const [hintsShown, setHintsShown] = useState(0)
  const [showSolution, setShowSolution] = useState(false)

  // Timer effect
  useEffect(() => {
    if (!showTimer || !timeLimit) return

    const interval = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          handleSubmit()
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(interval)
  }, [showTimer, timeLimit])

  const handleSubmit = () => {
    if (loading) return

    let finalAnswer: QuestionAnswer

    switch (question.type) {
      case 'mcq':
        finalAnswer = {
          questionId: question._id,
          selectedOption: answer.selectedOption || '',
        }
        break
      case 'multiple-select':
        finalAnswer = {
          questionId: question._id,
          selectedOptions: answer.selectedOptions || [],
        }
        break
      case 'subjective':
        const text = answer.text || ''
        finalAnswer = {
          questionId: question._id,
          text,
          wordCount: text.trim().split(/\s+/).filter(word => word.length > 0).length,
        }
        break
      case 'numeric':
        finalAnswer = {
          questionId: question._id,
          value: parseFloat(answer.value) || 0,
        }
        break
    }

    onSubmit(finalAnswer)
  }

  const showNextHint = () => {
    if (question.hints && hintsShown < question.hints.length) {
      setHintsShown(hintsShown + 1)
    }
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const renderQuestionType = () => {
    switch (question.type) {
      case 'mcq':
        if (!question.options || question.options.length === 0) {
          return <p className="text-gray-400">No options available</p>
        }
        return (
          <div className="space-y-3">
            <p className="text-sm text-gray-400 mb-4">Select one option:</p>
            {question.options.map((option) => (
              <motion.label
                key={option.id}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className={`flex items-start gap-3 p-4 rounded-lg cursor-pointer transition border-2 ${
                  answer.selectedOption === option.id
                    ? 'bg-purple-500/20 border-purple-500'
                    : 'bg-slate-800/50 border-transparent hover:border-purple-500/50'
                }`}
              >
                <input
                  type="radio"
                  name={`question-${question._id}`}
                  value={option.id}
                  checked={answer.selectedOption === option.id}
                  onChange={(e) => setAnswer({ ...answer, selectedOption: e.target.value })}
                  className="mt-1 text-purple-500"
                />
                <div className="flex-1">
                  <span className="text-white">{option.text}</span>
                  {option.image && (
                    <img src={option.image} alt="Option" className="mt-2 rounded-lg max-w-xs" />
                  )}
                </div>
              </motion.label>
            ))}
          </div>
        )

      case 'multiple-select':
        if (!question.options || question.options.length === 0) {
          return <p className="text-gray-400">No options available</p>
        }
        return (
          <div className="space-y-3">
            <p className="text-sm text-gray-400 mb-4">Select all that apply:</p>
            {question.options.map((option) => (
              <motion.label
                key={option.id}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className={`flex items-start gap-3 p-4 rounded-lg cursor-pointer transition border-2 ${
                  answer.selectedOptions?.includes(option.id)
                    ? 'bg-purple-500/20 border-purple-500'
                    : 'bg-slate-800/50 border-transparent hover:border-purple-500/50'
                }`}
              >
                <input
                  type="checkbox"
                  checked={answer.selectedOptions?.includes(option.id) || false}
                  onChange={(e) => {
                    const current = answer.selectedOptions || []
                    const updated = e.target.checked
                      ? [...current, option.id]
                      : current.filter((id) => id !== option.id)
                    setAnswer({ ...answer, selectedOptions: updated })
                  }}
                  className="mt-1 text-purple-500"
                />
                <div className="flex-1">
                  <span className="text-white">{option.text}</span>
                  {option.image && (
                    <img src={option.image} alt="Option" className="mt-2 rounded-lg max-w-xs" />
                  )}
                </div>
              </motion.label>
            ))}
          </div>
        )

      case 'subjective':
        const text = answer.text || ''
        const wordCount = text.trim().split(/\s+/).filter((word) => word.length > 0).length
        return (
          <div className="space-y-4">
            <textarea
              value={answer.text || ''}
              onChange={(e) => setAnswer({ ...answer, text: e.target.value })}
              placeholder="Type your answer here..."
              className="w-full h-48 rounded-lg bg-slate-800 border border-slate-600 text-white px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-400 resize-none"
            />
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-400">
                Words: <span className={`font-bold ${wordCount > question.maxWords ? 'text-red-400' : 'text-green-400'}`}>
                  {wordCount}
                </span> / {question.maxWords}
              </span>
              {question.hasImage && (
                <button className="text-blue-400 hover:text-blue-300 flex items-center gap-2">
                  <FaImage /> View Image
                </button>
              )}
            </div>
          </div>
        )

      case 'numeric':
        return (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <input
                type="number"
                step="any"
                value={answer.value || ''}
                onChange={(e) => setAnswer({ ...answer, value: e.target.value })}
                placeholder="Enter your answer"
                className="flex-1 rounded-lg bg-slate-800 border border-slate-600 text-white px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-400"
              />
              {question.unit && (
                <span className="text-gray-400 font-medium px-3">{question.unit}</span>
              )}
            </div>
            {question.tolerance && (
              <p className="text-xs text-gray-400">
                Acceptable range: ±{question.tolerance} {question.unit}
              </p>
            )}
          </div>
        )
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="max-w-4xl mx-auto"
    >
      {/* Progress & Timer */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-400">
            Question {currentQuestion} of {totalQuestions}
          </span>
          <div className="h-2 w-48 bg-slate-800 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-purple-500 to-blue-500"
              initial={{ width: 0 }}
              animate={{ width: `${(currentQuestion / totalQuestions) * 100}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>

        {showTimer && (
          <div className={`flex items-center gap-2 px-3 py-1 rounded-lg ${
            timeRemaining < 60 ? 'bg-red-500/20 text-red-400' : 'bg-blue-500/20 text-blue-400'
          }`}>
            <FaClock />
            <span className="font-semibold">
              {formatTime(timeRemaining)}
            </span>
          </div>
        )}
      </div>

      {/* Question Card */}
      <div className="bg-slate-800/60 border border-white/10 rounded-2xl p-6 mb-6">
        {/* Question Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
              question.difficulty === 'easy' ? 'bg-green-500/20 text-green-400' :
              question.difficulty === 'medium' ? 'bg-yellow-500/20 text-yellow-400' :
              'bg-red-500/20 text-red-400'
            }`}>
              {question.difficulty.toUpperCase()}
            </span>
            <span className="text-sm text-gray-400">{question.marks} marks</span>
          </div>

          {allowHints && question.hints && question.hints.length > 0 && (
            <button
              onClick={showNextHint}
              disabled={hintsShown >= question.hints.length}
              className={`flex items-center gap-2 px-3 py-1 rounded-lg text-sm transition ${
                hintsShown >= question.hints.length
                  ? 'bg-slate-700 text-gray-500 cursor-not-allowed'
                  : 'bg-purple-500/20 text-purple-400 hover:bg-purple-500/30'
              }`}
            >
              <FaLightbulb />
              Hint {hintsShown}/{question.hints.length}
            </button>
          )}
        </div>

        {/* Question Text with LaTeX */}
        <div className="mb-6">
          <p className="text-white text-lg leading-relaxed">
            {question.questionText.split('$').map((part, index) => {
              if (index % 2 === 0) {
                return <span key={index}>{part}</span>
              } else {
                return (
                  <BlockMath math={part} key={index} />
                )
              }
            })}
          </p>

          {/* Question Images */}
          {question.images && question.images.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
              {question.images.map((img, index) => (
                <img
                  key={index}
                  src={img}
                  alt={`Question ${index + 1}`}
                  className="rounded-lg max-w-full h-auto border border-slate-600"
                />
              ))}
            </div>
          )}
        </div>

        {/* Question Type Renderer */}
        <div className="mt-6">
          {renderQuestionType()}
        </div>

        {/* Hints Display */}
        <AnimatePresence>
          {hintsShown > 0 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="mt-6 p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-lg"
            >
              <h4 className="text-yellow-400 font-semibold mb-2 flex items-center gap-2">
                <FaLightbulb /> Hints:
              </h4>
              <ul className="space-y-2">
                {question.hints && question.hints.slice(0, hintsShown).map((hint, index) => (
                  <li key={index} className="text-yellow-300 text-sm">
                    • {hint}
                  </li>
                ))}
              </ul>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Navigation Buttons */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex gap-3">
          {onPrevious && (
            <button
              onClick={onPrevious}
              className="flex items-center gap-2 px-4 py-2 bg-slate-700 text-white rounded-lg hover:bg-slate-600 transition"
            >
              <FaChevronLeft /> Previous
            </button>
          )}
          {onMarkReview && (
            <button
              onClick={onMarkReview}
              className="flex items-center gap-2 px-4 py-2 bg-yellow-500/20 text-yellow-400 rounded-lg hover:bg-yellow-500/30 transition"
            >
              <FaBookmark /> Mark for Review
            </button>
          )}
        </div>

        <div className="flex gap-3">
          {onNext && (
            <button
              onClick={onNext}
              className="flex items-center gap-2 px-4 py-2 bg-blue-500/20 text-blue-400 rounded-lg hover:bg-blue-500/30 transition"
            >
              Next <FaChevronRight />
            </button>
          )}
          
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="flex items-center gap-2 px-6 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:shadow-lg transition disabled:opacity-50"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Submitting...
              </>
            ) : (
              <>
                Submit <FaCheck />
              </>
            )}
          </button>
        </div>
      </div>

      {/* Solution (shown after submission) */}
      <AnimatePresence>
        {showSolution && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="mt-6 p-6 bg-green-500/10 border border-green-500/30 rounded-lg"
          >
            <h4 className="text-green-400 font-semibold mb-3 flex items-center gap-2">
              <FaCheck /> Solution:
            </h4>
            <p className="text-green-300">{question.solution}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

