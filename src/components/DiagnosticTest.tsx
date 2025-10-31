import { useState } from 'react'
import { motion } from 'framer-motion'
import { FaFlask, FaChartLine, FaExclamationTriangle, FaCheckCircle } from 'react-icons/fa'
import { useDiagnosticTest } from '../hooks/useAdaptiveLearning'
import QuestionDisplay from './QuestionDisplay'
import type { Question, QuestionAnswer } from '../types/question'

interface DiagnosticTestProps {
  userId: string
  subjectId: string
  onComplete: (weakAreas: string[]) => void
}

export default function DiagnosticTest({ userId, subjectId, onComplete }: DiagnosticTestProps) {
  const { loading, error, test, masteryLevels, weakAreas, startTest, submitTest } = useDiagnosticTest()
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<string, QuestionAnswer>>({})
  const [results, setResults] = useState<any[]>([])
  const [showResults, setShowResults] = useState(false)

  const handleStart = async () => {
    await startTest(userId, subjectId)
  }

  const handleAnswer = (answer: QuestionAnswer) => {
    const question = test.questions[currentQuestionIndex]
    setAnswers({
      ...answers,
      [question._id]: answer,
    })
  }

  const handleNext = () => {
    if (currentQuestionIndex < test.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1)
    }
  }

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1)
    }
  }

  const handleSubmit = async () => {
    // Calculate results
    const testResults = test.questions.map((question: Question) => {
      const answer = answers[question._id]
      const isCorrect = checkAnswer(question, answer)
      
      return {
        questionId: question._id,
        chapterId: question.chapterId || 'unknown',
        topicId: question.topicId || 'unknown',
        subjectId,
        isCorrect,
        marksObtained: isCorrect ? question.marks : 0,
        totalMarks: question.marks,
        difficulty: question.difficulty,
        responseTime: 0, // Track this in real implementation
      }
    })

    setResults(testResults)
    await submitTest(userId, testResults)
    setShowResults(true)
    
    if (weakAreas.length > 0) {
      onComplete(weakAreas)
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
      case 'subjective':
        // This would typically be evaluated by AI
        return false
      default:
        return false
    }
  }

  if (!test && !showResults) {
    return (
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-slate-800/60 border border-white/10 rounded-2xl p-8 text-center"
        >
          <div className="flex justify-center mb-6">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center">
              <FaFlask className="text-white text-3xl" />
            </div>
          </div>
          
          <h2 className="text-3xl font-bold text-white mb-4">Diagnostic Test</h2>
          <p className="text-gray-400 mb-8">
            Take this test to assess your current knowledge and identify areas that need improvement.
            The AI will create a personalized learning path based on your results.
          </p>

          <div className="grid md:grid-cols-3 gap-4 mb-8">
            <div className="bg-slate-700/50 rounded-lg p-4">
              <p className="text-white font-semibold mb-2">15-20 Questions</p>
              <p className="text-gray-400 text-sm">Comprehensive coverage</p>
            </div>
            <div className="bg-slate-700/50 rounded-lg p-4">
              <p className="text-white font-semibold mb-2">All Chapters</p>
              <p className="text-gray-400 text-sm">Mixed difficulty levels</p>
            </div>
            <div className="bg-slate-700/50 rounded-lg p-4">
              <p className="text-white font-semibold mb-2">AI Analysis</p>
              <p className="text-gray-400 text-sm">Personalized insights</p>
            </div>
          </div>

          <button
            onClick={handleStart}
            disabled={loading}
            className="px-8 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:shadow-lg transition disabled:opacity-50"
          >
            {loading ? 'Preparing test...' : 'Start Diagnostic Test'}
          </button>

          {error && (
            <p className="text-red-400 mt-4">{error}</p>
          )}
        </motion.div>
      </div>
    )
  }

  if (showResults && masteryLevels.length > 0) {
    return (
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-slate-800/60 border border-white/10 rounded-2xl p-8"
        >
          <div className="flex items-center gap-3 mb-6">
            <FaChartLine className="text-blue-400 text-2xl" />
            <h2 className="text-3xl font-bold text-white">Diagnostic Results</h2>
          </div>

          <div className="space-y-4 mb-8">
            {masteryLevels.map((mastery: any) => (
              <div key={mastery.chapterId} className="bg-slate-700/50 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-white font-semibold">Chapter {mastery.chapterId}</p>
                  <p className={`font-bold ${
                    mastery.masteryLevel >= 80 ? 'text-green-400' :
                    mastery.masteryLevel >= 50 ? 'text-yellow-400' :
                    'text-red-400'
                  }`}>
                    {mastery.masteryLevel}%
                  </p>
                </div>
                <div className="h-2 bg-slate-600 rounded-full overflow-hidden">
                  <motion.div
                    className={`h-full ${
                      mastery.masteryLevel >= 80 ? 'bg-green-500' :
                      mastery.masteryLevel >= 50 ? 'bg-yellow-500' :
                      'bg-red-500'
                    }`}
                    initial={{ width: 0 }}
                    animate={{ width: `${mastery.masteryLevel}%` }}
                    transition={{ duration: 1 }}
                  />
                </div>
                <p className="text-gray-400 text-sm mt-2">
                  {mastery.correctAnswers} out of {mastery.totalQuestions} correct
                </p>
              </div>
            ))}
          </div>

          {weakAreas.length > 0 && (
            <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 mb-6">
              <div className="flex items-center gap-2 mb-2">
                <FaExclamationTriangle className="text-red-400" />
                <h3 className="text-red-400 font-semibold">Areas for Improvement</h3>
              </div>
              <p className="text-red-300 text-sm">
                Focus on mastering these chapters for better performance.
              </p>
            </div>
          )}

          <button
            onClick={() => onComplete(weakAreas)}
            className="w-full px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:shadow-lg transition"
          >
            View Personalized Study Plan
          </button>
        </motion.div>
      </div>
    )
  }

  if (!test) {
    return (
      <div className="text-center text-gray-400">
        Loading questions...
      </div>
    )
  }

  if (!test.questions || test.questions.length === 0) {
    return (
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-slate-800/60 border border-white/10 rounded-2xl p-8 text-center"
        >
          <div className="w-16 h-16 rounded-full bg-yellow-500/20 flex items-center justify-center mx-auto mb-4">
            <FaExclamationTriangle className="text-yellow-400 text-2xl" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-4">No Questions Available</h2>
          <p className="text-gray-400 mb-6">
            {test.message || 'No questions are available in the database for this subject. Please add questions first.'}
          </p>
          <button
            onClick={() => window.location.href = '/admin'}
            className="px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:shadow-lg transition"
          >
            Go to Admin Panel
          </button>
        </motion.div>
      </div>
    )
  }

  const currentQuestion = test.questions[currentQuestionIndex]
  
  if (!currentQuestion) {
    return (
      <div className="text-center text-gray-400">
        No question available at this index.
      </div>
    )
  }

  const allAnswered = Object.keys(answers).length === test.questions.length

  return (
    <div>
      <div className="mb-6 text-center">
        <p className="text-gray-400 mb-2">
          Question {currentQuestionIndex + 1} of {test.questions.length}
        </p>
        <div className="h-2 bg-slate-800 rounded-full overflow-hidden max-w-md mx-auto">
          <motion.div
            className="h-full bg-gradient-to-r from-purple-500 to-blue-500"
            initial={{ width: 0 }}
            animate={{ width: `${((currentQuestionIndex + 1) / test.questions.length) * 100}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      </div>

      <QuestionDisplay
        question={currentQuestion}
        onSubmit={handleAnswer}
        currentQuestion={currentQuestionIndex + 1}
        totalQuestions={test.questions.length}
        onNext={handleNext}
        onPrevious={handlePrevious}
      />

      <div className="flex justify-center mt-6">
        <button
          onClick={handleSubmit}
          disabled={!allAnswered}
          className="px-8 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:shadow-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Submit Test
        </button>
      </div>
    </div>
  )
}

