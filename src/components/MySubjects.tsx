import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FaBook,
  FaGraduationCap,
  FaSpinner,
  FaChevronRight,
  FaChevronDown,
  FaCircle,
  FaNotesMedical,
  FaQuestionCircle,
  FaVideo,
  FaRobot,
  FaCalculator,
  FaLightbulb,
  FaArrowLeft,
  FaBolt,
  FaComments,
  FaCheckCircle,
} from 'react-icons/fa'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Placeholder from '@tiptap/extension-placeholder'
import Image from '@tiptap/extension-image'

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
  description?: string
  contentBlocks?: ContentBlock[]
  subjectId?: {
    _id: string
    name: string
  }
}

interface ContentBlock {
  id: string
  type: 'note' | 'quiz' | 'video' | 'ai-summary' | 'formula' | 'flashcard'
  content: string
  data?: any
  order: number
}

interface MySubjectsProps {
  studentProfile?: any
}

export default function MySubjects({ studentProfile: propStudentProfile }: MySubjectsProps) {
  const [subjects, setSubjects] = useState<any[]>([])
  const [chapters, setChapters] = useState<Record<string, Chapter[]>>({})
  const [expandedSubjects, setExpandedSubjects] = useState<Record<string, boolean>>({})
  const [selectedChapter, setSelectedChapter] = useState<Chapter | null>(null)
  const [loading, setLoading] = useState(true)
  const [studentProfile, setStudentProfile] = useState<any>(propStudentProfile || null)
  const [chapterProgress, setChapterProgress] = useState<Record<string, number>>({})

  useEffect(() => {
    fetchProfileAndSubjects()
  }, [])

  useEffect(() => {
    if (propStudentProfile) {
      setStudentProfile(propStudentProfile)
    }
  }, [propStudentProfile])

  const fetchProfileAndSubjects = async () => {
    setLoading(true)
    try {
      const userData = localStorage.getItem('user')
      if (!userData) return

      const user = JSON.parse(userData)
      
      // Fetch profile if not provided
      if (!studentProfile) {
        const profileRes = await fetch(`/api/student-profile/${user._id || user.id}`)
        if (profileRes.ok) {
          const profileData = await profileRes.json()
          if (profileData.success && profileData.profile) {
            setStudentProfile(profileData.profile)
            await fetchSubjectsAndChapters(profileData.profile)
            return
          }
        }
      } else {
        await fetchSubjectsAndChapters(studentProfile)
      }
    } catch (error) {
      console.error('Error fetching subjects:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchSubjectsAndChapters = async (profile: any) => {
    try {
      // Fetch subjects
      const subjectsRes = await fetch(
        `/api/subjects?class=${profile.class}&board=${profile.board}`
      )
      if (subjectsRes.ok) {
        const subjectsData = await subjectsRes.json()
        const fetchedSubjects = subjectsData.subjects || []
        setSubjects(fetchedSubjects)

        // Fetch chapters for each subject
        const chaptersMap: Record<string, Chapter[]> = {}
        const progressMap: Record<string, number> = {}
        
        for (const subject of fetchedSubjects) {
          const chaptersRes = await fetch(`/api/chapters?subjectId=${subject._id}`)
          if (chaptersRes.ok) {
            const chaptersData = await chaptersRes.json()
            const chaptersList = chaptersData.chapters || chaptersData || []
            chaptersMap[subject._id] = chaptersList
            
            // Fetch progress for each chapter
            const user = JSON.parse(localStorage.getItem('user') || '{}')
            const userId = user._id || user.id
            if (userId) {
              for (const chapter of chaptersList) {
                try {
                  const progressRes = await fetch(
                    `/api/adaptive-learning/chapter-mastery?userId=${userId}&chapterId=${chapter._id}`
                  )
                  if (progressRes.ok) {
                    const progressData = await progressRes.json()
                    progressMap[chapter._id] = progressData.mastery?.masteryLevel || 0
                  }
                } catch (error) {
                  // If no mastery data exists, default to 0
                  progressMap[chapter._id] = 0
                }
              }
            }
          }
        }
        
        setChapters(chaptersMap)
        setChapterProgress(progressMap)
      }
    } catch (error) {
      console.error('Error fetching subjects and chapters:', error)
    }
  }

  const toggleSubject = (subjectId: string) => {
    setExpandedSubjects((prev) => ({
      ...prev,
      [subjectId]: !prev[subjectId],
    }))
  }

  const handleChapterClick = async (chapter: Chapter) => {
    // Fetch full chapter data with contentBlocks
    try {
      const res = await fetch(`/api/chapters/${chapter._id}`)
      if (res.ok) {
        const data = await res.json()
        setSelectedChapter(data.chapter || chapter)
      } else {
        setSelectedChapter(chapter)
      }
    } catch (error) {
      console.error('Error fetching chapter:', error)
      setSelectedChapter(chapter)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <FaSpinner className="animate-spin text-4xl text-blue-600" />
      </div>
    )
  }

  if (!studentProfile || !studentProfile.isProfileComplete) {
    return (
      <div className="bg-white border border-gray-200 rounded-lg p-12 text-center">
        <FaGraduationCap className="text-gray-400 text-5xl mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-gray-900 mb-2">Profile Incomplete</h3>
        <p className="text-gray-600">Please complete your profile to view subjects</p>
      </div>
    )
  }

  // If a chapter is selected, show the chapter viewer
  if (selectedChapter) {
    return (
      <ChapterViewer
        chapter={selectedChapter}
        progress={chapterProgress[selectedChapter._id] || 0}
        onBack={() => setSelectedChapter(null)}
      />
    )
  }

  return (
    <div className="space-y-6">
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">My Subjects</h2>
            <p className="text-gray-600 mt-1">
              Class {studentProfile.class} • {studentProfile.board}
            </p>
          </div>
        </div>

        {subjects.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <FaBook className="text-4xl mx-auto mb-4 opacity-50" />
            <p>No subjects available for {studentProfile.board} Class {studentProfile.class}</p>
            <p className="text-sm mt-2">Contact admin to add subjects for your class and board</p>
          </div>
        ) : (
          <div className="space-y-2">
            {/* Class Header */}
            <div className="px-4 py-2 bg-gray-50 rounded-lg mb-4">
              <div className="flex items-center gap-2">
                <FaGraduationCap className="text-gray-600" />
                <span className="font-semibold text-gray-900">Class {studentProfile.class}</span>
              </div>
            </div>

            {/* Subjects Tree */}
            {subjects.map((subject) => {
              const isExpanded = expandedSubjects[subject._id]
              const subjectChapters = chapters[subject._id] || []
              
              return (
                <div key={subject._id} className="border border-gray-200 rounded-lg">
                  {/* Subject Header */}
                  <button
                    onClick={() => toggleSubject(subject._id)}
                    className="w-full px-4 py-3 flex items-center justify-between hover:bg-gray-50 transition"
                  >
                    <div className="flex items-center gap-3">
                      {isExpanded ? (
                        <FaChevronDown className="text-gray-400" />
                      ) : (
                        <FaChevronRight className="text-gray-400" />
                      )}
                      <FaBook className="text-blue-600" />
                      <span className="font-semibold text-gray-900">{subject.name}</span>
                      <span className="text-sm text-gray-500">
                        ({subjectChapters.length} chapters)
                      </span>
                    </div>
                  </button>

                  {/* Chapters List */}
                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="px-4 pb-2 space-y-1">
                          {subjectChapters.length === 0 ? (
                            <div className="px-8 py-4 text-sm text-gray-500">
                              No chapters available
                            </div>
                          ) : (
                            subjectChapters
                              .sort((a, b) => a.chapterNumber - b.chapterNumber)
                              .map((chapter) => {
                                const progress = chapterProgress[chapter._id] || 0
                                return (
                                  <button
                                    key={chapter._id}
                                    onClick={() => handleChapterClick(chapter)}
                                    className="w-full px-8 py-3 flex items-center justify-between hover:bg-blue-50 rounded-lg transition text-left group"
                                  >
                                    <div className="flex items-center gap-3 flex-1 min-w-0">
                                      <div className="relative w-8 h-8 flex-shrink-0">
                                        <svg className="w-full h-full transform -rotate-90">
                                          <circle
                                            className="text-gray-200 stroke-current"
                                            strokeWidth="6"
                                            cx="16"
                                            cy="16"
                                            r="12"
                                            fill="transparent"
                                          />
                                          <circle
                                            className="text-blue-600 stroke-current"
                                            strokeWidth="6"
                                            strokeLinecap="round"
                                            cx="16"
                                            cy="16"
                                            r="12"
                                            fill="transparent"
                                            strokeDasharray={`${progress * 0.75}, 75`}
                                          />
                                        </svg>
                                        <div className="absolute inset-0 flex items-center justify-center">
                                          <span className="text-xs font-semibold text-gray-700">
                                            {Math.round(progress)}%
                                          </span>
                                        </div>
                                      </div>
                                      <div className="flex-1 min-w-0">
                                        <div className="font-medium text-gray-900 group-hover:text-blue-600">
                                          Ch. {chapter.chapterNumber}: {chapter.title}
                                        </div>
                                        <div className="text-xs text-gray-500 mt-0.5">
                                          {chapter.difficulty} • {chapter.description ? `${chapter.description.substring(0, 50)}...` : 'No description'}
                                        </div>
                                      </div>
                                    </div>
                                    <FaChevronRight className="text-gray-400 group-hover:text-blue-600 flex-shrink-0 ml-2" />
                                  </button>
                                )
                              })
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

// Chapter Viewer Component
function ChapterViewer({ chapter, progress, onBack }: { chapter: Chapter; progress: number; onBack: () => void }) {
  const [blocks, setBlocks] = useState<ContentBlock[]>(chapter.contentBlocks || [])
  const [showDoubtZone, setShowDoubtZone] = useState(false)
  const [showPracticeZone, setShowPracticeZone] = useState(false)
  const [selectedText, setSelectedText] = useState<string>('')
  const [showAIExplain, setShowAIExplain] = useState(false)
  const [aiExplanation, setAIExplanation] = useState('')
  const [rewriting, setRewriting] = useState(false)

  const editor = useEditor({
    extensions: [
      StarterKit,
      Image.configure({
        inline: true,
        allowBase64: true,
      }),
      Placeholder.configure({ placeholder: 'Click to add your notes...' }),
    ],
    content: '<p></p>',
    editable: true,
    editorProps: {
      attributes: {
        class: 'prose prose-sm max-w-none focus:outline-none min-h-[200px] px-4 py-4',
      },
    },
  })

  useEffect(() => {
    // Load chapter content blocks
    if (chapter.contentBlocks) {
      setBlocks(chapter.contentBlocks)
    }
  }, [chapter])

  const handleTextSelection = () => {
    const selection = window.getSelection()
    if (selection && selection.toString().trim()) {
      setSelectedText(selection.toString().trim())
      setShowAIExplain(true)
    }
  }

  const handleExplainLike12 = async () => {
    if (!selectedText) return
    
    setRewriting(true)
    try {
      const response = await fetch('/api/ai/explain-simple', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: selectedText,
          chapterTitle: chapter.title,
        }),
      })
      
      if (response.ok) {
        const data = await response.json()
        setAIExplanation(data.explanation || '')
      }
    } catch (error) {
      console.error('Error getting explanation:', error)
    } finally {
      setRewriting(false)
    }
  }

  const renderBlock = (block: ContentBlock) => {
    switch (block.type) {
      case 'note':
        return (
          <NoteBlock
            block={block}
            onExplain={() => {
              setSelectedText(block.content.replace(/<[^>]*>/g, ''))
              setShowAIExplain(true)
            }}
          />
        )
      case 'quiz':
        return <QuizBlock block={block} />
      case 'video':
        return <VideoBlock block={block} />
      case 'ai-summary':
        return <AISummaryBlock block={block} />
      case 'formula':
        return <FormulaBlock block={block} />
      case 'flashcard':
        return <FlashcardBlock block={block} />
      default:
        return null
    }
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="sticky top-0 bg-white border-b border-gray-200 z-10">
        <div className="max-w-4xl mx-auto px-6 py-4">
          <div className="flex items-center gap-4 mb-4">
            <button
              onClick={onBack}
              className="p-2 hover:bg-gray-100 rounded-lg transition"
            >
              <FaArrowLeft className="text-gray-600" />
            </button>
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-gray-900">
                Ch. {chapter.chapterNumber}: {chapter.title}
              </h1>
              {chapter.subjectId && (
                <p className="text-sm text-gray-500 mt-1">{chapter.subjectId.name}</p>
              )}
            </div>
            <div className="flex items-center gap-4">
              {/* Progress Tracker */}
              <div className="flex items-center gap-2">
                <div className="relative w-12 h-12">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle
                      className="text-gray-200 stroke-current"
                      strokeWidth="6"
                      cx="24"
                      cy="24"
                      r="18"
                      fill="transparent"
                    />
                    <circle
                      className="text-blue-600 stroke-current"
                      strokeWidth="6"
                      strokeLinecap="round"
                      cx="24"
                      cy="24"
                      r="18"
                      fill="transparent"
                      strokeDasharray={`${progress * 1.13}, 113`}
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-sm font-semibold text-gray-900">{Math.round(progress)}%</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex items-center gap-2 flex-wrap">
            <QuickActionButton
              icon={FaNotesMedical}
              label="Notes"
              color="bg-blue-500"
              onClick={() => editor?.commands.focus()}
            />
            <QuickActionButton
              icon={FaLightbulb}
              label="Flashcards"
              color="bg-yellow-500"
              onClick={() => {
                const flashcardBlocks = blocks.filter((b) => b.type === 'flashcard')
                if (flashcardBlocks.length > 0) {
                  // Scroll to first flashcard
                  document.getElementById(`flashcard-${flashcardBlocks[0].id}`)?.scrollIntoView({
                    behavior: 'smooth',
                    block: 'center',
                  })
                }
              }}
            />
            <QuickActionButton
              icon={FaQuestionCircle}
              label="Quiz"
              color="bg-green-500"
              onClick={() => setShowPracticeZone(true)}
            />
            <QuickActionButton
              icon={FaVideo}
              label="Video"
              color="bg-purple-500"
              onClick={() => {
                const videoBlocks = blocks.filter((b) => b.type === 'video')
                if (videoBlocks.length > 0) {
                  document.getElementById(`video-${videoBlocks[0].id}`)?.scrollIntoView({
                    behavior: 'smooth',
                    block: 'center',
                  })
                }
              }}
            />
            <QuickActionButton
              icon={FaComments}
              label="Ask Doubt"
              color="bg-orange-500"
              onClick={() => setShowDoubtZone(true)}
            />
          </div>
        </div>
      </div>

      {/* Content Area */}
      <div className="max-w-4xl mx-auto px-6 py-8">
        {/* Description */}
        {chapter.description && (
          <div
            className="prose prose-sm max-w-none mb-8 p-6 bg-gray-50 rounded-lg"
            onMouseUp={handleTextSelection}
          >
            <div dangerouslySetInnerHTML={{ __html: chapter.description }} />
          </div>
        )}

        {/* AI Explanation Tooltip */}
        <AnimatePresence>
          {showAIExplain && selectedText && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="fixed bottom-6 right-6 w-96 bg-white border border-gray-200 rounded-lg shadow-xl z-50 p-4"
            >
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                  <FaRobot className="text-blue-600" />
                  Explain Like I'm 12
                </h3>
                <button
                  onClick={() => {
                    setShowAIExplain(false)
                    setSelectedText('')
                    setAIExplanation('')
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ×
                </button>
              </div>
              {rewriting ? (
                <div className="text-center py-4">
                  <FaSpinner className="animate-spin text-blue-600 mx-auto" />
                </div>
              ) : aiExplanation ? (
                <p className="text-sm text-gray-700">{aiExplanation}</p>
              ) : (
                <button
                  onClick={handleExplainLike12}
                  className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                >
                  Generate Explanation
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Content Blocks */}
        <div className="space-y-6">
          {blocks
            .sort((a, b) => a.order - b.order)
            .map((block) => (
              <div key={block.id}>{renderBlock(block)}</div>
            ))}
        </div>

        {/* My Notes Section */}
        <div className="mt-12 border-t border-gray-200 pt-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
            <FaNotesMedical className="text-blue-600" />
            My Notes
          </h2>
          <div className="border border-gray-300 rounded-lg bg-white">
            <EditorContent editor={editor} />
          </div>
        </div>

        {/* Doubt Zone */}
        {showDoubtZone && (
          <DoubtZone
            chapterId={chapter._id}
            chapterTitle={chapter.title}
            onClose={() => setShowDoubtZone(false)}
          />
        )}

        {/* Practice Zone */}
        {showPracticeZone && (
          <PracticeZone
            chapterId={chapter._id}
            chapterTitle={chapter.title}
            onClose={() => setShowPracticeZone(false)}
          />
        )}
      </div>
    </div>
  )
}

// Quick Action Button Component
function QuickActionButton({
  icon: Icon,
  label,
  color,
  onClick,
}: {
  icon: any
  label: string
  color: string
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      className={`${color} text-white px-4 py-2 rounded-lg hover:opacity-90 transition flex items-center gap-2 text-sm font-medium`}
    >
      <Icon />
      {label}
    </button>
  )
}

// Block Components (Read-only for students)
function NoteBlock({ block, onExplain }: { block: ContentBlock; onExplain: () => void }) {
  return (
    <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <FaNotesMedical className="text-blue-600" />
          <span className="font-semibold text-blue-900">Study Notes</span>
        </div>
        <button
          onClick={onExplain}
          className="text-xs text-blue-600 hover:text-blue-800 flex items-center gap-1"
        >
          <FaRobot className="text-xs" />
          Explain
        </button>
      </div>
      <div
        className="prose prose-sm max-w-none"
        dangerouslySetInnerHTML={{ __html: block.content }}
      />
    </div>
  )
}

function QuizBlock({ block }: { block: ContentBlock }) {
  const questions = block.data?.questions || []
  return (
    <div className="bg-green-50 border border-green-200 rounded-lg p-6">
      <div className="flex items-center gap-2 mb-4">
        <FaQuestionCircle className="text-green-600" />
        <span className="font-semibold text-green-900">Practice Quiz</span>
      </div>
      {questions.length > 0 ? (
        <div className="space-y-4">
          {questions.map((q: any, idx: number) => (
            <div key={idx} className="bg-white p-4 rounded-lg">
              <p className="font-medium text-gray-900 mb-2">{q.question}</p>
              {q.options && (
                <div className="space-y-2">
                  {q.options.map((opt: string, optIdx: number) => (
                    <div
                      key={optIdx}
                      className={`p-2 rounded ${
                        optIdx === q.correctAnswer
                          ? 'bg-green-100 border border-green-300'
                          : 'bg-gray-50'
                      }`}
                    >
                      {opt}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <p className="text-gray-500">No questions available</p>
      )}
    </div>
  )
}

function VideoBlock({ block }: { block: ContentBlock }) {
  const videoUrl = block.data?.videoUrl || ''
  return (
    <div id={`video-${block.id}`} className="bg-purple-50 border border-purple-200 rounded-lg p-6">
      <div className="flex items-center gap-2 mb-4">
        <FaVideo className="text-purple-600" />
        <span className="font-semibold text-purple-900">Concept Video</span>
      </div>
      {videoUrl ? (
        <div className="aspect-video bg-gray-900 rounded-lg overflow-hidden">
          <iframe
            src={videoUrl}
            className="w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      ) : (
        <p className="text-gray-500">Video URL not available</p>
      )}
    </div>
  )
}

function AISummaryBlock({ block }: { block: ContentBlock }) {
  return (
    <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-6">
      <div className="flex items-center gap-2 mb-4">
        <FaRobot className="text-indigo-600" />
        <span className="font-semibold text-indigo-900">AI Summary</span>
      </div>
      <div
        className="prose prose-sm max-w-none"
        dangerouslySetInnerHTML={{ __html: block.content || block.data?.summary || '' }}
      />
    </div>
  )
}

function FormulaBlock({ block }: { block: ContentBlock }) {
  const [isExpanded, setIsExpanded] = useState(false)
  const formulas = block.data?.formulas || []
  
  return (
    <div className="bg-orange-50 border border-orange-200 rounded-lg p-6">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between mb-4"
      >
        <div className="flex items-center gap-2">
          <FaCalculator className="text-orange-600" />
          <span className="font-semibold text-orange-900">Key Formulas</span>
        </div>
        {isExpanded ? (
          <FaChevronDown className="text-orange-600" />
        ) : (
          <FaChevronRight className="text-orange-600" />
        )}
      </button>
      {isExpanded && (
        <div className="space-y-3">
          {formulas.length > 0 ? (
            formulas.map((formula: string, idx: number) => (
              <div key={idx} className="bg-white p-4 rounded-lg font-mono text-sm">
                {formula}
              </div>
            ))
          ) : (
            <p className="text-gray-500">No formulas available</p>
          )}
        </div>
      )}
    </div>
  )
}

function FlashcardBlock({ block }: { block: ContentBlock }) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isFlipped, setIsFlipped] = useState(false)
  const flashcards = block.data?.flashcards || []
  
  if (flashcards.length === 0) return null
  
  const currentCard = flashcards[currentIndex]
  
  return (
    <div id={`flashcard-${block.id}`} className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <FaLightbulb className="text-yellow-600" />
          <span className="font-semibold text-yellow-900">Flashcards</span>
        </div>
        <span className="text-sm text-gray-500">
          {currentIndex + 1} / {flashcards.length}
        </span>
      </div>
      <div className="bg-white rounded-lg p-6 min-h-[200px] flex items-center justify-center">
        {currentCard && (
          <div className="text-center w-full">
            <p className="text-lg font-semibold text-gray-900 mb-4">
              {isFlipped ? currentCard.answer : currentCard.question}
            </p>
            <button
              onClick={() => setIsFlipped(!isFlipped)}
              className="text-blue-600 hover:text-blue-800 text-sm"
            >
              {isFlipped ? 'Show Question' : 'Show Answer'}
            </button>
          </div>
        )}
      </div>
      <div className="flex items-center justify-between mt-4">
        <button
          onClick={() => {
            setCurrentIndex(Math.max(0, currentIndex - 1))
            setIsFlipped(false)
          }}
          disabled={currentIndex === 0}
          className="px-4 py-2 bg-white border border-gray-300 rounded-lg disabled:opacity-50"
        >
          Previous
        </button>
        <button
          onClick={() => {
            setCurrentIndex(Math.min(flashcards.length - 1, currentIndex + 1))
            setIsFlipped(false)
          }}
          disabled={currentIndex === flashcards.length - 1}
          className="px-4 py-2 bg-white border border-gray-300 rounded-lg disabled:opacity-50"
        >
          Next
        </button>
      </div>
    </div>
  )
}

// Doubt Zone Component
function DoubtZone({
  chapterId,
  chapterTitle,
  onClose,
}: {
  chapterId: string
  chapterTitle: string
  onClose: () => void
}) {
  const [question, setQuestion] = useState('')
  const [answer, setAnswer] = useState('')
  const [loading, setLoading] = useState(false)
  
  const handleSubmit = async () => {
    if (!question.trim()) return
    
    setLoading(true)
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: question,
          context: `Chapter: ${chapterTitle}`,
        }),
      })
      
      if (response.ok) {
        const reader = response.body?.getReader()
        const decoder = new TextDecoder()
        let fullAnswer = ''
        
        while (reader) {
          const { done, value } = await reader.read()
          if (done) break
          
          const chunk = decoder.decode(value)
          const lines = chunk.split('\n')
          
          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const data = line.slice(6)
              if (data === '[DONE]') continue
              try {
                const parsed = JSON.parse(data)
                if (parsed.content) {
                  fullAnswer += parsed.content
                  setAnswer(fullAnswer)
                }
              } catch (e) {
                // Skip invalid JSON
              }
            }
          }
        }
      }
    } catch (error) {
      console.error('Error asking question:', error)
    } finally {
      setLoading(false)
    }
  }
  
  return (
    <div className="mt-8 bg-orange-50 border border-orange-200 rounded-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-orange-900 flex items-center gap-2">
          <FaComments className="text-orange-600" />
          Doubt Zone
        </h3>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
          ×
        </button>
      </div>
      <div className="space-y-4">
        <textarea
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask your doubt about this chapter..."
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 min-h-[100px]"
        />
        <button
          onClick={handleSubmit}
          disabled={loading || !question.trim()}
          className="px-6 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 disabled:opacity-50 transition"
        >
          {loading ? 'Asking AI...' : 'Ask AI'}
        </button>
        {answer && (
          <div className="mt-4 p-4 bg-white rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <FaRobot className="text-blue-600" />
              <span className="font-semibold text-gray-900">AI Answer</span>
            </div>
            <p className="text-gray-700 whitespace-pre-wrap">{answer}</p>
          </div>
        )}
      </div>
    </div>
  )
}

// Practice Zone Component
function PracticeZone({
  chapterId,
  chapterTitle,
  onClose,
}: {
  chapterId: string
  chapterTitle: string
  onClose: () => void
}) {
  const [questions, setQuestions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  
  useEffect(() => {
    fetchQuestions()
  }, [chapterId])
  
  const fetchQuestions = async () => {
    setLoading(true)
    try {
      const response = await fetch(`/api/questions?chapterId=${chapterId}&limit=5`)
      if (response.ok) {
        const data = await response.json()
        setQuestions(data.questions || [])
      }
    } catch (error) {
      console.error('Error fetching questions:', error)
    } finally {
      setLoading(false)
    }
  }
  
  return (
    <div className="mt-8 bg-green-50 border border-green-200 rounded-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-green-900 flex items-center gap-2">
          <FaQuestionCircle className="text-green-600" />
          Practice Zone
        </h3>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
          ×
        </button>
      </div>
      {loading ? (
        <div className="text-center py-8">
          <FaSpinner className="animate-spin text-green-600 mx-auto" />
        </div>
      ) : questions.length === 0 ? (
        <p className="text-gray-500">No practice questions available for this chapter</p>
      ) : (
        <div className="space-y-4">
          {questions.map((q, idx) => (
            <div key={q._id} className="bg-white p-4 rounded-lg">
              <p className="font-medium text-gray-900 mb-2">
                Q{idx + 1}: {q.questionText}
              </p>
              <div className="text-sm text-gray-500">
                Type: {q.type} • Marks: {q.marks} • Difficulty: {q.difficulty}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
