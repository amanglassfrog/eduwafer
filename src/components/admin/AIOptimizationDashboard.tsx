import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  FaRobot,
  FaExclamationTriangle,
  FaCheckCircle,
  FaLightbulb,
  FaSpinner,
  FaSync,
  FaChartLine,
  FaBook,
  FaQuestionCircle,
} from 'react-icons/fa'

interface OptimizationResult {
  timestamp: string
  summary: {
    questionsAnalyzed: number
    difficultyUpdatesCount: number
    alertsGenerated: number
    syllabusSuggestionsCount: number
  }
  difficultyUpdates: Array<{
    questionId: { _id: string; questionText?: string }
    currentDifficulty: string
    suggestedDifficulty: string
    confidence: number
    reason: string
    applied: boolean
  }>
  contentHealthAlerts: Array<{
    type: string
    priority: string
    title: string
    message: string
    chapterId?: { _id: string; title?: string }
    subjectId?: { _id: string; name?: string }
    action: string
    data: any
    acknowledged: boolean
  }>
  syllabusSuggestions: Array<{
    chapterId: { _id: string; title?: string }
    chapterTitle: string
    subjectName: string
    reason: string
    priority: string
    actionTaken: boolean
  }>
}

export default function AIOptimizationDashboard() {
  const [results, setResults] = useState<OptimizationResult | null>(null)
  const [loading, setLoading] = useState(true)
  const [running, setRunning] = useState(false)

  useEffect(() => {
    fetchResults()
  }, [])

  const fetchResults = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/optimization/latest')
      if (response.ok) {
        const data = await response.json()
        setResults(data.results)
      }
    } catch (error) {
      console.error('Error fetching optimization results:', error)
    } finally {
      setLoading(false)
    }
  }

  const runOptimization = async () => {
    setRunning(true)
    try {
      const response = await fetch('/api/optimization/run', {
        method: 'POST',
      })
      if (response.ok) {
        const data = await response.json()
        setResults(data.result)
        alert('Optimization completed successfully!')
      } else {
        alert('Error running optimization')
      }
    } catch (error) {
      console.error('Error running optimization:', error)
      alert('Failed to run optimization')
    } finally {
      setRunning(false)
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-800 border-red-300'
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 border-yellow-300'
      default:
        return 'bg-blue-100 text-blue-800 border-blue-300'
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <FaSpinner className="animate-spin text-4xl text-blue-600" />
      </div>
    )
  }

  if (!results || !results.summary) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">AI Optimization Dashboard</h1>
            <p className="text-gray-600 mt-1">Continuous AI-powered content optimization</p>
          </div>
          <button
            onClick={runOptimization}
            disabled={running}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 transition"
          >
            {running ? (
              <>
                <FaSpinner className="animate-spin" />
                Running...
              </>
            ) : (
              <>
                <FaSync />
                Run Optimization
              </>
            )}
          </button>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-12 text-center">
          <FaRobot className="text-gray-400 text-5xl mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No Optimization Results</h3>
          <p className="text-gray-600 mb-6">Run the first optimization to see AI-powered insights and recommendations</p>
          <button
            onClick={runOptimization}
            disabled={running}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 transition"
          >
            {running ? 'Running...' : 'Run First Optimization'}
          </button>
        </div>
      </div>
    )
  }

  const unacknowledgedAlerts = results.contentHealthAlerts.filter((a) => !a.acknowledged)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">AI Optimization Dashboard</h1>
          <p className="text-gray-600 mt-1">
            Last run: {new Date(results.timestamp).toLocaleString()}
          </p>
        </div>
        <button
          onClick={runOptimization}
          disabled={running}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 transition"
        >
          {running ? (
            <>
              <FaSpinner className="animate-spin" />
              Running...
            </>
          ) : (
            <>
              <FaSync />
              Run Now
            </>
          )}
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid md:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white border border-gray-200 rounded-lg p-6"
        >
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-600">Questions Analyzed</h3>
            <FaQuestionCircle className="text-blue-600" />
          </div>
          <p className="text-3xl font-bold text-gray-900">{results.summary.questionsAnalyzed}</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white border border-gray-200 rounded-lg p-6"
        >
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-600">Difficulty Updates</h3>
            <FaChartLine className="text-green-600" />
          </div>
          <p className="text-3xl font-bold text-gray-900">{results.summary.difficultyUpdatesCount}</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white border border-gray-200 rounded-lg p-6"
        >
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-600">Health Alerts</h3>
            <FaExclamationTriangle className="text-orange-600" />
          </div>
          <p className="text-3xl font-bold text-gray-900">
            {results.summary.alertsGenerated}
            {unacknowledgedAlerts.length > 0 && (
              <span className="ml-2 text-red-600 text-lg">({unacknowledgedAlerts.length} new)</span>
            )}
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white border border-gray-200 rounded-lg p-6"
        >
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-600">Syllabus Suggestions</h3>
            <FaLightbulb className="text-purple-600" />
          </div>
          <p className="text-3xl font-bold text-gray-900">{results.summary.syllabusSuggestionsCount}</p>
        </motion.div>
      </div>

      {/* Content Health Alerts */}
      {unacknowledgedAlerts.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
            <FaExclamationTriangle className="text-orange-600" />
            Content Health Alerts ({unacknowledgedAlerts.length})
          </h2>
          <div className="space-y-4">
            {unacknowledgedAlerts.map((alert, index) => (
              <div
                key={index}
                className={`border rounded-lg p-4 ${getPriorityColor(alert.priority)}`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="font-semibold mb-1">{alert.title}</h3>
                    <p className="text-sm opacity-90">{alert.message}</p>
                    {alert.chapterId && (
                      <p className="text-xs mt-2 opacity-75">
                        Chapter: {alert.chapterId.title || 'Unknown'}
                      </p>
                    )}
                  </div>
                  <span className={`px-2 py-1 rounded text-xs font-semibold ${getPriorityColor(alert.priority)}`}>
                    {alert.priority.toUpperCase()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Syllabus Suggestions */}
      {results.syllabusSuggestions.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
            <FaBook className="text-purple-600" />
            Syllabus Content Suggestions ({results.syllabusSuggestions.length})
          </h2>
          <div className="space-y-3">
            {results.syllabusSuggestions.map((suggestion, index) => (
              <div
                key={index}
                className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900">{suggestion.chapterTitle}</h3>
                    <p className="text-sm text-gray-600 mt-1">{suggestion.reason}</p>
                    <p className="text-xs text-gray-500 mt-2">{suggestion.subjectName}</p>
                  </div>
                  <span className={`px-2 py-1 rounded text-xs font-semibold ${getPriorityColor(suggestion.priority)}`}>
                    {suggestion.priority.toUpperCase()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Difficulty Updates */}
      {results.difficultyUpdates.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
            <FaChartLine className="text-green-600" />
            Difficulty Updates ({results.difficultyUpdates.length})
          </h2>
          <div className="space-y-3">
            {results.difficultyUpdates.slice(0, 10).map((update, index) => (
              <div
                key={index}
                className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className={`px-2 py-1 rounded text-xs font-semibold ${
                        update.applied ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                      }`}>
                        {update.applied ? 'Applied' : 'Pending'}
                      </span>
                      <span className="text-sm text-gray-600">
                        {update.currentDifficulty} → {update.suggestedDifficulty}
                      </span>
                      <span className="text-xs text-gray-500">
                        (Confidence: {Math.round(update.confidence * 100)}%)
                      </span>
                    </div>
                    <p className="text-sm text-gray-700">{update.reason}</p>
                    {update.questionId?.questionText && (
                      <p className="text-xs text-gray-500 mt-2 line-clamp-2">
                        {update.questionId.questionText.substring(0, 100)}...
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

