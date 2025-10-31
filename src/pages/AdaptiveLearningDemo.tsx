import { useState } from 'react'
import { motion } from 'framer-motion'
import { FaBrain, FaClipboardCheck, FaChartLine, FaRocket } from 'react-icons/fa'
import DiagnosticTest from '../components/DiagnosticTest'
import StudyPlan from '../components/StudyPlan'
import { useAdaptiveQuestions } from '../hooks/useAdaptiveLearning'

export default function AdaptiveLearningDemo() {
  const [currentView, setCurrentView] = useState<'menu' | 'diagnostic' | 'study-plan' | 'adaptive-questions'>('menu')
  const [weakAreas, setWeakAreas] = useState<string[]>([])
  
  // Demo user and subject IDs (valid MongoDB ObjectIds)
  const userId = '507f1f77bcf86cd799439013'
  const subjectId = '507f1f77bcf86cd799439020'

  const handleDiagnosticComplete = (areas: string[]) => {
    setWeakAreas(areas)
    setCurrentView('study-plan')
  }

  if (currentView === 'diagnostic') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6">
        <div className="max-w-6xl mx-auto">
          <button
            onClick={() => setCurrentView('menu')}
            className="mb-6 text-gray-400 hover:text-white transition"
          >
            ← Back to Menu
          </button>
          <DiagnosticTest
            userId={userId}
            subjectId={subjectId}
            onComplete={handleDiagnosticComplete}
          />
        </div>
      </div>
    )
  }

  if (currentView === 'study-plan') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6">
        <div className="max-w-6xl mx-auto">
          <button
            onClick={() => setCurrentView('menu')}
            className="mb-6 text-gray-400 hover:text-white transition"
          >
            ← Back to Menu
          </button>
          <StudyPlan userId={userId} subjectId={subjectId} />
        </div>
      </div>
    )
  }

  if (currentView === 'adaptive-questions') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6">
        <div className="max-w-6xl mx-auto">
          <button
            onClick={() => setCurrentView('menu')}
            className="mb-6 text-gray-400 hover:text-white transition"
          >
            ← Back to Menu
          </button>
          <AdaptiveQuestionsView userId={userId} subjectId={subjectId} />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center">
              <FaBrain className="text-white text-2xl" />
            </div>
          </div>
          <h1 className="text-4xl font-bold text-white mb-2">Adaptive Learning System</h1>
          <p className="text-gray-400 text-lg">
            AI-powered personalized learning experience
          </p>
        </motion.div>

        {/* Feature Cards */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <FeatureCard
            icon={<FaClipboardCheck />}
            title="Diagnostic Test"
            description="Assess your current knowledge level and identify weak areas"
            color="purple"
            onClick={() => setCurrentView('diagnostic')}
          />
          <FeatureCard
            icon={<FaRocket />}
            title="Study Plan Generator"
            description="Create a personalized study schedule based on your exam date"
            color="blue"
            onClick={() => setCurrentView('study-plan')}
          />
          <FeatureCard
            icon={<FaChartLine />}
            title="Adaptive Questions"
            description="Get questions tailored to your performance and weak areas"
            color="green"
            onClick={() => setCurrentView('adaptive-questions')}
          />
          <FeatureCard
            icon={<FaBrain />}
            title="Spaced Repetition"
            description="AI-powered revision reminders using Ebbinghaus curve"
            color="orange"
            onClick={() => {}}
          />
        </div>

        {/* System Features */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-slate-800/60 border border-white/10 rounded-2xl p-8"
        >
          <h2 className="text-2xl font-bold text-white mb-6">Key Features</h2>
          
          <div className="grid md:grid-cols-2 gap-6">
            <FeatureItem
              title="Performance Tracking"
              description="Real-time tracking of accuracy, response time, and difficulty progression"
            />
            <FeatureItem
              title="Chapter Mastery"
              description="0-100% mastery level calculation for each chapter"
            />
            <FeatureItem
              title="Adaptive Difficulty"
              description="Questions automatically adjust based on your rolling accuracy"
            />
            <FeatureItem
              title="Weak Area Focus"
              description="Prioritize questions from chapters with low mastery (<50%)"
            />
            <FeatureItem
              title="Ebbinghaus Curve"
              description="Optimal revision intervals: 1, 3, 7, 14, 30, 60, 90 days"
            />
            <FeatureItem
              title="Dynamic Study Plans"
              description="AI-generated day-wise plans that adapt to your progress"
            />
          </div>
        </motion.div>
      </div>
    </div>
  )
}

function FeatureCard({ icon, title, description, color, onClick }: any) {
  const colorClasses = {
    purple: 'from-purple-500 to-blue-500',
    blue: 'from-blue-500 to-cyan-500',
    green: 'from-green-500 to-emerald-500',
    orange: 'from-orange-500 to-red-500',
  }

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className="bg-slate-800/60 border border-white/10 rounded-2xl p-6 cursor-pointer hover:border-purple-500/50 transition"
    >
      <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${colorClasses[color]} flex items-center justify-center text-white text-xl mb-4`}>
        {icon}
      </div>
      <h3 className="text-xl font-bold text-white mb-2">{title}</h3>
      <p className="text-gray-400">{description}</p>
    </motion.div>
  )
}

function FeatureItem({ title, description }: any) {
  return (
    <div className="flex items-start gap-3">
      <div className="w-2 h-2 rounded-full bg-purple-400 mt-2" />
      <div>
        <h4 className="text-white font-semibold mb-1">{title}</h4>
        <p className="text-gray-400 text-sm">{description}</p>
      </div>
    </div>
  )
}

function AdaptiveQuestionsView({ userId, subjectId }: any) {
  const { loading, error, questions, recommendations, fetchQuestions } = useAdaptiveQuestions()

  return (
    <div>
      <h2 className="text-3xl font-bold text-white mb-6">Adaptive Questions</h2>
      
      <div className="bg-slate-800/60 border border-white/10 rounded-2xl p-6 mb-6">
        <p className="text-gray-400 mb-4">
          Get questions tailored to your performance level and weak areas.
        </p>
        
        <button
          onClick={() => fetchQuestions(userId, subjectId, 10)}
          disabled={loading}
          className="px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:shadow-lg transition disabled:opacity-50"
        >
          {loading ? 'Loading...' : 'Fetch Adaptive Questions'}
        </button>

        {recommendations && (
          <div className="mt-6 space-y-2">
            <p className="text-white font-semibold">Recommendations:</p>
            <p className="text-gray-400">Rolling Accuracy: {recommendations.rollingAccuracy}%</p>
            <p className="text-gray-400">Target Difficulty: {recommendations.targetDifficulty}</p>
            <p className="text-gray-400">Weak Areas: {recommendations.weakAreasCount}</p>
            <p className="text-gray-400">Due Revisions: {recommendations.dueRevisionsCount}</p>
          </div>
        )}

        {error && (
          <p className="text-red-400 mt-4">{error}</p>
        )}
      </div>

      {questions.length > 0 && (
        <div className="space-y-4">
          {questions.map((q: any, index: number) => (
            <div key={q._id} className="bg-slate-800/60 border border-white/10 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-white font-semibold">Question {index + 1}</p>
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                  q.difficulty === 'easy' ? 'bg-green-500/20 text-green-400' :
                  q.difficulty === 'medium' ? 'bg-yellow-500/20 text-yellow-400' :
                  'bg-red-500/20 text-red-400'
                }`}>
                  {q.difficulty.toUpperCase()}
                </span>
              </div>
              <p className="text-gray-400">{q.questionText}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

