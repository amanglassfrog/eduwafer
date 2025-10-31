import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Placeholder from '@tiptap/extension-placeholder'
import {
  FaCalendar,
  FaCheckCircle,
  FaBookOpen,
  FaBullseye,
  FaThumbsUp,
  FaThumbsDown,
  FaCommentAlt,
  FaPlus,
  FaTimes,
  FaHeart,
  FaRobot,
  FaSpinner,
  FaChevronDown,
  FaChevronUp,
  FaUser,
  FaClock,
} from 'react-icons/fa'

interface DailyActivity {
  id: string
  date: string
  dateFormatted: string
  chaptersStudied: number
  chaptersList: string[]
  accuracy: number
  questionsAttempted: number
  missedPlan: number
  motivation: string
  motivationLevel: 'positive' | 'neutral' | 'negative'
  studyHours: number
  aiComment: string
  parentNote?: string
  expandable: boolean
}

export default function DailyReportCards() {
  const [activities, setActivities] = useState<DailyActivity[]>([])
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set())
  const [loading, setLoading] = useState(true)
  const [selectedDate, setSelectedDate] = useState<string | null>(null)
  const [showAddNoteModal, setShowAddNoteModal] = useState(false)
  const [noteContent, setNoteContent] = useState('')
  const [userId, setUserId] = useState<string>('')

  // TipTap editor for parent notes
  const editor = useEditor({
    extensions: [
      StarterKit,
      Placeholder.configure({ placeholder: 'Write a personal encouragement message...' }),
    ],
    content: '<p></p>',
    editorProps: {
      attributes: {
        class: 'prose prose-sm max-w-none focus:outline-none min-h-[100px] px-4 py-3',
      },
    },
  })

  useEffect(() => {
    fetchUserId()
  }, [])

  useEffect(() => {
    if (userId) {
      fetchDailyActivities()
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

  const fetchDailyActivities = async () => {
    setLoading(true)
    try {
      // Fetch recent performance data
      const [performanceResponse, streakResponse] = await Promise.all([
        fetch(`/api/evaluation/performance?userId=${userId}`),
        fetch(`/api/gamification/streak/${userId}`),
      ])

      // Generate mock daily activities (in production, fetch from UserPerformance with date grouping)
      const mockActivities: DailyActivity[] = [
        {
          id: '1',
          date: new Date().toISOString(),
          dateFormatted: 'Oct 30, 2025',
          chaptersStudied: 3,
          chaptersList: ['Algebra', 'Carbon Compounds', 'Light Reflection'],
          accuracy: 78,
          questionsAttempted: 45,
          missedPlan: 1,
          motivation: 'Improved focus. Maintained concentration throughout the session.',
          motivationLevel: 'positive',
          studyHours: 2.5,
          aiComment: 'Focus improvement noted in Algebra section. Consistent practice is paying off!',
          expandable: true,
        },
        {
          id: '2',
          date: new Date(Date.now() - 86400000).toISOString(),
          dateFormatted: 'Oct 29, 2025',
          chaptersStudied: 2,
          chaptersList: ['Trigonometry', 'Electrochemistry'],
          accuracy: 85,
          questionsAttempted: 38,
          missedPlan: 0,
          motivation: 'Excellent work! Maintained streak with quality practice.',
          motivationLevel: 'positive',
          studyHours: 1.8,
          aiComment: 'Strong performance in Trigonometry. Accuracy is improving steadily.',
          parentNote: "Mom says: You're doing great! Keep it up! ❤️",
          expandable: true,
        },
        {
          id: '3',
          date: new Date(Date.now() - 172800000).toISOString(),
          dateFormatted: 'Oct 28, 2025',
          chaptersStudied: 4,
          chaptersList: ['Quadratic Equations', 'Organic Chemistry', 'Wave Optics', 'Cell Biology'],
          accuracy: 72,
          questionsAttempted: 52,
          missedPlan: 2,
          motivation: 'Focused effort but struggled with some topics. Consider revision.',
          motivationLevel: 'neutral',
          studyHours: 3.2,
          aiComment: 'Multiple topics covered but accuracy dipped. Suggest focused revision sessions.',
          expandable: true,
        },
      ]

      setActivities(mockActivities)
      setLoading(false)
    } catch (error) {
      console.error('Error fetching daily activities:', error)
      setLoading(false)
    }
  }

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const newSet = new Set(prev)
      if (newSet.has(id)) {
        newSet.delete(id)
      } else {
        newSet.add(id)
      }
      return newSet
    })
  }

  const handleAddNote = (activityId: string) => {
    setSelectedDate(activityId)
    setShowAddNoteModal(true)
    if (editor) {
      editor.commands.setContent('<p></p>')
    }
  }

  const handleSaveNote = async () => {
    if (!selectedDate || !editor) return

    const content = editor.getHTML()
    if (!content || content === '<p></p>') {
      alert('Please write a message before saving.')
      return
    }

    try {
      // In production, save note to database and sync to student dashboard
      setActivities((prev) =>
        prev.map((activity) =>
          activity.id === selectedDate ? { ...activity, parentNote: content } : activity
        )
      )

      setShowAddNoteModal(false)
      setSelectedDate(null)
      if (editor) {
        editor.commands.setContent('<p></p>')
      }
    } catch (error) {
      console.error('Error saving note:', error)
      alert('Failed to save note. Please try again.')
    }
  }

  const getMotivationIcon = (level: string) => {
    switch (level) {
      case 'positive':
        return <FaThumbsUp className="text-green-500" />
      case 'negative':
        return <FaThumbsDown className="text-red-500" />
      default:
        return <FaUser className="text-gray-500" />
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <FaSpinner className="animate-spin text-4xl text-blue-600" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Daily Report Cards</h2>
            <p className="text-gray-600">Auto-generated timeline of daily learning activities</p>
          </div>
        </div>
      </div>

      {/* Timeline */}
      <div className="space-y-4">
        {activities.map((activity, index) => {
          const isExpanded = expandedIds.has(activity.id)
          return (
            <motion.div
              key={activity.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white border border-gray-200 rounded-lg overflow-hidden"
            >
              {/* Collapsed View */}
              <div
                onClick={() => toggleExpand(activity.id)}
                className="p-6 cursor-pointer hover:bg-gray-50 transition"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4 flex-1">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-r from-blue-500 to-indigo-600 flex items-center justify-center text-white">
                      <FaCalendar />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-bold text-gray-900">{activity.dateFormatted}</h3>
                        {getMotivationIcon(activity.motivationLevel)}
                      </div>
                      <div className="grid md:grid-cols-2 gap-3 text-sm">
                        <div className="flex items-center gap-2">
                          <FaBookOpen className="text-blue-600" />
                          <span className="text-gray-700">
                            Studied <strong>{activity.chaptersStudied} Chapters</strong> ({activity.chaptersList.slice(0, 2).join(', ')}{activity.chaptersList.length > 2 ? '...' : ''})
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <FaBullseye className="text-green-600" />
                          <span className="text-gray-700">
                            Accuracy: <strong>{activity.accuracy}%</strong>
                          </span>
                        </div>
                        {activity.missedPlan > 0 && (
                          <div className="flex items-center gap-2 text-orange-600">
                            <FaCheckCircle />
                            <span>
                              Missed Plan: <strong>{activity.missedPlan} Topic{activity.missedPlan > 1 ? 's' : ''}</strong>
                            </span>
                          </div>
                        )}
                        <div className="flex items-center gap-2 text-gray-600">
                          <FaClock className="text-gray-600" />
                          <span>
                            {activity.studyHours}h study time
                          </span>
                        </div>
                      </div>
                      <div className="mt-2 bg-blue-50 border border-blue-200 rounded-lg p-3">
                        <p className="text-sm text-gray-700">
                          <strong>Motivation:</strong> {activity.motivation}
                        </p>
                      </div>
                      {activity.parentNote && (
                        <div className="mt-2 bg-pink-50 border border-pink-200 rounded-lg p-3 flex items-start gap-2">
                          <FaHeart className="text-pink-500 mt-0.5" />
                          <div className="text-sm text-gray-700" dangerouslySetInnerHTML={{ __html: activity.parentNote }} />
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {activity.expandable && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          toggleExpand(activity.id)
                        }}
                        className="p-2 hover:bg-gray-100 rounded-lg transition"
                      >
                        {isExpanded ? <FaChevronUp /> : <FaChevronDown />}
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Expanded View */}
              <AnimatePresence>
                {isExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden"
                  >
                    <div className="border-t border-gray-200 p-6 bg-gray-50">
                      <div className="space-y-4">
                        {/* Chapter Details */}
                        <div>
                          <h4 className="font-semibold text-gray-900 mb-2">Chapters Studied</h4>
                          <div className="flex flex-wrap gap-2">
                            {activity.chaptersList.map((chapter, idx) => (
                              <span
                                key={idx}
                                className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm"
                              >
                                {chapter}
                              </span>
                            ))}
                          </div>
                        </div>

                        {/* Performance Stats */}
                        <div className="grid md:grid-cols-3 gap-4">
                          <div className="bg-white rounded-lg p-4 border border-gray-200">
                            <p className="text-sm text-gray-600 mb-1">Questions Attempted</p>
                            <p className="text-2xl font-bold text-gray-900">{activity.questionsAttempted}</p>
                          </div>
                          <div className="bg-white rounded-lg p-4 border border-gray-200">
                            <p className="text-sm text-gray-600 mb-1">Study Hours</p>
                            <p className="text-2xl font-bold text-gray-900">{activity.studyHours}h</p>
                          </div>
                          <div className="bg-white rounded-lg p-4 border border-gray-200">
                            <p className="text-sm text-gray-600 mb-1">Missed Topics</p>
                            <p className="text-2xl font-bold text-orange-600">{activity.missedPlan}</p>
                          </div>
                        </div>

                        {/* AI Comment */}
                        <div className="bg-white border border-blue-200 rounded-lg p-4">
                          <div className="flex items-start gap-3">
                            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                              <FaRobot className="text-blue-600" />
                            </div>
                            <div className="flex-1">
                              <h4 className="font-semibold text-gray-900 mb-1">AI Comment</h4>
                              <p className="text-sm text-gray-700">{activity.aiComment}</p>
                            </div>
                          </div>
                        </div>

                        {/* Parent Note Section */}
                        <div className="bg-white border border-gray-200 rounded-lg p-4">
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="font-semibold text-gray-900 flex items-center gap-2">
                              <FaHeart className="text-pink-500" />
                              Parent Note
                            </h4>
                            {!activity.parentNote && (
                              <button
                                onClick={() => handleAddNote(activity.id)}
                                className="flex items-center gap-2 px-3 py-1 text-sm bg-pink-50 text-pink-700 rounded-lg hover:bg-pink-100 transition"
                              >
                                <FaPlus />
                                <span>Add Note</span>
                              </button>
                            )}
                          </div>
                          {activity.parentNote ? (
                            <div className="bg-pink-50 border border-pink-200 rounded-lg p-3">
                              <div className="text-sm text-gray-700" dangerouslySetInnerHTML={{ __html: activity.parentNote }} />
                            </div>
                          ) : (
                            <p className="text-sm text-gray-500 italic">No parent note added yet.</p>
                          )}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )
        })}
      </div>

      {/* Empty State */}
      {activities.length === 0 && !loading && (
        <div className="text-center py-12 bg-white border border-gray-200 rounded-lg">
          <FaCalendar className="text-4xl mx-auto mb-3 text-gray-400" />
          <p className="text-gray-600">No daily reports available yet</p>
        </div>
      )}

      {/* Add Note Modal */}
      {showAddNoteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[80vh] overflow-hidden flex flex-col"
          >
            <div className="p-6 border-b border-gray-200 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-pink-100 flex items-center justify-center">
                  <FaHeart className="text-pink-500" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-900">Add Parent Note</h3>
                  <p className="text-sm text-gray-600">Write a personal encouragement message</p>
                </div>
              </div>
              <button
                onClick={() => setShowAddNoteModal(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition"
              >
                <FaTimes />
              </button>
            </div>

            <div className="p-6 overflow-y-auto flex-1">
              <div className="border border-gray-300 rounded-lg bg-white">
                <EditorContent editor={editor} />
              </div>
              <p className="text-xs text-gray-500 mt-2">
                This note will appear on the student dashboard as: "Mom says: [your message]" ❤️
              </p>
            </div>

            <div className="p-6 border-t border-gray-200 flex items-center justify-end gap-3">
              <button
                onClick={() => setShowAddNoteModal(false)}
                className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveNote}
                className="px-4 py-2 bg-pink-600 text-white hover:bg-pink-700 rounded-lg transition"
              >
                Save Note
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  )
}

