import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FaRobot,
  FaTimes,
  FaPaperPlane,
  FaImage,
  FaSpinner,
  FaLightbulb,
  FaChartLine,
  FaBook,
  FaChevronUp,
  FaChevronDown,
} from 'react-icons/fa'
import { streamChat, fileToDataUrl, type UIMessage } from '../services/chatService'
import { InlineMath, BlockMath } from 'react-katex'
import 'katex/dist/katex.min.css'

interface StudentContext {
  class: number
  board: string
  subjects: Array<{ _id: string; name: string }>
  weakTopics: string[]
  masteryLevel: number
  examDate?: string
  studyPlanProgress?: number
}

interface AICoachProps {
  position?: 'sidebar' | 'bottom'
  defaultOpen?: boolean
}

function renderWithKatex(text: string) {
  const parts: Array<{ type: 'text' | 'inline' | 'block'; value: string }> = []
  let i = 0
  while (i < text.length) {
    if (text.startsWith('$$', i)) {
      const end = text.indexOf('$$', i + 2)
      if (end !== -1) {
        parts.push({ type: 'block', value: text.slice(i + 2, end) })
        i = end + 2
        continue
      }
    }
    if (text[i] === '$') {
      const end = text.indexOf('$', i + 1)
      if (end !== -1) {
        parts.push({ type: 'inline', value: text.slice(i + 1, end) })
        i = end + 1
        continue
      }
    }
    const next = (() => {
      const a = text.indexOf('$$', i)
      const b = text.indexOf('$', i)
      const candidates = [a, b].filter((x) => x !== -1)
      return candidates.length ? Math.min(...candidates) : -1
    })()
    if (next === -1) {
      parts.push({ type: 'text', value: text.slice(i) })
      break
    } else {
      parts.push({ type: 'text', value: text.slice(i, next) })
      i = next
    }
  }

  return (
    <span>
      {parts.map((p, idx) => {
        if (p.type === 'block') return <BlockMath key={idx}>{p.value}</BlockMath>
        if (p.type === 'inline') return <InlineMath key={idx}>{p.value}</InlineMath>
        return <span key={idx} className="whitespace-pre-wrap">{p.value}</span>
      })}
    </span>
  )
}

export default function AICoach({ position = 'bottom', defaultOpen = false }: AICoachProps) {
  const [messages, setMessages] = useState<UIMessage[]>([])
  const [input, setInput] = useState('')
  const [upload, setUpload] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isOpen, setIsOpen] = useState(defaultOpen)
  const [isMinimized, setIsMinimized] = useState(false)
  const [studentContext, setStudentContext] = useState<StudentContext | null>(null)
  const [loadingContext, setLoadingContext] = useState(true)
  const listRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    fetchStudentContext()
  }, [])

  useEffect(() => {
    if (isOpen && !isMinimized) {
      inputRef.current?.focus()
    }
  }, [isOpen, isMinimized])

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages, loading])

  const fetchStudentContext = async () => {
    try {
      const userData = localStorage.getItem('user')
      if (!userData) return

      const user = JSON.parse(userData)
      const userId = user._id || user.id

      // Fetch student profile
      const profileResponse = await fetch(`/api/student-profile/${userId}`)
      if (profileResponse.ok) {
        const profileData = await profileResponse.json()
        if (profileData.success && profileData.profile) {
          const profile = profileData.profile

          // Fetch mastery data
          const masteryResponse = await fetch(`/api/adaptive-learning/chapter-mastery?userId=${userId}`)
          let masteryLevel = 50
          let weakTopics: string[] = []

          if (masteryResponse.ok) {
            const masteryData = await masteryResponse.json()
            if (masteryData.success && masteryData.mastery) {
              masteryLevel = masteryData.mastery.masteryLevel || 50
            }
          }

          // Fetch weak areas from study plan
          const studyPlanResponse = await fetch(`/api/study-plan/${userId}`)
          if (studyPlanResponse.ok) {
            const planData = await studyPlanResponse.json()
            if (planData.success && planData.studyPlan) {
              weakTopics = planData.studyPlan.weakAreas?.map((a: any) => a.toString()) || []
            }
          }

          setStudentContext({
            class: profile.class,
            board: profile.board,
            subjects: profile.subjects || [],
            weakTopics,
            masteryLevel,
            examDate: profile.examDate,
            studyPlanProgress: profile.studyPlanProgress,
          })
        }
      }
    } catch (error) {
      console.error('Error fetching student context:', error)
    } finally {
      setLoadingContext(false)
    }
  }

  async function handleSend() {
    if (!input.trim() && !upload) return
    setError(null)

    const id = crypto.randomUUID()
    let imageDataUrl: string | null = null
    if (upload) imageDataUrl = await fileToDataUrl(upload)

    const userMsg: UIMessage = { id, role: 'user', content: input.trim(), imageDataUrl }
    const assistantMsg: UIMessage = { id: id + '-ai', role: 'assistant', content: '' }
    setMessages((prev) => [...prev, userMsg, assistantMsg])
    setInput('')
    setUpload(null)
    setLoading(true)

    try {
      await streamChat(
        '',
        [...messages, userMsg],
        (chunk) => {
          setMessages((prev) =>
            prev.map((m) => (m.id === assistantMsg.id ? { ...m, content: m.content + chunk } : m))
          )
        },
        studentContext
      )
    } catch (e: any) {
      setError(e?.message || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  const quickSuggestions = [
    'Explain Ohm\'s Law in simplest terms',
    'Create a 3-day crash plan for Physics',
    'Quiz me on acids & bases',
    'What are my weak topics?',
    'Generate practice questions for Chemistry',
  ]

  if (position === 'sidebar') {
    return (
      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden flex flex-col" style={{ height: '600px' }}>
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-indigo-50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 flex items-center justify-center">
              <FaRobot className="text-white" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-gray-900">AI Coach</h3>
              <p className="text-xs text-gray-600">Your Personal Genie</p>
            </div>
          </div>
        </div>

        {/* Messages */}
        <div ref={listRef} className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
          {messages.length === 0 && (
            <div className="space-y-3">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-gray-700">
                  <strong>Hi! I'm your AI Coach.</strong> I know your progress, syllabus, and weak topics. Ask me anything!
                </p>
              </div>
              <div className="space-y-2">
                <p className="text-xs font-semibold text-gray-600">Try asking:</p>
                {quickSuggestions.slice(0, 3).map((suggestion, idx) => (
                  <button
                    key={idx}
                    onClick={() => setInput(suggestion)}
                    className="w-full text-left px-3 py-2 text-sm bg-white border border-gray-200 rounded-lg hover:bg-blue-50 hover:border-blue-300 transition text-gray-700"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((m) => (
            <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[85%] px-4 py-2 rounded-lg text-sm ${
                  m.role === 'user'
                    ? 'bg-blue-600 text-white'
                    : 'bg-white border border-gray-200 text-gray-900'
                }`}
              >
                {m.imageDataUrl && (
                  <img src={m.imageDataUrl} alt="Uploaded" className="mb-2 rounded max-w-full" />
                )}
                {renderWithKatex(m.content)}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <FaSpinner className="animate-spin" />
              <span>AI is thinking...</span>
            </div>
          )}
          {error && <div className="text-sm text-red-600 bg-red-50 p-3 rounded-lg">{error}</div>}
        </div>

        {/* Input */}
        <div className="p-4 border-t border-gray-200 bg-white">
          <div className="flex gap-2 mb-2">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask your AI coach..."
              className="flex-1 border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  handleSend()
                }
              }}
            />
            <label className="inline-flex items-center px-3 py-2 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50 transition">
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={async (e) => {
                  const file = e.target.files?.[0]
                  if (!file) return
                  setUpload(file)
                }}
              />
              <FaImage className="text-gray-600" />
            </label>
            <button
              onClick={handleSend}
              disabled={loading || !input.trim()}
              className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
              <FaPaperPlane />
            </button>
          </div>
          <p className="text-xs text-gray-500">Context-aware • Uses your syllabus & progress</p>
        </div>
      </div>
    )
  }

  // Bottom dock position
  return (
    <>
      {/* Floating Button */}
      {!isOpen && (
        <motion.button
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 w-14 h-14 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full shadow-lg flex items-center justify-center text-white z-40 hover:shadow-xl transition"
        >
          <FaRobot className="text-xl" />
        </motion.button>
      )}

      {/* Bottom Dock */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ y: 400 }}
            animate={{ y: isMinimized ? 340 : 0 }}
            exit={{ y: 400 }}
            className="fixed bottom-0 right-6 w-96 bg-white border border-gray-200 rounded-t-lg shadow-2xl z-50 flex flex-col"
            style={{ height: isMinimized ? '60px' : '600px' }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-indigo-50 cursor-pointer" onClick={() => setIsMinimized(!isMinimized)}>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 flex items-center justify-center">
                  <FaRobot className="text-white text-sm" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-gray-900">AI Coach</h3>
                  <p className="text-xs text-gray-600">Your Personal Genie</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    setIsMinimized(!isMinimized)
                  }}
                  className="text-gray-400 hover:text-gray-600 transition"
                >
                  {isMinimized ? <FaChevronUp /> : <FaChevronDown />}
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    setIsOpen(false)
                  }}
                  className="text-gray-400 hover:text-gray-600 transition"
                >
                  <FaTimes />
                </button>
              </div>
            </div>

            {!isMinimized && (
              <>
                {/* Messages */}
                <div ref={listRef} className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
                  {messages.length === 0 && (
                    <div className="space-y-3">
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <div className="flex items-start gap-2">
                          <FaRobot className="text-blue-600 mt-0.5" />
                          <div>
                            <p className="text-sm font-semibold text-gray-900 mb-1">Hi! I'm your AI Coach</p>
                            <p className="text-sm text-gray-700">
                              I know your progress, syllabus, and weak topics. Ask me anything!
                            </p>
                            {studentContext && (
                              <div className="mt-2 pt-2 border-t border-blue-200">
                                <p className="text-xs text-gray-600">
                                  <strong>Context:</strong> Class {studentContext.class} • {studentContext.board} •{' '}
                                  {studentContext.subjects.length} subjects
                                </p>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <p className="text-xs font-semibold text-gray-600">Try asking:</p>
                        {quickSuggestions.map((suggestion, idx) => (
                          <button
                            key={idx}
                            onClick={() => setInput(suggestion)}
                            className="w-full text-left px-3 py-2 text-sm bg-white border border-gray-200 rounded-lg hover:bg-blue-50 hover:border-blue-300 transition text-gray-700"
                          >
                            {suggestion}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {messages.map((m) => (
                    <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <div
                        className={`max-w-[85%] px-4 py-2 rounded-lg text-sm ${
                          m.role === 'user'
                            ? 'bg-blue-600 text-white'
                            : 'bg-white border border-gray-200 text-gray-900'
                        }`}
                      >
                        {m.imageDataUrl && (
                          <img src={m.imageDataUrl} alt="Uploaded" className="mb-2 rounded max-w-full" />
                        )}
                        {renderWithKatex(m.content)}
                      </div>
                    </div>
                  ))}
                  {loading && (
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <FaSpinner className="animate-spin" />
                      <span>AI is thinking...</span>
                    </div>
                  )}
                  {error && <div className="text-sm text-red-600 bg-red-50 p-3 rounded-lg">{error}</div>}
                </div>

                {/* Input */}
                <div className="p-4 border-t border-gray-200 bg-white">
                  <div className="flex gap-2 mb-2">
                    <input
                      ref={inputRef}
                      type="text"
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      placeholder="Ask your AI coach..."
                      className="flex-1 border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault()
                          handleSend()
                        }
                      }}
                    />
                    <label className="inline-flex items-center px-3 py-2 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50 transition">
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0]
                          if (!file) return
                          setUpload(file)
                        }}
                      />
                      <FaImage className="text-gray-600" />
                    </label>
                    <button
                      onClick={handleSend}
                      disabled={loading || !input.trim()}
                      className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
                    >
                      <FaPaperPlane />
                    </button>
                  </div>
                  <p className="text-xs text-gray-500">Context-aware • Uses your syllabus & progress</p>
                </div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

