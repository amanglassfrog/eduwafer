import { useState, useEffect } from 'react'
import { FaPlus, FaEdit, FaTrash, FaFolder } from 'react-icons/fa'

interface Chapter {
  _id: string
  chapterNumber: number
  title: string
  subjectId: {
    _id: string
    name: string
  }
}

interface Topic {
  _id: string
  title: string
  estimatedTime: number
  chapterId: {
    _id: string
    title: string
  }
}

export default function TopicManagement() {
  const [chapters, setChapters] = useState<Chapter[]>([])
  const [topics, setTopics] = useState<Topic[]>([])
  const [loading, setLoading] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    chapterId: '',
    title: '',
    estimatedTime: 30,
  })

  useEffect(() => {
    fetchChapters()
    fetchTopics()
  }, [])

  const fetchChapters = async () => {
    try {
      const response = await fetch('/api/chapters')
      const data = await response.json()
      if (response.ok) {
        setChapters(data)
      }
    } catch (error) {
      console.error('Error fetching chapters:', error)
    }
  }

  const fetchTopics = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/topics')
      const data = await response.json()
      if (response.ok) {
        setTopics(data)
      }
    } catch (error) {
      console.error('Error fetching topics:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const response = await fetch('/api/topics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })
      if (response.ok) {
        setShowForm(false)
        setFormData({ chapterId: '', title: '', estimatedTime: 30 })
        fetchTopics()
      }
    } catch (error) {
      console.error('Error creating topic:', error)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this topic?')) return
    try {
      const response = await fetch(`/api/topics/${id}`, {
        method: 'DELETE',
      })
      if (response.ok) {
        fetchTopics()
      }
    } catch (error) {
      console.error('Error deleting topic:', error)
    }
  }

  const groupedTopics = topics.reduce((acc, topic) => {
    const chapterId = topic.chapterId._id
    if (!acc[chapterId]) {
      acc[chapterId] = []
    }
    acc[chapterId].push(topic)
    return acc
  }, {} as Record<string, Topic[]>)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Manage Topics</h1>
          <p className="text-gray-600">Create and organize topics within chapters</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition shadow-sm"
        >
          <FaPlus />
          Add Topic
        </button>
      </div>

      {showForm && (
        <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-gray-700 text-sm font-medium mb-2">Chapter</label>
              <select
                value={formData.chapterId}
                onChange={(e) => setFormData({ ...formData, chapterId: e.target.value })}
                className="w-full rounded-lg border border-gray-300 text-gray-900 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                required
              >
                <option value="">Select a chapter</option>
                {chapters.map((chapter) => (
                  <option key={chapter._id} value={chapter._id}>
                    {chapter.subjectId.name} - Ch. {chapter.chapterNumber}: {chapter.title}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-gray-700 text-sm font-medium mb-2">Topic Title</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 text-gray-900 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="e.g., Types of Chemical Reactions"
                  required
                />
              </div>
              <div>
                <label className="block text-gray-700 text-sm font-medium mb-2">Estimated Time (minutes)</label>
                <input
                  type="number"
                  value={formData.estimatedTime}
                  onChange={(e) => setFormData({ ...formData, estimatedTime: parseInt(e.target.value) })}
                  className="w-full rounded-lg border border-gray-300 text-gray-900 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  min="1"
                  required
                />
              </div>
            </div>
            <div className="flex gap-3 pt-2">
              <button
                type="submit"
                className="px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition shadow-sm"
              >
                Save Topic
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
      ) : topics.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-lg p-12 text-center">
          <FaFolder className="text-gray-300 text-5xl mx-auto mb-4" />
          <p className="text-gray-500 text-lg">No topics found</p>
          <p className="text-gray-400 text-sm mt-2">Click "Add Topic" to create your first topic</p>
        </div>
      ) : (
        <div className="bg-white border border-gray-200 rounded-lg overflow-hidden shadow-sm">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Topic</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Chapter</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Estimated Time</th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-gray-700 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {topics.map((topic) => (
                <tr key={topic._id} className="hover:bg-gray-50 transition">
                  <td className="px-6 py-4">
                    <div className="text-sm font-medium text-gray-900">{topic.title}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-600">{topic.chapterId.title}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-600">{topic.estimatedTime} min</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex items-center justify-end gap-2">
                      <button className="text-blue-600 hover:text-blue-800 p-2 hover:bg-blue-50 rounded transition">
                        <FaEdit />
                      </button>
                      <button
                        onClick={() => handleDelete(topic._id)}
                        className="text-red-600 hover:text-red-800 p-2 hover:bg-red-50 rounded transition"
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
