import { useState, useEffect } from 'react'
import { FaBook, FaChevronRight, FaPlus, FaLayerGroup } from 'react-icons/fa'
import ContentEditor from './ContentEditor'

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
  marksWeightage?: number
  questionTypes?: string[]
  cbseTopics?: string[]
}

export default function ContentLibrary() {
  const [classes] = useState([9, 10, 11, 12])
  const [selectedClass, setSelectedClass] = useState<number | null>(null)
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null)
  const [chapters, setChapters] = useState<Chapter[]>([])
  const [selectedChapter, setSelectedChapter] = useState<Chapter | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (selectedClass) {
      fetchSubjects()
    }
  }, [selectedClass])

  useEffect(() => {
    if (selectedSubject) {
      fetchChapters()
    }
  }, [selectedSubject])

  const fetchSubjects = async () => {
    setLoading(true)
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
    } finally {
      setLoading(false)
    }
  }

  const fetchChapters = async () => {
    if (!selectedSubject) return
    setLoading(true)
    try {
      const response = await fetch(`/api/chapters?subjectId=${selectedSubject._id}`)
      if (response.ok) {
        const data = await response.json()
        // Chapters endpoint returns {success: true, chapters: [...]}
        const chaptersData = Array.isArray(data) ? data : (data.chapters || [])
        // Ensure each chapter has subjectId populated
        const chaptersWithSubject = chaptersData.map((chapter: Chapter) => ({
          ...chapter,
          subjectId: chapter.subjectId || {
            _id: selectedSubject._id,
            name: selectedSubject.name,
            class: selectedSubject.class,
          },
        }))
        setChapters(chaptersWithSubject)
      }
    } catch (error) {
      console.error('Error fetching chapters:', error)
      setChapters([]) // Set empty array on error
    } finally {
      setLoading(false)
    }
  }

  const handleChapterSelect = async (chapter: Chapter) => {
    // Fetch full chapter data including contentBlocks
    try {
      const response = await fetch(`/api/chapters/${chapter._id}`)
      if (response.ok) {
        const fullChapter = await response.json()
        setSelectedChapter({
          ...fullChapter,
          subjectId: fullChapter.subjectId || {
            _id: selectedSubject!._id,
            name: selectedSubject!.name,
            class: selectedSubject!.class,
          },
        })
      } else {
        // Fallback to chapter from list if fetch fails
        setSelectedChapter(chapter)
      }
    } catch (error) {
      console.error('Error fetching chapter details:', error)
      // Fallback to chapter from list if fetch fails
      setSelectedChapter(chapter)
    }
  }

  const handleAddChapter = () => {
    // Navigate to content editor with new chapter
    setSelectedChapter(null)
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="border-b border-gray-200 bg-white sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Content Library</h1>
              <p className="text-gray-500 text-sm mt-1">Create and manage chapter content</p>
            </div>
          </div>
        </div>
      </div>

      {/* Breadcrumb Navigation */}
      <div className="border-b border-gray-200 bg-gray-50">
        <div className="max-w-7xl mx-auto px-6 py-3">
          <div className="flex items-center gap-2 text-sm">
            <button
              onClick={() => {
                setSelectedClass(null)
                setSelectedSubject(null)
                setSelectedChapter(null)
              }}
              className="text-gray-600 hover:text-gray-900 font-medium"
            >
              Dashboard
            </button>
            <FaChevronRight className="text-gray-400 text-xs" />
            <span className="text-gray-900 font-semibold">Content Library</span>
            {selectedClass && (
              <>
                <FaChevronRight className="text-gray-400 text-xs" />
                <button
                  onClick={() => {
                    setSelectedSubject(null)
                    setSelectedChapter(null)
                  }}
                  className="text-gray-600 hover:text-gray-900"
                >
                  Class {selectedClass}
                </button>
              </>
            )}
            {selectedSubject && (
              <>
                <FaChevronRight className="text-gray-400 text-xs" />
                <button
                  onClick={() => setSelectedChapter(null)}
                  className="text-gray-600 hover:text-gray-900"
                >
                  {selectedSubject.name}
                </button>
              </>
            )}
            {selectedChapter && (
              <>
                <FaChevronRight className="text-gray-400 text-xs" />
                <span className="text-gray-900">Ch. {selectedChapter.chapterNumber}: {selectedChapter.title}</span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {!selectedClass ? (
          // Step 1: Select Class
          <div>
            <h2 className="text-xl font-bold text-gray-900 mb-6">Select Class</h2>
            <div className="grid md:grid-cols-4 gap-4">
              {classes.map((cls) => (
                <button
                  key={cls}
                  onClick={() => setSelectedClass(cls)}
                  className="p-6 bg-white border-2 border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition text-left group"
                >
                  <div className="w-12 h-12 rounded-lg bg-blue-100 flex items-center justify-center mb-3 group-hover:bg-blue-200 transition">
                    <FaBook className="text-blue-600 text-xl" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900">Class {cls}</h3>
                  <p className="text-gray-500 text-sm mt-1">CBSE Syllabus</p>
                </button>
              ))}
            </div>
          </div>
        ) : !selectedSubject ? (
          // Step 2: Select Subject
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900">Select Subject for Class {selectedClass}</h2>
              <button
                onClick={() => setSelectedClass(null)}
                className="text-gray-600 hover:text-gray-900 text-sm font-medium"
              >
                ← Back to Classes
              </button>
            </div>
            {loading ? (
              <div className="text-center text-gray-400 py-12">Loading subjects...</div>
            ) : subjects.length === 0 ? (
              <div className="text-center py-12">
                <FaBook className="text-gray-300 text-5xl mx-auto mb-4" />
                <p className="text-gray-500 text-lg">No subjects found</p>
                <p className="text-gray-400 text-sm mt-2">Create subjects first in the Subjects section</p>
              </div>
            ) : (
              <div className="grid md:grid-cols-3 gap-4">
                {subjects.map((subject) => (
                  <button
                    key={subject._id}
                    onClick={() => setSelectedSubject(subject)}
                    className="p-6 bg-white border-2 border-gray-200 rounded-lg hover:border-green-300 hover:bg-green-50 transition text-left group"
                  >
                    <div className="w-12 h-12 rounded-lg bg-green-100 flex items-center justify-center mb-3 group-hover:bg-green-200 transition">
                      <FaLayerGroup className="text-green-600 text-xl" />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900">{subject.name}</h3>
                    <p className="text-gray-500 text-sm mt-1">{subject.board}</p>
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : !selectedChapter ? (
          // Step 3: Select or Add Chapter
          <div>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold text-gray-900">Chapters - {selectedSubject.name}</h2>
                <p className="text-gray-500 text-sm mt-1">Select a chapter to edit or create a new one</p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => {
                    setSelectedSubject(null)
                    setSelectedChapter(null)
                  }}
                  className="text-gray-600 hover:text-gray-900 text-sm font-medium"
                >
                  ← Back to Subjects
                </button>
                <button
                  onClick={handleAddChapter}
                  className="flex items-center gap-2 px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition shadow-sm"
                >
                  <FaPlus />
                  Add New Chapter
                </button>
              </div>
            </div>
            {loading ? (
              <div className="text-center text-gray-400 py-12">Loading chapters...</div>
            ) : chapters.length === 0 ? (
              <div className="text-center py-12">
                <FaBook className="text-gray-300 text-5xl mx-auto mb-4" />
                <p className="text-gray-500 text-lg">No chapters found</p>
                <p className="text-gray-400 text-sm mt-2">Click "Add New Chapter" to create your first chapter</p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {chapters.map((chapter) => (
                  <button
                    key={chapter._id}
                    onClick={() => handleChapterSelect(chapter)}
                    className="p-6 bg-white border-2 border-gray-200 rounded-lg hover:border-purple-300 hover:bg-purple-50 transition text-left group"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="w-12 h-12 rounded-lg bg-purple-100 flex items-center justify-center group-hover:bg-purple-200 transition">
                        <FaBook className="text-purple-600 text-xl" />
                      </div>
                      <span className={`text-xs px-2 py-1 rounded capitalize ${
                        chapter.difficulty === 'easy' ? 'bg-green-100 text-green-700' :
                        chapter.difficulty === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {chapter.difficulty}
                      </span>
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900">
                      Ch. {chapter.chapterNumber}: {chapter.title}
                    </h3>
                    <p className="text-gray-500 text-sm mt-2">Click to edit content</p>
                  </button>
                ))}
              </div>
            )}
          </div>
          ) : (
          // Step 4: Content Editor
          <ContentEditor 
            chapter={selectedChapter} 
            onBack={() => {
              setSelectedChapter(null)
              fetchChapters() // Refresh chapters list after save
            }}
            onSave={async () => {
              // Refresh chapters list and refetch current chapter
              await fetchChapters()
              if (selectedChapter?._id) {
                const response = await fetch(`/api/chapters/${selectedChapter._id}`)
                if (response.ok) {
                  const updatedChapter = await response.json()
                  setSelectedChapter({
                    ...updatedChapter,
                    subjectId: updatedChapter.subjectId || selectedChapter.subjectId,
                  })
                }
              }
            }}
          />
          )}
      </div>
    </div>
  )
}

