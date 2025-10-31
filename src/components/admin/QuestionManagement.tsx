import { useState, useEffect } from 'react'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Placeholder from '@tiptap/extension-placeholder'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FaPlus,
  FaEdit,
  FaTrash,
  FaSave,
  FaTimes,
  FaQuestionCircle,
  FaRobot,
  FaBolt,
  FaSearch,
  FaChevronDown,
  FaChevronUp,
} from 'react-icons/fa'

interface Topic {
  _id: string
  title: string
  chapterId: {
    _id: string
    title: string
    chapterNumber: number
    subjectId: {
      _id: string
      name: string
      class: number
    }
  }
}

interface Question {
  _id?: string
  topicId: string
  type: 'mcq' | 'multiple-select' | 'subjective' | 'numeric'
  questionText: string
  difficulty: 'easy' | 'medium' | 'hard'
  marks: number
  hints: string[]
  cbsePattern: string
  solution: string
  correctAnswer: any
  options?: Array<{ id: string; text: string }>
  correctAnswers?: string[]
  tolerance?: number
  unit?: string
  maxWords?: number
  topic?: Topic
}

export default function QuestionManagement() {
  const [questions, setQuestions] = useState<Question[]>([])
  const [topics, setTopics] = useState<Topic[]>([])
  const [chapters, setChapters] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [showAIGenerator, setShowAIGenerator] = useState(false)
  const [generating, setGenerating] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set())
  const [filters, setFilters] = useState({
    type: '',
    difficulty: '',
    chapter: '',
    search: '',
  })
  const [aiGeneratorConfig, setAIGeneratorConfig] = useState({
    chapterId: '',
    count: 10,
    type: 'mcq' as 'mcq' | 'subjective' | 'numeric',
    difficulty: '',
    markDistribution: { easy: 1, medium: 2, hard: 3 },
  })
  const [formData, setFormData] = useState<Question>({
    topicId: '',
    type: 'mcq',
    questionText: '',
    difficulty: 'medium',
    marks: 1,
    hints: [],
    cbsePattern: 'Standard',
    solution: '',
    correctAnswer: '',
    options: [{ id: 'option-a', text: '' }, { id: 'option-b', text: '' }, { id: 'option-c', text: '' }, { id: 'option-d', text: '' }],
  })

  // TipTap editors
  const questionEditor = useEditor({
    extensions: [StarterKit, Placeholder.configure({ placeholder: 'Enter question text...' })],
    content: formData.questionText || '<p></p>',
    onUpdate: ({ editor }) => {
      setFormData({ ...formData, questionText: editor.getHTML() })
    },
  })

  const solutionEditor = useEditor({
    extensions: [StarterKit, Placeholder.configure({ placeholder: 'Enter solution explanation...' })],
    content: formData.solution || '<p></p>',
    onUpdate: ({ editor }) => {
      setFormData({ ...formData, solution: editor.getHTML() })
    },
  })

  useEffect(() => {
    fetchQuestions()
    fetchTopics()
    fetchChapters()
  }, [])

  useEffect(() => {
    if (questionEditor && formData.questionText) {
      questionEditor.commands.setContent(formData.questionText)
    }
  }, [formData.questionText, questionEditor])

  useEffect(() => {
    if (solutionEditor && formData.solution) {
      solutionEditor.commands.setContent(formData.solution)
    }
  }, [formData.solution, solutionEditor])

  const fetchChapters = async () => {
    try {
      const response = await fetch('/api/chapters')
      const data = await response.json()
      if (response.ok) {
        // Chapters endpoint returns { success: true, chapters: [...] }
        setChapters(Array.isArray(data) ? data : (data.chapters || []))
      }
    } catch (error) {
      console.error('Error fetching chapters:', error)
      setChapters([])
    }
  }

  const fetchTopics = async () => {
    try {
      const response = await fetch('/api/topics')
      const data = await response.json()
      if (response.ok) {
        // Topics endpoint returns array directly
        setTopics(Array.isArray(data) ? data : (data.topics || []))
      }
    } catch (error) {
      console.error('Error fetching topics:', error)
      setTopics([])
    }
  }

  const fetchQuestions = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/subjects/questions')
      const data = await response.json()
      if (data.success) {
        // Map questions with properly structured topic data
        const questionsWithTopics = (data.questions || []).map((q: any) => {
          // Handle nested populate structure
          const topic = q.topicId
          return {
            ...q,
            topic: topic ? {
              _id: topic._id,
              title: topic.title,
              chapterId: topic.chapterId ? {
                _id: topic.chapterId._id,
                title: topic.chapterId.title,
                chapterNumber: topic.chapterId.chapterNumber,
                subjectId: topic.chapterId.subjectId ? {
                  _id: topic.chapterId.subjectId._id,
                  name: topic.chapterId.subjectId.name,
                  class: topic.chapterId.subjectId.class,
                } : null,
              } : null,
            } : null,
          }
        })
        setQuestions(questionsWithTopics)
      }
    } catch (error) {
      console.error('Error fetching questions:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleGenerateQuestions = async () => {
    if (!aiGeneratorConfig.chapterId) {
      alert('Please select a chapter')
      return
    }

    setGenerating(true)
    try {
      const response = await fetch('/api/ai/generate-questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chapterId: aiGeneratorConfig.chapterId,
          count: aiGeneratorConfig.count,
          type: aiGeneratorConfig.type,
          difficulty: aiGeneratorConfig.difficulty || undefined,
          markDistribution: aiGeneratorConfig.markDistribution,
        }),
      })

      if (response.ok) {
        const data = await response.json()
        if (data.questions && data.questions.length > 0) {
          // Add generated questions to the list
          setQuestions([...questions, ...data.questions])
          setShowAIGenerator(false)
          alert(`Generated ${data.questions.length} questions successfully!`)
        } else {
          alert('No questions were generated. Please try again.')
        }
      } else {
        const errorData = await response.json()
        alert('Error: ' + (errorData.message || 'Failed to generate questions'))
      }
    } catch (error) {
      console.error('Error generating questions:', error)
      alert('Failed to generate questions: ' + (error as Error).message)
    } finally {
      setGenerating(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      if (!formData.questionText.trim()) {
        alert('Question text is required')
        setLoading(false)
        return
      }

      if (!formData.solution.trim()) {
        alert('Solution is required')
        setLoading(false)
        return
      }

      if (!formData.correctAnswer) {
        alert('Correct answer is required')
        setLoading(false)
        return
      }

      if (formData.type === 'mcq' && formData.options) {
        const hasEmptyOptions = formData.options.some(opt => !opt.text.trim())
        if (hasEmptyOptions) {
          alert('All options must be filled')
          setLoading(false)
          return
        }
      }

      const url = editingId
        ? `/api/subjects/questions/${editingId}`
        : '/api/subjects/questions'

      const method = editingId ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      const data = await response.json()

      if (data.success) {
        alert('Question saved successfully!')
        await fetchQuestions()
        setShowForm(false)
        setEditingId(null)
        resetForm()
      } else {
        alert('Error: ' + (data.message || data.error || 'Failed to save question'))
      }
    } catch (error) {
      console.error('Error saving question:', error)
      alert('Failed to save question: ' + (error as Error).message)
    } finally {
      setLoading(false)
    }
  }

  const resetForm = () => {
    setFormData({
      topicId: '',
      type: 'mcq',
      questionText: '',
      difficulty: 'medium',
      marks: 1,
      hints: [],
      cbsePattern: 'Standard',
      solution: '',
      correctAnswer: '',
      options: [{ id: 'option-a', text: '' }, { id: 'option-b', text: '' }, { id: 'option-c', text: '' }, { id: 'option-d', text: '' }],
    })
    questionEditor?.commands.setContent('')
    solutionEditor?.commands.setContent('')
  }

  const handleEdit = (question: Question) => {
    setFormData(question)
    setEditingId(question._id || null)
    setShowForm(true)
    questionEditor?.commands.setContent(question.questionText)
    solutionEditor?.commands.setContent(question.solution)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this question?')) return

    try {
      const response = await fetch(`/api/subjects/questions/${id}`, {
        method: 'DELETE',
      })

      const data = await response.json()

      if (data.success) {
        await fetchQuestions()
      } else {
        alert('Error deleting question')
      }
    } catch (error) {
      console.error('Error deleting question:', error)
    }
  }

  const toggleRow = (id: string) => {
    const newExpanded = new Set(expandedRows)
    if (newExpanded.has(id)) {
      newExpanded.delete(id)
    } else {
      newExpanded.add(id)
    }
    setExpandedRows(newExpanded)
  }

  const filteredQuestions = questions.filter((q) => {
    if (filters.type && q.type !== filters.type) return false
    if (filters.difficulty && q.difficulty !== filters.difficulty) return false
    if (filters.chapter && q.topic?.chapterId._id !== filters.chapter) return false
    if (filters.search) {
      const searchLower = filters.search.toLowerCase()
      if (!q.questionText.toLowerCase().includes(searchLower) &&
          !q.topic?.chapterId.title.toLowerCase().includes(searchLower) &&
          !q.topic?.title.toLowerCase().includes(searchLower)) {
        return false
      }
    }
    return true
  })

  const getChapterTitle = (question: Question) => {
    if (question.topic?.chapterId) {
      return `Ch. ${question.topic.chapterId.chapterNumber}: ${question.topic.chapterId.title}`
    }
    return 'N/A'
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Question Bank</h1>
          <p className="text-gray-600">Create and manage CBSE-style questions</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowAIGenerator(true)}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-lg hover:from-purple-700 hover:to-indigo-700 transition shadow-sm"
          >
            <FaBolt />
            AI Generate Questions
          </button>
          <button
            onClick={() => {
              resetForm()
              setEditingId(null)
              setShowForm(true)
            }}
            className="flex items-center gap-2 px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition shadow-sm"
          >
            <FaPlus />
            Add New Question
          </button>
        </div>
      </div>

      {/* AI Generator Modal */}
      <AnimatePresence>
        {showAIGenerator && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white rounded-lg p-6 max-w-lg w-full mx-4 shadow-xl"
            >
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                  <FaRobot className="text-purple-600 text-xl" />
                  <h2 className="text-xl font-bold text-gray-900">AI Question Generator</h2>
                </div>
                <button
                  onClick={() => setShowAIGenerator(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <FaTimes />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-gray-700 text-sm font-medium mb-2">Chapter</label>
                  <select
                    value={aiGeneratorConfig.chapterId}
                    onChange={(e) => setAIGeneratorConfig({ ...aiGeneratorConfig, chapterId: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 text-gray-900 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white"
                    required
                  >
                    <option value="">Select a chapter</option>
                    {chapters.map((chapter) => (
                      <option key={chapter._id} value={chapter._id}>
                        {chapter.subjectId?.name || 'N/A'} - Ch. {chapter.chapterNumber}: {chapter.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-gray-700 text-sm font-medium mb-2">Number of Questions</label>
                    <input
                      type="number"
                      value={aiGeneratorConfig.count}
                      onChange={(e) => setAIGeneratorConfig({ ...aiGeneratorConfig, count: parseInt(e.target.value) })}
                      className="w-full rounded-lg border border-gray-300 text-gray-900 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      min="1"
                      max="50"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 text-sm font-medium mb-2">Question Type</label>
                    <select
                      value={aiGeneratorConfig.type}
                      onChange={(e) => setAIGeneratorConfig({ ...aiGeneratorConfig, type: e.target.value as any })}
                      className="w-full rounded-lg border border-gray-300 text-gray-900 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white"
                    >
                      <option value="mcq">MCQ</option>
                      <option value="subjective">Subjective</option>
                      <option value="numeric">Numeric</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-gray-700 text-sm font-medium mb-2">Difficulty (Optional)</label>
                  <select
                    value={aiGeneratorConfig.difficulty}
                    onChange={(e) => setAIGeneratorConfig({ ...aiGeneratorConfig, difficulty: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 text-gray-900 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white"
                  >
                    <option value="">All difficulties</option>
                    <option value="easy">Easy</option>
                    <option value="medium">Medium</option>
                    <option value="hard">Hard</option>
                  </select>
                </div>

                <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                  <p className="text-sm text-purple-800 mb-2 font-medium">AI Features:</p>
                  <ul className="text-xs text-purple-700 space-y-1">
                    <li>✓ CBSE-style phrasing</li>
                    <li>✓ Balanced mark distribution</li>
                    <li>✓ Duplicate detection</li>
                    <li>✓ Distractor suggestions for MCQs</li>
                  </ul>
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    onClick={handleGenerateQuestions}
                    disabled={generating}
                    className="flex-1 flex items-center justify-center gap-2 px-6 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-lg hover:from-purple-700 hover:to-indigo-700 transition shadow-sm disabled:opacity-50"
                  >
                    {generating ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                        Generating...
                      </>
                    ) : (
                      <>
                        <FaBolt />
                        Generate Questions
                      </>
                    )}
                  </button>
                  <button
                    onClick={() => setShowAIGenerator(false)}
                    className="px-6 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Filters */}
      <div className="bg-white border border-gray-200 rounded-lg p-4">
        <div className="grid md:grid-cols-4 gap-4">
          <div className="relative">
            <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search questions..."
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <select
            value={filters.type}
            onChange={(e) => setFilters({ ...filters, type: e.target.value })}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
          >
            <option value="">All Types</option>
            <option value="mcq">MCQ</option>
            <option value="subjective">Subjective</option>
            <option value="numeric">Numeric</option>
            <option value="multiple-select">Multiple Select</option>
          </select>
          <select
            value={filters.difficulty}
            onChange={(e) => setFilters({ ...filters, difficulty: e.target.value })}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
          >
            <option value="">All Difficulties</option>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
          <select
            value={filters.chapter}
            onChange={(e) => setFilters({ ...filters, chapter: e.target.value })}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
          >
            <option value="">All Chapters</option>
            {(Array.isArray(chapters) ? chapters : []).map((chapter) => (
              <option key={chapter._id} value={chapter._id}>
                Ch. {chapter.chapterNumber}: {chapter.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Question Form */}
      {showForm && (
        <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900">
              {editingId ? 'Edit Question' : 'Add New Question'}
            </h2>
            <button
              onClick={() => {
                setShowForm(false)
                setEditingId(null)
                resetForm()
              }}
              className="text-gray-400 hover:text-gray-600 p-2 hover:bg-gray-100 rounded transition"
            >
              <FaTimes />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid md:grid-cols-3 gap-4">
              <div>
                <label className="block text-gray-700 text-sm font-medium mb-2">Topic</label>
                <select
                  value={formData.topicId}
                  onChange={(e) => setFormData({ ...formData, topicId: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 text-gray-900 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                  required
                >
                  <option value="">Select a topic</option>
                  {topics.map((topic) => (
                    <option key={topic._id} value={topic._id}>
                      {topic.chapterId.title} - {topic.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-gray-700 text-sm font-medium mb-2">Question Type</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
                  className="w-full rounded-lg border border-gray-300 text-gray-900 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                >
                  <option value="mcq">Multiple Choice (MCQ)</option>
                  <option value="multiple-select">Multiple Select</option>
                  <option value="numeric">Numeric</option>
                  <option value="subjective">Subjective</option>
                </select>
              </div>
              <div>
                <label className="block text-gray-700 text-sm font-medium mb-2">Difficulty</label>
                <select
                  value={formData.difficulty}
                  onChange={(e) => setFormData({ ...formData, difficulty: e.target.value as any })}
                  className="w-full rounded-lg border border-gray-300 text-gray-900 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                >
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-gray-700 text-sm font-medium mb-2">Question Text</label>
              <div className="border border-gray-300 rounded-lg overflow-hidden">
                {questionEditor && <EditorContent editor={questionEditor} />}
              </div>
            </div>

            {(formData.type === 'mcq' || formData.type === 'multiple-select') && (
              <div>
                <label className="block text-gray-700 text-sm font-medium mb-2">Options</label>
                <div className="space-y-2">
                  {formData.options?.map((option, index) => (
                    <input
                      key={option.id}
                      type="text"
                      value={option.text}
                      onChange={(e) => {
                        const newOptions = [...(formData.options || [])]
                        newOptions[index].text = e.target.value
                        setFormData({ ...formData, options: newOptions })
                      }}
                      placeholder={`Option ${String.fromCharCode(97 + index)}`}
                      className="w-full rounded-lg border border-gray-300 text-gray-900 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      required
                    />
                  ))}
                </div>
              </div>
            )}

            <div>
              <label className="block text-gray-700 text-sm font-medium mb-2">
                Correct Answer
                {formData.type === 'mcq' && ' (e.g., option-a)'}
                {formData.type === 'numeric' && ' (number)'}
              </label>
              <input
                type="text"
                value={formData.correctAnswer}
                onChange={(e) => setFormData({ ...formData, correctAnswer: e.target.value })}
                placeholder="Enter correct answer"
                className="w-full rounded-lg border border-gray-300 text-gray-900 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>

            <div>
              <label className="block text-gray-700 text-sm font-medium mb-2">Solution</label>
              <div className="border border-gray-300 rounded-lg overflow-hidden">
                {solutionEditor && <EditorContent editor={solutionEditor} />}
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-gray-700 text-sm font-medium mb-2">Marks</label>
                <input
                  type="number"
                  value={formData.marks}
                  onChange={(e) => setFormData({ ...formData, marks: parseInt(e.target.value) })}
                  className="w-full rounded-lg border border-gray-300 text-gray-900 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  min="1"
                  required
                />
              </div>
              <div>
                <label className="block text-gray-700 text-sm font-medium mb-2">CBSE Pattern</label>
                <input
                  type="text"
                  value={formData.cbsePattern}
                  onChange={(e) => setFormData({ ...formData, cbsePattern: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 text-gray-900 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Standard"
                />
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="submit"
                disabled={loading}
                className="flex items-center gap-2 px-6 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition shadow-sm disabled:opacity-50"
              >
                <FaSave />
                {loading ? 'Saving...' : 'Save Question'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowForm(false)
                  setEditingId(null)
                  resetForm()
                }}
                className="px-6 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Question Table */}
      {loading && !showForm ? (
        <div className="text-center text-gray-400 py-12">Loading questions...</div>
      ) : filteredQuestions.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-lg p-12 text-center">
          <FaQuestionCircle className="text-gray-300 text-5xl mx-auto mb-4" />
          <p className="text-gray-500 text-lg">No questions found</p>
          <p className="text-gray-400 text-sm mt-2">
            {questions.length === 0
              ? 'Click "Add New Question" or use AI Generator to create questions'
              : 'No questions match your filters'}
          </p>
        </div>
      ) : (
        <div className="bg-white border border-gray-200 rounded-lg overflow-hidden shadow-sm">
          <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
            <h3 className="text-lg font-semibold text-gray-900">
              Questions ({filteredQuestions.length} of {questions.length})
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Question</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Type</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Difficulty</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Chapter</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Marks</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Tags</th>
                  <th className="px-6 py-3 text-right text-xs font-semibold text-gray-700 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredQuestions.map((question) => (
                  <>
                    <tr key={question._id} className="hover:bg-gray-50 transition">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => question._id && toggleRow(question._id)}
                            className="text-gray-400 hover:text-gray-600"
                          >
                            {expandedRows.has(question._id || '') ? (
                              <FaChevronUp className="text-xs" />
                            ) : (
                              <FaChevronDown className="text-xs" />
                            )}
                          </button>
                          <div
                            className="text-sm text-gray-900 max-w-md truncate"
                            dangerouslySetInnerHTML={{ __html: question.questionText }}
                          />
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-xs px-2 py-1 rounded bg-blue-100 text-blue-700 uppercase">
                          {question.type}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`text-xs px-2 py-1 rounded font-semibold ${
                          question.difficulty === 'easy' ? 'bg-green-100 text-green-700' :
                          question.difficulty === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                          'bg-red-100 text-red-700'
                        }`}>
                          {question.difficulty}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-600">{getChapterTitle(question)}</div>
                        {question.topic && (
                          <div className="text-xs text-gray-500">{question.topic.title}</div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{question.marks}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-wrap gap-1">
                          <span className="text-xs px-2 py-1 bg-gray-100 text-gray-700 rounded">
                            {question.cbsePattern}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleEdit(question)}
                            className="text-blue-600 hover:text-blue-800 p-2 hover:bg-blue-50 rounded transition"
                          >
                            <FaEdit />
                          </button>
                          <button
                            onClick={() => question._id && handleDelete(question._id)}
                            className="text-red-600 hover:text-red-800 p-2 hover:bg-red-50 rounded transition"
                          >
                            <FaTrash />
                          </button>
                        </div>
                      </td>
                    </tr>
                    {expandedRows.has(question._id || '') && (
                      <tr>
                        <td colSpan={7} className="px-6 py-4 bg-gray-50">
                          <div className="space-y-4">
                            <div>
                              <strong className="text-sm text-gray-700">Full Question:</strong>
                              <div className="mt-1 text-sm text-gray-900" dangerouslySetInnerHTML={{ __html: question.questionText }} />
                            </div>
                            {question.options && question.options.length > 0 && (
                              <div>
                                <strong className="text-sm text-gray-700">Options:</strong>
                                <div className="mt-1 space-y-1">
                                  {question.options.map((opt, idx) => (
                                    <div key={opt.id} className="text-sm text-gray-600">
                                      <span className="font-medium">{String.fromCharCode(97 + idx)}.</span> {opt.text}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                            <div>
                              <strong className="text-sm text-gray-700">Solution:</strong>
                              <div className="mt-1 text-sm text-gray-900" dangerouslySetInnerHTML={{ __html: question.solution }} />
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
