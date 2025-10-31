import { useState } from 'react'
import { motion } from 'framer-motion'
import QuestionDisplay from '../components/QuestionDisplay'
import ResultDisplay from '../components/ResultDisplay'
import type { Question, QuestionAnswer } from '../types/question'
import { submitAnswer } from '../services/evaluationService'

export default function QuestionDemo() {
  const [loading, setLoading] = useState(false)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [evaluationResult, setEvaluationResult] = useState<any>(null)
  const [studentAnswer, setStudentAnswer] = useState<any>(null)

  // Demo questions
  const questions: Question[] = [
    {
      _id: '507f1f77bcf86cd799439011',
      topicId: 'topic1',
      type: 'mcq',
      questionText: 'What is the value of $x^2 + 2x + 1$ when $x = 3$?',
      difficulty: 'easy',
      marks: 2,
      hints: [
        'Try substituting x = 3 into the expression',
        'Calculate step by step: first x², then 2x, then add them together with 1',
      ],
      cbsePattern: 'Standard',
      solution: 'Substituting x = 3: (3)² + 2(3) + 1 = 9 + 6 + 1 = 16',
      correctAnswer: 'option-b',
      options: [
        { id: 'option-a', text: '12' },
        { id: 'option-b', text: '16' },
        { id: 'option-c', text: '20' },
        { id: 'option-d', text: '24' },
      ],
    },
    {
      _id: '507f1f77bcf86cd799439012',
      topicId: 'topic1',
      type: 'numeric',
      questionText: 'If the area of a square is $s^2$ and $s = 5$, what is the area?',
      difficulty: 'easy',
      marks: 1,
      hints: ['Square both sides', 'Remember: 5² = 25'],
      cbsePattern: 'Standard',
      solution: 'Area = 5² = 25',
      correctAnswer: 25,
      tolerance: 0.1,
    },
  ]

  const handleSubmit = async (answer: QuestionAnswer) => {
    setLoading(true)
    setStudentAnswer(answer)
    
    // Get userId from localStorage or use a demo userId (valid MongoDB ObjectId)
    let userId = '507f1f77bcf86cd799439013' // Demo user ID (valid ObjectId)
    
    try {
      const userStr = localStorage.getItem('user')
      if (userStr) {
        const user = JSON.parse(userStr)
        if (user._id && user._id.length === 24) {
          userId = user._id
        }
      }
    } catch (error) {
      console.error('Error parsing user from localStorage:', error)
    }
    
    const result = await submitAnswer(
      questions[currentIndex]._id,
      userId,
      answer,
      questions[currentIndex]
    )
    
    if (result.success && result.result) {
      setEvaluationResult(result.result)
    } else {
      alert(result.error || 'Failed to evaluate answer')
    }
    
    setLoading(false)
  }

  const handleTrySimilar = () => {
    setEvaluationResult(null)
    setStudentAnswer(null)
  }

  const handleAskDoubt = () => {
    alert('AI doubt solver coming soon!')
  }

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1)
    }
  }

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1)
    }
  }

  const handleMarkReview = () => {
    alert('Question marked for review!')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-4xl font-bold text-white mb-2">Question Display Demo</h1>
          <p className="text-gray-400">Try out the versatile question component with different types</p>
        </motion.div>

        {/* Navigation Tabs */}
        <div className="flex gap-4 mb-6 justify-center">
          {questions.map((q, index) => (
            <button
              key={q._id}
              onClick={() => setCurrentIndex(index)}
              className={`px-4 py-2 rounded-lg transition ${
                currentIndex === index
                  ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white'
                  : 'bg-slate-800 text-gray-400 hover:bg-slate-700'
              }`}
            >
              {q.type === 'mcq' ? 'MCQ' : q.type === 'numeric' ? 'Numeric' : q.type}
            </button>
          ))}
        </div>

        {/* Show Result or Question */}
        {evaluationResult ? (
          <ResultDisplay
            result={evaluationResult}
            question={questions[currentIndex]}
            studentAnswer={studentAnswer}
            solution={questions[currentIndex].solution}
            onTrySimilar={handleTrySimilar}
            onAskDoubt={handleAskDoubt}
          />
        ) : (
          <QuestionDisplay
            question={questions[currentIndex]}
            onSubmit={handleSubmit}
            showTimer={true}
            allowHints={true}
          currentQuestion={currentIndex + 1}
          totalQuestions={questions.length}
          timeLimit={300}
            onNext={handleNext}
            onPrevious={handlePrevious}
            onMarkReview={handleMarkReview}
            loading={loading}
          />
        )}
      </div>
    </div>
  )
}

