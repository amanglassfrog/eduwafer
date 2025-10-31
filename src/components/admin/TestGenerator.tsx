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
  FaFilePdf,
  FaRobot,
  FaUser,
  FaClock,
  FaGraduationCap,
  FaBook,
  FaFilter,
  FaEye,
  FaCheckCircle,
  FaTimesCircle,
  FaQuestionCircle,
} from 'react-icons/fa'

interface Subject {
  _id: string
  name: string
  class: number
}

interface Question {
  _id: string
  questionText: string
  type: 'mcq' | 'multiple-select' | 'subjective' | 'numeric'
  difficulty: 'easy' | 'medium' | 'hard'
  marks: number
  topicId?: {
    chapterId?: {
      title: string
      chapterNumber: number
    }
  }
}

interface TestQuestion {
  questionId: string
  section: 'A' | 'B' | 'C'
  marks: number
  order: number
}

interface Test {
  _id?: string
  title: string
  subjectId: string
  class: number
  duration: number
  difficultyMix: {
    easy: number
    medium: number
    hard: number
  }
  mode: 'manual' | 'ai'
  questions: TestQuestion[]
  totalMarks: number
  instructions?: string
  isActive?: boolean
}

export default function TestGenerator() {
  const [tests, setTests] = useState<Test[]>([])
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [availableQuestions, setAvailableQuestions] = useState<Question[]>([])
  const [loading, setLoading] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [showPreview, setShowPreview] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formData, setFormData] = useState<Test>({
    title: '',
    subjectId: '',
    class: 10,
    duration: 90,
    difficultyMix: { easy: 20, medium: 60, hard: 20 },
    mode: 'ai',
    questions: [],
    totalMarks: 80,
    instructions: '',
  })

  const instructionsEditor = useEditor({
    extensions: [StarterKit, Placeholder.configure({ placeholder: 'Enter test instructions...' })],
    content: formData.instructions || '<p></p>',
    onUpdate: ({ editor }) => {
      setFormData({ ...formData, instructions: editor.getHTML() })
    },
  })

  useEffect(() => {
    fetchTests()
    fetchSubjects()
  }, [])

  useEffect(() => {
    if (formData.subjectId && formData.class) {
      fetchQuestions()
    }
  }, [formData.subjectId, formData.class])

  useEffect(() => {
    if (instructionsEditor && formData.instructions) {
      instructionsEditor.commands.setContent(formData.instructions)
    }
  }, [formData.instructions, instructionsEditor])

  const fetchSubjects = async () => {
    try {
      const response = await fetch(`/api/subjects?class=${formData.class}`)
      if (response.ok) {
        const data = await response.json()
        setSubjects(data)
      }
    } catch (error) {
      console.error('Error fetching subjects:', error)
    }
  }

  const fetchQuestions = async () => {
    if (!formData.subjectId) return
    try {
      const response = await fetch('/api/subjects/questions')
      if (response.ok) {
        const data = await response.json()
        if (data.success) {
          // Filter questions by subjectId if available
          const filtered = (data.questions || []).filter((q: any) => {
            // If question has subjectId field, match it
            if (q.subjectId) {
              return q.subjectId.toString() === formData.subjectId || q.subjectId._id === formData.subjectId
            }
            // Otherwise, try to match through topic -> chapter -> subject
            if (q.topicId && q.topicId.chapterId && q.topicId.chapterId.subjectId) {
              const subjId = q.topicId.chapterId.subjectId._id || q.topicId.chapterId.subjectId
              return subjId.toString() === formData.subjectId
            }
            // If no subject info, include all (fallback)
            return true
          })
          setAvailableQuestions(filtered)
        }
      }
    } catch (error) {
      console.error('Error fetching questions:', error)
    }
  }

  const fetchTests = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/tests')
      if (response.ok) {
        const data = await response.json()
        setTests(data.tests || [])
      }
    } catch (error) {
      console.error('Error fetching tests:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleGenerateTest = async () => {
    if (!formData.subjectId) {
      alert('Please select a subject')
      return
    }

    setLoading(true)
    try {
      const response = await fetch('/api/tests/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subjectId: formData.subjectId,
          class: formData.class,
          duration: formData.duration,
          difficultyMix: formData.difficultyMix,
          totalMarks: formData.totalMarks,
          mode: formData.mode,
        }),
      })

      if (response.ok) {
        const data = await response.json()
        if (data.success && data.test && data.test.questions) {
          setFormData({
            ...formData,
            questions: data.test.questions || [],
            totalMarks: data.test.totalMarks || formData.totalMarks,
          })
          
          // Refresh available questions to show them in the preview
          await fetchQuestions()
          
          // Show the form if it's not already visible
          if (!showForm) {
            setShowForm(true)
          }
          
          alert(`Test generated successfully! ${data.test.questionCount || data.test.questions.length} questions added.`)
        } else {
          alert('Test generation returned no questions. Please check if questions exist for this subject.')
        }
      } else {
        const errorData = await response.json()
        const errorMsg = errorData.message || 'Failed to generate test'
        const hint = errorData.hint ? `\n\n${errorData.hint}` : ''
        alert(`Error: ${errorMsg}${hint}`)
      }
    } catch (error) {
      console.error('Error generating test:', error)
      alert('Failed to generate test: ' + (error as Error).message)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.title || !formData.subjectId || formData.questions.length === 0) {
      alert('Please fill all required fields and add questions')
      return
    }

    setLoading(true)
    try {
      const url = editingId ? `/api/tests/${editingId}` : '/api/tests'
      const method = editingId ? 'PUT' : 'POST'

      // Prepare test data - ensure all required fields are present
      const testPayload = {
        title: formData.title,
        subjectId: formData.subjectId,
        class: formData.class,
        duration: formData.duration,
        totalMarks: formData.totalMarks,
        difficultyMix: formData.difficultyMix,
        mode: formData.mode,
        questions: formData.questions,
        instructions: instructionsEditor?.getHTML() || '',
        createdBy: '507f1f77bcf86cd799439011', // Demo admin ID
      }

      console.log('Saving test:', testPayload)

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(testPayload),
      })

      if (response.ok) {
        const data = await response.json()
        console.log('Test saved successfully:', data)
        alert('Test saved successfully!')
        await fetchTests()
        setShowForm(false)
        setEditingId(null)
        resetForm()
      } else {
        const errorData = await response.json()
        console.error('Error saving test:', errorData)
        alert('Error: ' + (errorData.message || 'Failed to save test'))
      }
    } catch (error) {
      console.error('Error saving test:', error)
      alert('Failed to save test: ' + (error as Error).message)
    } finally {
      setLoading(false)
    }
  }

  const resetForm = () => {
    setFormData({
      title: '',
      subjectId: '',
      class: 10,
      duration: 90,
      difficultyMix: { easy: 20, medium: 60, hard: 20 },
      mode: 'ai',
      questions: [],
      totalMarks: 80,
      instructions: '',
    })
    instructionsEditor?.commands.setContent('')
  }

  const handleEdit = (test: Test) => {
    setFormData(test)
    setEditingId(test._id || null)
    setShowForm(true)
    instructionsEditor?.commands.setContent(test.instructions || '')
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this test?')) return

    try {
      const response = await fetch(`/api/tests/${id}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        await fetchTests()
      } else {
        alert('Error deleting test')
      }
    } catch (error) {
      console.error('Error deleting test:', error)
    }
  }

  const addQuestionManually = (question: Question) => {
    // Determine section based on question type
    let section: 'A' | 'B' | 'C' = 'A'
    if (question.type === 'subjective' || question.type === 'numeric') {
      section = question.marks >= 5 ? 'C' : 'B'
    }

    const testQuestion: TestQuestion = {
      questionId: question._id,
      section,
      marks: question.marks,
      order: formData.questions.length + 1,
    }

    setFormData({
      ...formData,
      questions: [...formData.questions, testQuestion],
    })
  }

  const removeQuestion = (index: number) => {
    const newQuestions = formData.questions.filter((_, i) => i !== index)
    // Reorder questions
    const reordered = newQuestions.map((q, i) => ({ ...q, order: i + 1 }))
    setFormData({ ...formData, questions: reordered })
  }

  const getQuestionDetails = (questionId: string) => {
    return availableQuestions.find((q) => q._id === questionId)
  }

  const getSectionQuestions = (section: 'A' | 'B' | 'C') => {
    return formData.questions
      .filter((q) => q.section === section)
      .sort((a, b) => a.order - b.order)
  }

  const generatePDF = async (test?: Test) => {
    // If a test is provided (from list view), use it directly
    if (test && test._id) {
      window.open(`/api/tests/${test._id}/pdf`, '_blank')
      return
    }

    // Otherwise, use formData (from form view)
    if (formData.questions.length === 0) {
      alert('Please add questions to the test first')
      return
    }

    // If test is saved, use saved test ID
    if (editingId) {
      window.open(`/api/tests/${editingId}/pdf`, '_blank')
      return
    }

    // Otherwise, use preview endpoint
    try {
      const response = await fetch('/api/tests/preview/pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: formData.title || 'Test Preview',
          subjectId: formData.subjectId,
          class: formData.class,
          duration: formData.duration,
          totalMarks: formData.totalMarks,
          instructions: instructionsEditor?.getHTML() || '',
          questions: formData.questions,
        }),
      })

      if (response.ok) {
        const html = await response.text()
        const newWindow = window.open('', '_blank')
        if (newWindow) {
          newWindow.document.write(html)
          newWindow.document.close()
        }
      } else {
        alert('Failed to generate PDF preview')
      }
    } catch (error) {
      console.error('Error generating PDF:', error)
      alert('Error generating PDF preview')
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Test Generator</h1>
          <p className="text-gray-600">Create and manage CBSE-style mock tests</p>
        </div>
        <button
          onClick={() => {
            resetForm()
            setEditingId(null)
            setShowForm(true)
          }}
          className="flex items-center gap-2 px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition shadow-sm"
        >
          <FaPlus />
          New Test
        </button>
      </div>

      {/* Test Form */}
      {showForm && (
        <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900">
              {editingId ? 'Edit Test' : 'Create New Test'}
            </h2>
            <button
              onClick={() => {
                setShowForm(false)
                setEditingId(null)
                resetForm()
              }}
              className="text-gray-400 hover:text-gray-600"
            >
              <FaTimes />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Info */}
            <div className="grid md:grid-cols-3 gap-4">
              <div>
                <label className="block text-gray-700 text-sm font-medium mb-2">Test Title</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g., Class 10 Science Mock Test 1"
                  className="w-full rounded-lg border border-gray-300 text-gray-900 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
              <div>
                <label className="block text-gray-700 text-sm font-medium mb-2">Class</label>
                <select
                  value={formData.class}
                  onChange={(e) => {
                    const newClass = parseInt(e.target.value)
                    setFormData({ ...formData, class: newClass })
                    fetchSubjects()
                  }}
                  className="w-full rounded-lg border border-gray-300 text-gray-900 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                >
                  <option value={9}>Class 9</option>
                  <option value={10}>Class 10</option>
                  <option value={11}>Class 11</option>
                  <option value={12}>Class 12</option>
                </select>
              </div>
              <div>
                <label className="block text-gray-700 text-sm font-medium mb-2">Subject</label>
                <select
                  value={formData.subjectId}
                  onChange={(e) => setFormData({ ...formData, subjectId: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 text-gray-900 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                  required
                >
                  <option value="">Select subject</option>
                  {subjects.map((subject) => (
                    <option key={subject._id} value={subject._id}>
                      {subject.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid md:grid-cols-3 gap-4">
              <div>
                <label className="block text-gray-700 text-sm font-medium mb-2">Duration (minutes)</label>
                <input
                  type="number"
                  value={formData.duration}
                  onChange={(e) => setFormData({ ...formData, duration: parseInt(e.target.value) })}
                  className="w-full rounded-lg border border-gray-300 text-gray-900 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  min="15"
                  required
                />
              </div>
              <div>
                <label className="block text-gray-700 text-sm font-medium mb-2">Total Marks</label>
                <input
                  type="number"
                  value={formData.totalMarks}
                  onChange={(e) => setFormData({ ...formData, totalMarks: parseInt(e.target.value) })}
                  className="w-full rounded-lg border border-gray-300 text-gray-900 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  min="1"
                  required
                />
              </div>
              <div>
                <label className="block text-gray-700 text-sm font-medium mb-2">Mode</label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, mode: 'ai' })}
                    className={`flex-1 px-4 py-2 rounded-lg transition ${
                      formData.mode === 'ai'
                        ? 'bg-gray-900 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    <FaRobot className="inline mr-2" />
                    AI Mode
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, mode: 'manual' })}
                    className={`flex-1 px-4 py-2 rounded-lg transition ${
                      formData.mode === 'manual'
                        ? 'bg-gray-900 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    <FaUser className="inline mr-2" />
                    Manual
                  </button>
                </div>
              </div>
            </div>

            {/* Difficulty Mix (for AI mode) */}
            {formData.mode === 'ai' && (
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                <label className="block text-gray-700 text-sm font-medium mb-3">Difficulty Distribution (%)</label>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="text-xs text-gray-500 mb-1 block">Easy</label>
                    <input
                      type="number"
                      value={formData.difficultyMix.easy}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          difficultyMix: { ...formData.difficultyMix, easy: parseInt(e.target.value) },
                        })
                      }
                      className="w-full rounded-lg border border-gray-300 text-gray-900 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      min="0"
                      max="100"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-500 mb-1 block">Medium</label>
                    <input
                      type="number"
                      value={formData.difficultyMix.medium}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          difficultyMix: { ...formData.difficultyMix, medium: parseInt(e.target.value) },
                        })
                      }
                      className="w-full rounded-lg border border-gray-300 text-gray-900 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      min="0"
                      max="100"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-500 mb-1 block">Hard</label>
                    <input
                      type="number"
                      value={formData.difficultyMix.hard}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          difficultyMix: { ...formData.difficultyMix, hard: parseInt(e.target.value) },
                        })
                      }
                      className="w-full rounded-lg border border-gray-300 text-gray-900 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      min="0"
                      max="100"
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleGenerateTest}
                  disabled={loading || !formData.subjectId}
                  className="mt-4 w-full px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-lg hover:from-purple-700 hover:to-indigo-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <span className="flex items-center justify-center gap-2">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      Generating...
                    </span>
                  ) : (
                    <span className="flex items-center justify-center gap-2">
                      <FaRobot />
                      Generate Test with AI
                    </span>
                  )}
                </button>
              </div>
            )}

            {/* Manual Question Selection */}
            {formData.mode === 'manual' && formData.subjectId && (
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                <h3 className="text-sm font-semibold text-gray-900 mb-3">Select Questions</h3>
                <div className="max-h-60 overflow-y-auto space-y-2">
                  {availableQuestions.slice(0, 50).map((question) => (
                    <div
                      key={question._id}
                      className="flex items-center justify-between p-3 bg-white rounded-lg border border-gray-200 hover:border-blue-300 transition"
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className={`text-xs px-2 py-1 rounded ${
                            question.difficulty === 'easy' ? 'bg-green-100 text-green-700' :
                            question.difficulty === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                            'bg-red-100 text-red-700'
                          }`}>
                            {question.difficulty}
                          </span>
                          <span className="text-xs text-gray-500">{question.type.toUpperCase()}</span>
                          <span className="text-xs text-gray-500">{question.marks} marks</span>
                        </div>
                        <p className="text-sm text-gray-900 line-clamp-2" dangerouslySetInnerHTML={{ __html: question.questionText }} />
                      </div>
                      <button
                        type="button"
                        onClick={() => addQuestionManually(question)}
                        disabled={formData.questions.some((q) => q.questionId === question._id)}
                        className="ml-4 px-3 py-1 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-sm"
                      >
                        Add
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Selected Questions Preview */}
            {formData.questions.length > 0 && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-gray-900">Test Structure</h3>
                  <button
                    type="button"
                    onClick={generatePDF}
                    className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
                  >
                    <FaFilePdf />
                    Preview PDF
                  </button>
                </div>

                {/* Section A - MCQ */}
                <div className="border border-gray-200 rounded-lg p-4">
                  <h4 className="font-semibold text-gray-900 mb-3">Section A: Multiple Choice Questions (MCQ)</h4>
                  {getSectionQuestions('A').length === 0 ? (
                    <p className="text-gray-400 text-sm">No questions added</p>
                  ) : (
                    <div className="space-y-2">
                      {getSectionQuestions('A').map((q, idx) => {
                        const question = getQuestionDetails(q.questionId)
                        return (
                          <div key={idx} className="flex items-start justify-between p-3 bg-gray-50 rounded-lg">
                            <div className="flex-1">
                              <span className="text-sm font-medium text-gray-700">Q{q.order}. </span>
                              <span className="text-sm text-gray-900 line-clamp-2" dangerouslySetInnerHTML={{ __html: question?.questionText || 'Question not found' }} />
                              <span className="text-xs text-gray-500 ml-2">({q.marks} marks)</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeQuestion(formData.questions.indexOf(q))}
                              className="ml-4 text-red-600 hover:text-red-800"
                            >
                              <FaTimes />
                            </button>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </div>

                {/* Section B - Short Answer */}
                <div className="border border-gray-200 rounded-lg p-4">
                  <h4 className="font-semibold text-gray-900 mb-3">Section B: Short Answer Questions</h4>
                  {getSectionQuestions('B').length === 0 ? (
                    <p className="text-gray-400 text-sm">No questions added</p>
                  ) : (
                    <div className="space-y-2">
                      {getSectionQuestions('B').map((q, idx) => {
                        const question = getQuestionDetails(q.questionId)
                        return (
                          <div key={idx} className="flex items-start justify-between p-3 bg-gray-50 rounded-lg">
                            <div className="flex-1">
                              <span className="text-sm font-medium text-gray-700">Q{q.order}. </span>
                              <span className="text-sm text-gray-900 line-clamp-2" dangerouslySetInnerHTML={{ __html: question?.questionText || 'Question not found' }} />
                              <span className="text-xs text-gray-500 ml-2">({q.marks} marks)</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeQuestion(formData.questions.indexOf(q))}
                              className="ml-4 text-red-600 hover:text-red-800"
                            >
                              <FaTimes />
                            </button>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </div>

                {/* Section C - Long Answer */}
                <div className="border border-gray-200 rounded-lg p-4">
                  <h4 className="font-semibold text-gray-900 mb-3">Section C: Long Answer Questions</h4>
                  {getSectionQuestions('C').length === 0 ? (
                    <p className="text-gray-400 text-sm">No questions added</p>
                  ) : (
                    <div className="space-y-2">
                      {getSectionQuestions('C').map((q, idx) => {
                        const question = getQuestionDetails(q.questionId)
                        return (
                          <div key={idx} className="flex items-start justify-between p-3 bg-gray-50 rounded-lg">
                            <div className="flex-1">
                              <span className="text-sm font-medium text-gray-700">Q{q.order}. </span>
                              <span className="text-sm text-gray-900 line-clamp-2" dangerouslySetInnerHTML={{ __html: question?.questionText || 'Question not found' }} />
                              <span className="text-xs text-gray-500 ml-2">({q.marks} marks)</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeQuestion(formData.questions.indexOf(q))}
                              className="ml-4 text-red-600 hover:text-red-800"
                            >
                              <FaTimes />
                            </button>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <p className="text-sm text-blue-900">
                    <strong>Total Questions:</strong> {formData.questions.length} |{' '}
                    <strong>Total Marks:</strong> {formData.questions.reduce((sum, q) => sum + q.marks, 0)}/{formData.totalMarks}
                  </p>
                </div>
              </div>
            )}

            {/* Instructions */}
            <div>
              <label className="block text-gray-700 text-sm font-medium mb-2">Instructions</label>
              <div className="border border-gray-300 rounded-lg overflow-hidden">
                {instructionsEditor && <EditorContent editor={instructionsEditor} />}
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-2">
              <button
                type="submit"
                disabled={loading || formData.questions.length === 0}
                className="flex items-center gap-2 px-6 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <FaSave />
                {loading ? 'Saving...' : 'Save Test'}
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

      {/* Tests List */}
      {loading && !showForm ? (
        <div className="text-center text-gray-400 py-12">Loading tests...</div>
      ) : tests.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-lg p-12 text-center">
          <FaGraduationCap className="text-gray-300 text-5xl mx-auto mb-4" />
          <p className="text-gray-500 text-lg">No tests found</p>
          <p className="text-gray-400 text-sm mt-2">Click "New Test" to create your first test</p>
        </div>
      ) : (
        <div className="bg-white border border-gray-200 rounded-lg overflow-hidden shadow-sm">
          <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
            <h3 className="text-lg font-semibold text-gray-900">All Tests ({tests.length})</h3>
          </div>
          <div className="divide-y divide-gray-200">
            {tests.map((test) => (
              <div key={test._id} className="p-6 hover:bg-gray-50 transition">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">{test.title}</h3>
                      {test.isActive ? (
                        <span className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded flex items-center gap-1">
                          <FaCheckCircle /> Active
                        </span>
                      ) : (
                        <span className="text-xs px-2 py-1 bg-gray-100 text-gray-700 rounded flex items-center gap-1">
                          <FaTimesCircle /> Inactive
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-4 text-sm text-gray-600 mb-2">
                      <span className="flex items-center gap-1">
                        <FaClock /> {test.duration} min
                      </span>
                      <span className="flex items-center gap-1">
                        <FaGraduationCap /> {test.totalMarks} marks
                      </span>
                      <span className="flex items-center gap-1">
                        <FaQuestionCircle /> {test.questions.length} questions
                      </span>
                      <span className="flex items-center gap-1">
                        {test.mode === 'ai' ? <FaRobot /> : <FaUser />} {test.mode === 'ai' ? 'AI Generated' : 'Manual'}
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-2 ml-4">
                    <button
                      onClick={() => generatePDF(test)}
                      className="text-red-600 hover:text-red-800 p-2 hover:bg-red-50 rounded transition"
                      title="Preview PDF"
                    >
                      <FaFilePdf />
                    </button>
                    <button
                      onClick={() => handleEdit(test)}
                      className="text-blue-600 hover:text-blue-800 p-2 hover:bg-blue-50 rounded transition"
                    >
                      <FaEdit />
                    </button>
                    <button
                      onClick={() => test._id && handleDelete(test._id)}
                      className="text-red-600 hover:text-red-800 p-2 hover:bg-red-50 rounded transition"
                    >
                      <FaTrash />
                    </button>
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

