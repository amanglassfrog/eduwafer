import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Placeholder from '@tiptap/extension-placeholder'
import {
  FaComments,
  FaHeart,
  FaRobot,
  FaSpinner,
  FaTimes,
  FaCheckCircle,
  FaBell,
  FaPaperPlane,
  FaLightbulb,
  FaUser,
  FaEnvelope,
} from 'react-icons/fa'

interface AdminMessage {
  id: string
  title: string
  content: string
  type: 'announcement' | 'update' | 'reminder'
  priority: 'high' | 'medium' | 'low'
  date: string
  read: boolean
}

interface EncourageNote {
  id: string
  message: string
  timestamp: string
  sent: boolean
}

interface AIQuestion {
  id: string
  question: string
  answer: string
  timestamp: string
}

export default function CommunicationHub() {
  const [activeTab, setActiveTab] = useState<'messages' | 'encourage' | 'ai-assistant'>('messages')
  const [adminMessages, setAdminMessages] = useState<AdminMessage[]>([])
  const [encourageNotes, setEncourageNotes] = useState<EncourageNote[]>([])
  const [aiQuestions, setAiQuestions] = useState<AIQuestion[]>([])
  const [loading, setLoading] = useState(false)
  const [showEncourageModal, setShowEncourageModal] = useState(false)
  const [aiQuestion, setAiQuestion] = useState('')
  const [aiLoading, setAiLoading] = useState(false)
  const [userId, setUserId] = useState<string>('')

  // TipTap editor for encourage notes
  const editor = useEditor({
    extensions: [
      StarterKit,
      Placeholder.configure({ placeholder: 'Write a personal encouragement message...' }),
    ],
    content: '<p></p>',
    editorProps: {
      attributes: {
        class: 'prose prose-sm max-w-none focus:outline-none min-h-[120px] px-4 py-3',
      },
    },
  })

  useEffect(() => {
    fetchUserId()
  }, [])

  useEffect(() => {
    if (userId) {
      fetchData()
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

  const fetchData = async () => {
    setLoading(true)
    try {
      // Fetch admin messages
      const messagesResponse = await fetch(`/api/announcements/parent/${userId}`)
      if (messagesResponse.ok) {
        const data = await messagesResponse.json()
        if (data.success) {
          setAdminMessages(data.announcements || [])
        }
      }
      setLoading(false)
    } catch (error) {
      console.error('Error fetching data:', error)
      setLoading(false)
    }
  }

  const handleSendEncourageNote = async () => {
    if (!editor) return

    const content = editor.getHTML()
    if (!content || content === '<p></p>') {
      alert('Please write a message before sending.')
      return
    }

    try {
      // In production, save to database and sync to student dashboard
      const newNote: EncourageNote = {
        id: Date.now().toString(),
        message: content,
        timestamp: new Date().toISOString(),
        sent: true,
      }
      setEncourageNotes((prev) => [newNote, ...prev])

      setShowEncourageModal(false)
      if (editor) {
        editor.commands.setContent('<p></p>')
      }
    } catch (error) {
      console.error('Error sending note:', error)
      alert('Failed to send note. Please try again.')
    }
  }

  const handleAskAI = async () => {
    if (!aiQuestion.trim()) return

    setAiLoading(true)
    const questionId = Date.now().toString()

    // Add question to list
    const newQuestion: AIQuestion = {
      id: questionId,
      question: aiQuestion,
      answer: '',
      timestamp: new Date().toISOString(),
    }
    setAiQuestions((prev) => [newQuestion, ...prev])

    try {
      // In production, call AI API with student context
      const response = await fetch('/api/ai/parent-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          question: aiQuestion,
        }),
      })

      if (response.ok) {
        const data = await response.json()
        if (data.success) {
          // Update question with answer
          setAiQuestions((prev) =>
            prev.map((q) => (q.id === questionId ? { ...q, answer: data.answer } : q))
          )
        }
      } else {
        // Mock answer for now
        const mockAnswer = generateMockAnswer(aiQuestion)
        setAiQuestions((prev) =>
          prev.map((q) => (q.id === questionId ? { ...q, answer: mockAnswer } : q))
        )
      }

      setAiQuestion('')
    } catch (error) {
      console.error('Error asking AI:', error)
      setAiQuestions((prev) =>
        prev.map((q) => (q.id === questionId ? { ...q, answer: 'Sorry, I encountered an error. Please try again.' } : q))
      )
    } finally {
      setAiLoading(false)
    }
  }

  const generateMockAnswer = (question: string): string => {
    const lowerQuestion = question.toLowerCase()

    if (lowerQuestion.includes('focus') || lowerQuestion.includes('weekend')) {
      return "Based on their current progress, I recommend focusing on Physics numerical problems this weekend. They've been improving but could benefit from 30 minutes of daily practice. Also, schedule a 15-minute review of Algebra formulas to reinforce understanding."
    }

    if (lowerQuestion.includes('improving') || lowerQuestion.includes('physics')) {
      return "Yes! Your child has shown significant improvement in Physics. Their accuracy has increased from 58% to 70% over the last 4 weeks. They're particularly strong with theory concepts but could use more practice with numerical problems. Keep encouraging this progress!"
    }

    if (lowerQuestion.includes('revise') || lowerQuestion.includes('break')) {
      return "A balanced approach works best. I suggest a 20-minute revision session followed by a break. They've been studying consistently, and a short break will help with retention. Focus on Chemistry reactions today - it's been 4 days since they last reviewed this topic."
    }

    return "Based on your child's learning data, I recommend maintaining a consistent study schedule with short, focused sessions. They're on track with their syllabus completion and showing good progress. Keep encouraging their daily practice routine!"
  }

  const getMessageIcon = (type: string) => {
    switch (type) {
      case 'announcement':
        return <FaBell className="text-blue-500" />
      case 'update':
        return <FaCheckCircle className="text-green-500" />
      case 'reminder':
        return <FaLightbulb className="text-yellow-500" />
      default:
        return <FaEnvelope className="text-gray-500" />
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'bg-red-50 border-red-200'
      case 'medium':
        return 'bg-yellow-50 border-yellow-200'
      case 'low':
        return 'bg-blue-50 border-blue-200'
      default:
        return 'bg-gray-50 border-gray-200'
    }
  }

  const quickAIQuestions = [
    'What should my child focus on this weekend?',
    'Is she improving in Physics?',
    'Should we revise or take a break today?',
    'What are her weakest subjects?',
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Communication Hub</h2>
        <p className="text-gray-600">Connect with your child's education journey</p>
      </div>

      {/* Tab Navigation */}
      <div className="bg-white border border-gray-200 rounded-lg">
        <div className="flex border-b border-gray-200">
          <button
            onClick={() => setActiveTab('messages')}
            className={`flex items-center gap-2 px-6 py-3 text-sm font-medium ${
              activeTab === 'messages'
                ? 'border-b-2 border-blue-600 text-blue-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <FaComments />
            Messages
          </button>
          <button
            onClick={() => setActiveTab('encourage')}
            className={`flex items-center gap-2 px-6 py-3 text-sm font-medium ${
              activeTab === 'encourage'
                ? 'border-b-2 border-blue-600 text-blue-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <FaHeart />
            Encourage
          </button>
          <button
            onClick={() => setActiveTab('ai-assistant')}
            className={`flex items-center gap-2 px-6 py-3 text-sm font-medium ${
              activeTab === 'ai-assistant'
                ? 'border-b-2 border-blue-600 text-blue-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <FaRobot />
            AI Parent Assistant
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-6">
          {activeTab === 'messages' && (
            <div className="space-y-4">
              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <FaSpinner className="animate-spin text-4xl text-blue-600" />
                </div>
              ) : adminMessages.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <FaComments className="text-4xl mx-auto mb-2 opacity-50" />
                  <p>No messages from admin yet</p>
                </div>
              ) : (
                adminMessages.map((message) => (
                  <motion.div
                    key={message.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`border rounded-lg p-4 ${getPriorityColor(message.priority)}`}
                  >
                    <div className="flex items-start gap-3">
                      {getMessageIcon(message.type)}
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="font-semibold text-gray-900">{message.title}</h3>
                          <span className="text-xs text-gray-600">
                            {new Date(message.date).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-sm text-gray-700">{message.content}</p>
                      </div>
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          )}

          {activeTab === 'encourage' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-lg font-bold text-gray-900">Send Encouragement</h3>
                  <p className="text-sm text-gray-600">Your messages appear on your child's dashboard</p>
                </div>
                <button
                  onClick={() => setShowEncourageModal(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-pink-600 text-white rounded-lg hover:bg-pink-700 transition"
                >
                  <FaHeart />
                  <span>Send Note</span>
                </button>
              </div>

              {encourageNotes.length === 0 ? (
                <div className="text-center py-12 bg-pink-50 border border-pink-200 rounded-lg">
                  <FaHeart className="text-4xl mx-auto mb-2 text-pink-500 opacity-50" />
                  <p className="text-gray-600">No encouragement notes sent yet</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {encourageNotes.map((note) => (
                    <div key={note.id} className="bg-pink-50 border border-pink-200 rounded-lg p-4">
                      <div className="flex items-start gap-3">
                        <FaHeart className="text-pink-500 mt-1" />
                        <div className="flex-1">
                          <div
                            className="text-sm text-gray-700"
                            dangerouslySetInnerHTML={{ __html: note.message }}
                          />
                          <p className="text-xs text-gray-500 mt-2">
                            {new Date(note.timestamp).toLocaleString()}
                          </p>
                        </div>
                        {note.sent && (
                          <span className="text-green-500">
                            <FaCheckCircle />
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'ai-assistant' && (
            <div className="space-y-6">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <FaRobot className="text-blue-600 text-xl mt-0.5" />
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-2">AI Parent Assistant</h3>
                    <p className="text-sm text-gray-700 mb-3">
                      Ask questions about your child's progress, study recommendations, and learning insights.
                    </p>
                    <div className="space-y-2">
                      <p className="text-xs font-semibold text-gray-700">Try asking:</p>
                      {quickAIQuestions.map((q, idx) => (
                        <button
                          key={idx}
                          onClick={() => setAiQuestion(q)}
                          className="block w-full text-left px-3 py-2 bg-white border border-blue-200 rounded-lg text-sm hover:bg-blue-50 transition text-gray-700"
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex gap-3">
                  <input
                    type="text"
                    value={aiQuestion}
                    onChange={(e) => setAiQuestion(e.target.value)}
                    placeholder="Ask a question..."
                    className="flex-1 border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault()
                        handleAskAI()
                      }
                    }}
                  />
                  <button
                    onClick={handleAskAI}
                    disabled={!aiQuestion.trim() || aiLoading}
                    className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
                  >
                    {aiLoading ? <FaSpinner className="animate-spin" /> : <FaPaperPlane />}
                  </button>
                </div>

                {aiQuestions.length === 0 && (
                  <div className="text-center py-12 text-gray-500">
                    <FaRobot className="text-4xl mx-auto mb-2 opacity-50" />
                    <p>Ask a question to get started</p>
                  </div>
                )}

                <div className="space-y-4">
                  {aiQuestions.map((item) => (
                    <div key={item.id} className="space-y-3">
                      <div className="flex items-start gap-3 bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <FaUser className="text-blue-600 mt-1" />
                        <div className="flex-1">
                          <p className="text-sm text-gray-900">{item.question}</p>
                          <p className="text-xs text-gray-500 mt-2">
                            {new Date(item.timestamp).toLocaleString()}
                          </p>
                        </div>
                      </div>
                      {item.answer && (
                        <div className="flex items-start gap-3 bg-white border border-gray-200 rounded-lg p-4 ml-8">
                          <FaRobot className="text-purple-600 mt-1" />
                          <div className="flex-1">
                            <p className="text-sm text-gray-700">{item.answer}</p>
                          </div>
                        </div>
                      )}
                      {!item.answer && (
                        <div className="ml-8 flex items-center gap-2 text-sm text-gray-500">
                          <FaSpinner className="animate-spin" />
                          <span>AI is thinking...</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Encourage Note Modal */}
      {showEncourageModal && (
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
                  <h3 className="text-lg font-bold text-gray-900">Send Encouragement</h3>
                  <p className="text-sm text-gray-600">This will appear on your child's dashboard</p>
                </div>
              </div>
              <button
                onClick={() => setShowEncourageModal(false)}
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
                💡 Tip: Keep it positive and encouraging to boost their motivation!
              </p>
            </div>

            <div className="p-6 border-t border-gray-200 flex items-center justify-end gap-3">
              <button
                onClick={() => setShowEncourageModal(false)}
                className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition"
              >
                Cancel
              </button>
              <button
                onClick={handleSendEncourageNote}
                className="px-4 py-2 bg-pink-600 text-white hover:bg-pink-700 rounded-lg transition"
              >
                Send Note
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  )
}

