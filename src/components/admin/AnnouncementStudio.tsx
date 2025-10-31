import { useState, useEffect, useRef } from 'react'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Placeholder from '@tiptap/extension-placeholder'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FaPlus,
  FaSave,
  FaTimes,
  FaRobot,
  FaBell,
  FaEdit,
  FaTrash,
  FaPaperPlane,
  FaCalendar,
  FaClock,
  FaUsers,
  FaGraduationCap,
  FaSpinner,
  FaLightbulb,
} from 'react-icons/fa'

interface Subject {
  _id: string
  name: string
  class: number
}

interface Announcement {
  _id?: string
  title: string
  content: string
  type: 'general' | 'motivational' | 'exam' | 'achievement' | 'reminder'
  priority: 'low' | 'medium' | 'high' | 'urgent'
  target: {
    classes?: number[]
    subjects?: string[]
    streams?: string[]
    userIds?: string[]
  }
  schedule?: {
    type: 'once' | 'daily' | 'weekly' | 'monthly'
    scheduledAt?: string
    repeatDays?: number[]
    timeOfDay?: string
    endDate?: string
  }
  isActive?: boolean
  isSent?: boolean
  sentAt?: string
}

export default function AnnouncementStudio() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([])
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [loading, setLoading] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [showAIHelper, setShowAIHelper] = useState(false)
  const [aiGenerating, setAiGenerating] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [aiPrompt, setAiPrompt] = useState('')
  const aiHelperRef = useRef<HTMLDivElement>(null)

  const [formData, setFormData] = useState<Announcement>({
    title: '',
    content: '',
    type: 'general',
    priority: 'medium',
    target: {
      classes: [],
      subjects: [],
      streams: [],
    },
    schedule: {
      type: 'once',
      scheduledAt: '',
      timeOfDay: '09:00',
    },
    isActive: true,
    isSent: false,
  })

  const editor = useEditor({
    extensions: [
      StarterKit,
      Placeholder.configure({ placeholder: 'Type your announcement here...' }),
    ],
    content: formData.content || '<p></p>',
    editorProps: {
      attributes: {
        class: 'prose prose-sm max-w-none focus:outline-none min-h-[200px] px-4 py-4',
      },
    },
    onUpdate: ({ editor }) => {
      setFormData({ ...formData, content: editor.getHTML() })
    },
  })

  useEffect(() => {
    fetchAnnouncements()
    fetchSubjects()
  }, [])

  useEffect(() => {
    if (editor && formData.content !== editor.getHTML()) {
      editor.commands.setContent(formData.content || '<p></p>')
    }
  }, [formData.content, editor])

  const fetchAnnouncements = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/announcements')
      if (response.ok) {
        const data = await response.json()
        setAnnouncements(data.announcements || [])
      }
    } catch (error) {
      console.error('Error fetching announcements:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchSubjects = async () => {
    try {
      const response = await fetch('/api/subjects')
      if (response.ok) {
        const data = await response.json()
        setSubjects(data)
      }
    } catch (error) {
      console.error('Error fetching subjects:', error)
    }
  }

  const handleGenerateWithAI = async () => {
    if (!aiPrompt.trim()) {
      alert('Please enter a prompt for AI generation')
      return
    }

    setAiGenerating(true)
    try {
      const response = await fetch('/api/announcements/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: aiPrompt,
          type: formData.type,
          tone: 'warm and motivational',
          targetAudience: formData.target.classes?.length ? `Class ${formData.target.classes.join(', ')}` : 'students',
        }),
      })

      if (response.ok) {
        const data = await response.json()
        if (data.success && data.content) {
          // Update editor with AI-generated content
          editor?.commands.setContent(data.content)
          setFormData({
            ...formData,
            content: data.content,
            title: data.title || formData.title,
          })
          setAiPrompt('')
          setShowAIHelper(false)
          alert('AI-generated content added!')
        }
      } else {
        const errorData = await response.json()
        alert('Error: ' + (errorData.message || 'Failed to generate announcement'))
      }
    } catch (error) {
      console.error('Error generating announcement:', error)
      alert('Failed to generate announcement: ' + (error as Error).message)
    } finally {
      setAiGenerating(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.title || !formData.content || formData.content === '<p></p>') {
      alert('Please fill all required fields')
      return
    }

    setLoading(true)
    try {
      const url = editingId ? `/api/announcements/${editingId}` : '/api/announcements'
      const method = editingId ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          content: editor?.getHTML() || formData.content,
          createdBy: '507f1f77bcf86cd799439011', // Demo admin ID
        }),
      })

      if (response.ok) {
        alert('Announcement saved successfully!')
        await fetchAnnouncements()
        setShowForm(false)
        setEditingId(null)
        resetForm()
      } else {
        const errorData = await response.json()
        alert('Error: ' + (errorData.message || 'Failed to save announcement'))
      }
    } catch (error) {
      console.error('Error saving announcement:', error)
      alert('Failed to save announcement: ' + (error as Error).message)
    } finally {
      setLoading(false)
    }
  }

  const handleSend = async (id: string) => {
    try {
      const response = await fetch(`/api/announcements/${id}/send`, {
        method: 'POST',
      })

      if (response.ok) {
        alert('Announcement sent!')
        await fetchAnnouncements()
      } else {
        alert('Error sending announcement')
      }
    } catch (error) {
      console.error('Error sending announcement:', error)
    }
  }

  const resetForm = () => {
    setFormData({
      title: '',
      content: '',
      type: 'general',
      priority: 'medium',
      target: {
        classes: [],
        subjects: [],
        streams: [],
      },
      schedule: {
        type: 'once',
        scheduledAt: '',
        timeOfDay: '09:00',
      },
      isActive: true,
      isSent: false,
    })
    editor?.commands.setContent('<p></p>')
    setAiPrompt('')
  }

  const handleEdit = (announcement: Announcement) => {
    setFormData(announcement)
    setEditingId(announcement._id || null)
    setShowForm(true)
    editor?.commands.setContent(announcement.content || '<p></p>')
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this announcement?')) return

    try {
      const response = await fetch(`/api/announcements/${id}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        await fetchAnnouncements()
      } else {
        alert('Error deleting announcement')
      }
    } catch (error) {
      console.error('Error deleting announcement:', error)
    }
  }

  const toggleClass = (classNum: number) => {
    const classes = formData.target.classes || []
    if (classes.includes(classNum)) {
      setFormData({
        ...formData,
        target: {
          ...formData.target,
          classes: classes.filter((c) => c !== classNum),
        },
      })
    } else {
      setFormData({
        ...formData,
        target: {
          ...formData.target,
          classes: [...classes, classNum],
        },
      })
    }
  }

  const toggleSubject = (subjectId: string) => {
    const subjects = formData.target.subjects || []
    if (subjects.includes(subjectId)) {
      setFormData({
        ...formData,
        target: {
          ...formData.target,
          subjects: subjects.filter((s) => s !== subjectId),
        },
      })
    } else {
      setFormData({
        ...formData,
        target: {
          ...formData.target,
          subjects: [...subjects, subjectId],
        },
      })
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent':
        return 'bg-red-100 text-red-800 border-red-300'
      case 'high':
        return 'bg-orange-100 text-orange-800 border-orange-300'
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 border-yellow-300'
      default:
        return 'bg-blue-100 text-blue-800 border-blue-300'
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Announcement Studio</h1>
          <p className="text-gray-600 mt-1">Create and manage announcements for students and parents</p>
        </div>
        {!showForm && (
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            <FaPlus />
            New Announcement
          </button>
        )}
      </div>

      {showForm ? (
        <div className="bg-white border border-gray-200 rounded-lg p-6 relative">
          {/* AI Helper Bubble */}
          <AnimatePresence>
            {showAIHelper && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                ref={aiHelperRef}
                className="absolute top-6 right-6 z-10 w-96 bg-white border-2 border-purple-300 rounded-lg shadow-xl p-4"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <FaRobot className="text-purple-600 text-xl" />
                    <h3 className="font-bold text-gray-900">AI Assistant</h3>
                  </div>
                  <button onClick={() => setShowAIHelper(false)} className="text-gray-400 hover:text-gray-600">
                    <FaTimes />
                  </button>
                </div>
                <p className="text-sm text-gray-600 mb-3">
                  Describe what you want to communicate. AI will generate a warm, personalized message.
                </p>
                <div className="space-y-2 mb-3">
                  <input
                    type="text"
                    value={aiPrompt}
                    onChange={(e) => setAiPrompt(e.target.value)}
                    placeholder="e.g., Write a motivational message for students before pre-board exams"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
                    onKeyPress={(e) => e.key === 'Enter' && handleGenerateWithAI()}
                  />
                  <div className="flex gap-2 text-xs text-gray-500">
                    <span className="cursor-pointer hover:text-purple-600" onClick={() => setAiPrompt('Write a motivational message for students before pre-board exams')}>
                      Pre-board motivation
                    </span>
                    <span>•</span>
                    <span className="cursor-pointer hover:text-purple-600" onClick={() => setAiPrompt('Create a reminder about upcoming mock tests')}>
                      Test reminder
                    </span>
                    <span>•</span>
                    <span className="cursor-pointer hover:text-purple-600" onClick={() => setAiPrompt('Congratulate students on their achievements this week')}>
                      Achievement message
                    </span>
                  </div>
                </div>
                <button
                  onClick={handleGenerateWithAI}
                  disabled={aiGenerating || !aiPrompt.trim()}
                  className="w-full px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:bg-gray-400 transition flex items-center justify-center gap-2"
                >
                  {aiGenerating ? (
                    <>
                      <FaSpinner className="animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <FaLightbulb />
                      Generate Message
                    </>
                  )}
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">
              {editingId ? 'Edit Announcement' : 'Create New Announcement'}
            </h2>
            <div className="flex gap-2">
              <button
                onClick={() => setShowAIHelper(!showAIHelper)}
                className="px-3 py-2 bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 transition flex items-center gap-2"
                title="AI Assistant"
              >
                <FaRobot />
                AI Help
              </button>
              <button onClick={() => { setShowForm(false); resetForm() }} className="text-gray-400 hover:text-gray-600">
                <FaTimes />
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Info */}
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Title *</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Type *</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value="general">General</option>
                  <option value="motivational">Motivational</option>
                  <option value="exam">Exam</option>
                  <option value="achievement">Achievement</option>
                  <option value="reminder">Reminder</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Priority</label>
                <select
                  value={formData.priority}
                  onChange={(e) => setFormData({ ...formData, priority: e.target.value as any })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>
            </div>

            {/* Content Editor */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Message Content *</label>
              <div className="border border-gray-300 rounded-lg min-h-[200px] bg-white">
                <EditorContent editor={editor} />
              </div>
            </div>

            {/* Target Filters */}
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
              <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <FaUsers />
                Target Audience
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Classes</label>
                  <div className="flex flex-wrap gap-2">
                    {[9, 10, 11, 12].map((classNum) => (
                      <button
                        key={classNum}
                        type="button"
                        onClick={() => toggleClass(classNum)}
                        className={`px-4 py-2 rounded-lg border transition ${
                          formData.target.classes?.includes(classNum)
                            ? 'bg-blue-600 text-white border-blue-600'
                            : 'bg-white text-gray-700 border-gray-300 hover:border-blue-400'
                        }`}
                      >
                        Class {classNum}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Subjects (Optional)</label>
                  <div className="flex flex-wrap gap-2">
                    {subjects.map((subject) => (
                      <button
                        key={subject._id}
                        type="button"
                        onClick={() => toggleSubject(subject._id)}
                        className={`px-3 py-1 rounded-lg border text-sm transition ${
                          formData.target.subjects?.includes(subject._id)
                            ? 'bg-green-600 text-white border-green-600'
                            : 'bg-white text-gray-700 border-gray-300 hover:border-green-400'
                        }`}
                      >
                        {subject.name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Schedule */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <FaCalendar />
                Schedule (Optional)
              </h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Schedule Type</label>
                  <select
                    value={formData.schedule?.type || 'once'}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        schedule: { ...formData.schedule, type: e.target.value as any, scheduledAt: formData.schedule?.scheduledAt || '', timeOfDay: formData.schedule?.timeOfDay || '09:00' },
                      })
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="once">Send Once</option>
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                  </select>
                </div>
                {formData.schedule?.type === 'once' && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Scheduled Date</label>
                      <input
                        type="date"
                        value={formData.schedule?.scheduledAt || ''}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            schedule: { ...formData.schedule, scheduledAt: e.target.value, type: formData.schedule?.type || 'once', timeOfDay: formData.schedule?.timeOfDay || '09:00' },
                          })
                        }
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Time</label>
                      <input
                        type="time"
                        value={formData.schedule?.timeOfDay || '09:00'}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            schedule: { ...formData.schedule, timeOfDay: e.target.value, type: formData.schedule?.type || 'once', scheduledAt: formData.schedule?.scheduledAt || '' },
                          })
                        }
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </>
                )}
              </div>
            </div>

            <div className="flex gap-4">
              <button
                type="submit"
                disabled={loading}
                className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 transition"
              >
                <FaSave />
                {loading ? 'Saving...' : 'Save Announcement'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowForm(false)
                  resetForm()
                }}
                className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      ) : (
        <div className="space-y-4">
          {announcements.length === 0 ? (
            <div className="bg-white border border-gray-200 rounded-lg p-12 text-center">
              <FaBell className="text-gray-400 text-5xl mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No Announcements</h3>
              <p className="text-gray-600 mb-6">Create your first announcement to engage with students and parents</p>
              <button
                onClick={() => setShowForm(true)}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
              >
                Create Announcement
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {announcements.map((announcement) => (
                <div key={announcement._id} className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-lg transition">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-bold text-lg text-gray-900">{announcement.title}</h3>
                        <span className={`px-2 py-1 rounded text-xs font-semibold border ${getPriorityColor(announcement.priority)}`}>
                          {announcement.priority.toUpperCase()}
                        </span>
                        <span className="px-2 py-1 rounded text-xs bg-gray-100 text-gray-700">
                          {announcement.type}
                        </span>
                      </div>
                      <div className="text-sm text-gray-600 mb-3" dangerouslySetInnerHTML={{ __html: announcement.content.substring(0, 150) + '...' }} />
                      <div className="flex flex-wrap gap-2 text-xs text-gray-500">
                        {announcement.target.classes && announcement.target.classes.length > 0 && (
                          <span className="flex items-center gap-1">
                            <FaGraduationCap />
                            Classes: {announcement.target.classes.join(', ')}
                          </span>
                        )}
                        {announcement.schedule && (
                          <span className="flex items-center gap-1">
                            <FaClock />
                            {announcement.schedule.type === 'once' && announcement.schedule.scheduledAt
                              ? `Scheduled: ${new Date(announcement.schedule.scheduledAt).toLocaleDateString()}`
                              : `Repeats: ${announcement.schedule.type}`}
                          </span>
                        )}
                        {announcement.isSent && (
                          <span className="flex items-center gap-1 text-green-600">
                            <FaPaperPlane />
                            Sent
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    {!announcement.isSent && (
                      <button
                        onClick={() => announcement._id && handleSend(announcement._id)}
                        className="flex items-center gap-2 px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition text-sm"
                      >
                        <FaPaperPlane />
                        Send Now
                      </button>
                    )}
                    <button
                      onClick={() => handleEdit(announcement)}
                      className="flex items-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm"
                    >
                      <FaEdit />
                      Edit
                    </button>
                    <button
                      onClick={() => announcement._id && handleDelete(announcement._id)}
                      className="px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
                    >
                      <FaTrash />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

