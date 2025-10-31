import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FaCheckCircle, FaTimesCircle, FaLightbulb, FaRedo, FaQuestionCircle } from 'react-icons/fa'

interface EvaluationResult {
  isCorrect: boolean
  marksObtained: number
  totalMarks: number
  feedback: string
  improvements?: string[]
}

interface ResultDisplayProps {
  result: EvaluationResult
  question: any
  studentAnswer: any
  solution?: string
  onTrySimilar?: () => void
  onAskDoubt?: () => void
}

export default function ResultDisplay({
  result,
  question,
  studentAnswer,
  solution,
  onTrySimilar,
  onAskDoubt,
}: ResultDisplayProps) {
  const [showSolution, setShowSolution] = useState(false)
  const accuracy = Math.round((result.marksObtained / result.totalMarks) * 100)

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="max-w-4xl mx-auto space-y-6"
    >
      {/* Result Card */}
      <div
        className={`rounded-2xl p-6 border-2 ${
          result.isCorrect
            ? 'bg-green-500/10 border-green-500/50'
            : 'bg-orange-500/10 border-orange-500/50'
        }`}
      >
        {/* Header */}
        <div className="flex items-center gap-4 mb-4">
          {result.isCorrect ? (
            <FaCheckCircle className="text-4xl text-green-400" />
          ) : (
            <FaTimesCircle className="text-4xl text-orange-400" />
          )}
          <div className="flex-1">
            <h3 className={`text-2xl font-bold ${result.isCorrect ? 'text-green-400' : 'text-orange-400'}`}>
              {result.isCorrect ? 'Correct!' : 'Needs Improvement'}
            </h3>
            <p className="text-gray-400">Score: {result.marksObtained}/{result.totalMarks} ({accuracy}%)</p>
          </div>
        </div>

        {/* Feedback */}
        <div className="bg-slate-800/50 rounded-lg p-4 mb-4">
          <p className="text-white leading-relaxed">{result.feedback}</p>
        </div>

        {/* Your Answer */}
        {question.type === 'subjective' && (
          <div className="bg-slate-800/50 rounded-lg p-4 mb-4">
            <h4 className="text-white font-semibold mb-2">Your Answer:</h4>
            <p className="text-gray-300">{studentAnswer.text}</p>
            <p className="text-gray-500 text-sm mt-2">Word count: {studentAnswer.wordCount}</p>
          </div>
        )}

        {/* Improvements */}
        {result.improvements && result.improvements.length > 0 && (
          <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
            <h4 className="text-blue-400 font-semibold mb-3 flex items-center gap-2">
              <FaLightbulb /> Improvement Suggestions:
            </h4>
            <ul className="space-y-2">
              {result.improvements.map((improvement, index) => (
                <li key={index} className="text-blue-300 text-sm flex items-start gap-2">
                  <span>•</span>
                  <span>{improvement}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Show Solution Toggle */}
        {solution && (
          <button
            onClick={() => setShowSolution(!showSolution)}
            className="w-full py-3 rounded-lg bg-purple-500/20 hover:bg-purple-500/30 text-purple-400 transition"
          >
            {showSolution ? 'Hide' : 'Show'} Solution
          </button>
        )}
      </div>

      {/* Solution Card */}
      <AnimatePresence>
        {showSolution && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-slate-800/60 border border-purple-500/30 rounded-2xl p-6"
          >
            <h4 className="text-purple-400 font-semibold mb-4 text-lg">Step-by-Step Solution:</h4>
            <div className="prose prose-invert max-w-none">
              <p className="text-gray-300 whitespace-pre-line leading-relaxed">{solution}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Action Buttons */}
      <div className="flex gap-4">
        {onTrySimilar && (
          <button
            onClick={onTrySimilar}
            className="flex-1 flex items-center justify-center gap-2 py-4 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:shadow-lg transition"
          >
            <FaRedo /> Try Similar Question
          </button>
        )}
        {onAskDoubt && (
          <button
            onClick={onAskDoubt}
            className="flex-1 flex items-center justify-center gap-2 py-4 rounded-lg bg-slate-700 text-white hover:bg-slate-600 transition"
          >
            <FaQuestionCircle /> Ask a Doubt
          </button>
        )}
      </div>

      {/* Marks Breakdown */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-slate-800/50 rounded-lg p-4 text-center">
          <p className="text-gray-400 text-sm mb-1">Difficulty</p>
          <p className={`text-lg font-bold ${
            question.difficulty === 'easy' ? 'text-green-400' :
            question.difficulty === 'medium' ? 'text-yellow-400' :
            'text-red-400'
          }`}>
            {question.difficulty.toUpperCase()}
          </p>
        </div>
        <div className="bg-slate-800/50 rounded-lg p-4 text-center">
          <p className="text-gray-400 text-sm mb-1">Points Earned</p>
          <p className="text-lg font-bold text-purple-400">
            {result.isCorrect ? (question.difficulty === 'easy' ? 10 : question.difficulty === 'medium' ? 15 : 20) : 0}
          </p>
        </div>
        <div className="bg-slate-800/50 rounded-lg p-4 text-center">
          <p className="text-gray-400 text-sm mb-1">Accuracy</p>
          <p className="text-lg font-bold text-blue-400">{accuracy}%</p>
        </div>
      </div>
    </motion.div>
  )
}

