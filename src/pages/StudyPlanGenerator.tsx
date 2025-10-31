import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { FaCalendarAlt, FaClock, FaChartLine, FaFire, FaCheckCircle, FaExclamationTriangle } from 'react-icons/fa'
import Card from '../components/Card'

interface ChapterData {
  chapterId: string
  title: string
  difficulty: string
  completion: number
}

export default function StudyPlanGenerator() {
  const [step, setStep] = useState<'input' | 'generating' | 'plan'>('input')
  const [examDate, setExamDate] = useState('')
  const [availableHours, setAvailableHours] = useState(4)
  const [learningPace, setLearningPace] = useState<'slow' | 'medium' | 'fast'>('medium')
  const [chapters, setChapters] = useState<ChapterData[]>([])
  const [weakChapters, setWeakChapters] = useState<string[]>([])
  const [plan, setPlan] = useState<any>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    // Mock chapters for demo - using valid MongoDB ObjectIds
    setChapters([
      { chapterId: '507f1f77bcf86cd799439020', title: 'Real Numbers', difficulty: 'easy', completion: 20 },
      { chapterId: '507f1f77bcf86cd799439021', title: 'Polynomials', difficulty: 'medium', completion: 50 },
      { chapterId: '507f1f77bcf86cd799439022', title: 'Pair of Linear Equations', difficulty: 'medium', completion: 30 },
      { chapterId: '507f1f77bcf86cd799439023', title: 'Quadratic Equations', difficulty: 'hard', completion: 15 },
      { chapterId: '507f1f77bcf86cd799439024', title: 'Arithmetic Progressions', difficulty: 'medium', completion: 40 },
      { chapterId: '507f1f77bcf86cd799439025', title: 'Triangles', difficulty: 'medium', completion: 60 },
      { chapterId: '507f1f77bcf86cd799439026', title: 'Circles', difficulty: 'hard', completion: 25 },
      { chapterId: '507f1f77bcf86cd799439027', title: 'Coordinate Geometry', difficulty: 'medium', completion: 45 },
    ])
  }, [])

  const handleGenerate = async () => {
    setError('')
    setStep('generating')

    try {
      // Always use a demo user ID if not logged in
      let userId = '507f1f77bcf86cd799439011' // Demo user ID
      
      try {
        const userData = localStorage.getItem('user')
        if (userData) {
          const parsed = JSON.parse(userData)
          if (parsed._id) {
            userId = parsed._id
          }
        }
      } catch (e) {
        console.log('No user data, using demo ID')
      }
      
      const payload = {
        userId,
        examDate,
        chapters: chapters.map(c => ({
          chapterId: c.chapterId,
          completion: c.completion,
        })),
        availableHoursPerDay: availableHours,
        weakChapters,
        learningPace,
      }

      console.log('Sending request:', payload)
      
      const response = await fetch('/api/study-plan/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      console.log('Response status:', response.status)
      const data = await response.json()
      console.log('Response data:', data)

      if (data.success) {
        setPlan(data.studyPlan)
        setStep('plan')
      } else {
        setError(data.error || 'Failed to generate plan')
        setStep('input')
      }
    } catch (err: any) {
      console.error('Error:', err)
      setError(err.message || 'Something went wrong')
      setStep('input')
    }
  }

  const updateCompletion = (chapterId: string, value: number) => {
    setChapters(chapters.map(c => 
      c.chapterId === chapterId ? { ...c, completion: value } : c
    ))
  }

  const toggleWeak = (chapterId: string) => {
    setWeakChapters(prev => 
      prev.includes(chapterId) 
        ? prev.filter(id => id !== chapterId)
        : [...prev, chapterId]
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">AI Study Plan Generator</h1>
          <p className="text-gray-400">Create a personalized study schedule tailored to your exam</p>
        </div>

        {step === 'input' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <Card className="bg-white/5">
              <h2 className="text-2xl font-bold text-white mb-6">Step 1: Exam Details</h2>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-gray-300 mb-2">Exam Date</label>
                  <input
                    type="date"
                    value={examDate}
                    onChange={(e) => setExamDate(e.target.value)}
                    className="w-full px-4 py-3 rounded-lg bg-white/10 border border-white/20 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-gray-300 mb-2">Available Hours Per Day</label>
                  <input
                    type="number"
                    value={availableHours}
                    onChange={(e) => setAvailableHours(Number(e.target.value))}
                    min="1"
                    max="12"
                    className="w-full px-4 py-3 rounded-lg bg-white/10 border border-white/20 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-gray-300 mb-2">Learning Pace</label>
                  <select
                    value={learningPace}
                    onChange={(e) => setLearningPace(e.target.value as any)}
                    className="w-full px-4 py-3 rounded-lg bg-white/10 border border-white/20 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="slow">Slow & Steady</option>
                    <option value="medium">Medium Pace</option>
                    <option value="fast">Fast Track</option>
                  </select>
                </div>
              </div>
            </Card>

            <Card className="bg-white/5">
              <h2 className="text-2xl font-bold text-white mb-6">Step 2: Chapter Progress</h2>
              <div className="space-y-4">
                {chapters.map((chapter) => (
                  <div key={chapter.chapterId} className="p-4 bg-white/5 rounded-lg">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <h3 className="text-white font-semibold">{chapter.title}</h3>
                        <span className={`px-2 py-1 rounded text-xs ${
                          chapter.difficulty === 'hard' ? 'bg-red-500/20 text-red-300' :
                          chapter.difficulty === 'medium' ? 'bg-yellow-500/20 text-yellow-300' :
                          'bg-green-500/20 text-green-300'
                        }`}>
                          {chapter.difficulty}
                        </span>
                        {weakChapters.includes(chapter.chapterId) && (
                          <span className="px-2 py-1 rounded text-xs bg-orange-500/20 text-orange-300">
                            Weak Area
                          </span>
                        )}
                      </div>
                      <button
                        onClick={() => toggleWeak(chapter.chapterId)}
                        className={`px-3 py-1 rounded text-sm ${
                          weakChapters.includes(chapter.chapterId)
                            ? 'bg-orange-500 text-white'
                            : 'bg-white/10 text-gray-300 hover:bg-white/20'
                        }`}
                      >
                        {weakChapters.includes(chapter.chapterId) ? 'Weak Area' : 'Mark as Weak'}
                      </button>
                    </div>
                    <div className="flex items-center gap-4">
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={chapter.completion}
                        onChange={(e) => updateCompletion(chapter.chapterId, Number(e.target.value))}
                        className="flex-1"
                      />
                      <span className="text-white font-semibold w-16 text-right">
                        {chapter.completion}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            {error && (
              <div className="p-4 bg-red-500/20 border border-red-500/30 rounded-lg text-red-300">
                {error}
              </div>
            )}

            <button
              onClick={handleGenerate}
              disabled={!examDate}
              className="w-full px-6 py-4 bg-gradient-to-r from-purple-500 to-blue-500 rounded-lg text-white font-semibold text-lg hover:from-purple-600 hover:to-blue-600 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Generate Study Plan
            </button>
          </motion.div>
        )}

        {step === 'generating' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20"
          >
            <div className="inline-block animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-purple-500 mb-4"></div>
            <h2 className="text-2xl font-bold text-white mb-2">Generating Your Plan...</h2>
            <p className="text-gray-400">AI is analyzing your data and creating a personalized schedule</p>
          </motion.div>
        )}

        {step === 'plan' && plan && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {/* Summary */}
            <Card className="bg-gradient-to-br from-purple-500/20 to-blue-500/20 border border-purple-500/30">
              <h2 className="text-2xl font-bold text-white mb-4">Your Study Plan Summary</h2>
              <div className="grid md:grid-cols-4 gap-4">
                <div className="bg-white/10 rounded-lg p-4">
                  <FaCalendarAlt className="text-blue-300 text-2xl mb-2" />
                  <p className="text-gray-300 text-sm">Days Remaining</p>
                  <p className="text-white text-2xl font-bold">{plan.summary.totalDays}</p>
                </div>
                <div className="bg-white/10 rounded-lg p-4">
                  <FaClock className="text-green-300 text-2xl mb-2" />
                  <p className="text-gray-300 text-sm">Total Hours</p>
                  <p className="text-white text-2xl font-bold">{plan.summary.totalHours}</p>
                </div>
                <div className="bg-white/10 rounded-lg p-4">
                  <FaChartLine className="text-orange-300 text-2xl mb-2" />
                  <p className="text-gray-300 text-sm">Weak Chapters</p>
                  <p className="text-white text-2xl font-bold">{plan.summary.weakChapters}</p>
                </div>
                <div className="bg-white/10 rounded-lg p-4">
                  <FaFire className="text-purple-300 text-2xl mb-2" />
                  <p className="text-gray-300 text-sm">Feasibility</p>
                  <p className={`text-2xl font-bold ${
                    plan.summary.feasibility === 'good' ? 'text-green-300' : 'text-yellow-300'
                  }`}>
                    {plan.summary.feasibility === 'good' ? 'Good' : 'Tight'}
                  </p>
                </div>
              </div>
            </Card>

            {/* AI Tips */}
            {plan.aiTips && plan.aiTips.length > 0 && (
              <Card className="bg-white/5">
                <h3 className="text-xl font-bold text-white mb-4">AI Study Tips</h3>
                <ul className="space-y-2">
                  {plan.aiTips.map((tip: string, idx: number) => (
                    <li key={idx} className="flex items-start gap-3 text-gray-300">
                      <FaCheckCircle className="text-green-400 mt-1 flex-shrink-0" />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </Card>
            )}

            {/* Daily Schedule */}
            <Card className="bg-white/5">
              <h3 className="text-xl font-bold text-white mb-4">Your Daily Schedule</h3>
              <div className="space-y-4 max-h-[600px] overflow-y-auto">
                {plan.dailyPlans.map((day: any, idx: number) => (
                  <div key={idx} className="p-4 bg-white/5 rounded-lg border border-white/10">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <FaCalendarAlt className="text-blue-400" />
                        <span className="text-white font-semibold">
                          Day {idx + 1} - {new Date(day.date).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="text-gray-400 text-sm">
                          {day.estimatedHours}h
                        </span>
                        <span className={`px-2 py-1 rounded text-xs ${
                          day.priority === 'high' ? 'bg-red-500/20 text-red-300' :
                          day.priority === 'medium' ? 'bg-yellow-500/20 text-yellow-300' :
                          'bg-green-500/20 text-green-300'
                        }`}>
                          {day.priority}
                        </span>
                      </div>
                    </div>
                    <p className="text-gray-300 text-sm">{day.description}</p>
                    {day.recommendedQuestions > 0 && (
                      <p className="text-blue-300 text-sm mt-2">
                        📝 Recommended: {day.recommendedQuestions} questions
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </Card>

            <button
              onClick={() => setStep('input')}
              className="w-full px-6 py-4 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg text-white font-semibold text-lg hover:from-blue-600 hover:to-purple-600 transition"
            >
              Create New Plan
            </button>
          </motion.div>
        )}
      </div>
    </div>
  )
}

