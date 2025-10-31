import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { FaChevronRight, FaChevronDown, FaPlus, FaEdit, FaBook, FaFolder } from 'react-icons/fa'
import ChapterEditor from './ChapterEditor'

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
  marksWeightage?: number
  questionTypes?: string[]
  cbseTopics?: string[]
}

interface Topic {
  _id: string
  title: string
  estimatedTime: number
}

interface SyllabusStructure {
  subject: Subject
  chapters: Array<Chapter & { topics: Topic[] }>
}

export default function SyllabusManager() {
  const [classes] = useState([9, 10, 11, 12])
  const [selectedClass, setSelectedClass] = useState<number>(10)
  const [syllabus, setSyllabus] = useState<SyllabusStructure[]>([])
  const [expandedSubjects, setExpandedSubjects] = useState<Set<string>>(new Set())
  const [expandedChapters, setExpandedChapters] = useState<Set<string>>(new Set())
  const [selectedChapter, setSelectedChapter] = useState<Chapter | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetchSyllabus()
  }, [selectedClass])

  const fetchSyllabus = async () => {
    setLoading(true)
    try {
      const response = await fetch(`/api/subjects?class=${selectedClass}`)
      if (!response.ok) {
        console.error('Failed to fetch subjects')
        setSyllabus([])
        return
      }
      const data = await response.json()
      // Ensure data is an array
      const subjects: Subject[] = Array.isArray(data) ? data : (data.subjects || data.data || [])
      
      if (!Array.isArray(subjects)) {
        console.error('Subjects is not an array:', subjects)
        setSyllabus([])
        return
      }

      const syllabusData = await Promise.all(
        subjects.map(async (subject) => {
          try {
            const chaptersRes = await fetch(`/api/chapters?subjectId=${subject._id}`)
            if (!chaptersRes.ok) {
              return { subject, chapters: [] }
            }
            const chaptersData = await chaptersRes.json()
            // Chapters endpoint returns {success: true, chapters: [...]}
            const chapters: Chapter[] = Array.isArray(chaptersData) ? chaptersData : (chaptersData.chapters || [])

            const chaptersWithTopics = await Promise.all(
              chapters.map(async (chapter) => {
                try {
                  const topicsRes = await fetch(`/api/topics?chapterId=${chapter._id}`)
                  if (!topicsRes.ok) {
                    return { ...chapter, topics: [] }
                  }
                  const topicsData = await topicsRes.json()
                  // Topics endpoint returns array directly
                  const topics: Topic[] = Array.isArray(topicsData) ? topicsData : []
                  return { ...chapter, topics }
                } catch (error) {
                  console.error(`Error fetching topics for chapter ${chapter._id}:`, error)
                  return { ...chapter, topics: [] }
                }
              })
            )

            return { subject, chapters: chaptersWithTopics }
          } catch (error) {
            console.error(`Error fetching chapters for subject ${subject._id}:`, error)
            return { subject, chapters: [] }
          }
        })
      )

      setSyllabus(syllabusData)
    } catch (error) {
      console.error('Error fetching syllabus:', error)
      setSyllabus([])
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

  const toggleChapter = (chapterId: string) => {
    const newExpanded = new Set(expandedChapters)
    if (newExpanded.has(chapterId)) {
      newExpanded.delete(chapterId)
    } else {
      newExpanded.add(chapterId)
    }
    setExpandedChapters(newExpanded)
  }

  const handleChapterClick = (chapter: Chapter) => {
    setSelectedChapter(chapter)
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="border-b border-gray-200 bg-white sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Syllabus Manager</h1>
              <p className="text-gray-500 text-sm mt-1">Organize CBSE syllabus by class, subject, and chapter</p>
            </div>
            <div className="flex items-center gap-3">
              {classes.map((cls) => (
                <button
                  key={cls}
                  onClick={() => setSelectedClass(cls)}
                  className={`px-4 py-2 rounded-lg font-medium transition ${
                    selectedClass === cls
                      ? 'bg-gray-900 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  Class {cls}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="flex max-w-7xl mx-auto">
        {/* Sidebar - Syllabus Tree */}
        <div className="w-80 border-r border-gray-200 bg-gray-50 overflow-y-auto" style={{ height: 'calc(100vh - 100px)' }}>
          <div className="p-4">
            {loading ? (
              <div className="text-center text-gray-400 py-8">Loading syllabus...</div>
            ) : syllabus.length === 0 ? (
              <div className="text-center text-gray-400 py-8">
                <FaBook className="text-4xl mx-auto mb-3 text-gray-300" />
                <p>No subjects found for Class {selectedClass}</p>
                <button className="mt-4 px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 text-sm">
                  Add Subject
                </button>
              </div>
            ) : (
              <div className="space-y-1">
                {syllabus.map(({ subject, chapters }) => (
                  <div key={subject._id} className="mb-2">
                    {/* Subject */}
                    <button
                      onClick={() => toggleSubject(subject._id)}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-100 transition text-left"
                    >
                      {expandedSubjects.has(subject._id) ? (
                        <FaChevronDown className="text-gray-400 text-xs" />
                      ) : (
                        <FaChevronRight className="text-gray-400 text-xs" />
                      )}
                      <FaBook className="text-gray-500" />
                      <span className="font-medium text-gray-900 flex-1">{subject.name}</span>
                      <span className="text-xs text-gray-500">{chapters.length}</span>
                    </button>

                    {/* Chapters */}
                    {expandedSubjects.has(subject._id) && (
                      <div className="ml-6 mt-1 space-y-1">
                        {chapters.map((chapter) => (
                          <div key={chapter._id}>
                            <button
                              onClick={() => {
                                toggleChapter(chapter._id)
                                handleChapterClick(chapter)
                              }}
                              className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-100 transition text-left ${
                                selectedChapter?._id === chapter._id ? 'bg-blue-50 text-blue-600' : ''
                              }`}
                            >
                              {expandedChapters.has(chapter._id) ? (
                                <FaChevronDown className="text-gray-400 text-xs" />
                              ) : (
                                <FaChevronRight className="text-gray-400 text-xs" />
                              )}
                              <FaFolder className="text-gray-400 text-sm" />
                              <span className="text-sm text-gray-700 flex-1 truncate">
                                Ch. {chapter.chapterNumber}: {chapter.title}
                              </span>
                              {chapter.marksWeightage && (
                                <span className="text-xs text-gray-500">{chapter.marksWeightage}%</span>
                              )}
                            </button>

                            {/* Topics */}
                            {expandedChapters.has(chapter._id) && chapter.topics.length > 0 && (
                              <div className="ml-6 mt-1 space-y-0.5">
                                {chapter.topics.map((topic) => (
                                  <div
                                    key={topic._id}
                                    className="px-3 py-1.5 text-xs text-gray-600 hover:bg-gray-50 rounded cursor-pointer"
                                  >
                                    • {topic.title}
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Main Content - Chapter Editor */}
        <div className="flex-1 bg-white">
          {selectedChapter ? (
            <ChapterEditor chapter={selectedChapter} onClose={() => setSelectedChapter(null)} />
          ) : (
            <div className="flex items-center justify-center h-full text-gray-400">
              <div className="text-center">
                <FaBook className="text-6xl mx-auto mb-4 text-gray-200" />
                <p className="text-lg">Select a chapter to edit</p>
                <p className="text-sm mt-2">Click on any chapter from the sidebar to view and edit its content</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}


