import { useState, useEffect } from 'react'
import { FaPlus, FaEdit, FaTrash, FaList, FaChevronDown, FaChevronRight } from 'react-icons/fa'

interface Subject {
  _id: string
  name: string
  class: number
  board: string
}

interface Chapter {
  _id: string
  chapterNumber: number
  title: string
  difficulty: string
  subjectId: {
    _id: string
    name: string
    class: number
  }
}

export default function ChapterManagement() {
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [chapters, setChapters] = useState<Chapter[]>([])
  const [loading, setLoading] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [expandedSubjects, setExpandedSubjects] = useState<Set<string>>(new Set())
  const [formData, setFormData] = useState({
    subjectId: '',
    chapterNumber: 1,
    title: '',
    difficulty: 'medium' as 'easy' | 'medium' | 'hard',
  })

  useEffect(() => {
    fetchSubjects()
    fetchChapters()
  }, [])

  const fetchSubjects = async () => {
    try {
      const response = await fetch('/api/subjects')
      const data = await response.json()
      if (response.ok) {
        // Subjects endpoint returns { subjects: [...] }
        setSubjects(Array.isArray(data) ? data : (data.subjects || []))
      }
    } catch (error) {
      console.error('Error fetching subjects:', error)
      setSubjects([]) // Set empty array on error
    }
  }

  const fetchChapters = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/chapters')
      const data = await response.json()
      if (response.ok) {
        // Chapters endpoint returns { success: true, chapters: [...] }
        setChapters(Array.isArray(data) ? data : (data.chapters || []))
      }
    } catch (error) {
      console.error('Error fetching chapters:', error)
      setChapters([]) // Set empty array on error
    } finally {
      setLoading(false)
    }
  }

  const toggleSubject = (subjectId: string) => {
    const newExpanded = new Set(expandedSubjects)
    if (newExpanded.has(subjectId)) {
      newExpanded.delete(subjectId)
    } else {
      newExpanded.add(subjectId)
    }
    setExpandedSubjects(newExpanded)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const response = await fetch('/api/chapters', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })
      if (response.ok) {
        setShowForm(false)
        setFormData({ subjectId: '', chapterNumber: 1, title: '', difficulty: 'medium' })
        fetchChapters()
      }
    } catch (error) {
      console.error('Error creating chapter:', error)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this chapter?')) return
    try {
      const response = await fetch(`/api/chapters/${id}`, {
        method: 'DELETE',
      })
      if (response.ok) {
        fetchChapters()
      }
    } catch (error) {
      console.error('Error deleting chapter:', error)
    }
  }

  const groupedChapters = (Array.isArray(chapters) ? chapters : []).reduce((acc, chapter) => {
    // Handle both object and string subjectId
    const subjectId = typeof chapter.subjectId === 'object' ? chapter.subjectId._id : chapter.subjectId
    if (!subjectId) return acc
    if (!acc[subjectId]) {
      acc[subjectId] = []
    }
    acc[subjectId].push(chapter)
    return acc
  }, {} as Record<string, Chapter[]>)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Manage Chapters</h1>
          <p className="text-gray-600">Create and organize chapters by subject</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition shadow-sm"
        >
          <FaPlus />
          Add Chapter
        </button>
      </div>

      {showForm && (
        <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-gray-700 text-sm font-medium mb-2">Subject</label>
              <select
                value={formData.subjectId}
                onChange={(e) => setFormData({ ...formData, subjectId: e.target.value })}
                className="w-full rounded-lg border border-gray-300 text-gray-900 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                required
              >
                <option value="">Select a subject</option>
                {subjects.map((subject) => (
                  <option key={subject._id} value={subject._id}>
                    {subject.name} (Class {subject.class})
                  </option>
                ))}
              </select>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-gray-700 text-sm font-medium mb-2">Chapter Number</label>
                <input
                  type="number"
                  value={formData.chapterNumber}
                  onChange={(e) => setFormData({ ...formData, chapterNumber: parseInt(e.target.value) })}
                  className="w-full rounded-lg border border-gray-300 text-gray-900 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  min="1"
                  required
                />
              </div>
              <div>
                <label className="block text-gray-700 text-sm font-medium mb-2">Difficulty</label>
                <select
                  value={formData.difficulty}
                  onChange={(e) => setFormData({ ...formData, difficulty: e.target.value as 'easy' | 'medium' | 'hard' })}
                  className="w-full rounded-lg border border-gray-300 text-gray-900 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                >
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-gray-700 text-sm font-medium mb-2">Chapter Title</label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full rounded-lg border border-gray-300 text-gray-900 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="e.g., Chemical Reactions and Equations"
                required
              />
            </div>
            <div className="flex gap-3 pt-2">
              <button
                type="submit"
                className="px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition shadow-sm"
              >
                Save Chapter
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <div className="text-center text-gray-400 py-12">Loading...</div>
      ) : chapters.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-lg p-12 text-center">
          <FaList className="text-gray-300 text-5xl mx-auto mb-4" />
          <p className="text-gray-500 text-lg">No chapters found</p>
          <p className="text-gray-400 text-sm mt-2">Click "Add Chapter" to create your first chapter</p>
        </div>
      ) : (
        <div className="bg-white border border-gray-200 rounded-lg overflow-hidden shadow-sm">
          {subjects.map((subject) => {
            const subjectChapters = groupedChapters[subject._id] || []
            if (subjectChapters.length === 0) return null

            return (
              <div key={subject._id} className="border-b border-gray-200 last:border-b-0">
                <button
                  onClick={() => toggleSubject(subject._id)}
                  className="w-full flex items-center gap-3 px-6 py-4 hover:bg-gray-50 transition text-left"
                >
                  {expandedSubjects.has(subject._id) ? (
                    <FaChevronDown className="text-gray-400" />
                  ) : (
                    <FaChevronRight className="text-gray-400" />
                  )}
                  <span className="font-medium text-gray-900">{subject.name}</span>
                  <span className="text-sm text-gray-500">Class {subject.class}</span>
                  <span className="ml-auto text-sm text-gray-500">{subjectChapters.length} chapters</span>
                </button>
                {expandedSubjects.has(subject._id) && (
                  <div className="bg-gray-50">
                    {subjectChapters.map((chapter) => (
                      <div key={chapter._id} className="px-6 py-3 border-b border-gray-100 last:border-b-0 flex items-center justify-between hover:bg-gray-100 transition">
                        <div className="flex items-center gap-3">
                          <span className="text-sm text-gray-500 w-8">Ch. {chapter.chapterNumber}</span>
                          <span className="text-gray-900">{chapter.title}</span>
                          <span className={`text-xs px-2 py-1 rounded capitalize ${
                            chapter.difficulty === 'easy' ? 'bg-green-100 text-green-700' :
                            chapter.difficulty === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                            'bg-red-100 text-red-700'
                          }`}>
                            {chapter.difficulty}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <button className="text-blue-600 hover:text-blue-800 p-2 hover:bg-blue-50 rounded transition">
                            <FaEdit />
                          </button>
                          <button
                            onClick={() => handleDelete(chapter._id)}
                            className="text-red-600 hover:text-red-800 p-2 hover:bg-red-50 rounded transition"
                          >
                            <FaTrash />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
