import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import {
  FaPlus,
  FaSave,
  FaTimes,
  FaBook,
  FaList,
  FaRobot,
  FaCalendar,
  FaTrash,
  FaEdit,
  FaGraduationCap,
  FaCheckCircle,
  FaArrowLeft,
} from 'react-icons/fa'

interface Subject {
  _id: string
  name: string
  class: number
}

interface Chapter {
  _id: string
  title: string
  chapterNumber: number
  subjectId: {
    _id: string
    name: string
  }
}

interface WeekSlot {
  weekNumber: number
  type: 'study' | 'test' | 'revision' | 'break'
  chapters: string[]
  subjects?: string[]
  description?: string
  estimatedHours?: number
}

interface StudyPlanTemplate {
  _id?: string
  title: string
  description?: string
  class: number
  subjectId?: string
  totalWeeks: number
  examDate?: string
  averageHoursPerDay: number
  revisionBufferPercent: number
  weeks: WeekSlot[]
  isActive?: boolean
}

export default function StudyPlanDesigner() {
  const [templates, setTemplates] = useState<StudyPlanTemplate[]>([])
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [chapters, setChapters] = useState<Chapter[]>([])
  const [loading, setLoading] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [draggedItem, setDraggedItem] = useState<{ type: 'chapter' | 'subject'; id: string; name: string } | null>(null)
  const [selectedClass, setSelectedClass] = useState<number>(10)
  const [selectedSubject, setSelectedSubject] = useState<string>('')
  const [aiGenerating, setAiGenerating] = useState(false)

  const [formData, setFormData] = useState<StudyPlanTemplate>({
    title: '',
    description: '',
    class: 10,
    subjectId: '',
    totalWeeks: 12,
    examDate: '',
    averageHoursPerDay: 3,
    revisionBufferPercent: 20,
    weeks: [],
    isActive: true,
  })

  useEffect(() => {
    fetchTemplates()
    fetchSubjects()
  }, [])

  useEffect(() => {
    if (selectedSubject) {
      fetchChapters()
    }
  }, [selectedSubject, selectedClass])

  useEffect(() => {
    // Initialize weeks array if empty
    if (formData.weeks.length === 0 && formData.totalWeeks > 0) {
      const weeks: WeekSlot[] = []
      for (let i = 1; i <= formData.totalWeeks; i++) {
        weeks.push({
          weekNumber: i,
          type: 'study',
          chapters: [],
          subjects: [],
          estimatedHours: formData.averageHoursPerDay * 7,
        })
      }
      setFormData({ ...formData, weeks })
    }
  }, [formData.totalWeeks])

  const fetchTemplates = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/study-plan-templates')
      if (response.ok) {
        const data = await response.json()
        setTemplates(data.templates || [])
      }
    } catch (error) {
      console.error('Error fetching templates:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchSubjects = async () => {
    try {
      const response = await fetch(`/api/subjects?class=${selectedClass}`)
      if (response.ok) {
        const data = await response.json()
        // Ensure data is an array
        setSubjects(Array.isArray(data) ? data : (data.subjects || data.data || []))
      }
    } catch (error) {
      console.error('Error fetching subjects:', error)
      setSubjects([]) // Set empty array on error
    }
  }

  const fetchChapters = async () => {
    try {
      const response = await fetch(`/api/chapters?subjectId=${selectedSubject}`)
      if (response.ok) {
        const data = await response.json()
        // Chapters endpoint returns {success: true, chapters: [...]}
        setChapters(Array.isArray(data) ? data : (data.chapters || []))
      }
    } catch (error) {
      console.error('Error fetching chapters:', error)
      setChapters([]) // Set empty array on error
    }
  }

  const handleGenerateWithAI = async () => {
    if (!selectedSubject || formData.totalWeeks === 0) {
      alert('Please select a subject and set total weeks')
      return
    }

    setAiGenerating(true)
    try {
      const response = await fetch('/api/study-plan-templates/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          class: selectedClass,
          subjectId: selectedSubject,
          totalWeeks: formData.totalWeeks,
          examDate: formData.examDate,
          averageHoursPerDay: formData.averageHoursPerDay,
          revisionBufferPercent: formData.revisionBufferPercent,
        }),
      })

      if (response.ok) {
        const data = await response.json()
        if (data.success && data.template) {
          setFormData(data.template)
          setShowForm(true)
          alert(`AI generated ${data.template.totalWeeks}-week plan with ${data.template.weeks.length} weeks configured!`)
        }
      } else {
        const errorData = await response.json()
        alert('Error: ' + (errorData.message || 'Failed to generate plan'))
      }
    } catch (error) {
      console.error('Error generating plan:', error)
      alert('Failed to generate plan: ' + (error as Error).message)
    } finally {
      setAiGenerating(false)
    }
  }

  const handleDragStart = (type: 'chapter' | 'subject', id: string, name: string) => {
    setDraggedItem({ type, id, name })
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
  }

  const handleDrop = (weekIndex: number, slotType: 'study' | 'test' | 'revision') => {
    if (!draggedItem) return

    const updatedWeeks = [...formData.weeks]
    const week = updatedWeeks[weekIndex]

    if (slotType === 'study') {
      if (draggedItem.type === 'chapter') {
        if (!week.chapters.includes(draggedItem.id)) {
          week.chapters.push(draggedItem.id)
        }
      } else if (draggedItem.type === 'subject') {
        if (!week.subjects) week.subjects = []
        if (!week.subjects.includes(draggedItem.id)) {
          week.subjects.push(draggedItem.id)
        }
      }
    }

    setFormData({ ...formData, weeks: updatedWeeks })
    setDraggedItem(null)
  }

  const removeFromWeek = (weekIndex: number, type: 'chapter' | 'subject', id: string) => {
    const updatedWeeks = [...formData.weeks]
    const week = updatedWeeks[weekIndex]

    if (type === 'chapter') {
      week.chapters = week.chapters.filter((c) => c !== id)
    } else {
      week.subjects = week.subjects?.filter((s) => s !== id) || []
    }

    setFormData({ ...formData, weeks: updatedWeeks })
  }

  const changeWeekType = (weekIndex: number, type: 'study' | 'test' | 'revision' | 'break') => {
    const updatedWeeks = [...formData.weeks]
    updatedWeeks[weekIndex].type = type
    setFormData({ ...formData, weeks: updatedWeeks })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.title || formData.weeks.length === 0) {
      alert('Please fill all required fields')
      return
    }

    setLoading(true)
    try {
      const url = editingId ? `/api/study-plan-templates/${editingId}` : '/api/study-plan-templates'
      const method = editingId ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          createdBy: '507f1f77bcf86cd799439011', // Demo admin ID
        }),
      })

      if (response.ok) {
        alert('Study plan template saved successfully!')
        await fetchTemplates()
        setShowForm(false)
        setEditingId(null)
        resetForm()
      } else {
        const errorData = await response.json()
        alert('Error: ' + (errorData.message || 'Failed to save template'))
      }
    } catch (error) {
      console.error('Error saving template:', error)
      alert('Failed to save template: ' + (error as Error).message)
    } finally {
      setLoading(false)
    }
  }

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      class: 10,
      subjectId: '',
      totalWeeks: 12,
      examDate: '',
      averageHoursPerDay: 3,
      revisionBufferPercent: 20,
      weeks: [],
      isActive: true,
    })
    setSelectedSubject('')
  }

  const handleEdit = (template: StudyPlanTemplate) => {
    setFormData(template)
    setEditingId(template._id || null)
    setSelectedSubject(template.subjectId || '')
    setSelectedClass(template.class)
    setShowForm(true)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this template?')) return

    try {
      const response = await fetch(`/api/study-plan-templates/${id}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        await fetchTemplates()
      } else {
        alert('Error deleting template')
      }
    } catch (error) {
      console.error('Error deleting template:', error)
    }
  }

  const getChapterName = (chapterId: string) => {
    if (!Array.isArray(chapters)) return 'Unknown Chapter'
    const chapter = chapters.find((c) => c._id === chapterId)
    return chapter?.title || 'Unknown Chapter'
  }

  const getSubjectName = (subjectId: string) => {
    if (!Array.isArray(subjects)) return 'Unknown Subject'
    const subject = subjects.find((s) => s._id === subjectId)
    return subject?.name || 'Unknown Subject'
  }

  const getWeekTypeColor = (type: string) => {
    switch (type) {
      case 'test':
        return 'bg-red-100 border-red-300 text-red-900'
      case 'revision':
        return 'bg-purple-100 border-purple-300 text-purple-900'
      case 'break':
        return 'bg-gray-100 border-gray-300 text-gray-900'
      default:
        return 'bg-blue-100 border-blue-300 text-blue-900'
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Study Plan Designer</h1>
          <p className="text-gray-600 mt-1">Create and manage study plan templates for students</p>
        </div>
        {!showForm && (
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            <FaPlus />
            New Plan Template
          </button>
        )}
      </div>

      {showForm ? (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">
              {editingId ? 'Edit Plan Template' : 'Create New Plan Template'}
            </h2>
            <button onClick={() => { setShowForm(false); resetForm() }} className="text-gray-400 hover:text-gray-600">
              <FaTimes />
            </button>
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
                <label className="block text-sm font-medium text-gray-700 mb-2">Class *</label>
                <select
                  value={formData.class}
                  onChange={(e) => {
                    const newClass = parseInt(e.target.value)
                    setFormData({ ...formData, class: newClass })
                    setSelectedClass(newClass)
                  }}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value={9}>Class 9</option>
                  <option value={10}>Class 10</option>
                  <option value={11}>Class 11</option>
                  <option value={12}>Class 12</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Subject (Optional)</label>
                <select
                  value={selectedSubject}
                  onChange={(e) => {
                    setSelectedSubject(e.target.value)
                    setFormData({ ...formData, subjectId: e.target.value || undefined })
                  }}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">All Subjects</option>
                  {subjects.map((s) => (
                    <option key={s._id} value={s._id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Total Weeks *</label>
                <input
                  type="number"
                  value={formData.totalWeeks}
                  onChange={(e) => {
                    const weeks = parseInt(e.target.value) || 12
                    const newWeeks: WeekSlot[] = []
                    for (let i = 1; i <= weeks; i++) {
                      newWeeks.push(
                        formData.weeks[i - 1] || {
                          weekNumber: i,
                          type: 'study',
                          chapters: [],
                          estimatedHours: formData.averageHoursPerDay * 7,
                        }
                      )
                    }
                    setFormData({ ...formData, totalWeeks: weeks, weeks: newWeeks })
                  }}
                  min={1}
                  max={52}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Hours Per Day</label>
                <input
                  type="number"
                  value={formData.averageHoursPerDay}
                  onChange={(e) => setFormData({ ...formData, averageHoursPerDay: parseFloat(e.target.value) || 3 })}
                  min={0.5}
                  max={12}
                  step={0.5}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Revision Buffer (%)</label>
                <input
                  type="number"
                  value={formData.revisionBufferPercent}
                  onChange={(e) => setFormData({ ...formData, revisionBufferPercent: parseInt(e.target.value) || 20 })}
                  min={0}
                  max={50}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Exam Date (Optional)</label>
              <input
                type="date"
                value={formData.examDate}
                onChange={(e) => setFormData({ ...formData, examDate: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {formData.description !== undefined && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            )}

            {/* AI Generation Button */}
            {selectedSubject && formData.totalWeeks > 0 && (
              <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-purple-900 flex items-center gap-2">
                      <FaRobot /> AI Auto-Generation
                    </h3>
                    <p className="text-sm text-purple-700 mt-1">
                      Generate a complete study plan based on syllabus length and time remaining
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleGenerateWithAI}
                    disabled={aiGenerating}
                    className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:bg-gray-400 transition"
                  >
                    {aiGenerating ? 'Generating...' : 'Generate with AI'}
                  </button>
                </div>
              </div>
            )}

            {/* Drag Sources */}
            {selectedSubject && chapters.length > 0 && (
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                <h3 className="font-semibold text-gray-900 mb-3">Drag Chapters to Weeks</h3>
                <div className="flex flex-wrap gap-2">
                  {chapters.map((chapter) => (
                    <div
                      key={chapter._id}
                      draggable
                      onDragStart={() => handleDragStart('chapter', chapter._id, chapter.title)}
                      className="px-3 py-2 bg-white border border-gray-300 rounded-lg cursor-move hover:bg-blue-50 hover:border-blue-400 transition"
                    >
                      <FaList className="inline mr-2 text-blue-600" />
                      <span className="text-sm font-medium text-gray-900">
                        Ch. {chapter.chapterNumber}: {chapter.title}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Weeks Grid */}
            <div>
              <h3 className="font-semibold text-gray-900 mb-4">Week-by-Week Plan</h3>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {formData.weeks.map((week, weekIndex) => (
                  <div
                    key={weekIndex}
                    className={`border-2 rounded-lg p-4 ${getWeekTypeColor(week.type)}`}
                    onDragOver={handleDragOver}
                    onDrop={(e) => {
                      e.preventDefault()
                      handleDrop(weekIndex, week.type)
                    }}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-bold text-lg">Week {week.weekNumber}</h4>
                      <select
                        value={week.type}
                        onChange={(e) => changeWeekType(weekIndex, e.target.value as any)}
                        className="text-xs px-2 py-1 bg-white border border-gray-300 rounded focus:outline-none"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <option value="study">Study</option>
                        <option value="test">Test Day</option>
                        <option value="revision">Revision</option>
                        <option value="break">Break</option>
                      </select>
                    </div>

                    {week.type === 'study' && (
                      <div className="space-y-2 min-h-[100px]">
                        {week.chapters.map((chapterId) => (
                          <div
                            key={chapterId}
                            className="flex items-center justify-between bg-white px-2 py-1 rounded text-xs"
                          >
                            <span className="text-gray-700">{getChapterName(chapterId)}</span>
                            <button
                              type="button"
                              onClick={() => removeFromWeek(weekIndex, 'chapter', chapterId)}
                              className="text-red-600 hover:text-red-800"
                            >
                              <FaTimes />
                            </button>
                          </div>
                        ))}
                        {week.subjects?.map((subjectId) => (
                          <div
                            key={subjectId}
                            className="flex items-center justify-between bg-white px-2 py-1 rounded text-xs"
                          >
                            <span className="text-gray-700">{getSubjectName(subjectId)}</span>
                            <button
                              type="button"
                              onClick={() => removeFromWeek(weekIndex, 'subject', subjectId)}
                              className="text-red-600 hover:text-red-800"
                            >
                              <FaTimes />
                            </button>
                          </div>
                        ))}
                        {(week.chapters.length === 0 && (!week.subjects || week.subjects.length === 0)) && (
                          <p className="text-xs text-gray-400 italic">Drop chapters here</p>
                        )}
                      </div>
                    )}

                    {week.type === 'test' && (
                      <div className="text-sm text-gray-700">📝 Test Day - No content assigned</div>
                    )}

                    {week.type === 'revision' && (
                      <div className="text-sm text-gray-700">📚 Revision Week</div>
                    )}

                    {week.type === 'break' && (
                      <div className="text-sm text-gray-700">🏖️ Rest Day</div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-4">
              <button
                type="submit"
                disabled={loading}
                className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 transition"
              >
                <FaSave />
                {loading ? 'Saving...' : 'Save Template'}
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
          {templates.length === 0 ? (
            <div className="bg-white border border-gray-200 rounded-lg p-12 text-center">
              <FaCalendar className="text-gray-400 text-5xl mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No Study Plan Templates</h3>
              <p className="text-gray-600 mb-6">Create your first study plan template to help students plan their studies</p>
              <button
                onClick={() => setShowForm(true)}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
              >
                Create Template
              </button>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {templates.map((template) => (
                <div key={template._id} className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-lg transition">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="font-bold text-lg text-gray-900">{template.title}</h3>
                      <p className="text-sm text-gray-500 mt-1">Class {template.class}</p>
                    </div>
                    <span
                      className={`px-2 py-1 rounded text-xs ${
                        template.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {template.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <div className="space-y-2 text-sm text-gray-600">
                    <div className="flex items-center gap-2">
                      <FaCalendar />
                      <span>{template.totalWeeks} weeks</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <FaGraduationCap />
                      <span>{template.averageHoursPerDay} hrs/day</span>
                    </div>
                    {template.subjectId && (
                      <div className="flex items-center gap-2">
                        <FaBook />
                        <span>{getSubjectName(template.subjectId)}</span>
                      </div>
                    )}
                  </div>
                  <div className="flex gap-2 mt-4">
                    <button
                      onClick={() => handleEdit(template)}
                      className="flex-1 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm"
                    >
                      <FaEdit className="inline mr-2" />
                      Edit
                    </button>
                    <button
                      onClick={() => template._id && handleDelete(template._id)}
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

