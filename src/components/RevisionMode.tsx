import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Placeholder from '@tiptap/extension-placeholder'
import {
  FaBrain,
  FaStickyNote,
  FaQuestionCircle,
  FaChevronLeft,
  FaChevronRight,
  FaRobot,
  FaLightbulb,
  FaBook,
  FaSpinner,
  FaShare,
  FaEye,
  FaEyeSlash,
  FaArrowRight,
} from 'react-icons/fa'
import { Question } from '../types/question'

interface Flashcard {
  id: string
  question: string
  answer: string
  chapterId: string
  chapterTitle: string
  subjectId: string
  subjectName: string
  mnemonic?: string
  lastReviewed?: Date
  masteryLevel?: number // 0-100
}

interface QuickNote {
  id: string
  title: string
  content: string
  chapterId: string
  chapterTitle: string
  subjectId: string
  subjectName: string
  updatedAt: Date
}

interface ImportantQuestion {
  _id: string
  questionText: string
  type: 'mcq' | 'subjective' | 'numeric'
  difficulty: 'easy' | 'medium' | 'hard'
  marks: number
  chapterId: string
  chapterTitle: string
  subjectId: string
  subjectName: string
  solution?: string
  marksWeightage?: number
}

export default function RevisionMode() {
  const [activeTab, setActiveTab] = useState<'flashcards' | 'notes' | 'questions'>('flashcards')
  const [flashcards, setFlashcards] = useState<Flashcard[]>([])
  const [quickNotes, setQuickNotes] = useState<QuickNote[]>([])
  const [importantQuestions, setImportantQuestions] = useState<ImportantQuestion[]>([])
  const [loading, setLoading] = useState(true)
  const [studentProfile, setStudentProfile] = useState<any>(null)
  const [generatingTop10, setGeneratingTop10] = useState(false)

  useEffect(() => {
    fetchStudentProfile()
  }, [])

  useEffect(() => {
    if (studentProfile) {
      fetchRevisionData()
    }
  }, [activeTab, studentProfile])

  const fetchStudentProfile = async () => {
    try {
      const userData = localStorage.getItem('user')
      if (!userData) return

      const user = JSON.parse(userData)
      const userId = user._id || user.id

      const response = await fetch(`/api/student-profile/${userId}`)
      if (response.ok) {
        const data = await response.json()
        if (data.success && data.profile) {
          setStudentProfile(data.profile)
        }
      }
    } catch (error) {
      console.error('Error fetching profile:', error)
    }
  }

  const fetchRevisionData = async () => {
    setLoading(true)
    try {
      const userData = localStorage.getItem('user')
      if (!userData || !studentProfile) return

      const user = JSON.parse(userData)
      const userId = user._id || user.id

      if (activeTab === 'flashcards') {
        await fetchFlashcards(userId)
      } else if (activeTab === 'notes') {
        await fetchQuickNotes(userId)
      } else if (activeTab === 'questions') {
        await fetchImportantQuestions(userId)
      }
    } catch (error) {
      console.error('Error fetching revision data:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchFlashcards = async (userId: string) => {
    try {
      // Fetch flashcards from all chapters in student's subjects
      const subjects = studentProfile.subjects?.map((s: any) => s._id || s).join(',') || ''
      const response = await fetch(`/api/revision/flashcards?userId=${userId}&subjects=${subjects}`)
      if (response.ok) {
        const data = await response.json()
        setFlashcards(data.flashcards || [])
      } else {
        // Fallback: fetch from chapters
        const fallbackResponse = await fetch(`/api/chapters?class=${studentProfile.class}`)
        if (fallbackResponse.ok) {
          const chaptersData = await fallbackResponse.json()
          const allFlashcards: Flashcard[] = []
          
          chaptersData.chapters?.forEach((chapter: any) => {
            chapter.contentBlocks?.forEach((block: any) => {
              if (block.type === 'flashcard' && block.data) {
                if (block.data.flashcards && Array.isArray(block.data.flashcards)) {
                  block.data.flashcards.forEach((fc: any, idx: number) => {
                    allFlashcards.push({
                      id: `${block.id}-${idx}`,
                      question: fc.question || '',
                      answer: fc.answer || '',
                      chapterId: chapter._id,
                      chapterTitle: chapter.title,
                      subjectId: chapter.subjectId._id || chapter.subjectId,
                      subjectName: chapter.subjectId.name || 'Subject',
                      mnemonic: fc.mnemonic,
                    })
                  })
                } else if (block.data.question && block.data.answer) {
                  // Single flashcard format
                  allFlashcards.push({
                    id: block.id,
                    question: block.data.question,
                    answer: block.data.answer,
                    chapterId: chapter._id,
                    chapterTitle: chapter.title,
                    subjectId: chapter.subjectId._id || chapter.subjectId,
                    subjectName: chapter.subjectId.name || 'Subject',
                    mnemonic: block.data.mnemonic,
                  })
                }
              }
            })
          })
          
          setFlashcards(allFlashcards)
        }
      }
    } catch (error) {
      console.error('Error fetching flashcards:', error)
    }
  }

  const fetchQuickNotes = async (userId: string) => {
    try {
      // Fetch quick notes from chapters (AI summaries)
      const response = await fetch(`/api/chapters?class=${studentProfile.class}`)
      if (response.ok) {
        const data = await response.json()
        const notes: QuickNote[] = []
        
        data.chapters?.forEach((chapter: any) => {
          chapter.contentBlocks?.forEach((block: any) => {
            if (block.type === 'ai-summary' || block.type === 'note') {
              notes.push({
                id: block.id,
                title: chapter.title,
                content: block.content || block.data?.summary || '',
                chapterId: chapter._id,
                chapterTitle: chapter.title,
                subjectId: chapter.subjectId._id || chapter.subjectId,
                subjectName: chapter.subjectId.name || 'Subject',
                updatedAt: new Date(chapter.updatedAt || chapter.createdAt),
              })
            }
          })
        })
        
        setQuickNotes(notes)
      }
    } catch (error) {
      console.error('Error fetching quick notes:', error)
    }
  }

  const fetchImportantQuestions = async (userId: string) => {
    try {
      // Fetch important questions (high marks weightage, frequently asked)
      const response = await fetch(`/api/questions?class=${studentProfile.class}&important=true`)
      if (response.ok) {
        const data = await response.json()
        setImportantQuestions(data.questions || [])
      } else {
        // Fallback: fetch based on marks weightage
        const fallbackResponse = await fetch(`/api/questions?class=${studentProfile.class}&sort=marks&limit=50`)
        if (fallbackResponse.ok) {
          const data = await fallbackResponse.json()
          setImportantQuestions(data.questions || [])
        }
      }
    } catch (error) {
      console.error('Error fetching important questions:', error)
    }
  }

  const generateTop10Questions = async () => {
    setGeneratingTop10(true)
    try {
      const userData = localStorage.getItem('user')
      if (!userData || !studentProfile) return

      const user = JSON.parse(userData)
      const userId = user._id || user.id

      const response = await fetch('/api/ai/generate-top-questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          class: studentProfile.class,
          board: studentProfile.board,
          examDate: studentProfile.examDate,
          subjects: studentProfile.subjects?.map((s: any) => s._id || s),
        }),
      })

      if (response.ok) {
        const data = await response.json()
        setImportantQuestions(data.questions || [])
      }
    } catch (error) {
      console.error('Error generating top 10 questions:', error)
    } finally {
      setGeneratingTop10(false)
    }
  }

  const generateMnemonic = async (flashcard: Flashcard) => {
    try {
      const response = await fetch('/api/ai/generate-mnemonic', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: flashcard.question,
          answer: flashcard.answer,
          chapter: flashcard.chapterTitle,
        }),
      })

      if (response.ok) {
        const data = await response.json()
        // Update flashcard with mnemonic
        setFlashcards((prev) =>
          prev.map((fc) =>
            fc.id === flashcard.id ? { ...fc, mnemonic: data.mnemonic } : fc
          )
        )
      }
    } catch (error) {
      console.error('Error generating mnemonic:', error)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Revision Mode</h2>
            <p className="text-gray-600 mt-1">Turbo Week Mode - Accelerate your exam preparation</p>
          </div>
          {activeTab === 'questions' && (
            <button
              type="button"
              onClick={generateTop10Questions}
              disabled={generatingTop10}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition flex items-center gap-2 disabled:opacity-50"
            >
              {generatingTop10 ? (
                <>
                  <FaSpinner className="animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <FaRobot />
                  AI: Top 10 Questions
                </>
              )}
            </button>
          )}
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-2 border-b border-gray-200">
          <button
            type="button"
            onClick={() => setActiveTab('flashcards')}
            className={`px-6 py-3 font-semibold transition border-b-2 ${
              activeTab === 'flashcards'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <FaBrain className="inline mr-2" />
            Flashcards
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('notes')}
            className={`px-6 py-3 font-semibold transition border-b-2 ${
              activeTab === 'notes'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <FaStickyNote className="inline mr-2" />
            Quick Notes
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('questions')}
            className={`px-6 py-3 font-semibold transition border-b-2 ${
              activeTab === 'questions'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <FaQuestionCircle className="inline mr-2" />
            Important Questions
          </button>
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex items-center justify-center min-h-[400px]">
          <FaSpinner className="animate-spin text-4xl text-blue-600" />
        </div>
      ) : (
        <>
          {activeTab === 'flashcards' && (
            <FlashcardsView flashcards={flashcards} onGenerateMnemonic={generateMnemonic} />
          )}
          {activeTab === 'notes' && <QuickNotesView notes={quickNotes} />}
          {activeTab === 'questions' && <ImportantQuestionsView questions={importantQuestions} />}
        </>
      )}
    </div>
  )
}

// Flashcards View Component
function FlashcardsView({
  flashcards,
  onGenerateMnemonic,
}: {
  flashcards: Flashcard[]
  onGenerateMnemonic: (flashcard: Flashcard) => void
}) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isFlipped, setIsFlipped] = useState(false)
  const [flippedCards, setFlippedCards] = useState<Set<number>>(new Set())

  const currentCard = flashcards[currentIndex]

  const handleNext = () => {
    setIsFlipped(false)
    setCurrentIndex((prev) => (prev + 1) % flashcards.length)
  }

  const handlePrevious = () => {
    setIsFlipped(false)
    setCurrentIndex((prev) => (prev - 1 + flashcards.length) % flashcards.length)
  }

  const handleFlip = () => {
    setIsFlipped(!isFlipped)
    setFlippedCards((prev) => new Set([...prev, currentIndex]))
  }

  const navigateToChapter = (chapterId: string) => {
    // Navigate to My Subjects with chapter opened
    window.location.href = `/dashboard?section=subjects&chapter=${chapterId}`
  }

  if (flashcards.length === 0) {
    return (
      <div className="bg-white border border-gray-200 rounded-lg p-12 text-center">
        <FaBrain className="text-gray-400 text-5xl mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-gray-900 mb-2">No Flashcards Available</h3>
        <p className="text-gray-600">Flashcards will appear here once chapters are created with flashcard content.</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Flashcard Card */}
      <div className="bg-white border border-gray-200 rounded-lg p-8">
        <div className="max-w-2xl mx-auto">
          {/* Card Counter */}
          <div className="text-center mb-4 text-sm text-gray-500">
            Card {currentIndex + 1} of {flashcards.length}
          </div>

          {/* Flip Card */}
          <motion.div
            className="perspective-1000"
            style={{ perspective: '1000px' }}
            onClick={handleFlip}
            onHoverStart={() => setIsFlipped(true)}
            onHoverEnd={() => setIsFlipped(false)}
          >
            <motion.div
              className="relative w-full h-96 cursor-pointer"
              animate={{ rotateY: isFlipped ? 180 : 0 }}
              transition={{ duration: 0.6 }}
              style={{ transformStyle: 'preserve-3d' }}
            >
              {/* Front Side */}
              <div
                className="absolute inset-0 w-full h-full bg-gradient-to-br from-blue-50 to-indigo-100 border-2 border-blue-200 rounded-lg p-8 flex items-center justify-center backface-hidden"
                style={{ backfaceVisibility: 'hidden' }}
              >
                <div className="text-center w-full">
                  <div className="mb-4">
                    <span className="text-xs font-semibold text-blue-600 bg-blue-100 px-3 py-1 rounded-full">
                      {currentCard.subjectName}
                    </span>
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-4">{currentCard.question}</h3>
                  <p className="text-sm text-gray-500">Click or hover to flip</p>
                </div>
              </div>

              {/* Back Side */}
              <div
                className="absolute inset-0 w-full h-full bg-gradient-to-br from-green-50 to-emerald-100 border-2 border-green-200 rounded-lg p-8 flex items-center justify-center backface-hidden"
                style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
              >
                <div className="text-center w-full">
                  <div className="mb-4">
                    <span className="text-xs font-semibold text-green-600 bg-green-100 px-3 py-1 rounded-full">
                      Answer
                    </span>
                  </div>
                  <div
                    className="text-lg text-gray-800 mb-4 prose prose-sm max-w-none"
                    dangerouslySetInnerHTML={{ __html: currentCard.answer }}
                  />
                  {currentCard.mnemonic && (
                    <div className="mt-4 p-3 bg-yellow-100 border border-yellow-300 rounded-lg">
                      <div className="flex items-start gap-2">
                        <FaLightbulb className="text-yellow-600 mt-0.5" />
                        <div className="text-left">
                          <p className="text-xs font-semibold text-yellow-900 mb-1">Memory Aid</p>
                          <p className="text-sm text-yellow-800">{currentCard.mnemonic}</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>

          {/* Navigation */}
          <div className="flex items-center justify-between mt-8">
            <button
              type="button"
              onClick={handlePrevious}
              disabled={flashcards.length === 0}
              className="p-3 bg-gray-100 rounded-lg hover:bg-gray-200 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <FaChevronLeft />
            </button>

            <div className="flex items-center gap-4">
              {!currentCard.mnemonic && (
                <button
                  type="button"
                  onClick={() => onGenerateMnemonic(currentCard)}
                  className="px-4 py-2 bg-yellow-100 text-yellow-700 rounded-lg hover:bg-yellow-200 transition flex items-center gap-2 text-sm"
                >
                  <FaRobot />
                  Generate Mnemonic
                </button>
              )}
              <button
                type="button"
                onClick={() => navigateToChapter(currentCard.chapterId)}
                className="px-4 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition flex items-center gap-2 text-sm"
              >
                <FaBook />
                View Chapter
              </button>
            </div>

            <button
              type="button"
              onClick={handleNext}
              disabled={flashcards.length === 0}
              className="p-3 bg-gray-100 rounded-lg hover:bg-gray-200 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <FaChevronRight />
            </button>
          </div>
        </div>
      </div>

      {/* Chapter Link */}
      {currentCard && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">
                From: <span className="font-semibold text-gray-900">{currentCard.chapterTitle}</span> •{' '}
                {currentCard.subjectName}
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigateToChapter(currentCard.chapterId)}
              className="text-blue-600 hover:text-blue-800 text-sm flex items-center gap-1"
            >
              Open Chapter <FaArrowRight />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

// Quick Notes View Component
function QuickNotesView({ notes }: { notes: QuickNote[] }) {
  if (notes.length === 0) {
    return (
      <div className="bg-white border border-gray-200 rounded-lg p-12 text-center">
        <FaStickyNote className="text-gray-400 text-5xl mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-gray-900 mb-2">No Quick Notes Available</h3>
        <p className="text-gray-600">Quick notes will appear here from chapter summaries and AI-generated content.</p>
      </div>
    )
  }

  return (
    <div className="grid md:grid-cols-2 gap-6">
      {notes.map((note) => (
        <QuickNoteCard key={note.id} note={note} />
      ))}
    </div>
  )
}

function QuickNoteCard({ note }: { note: QuickNote }) {
  const [expanded, setExpanded] = useState(false)
  const navigateToChapter = (chapterId: string) => {
    window.location.href = `/dashboard?section=subjects&chapter=${chapterId}`
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-lg transition"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="text-lg font-bold text-gray-900 mb-2">{note.title}</h3>
          <p className="text-sm text-gray-500">
            {note.subjectName} • Updated {new Date(note.updatedAt).toLocaleDateString()}
          </p>
        </div>
      </div>

      <div className="mb-4">
        <div
          className={`prose prose-sm max-w-none ${expanded ? '' : 'line-clamp-4'}`}
          dangerouslySetInnerHTML={{ __html: note.content }}
        />
      </div>

      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setExpanded(!expanded)}
          className="text-blue-600 hover:text-blue-800 text-sm flex items-center gap-1"
        >
          {expanded ? (
            <>
              <FaEyeSlash />
              Show Less
            </>
          ) : (
            <>
              <FaEye />
              Show More
            </>
          )}
        </button>
        <button
          type="button"
          onClick={() => navigateToChapter(note.chapterId)}
          className="text-blue-600 hover:text-blue-800 text-sm flex items-center gap-1"
        >
          Open Chapter <FaArrowRight />
        </button>
      </div>
    </motion.div>
  )
}

// Important Questions View Component
function ImportantQuestionsView({ questions }: { questions: ImportantQuestion[] }) {
  if (questions.length === 0) {
    return (
      <div className="bg-white border border-gray-200 rounded-lg p-12 text-center">
        <FaQuestionCircle className="text-gray-400 text-5xl mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-gray-900 mb-2">No Important Questions Available</h3>
        <p className="text-gray-600 mb-4">
          Click "AI: Top 10 Questions" to generate exam-focused questions based on your syllabus.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {questions.map((question, index) => (
        <QuestionCard key={question._id} question={question} index={index} />
      ))}
    </div>
  )
}

function QuestionCard({ question, index }: { question: ImportantQuestion; index: number }) {
  const [expanded, setExpanded] = useState(false)
  const navigateToChapter = (chapterId: string) => {
    window.location.href = `/dashboard?section=subjects&chapter=${chapterId}`
  }

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy':
        return 'bg-green-100 text-green-700'
      case 'medium':
        return 'bg-yellow-100 text-yellow-700'
      case 'hard':
        return 'bg-red-100 text-red-700'
      default:
        return 'bg-gray-100 text-gray-700'
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-lg transition"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-lg font-bold text-blue-600">Q{index + 1}</span>
            <span className={`px-2 py-1 rounded text-xs font-semibold ${getDifficultyColor(question.difficulty)}`}>
              {question.difficulty}
            </span>
            <span className="text-sm text-gray-500">{question.marks} marks</span>
            {question.marksWeightage && (
              <span className="text-xs text-gray-400">({question.marksWeightage}% weight)</span>
            )}
          </div>
          <div
            className="prose prose-sm max-w-none mb-2"
            dangerouslySetInnerHTML={{ __html: question.questionText }}
          />
          <p className="text-sm text-gray-500">
            {question.chapterTitle} • {question.subjectName}
          </p>
        </div>
      </div>

      {expanded && question.solution && (
        <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <h4 className="font-semibold text-blue-900 mb-2">Solution:</h4>
          <div className="prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: question.solution }} />
        </div>
      )}

      <div className="flex items-center justify-between mt-4">
        {question.solution && (
          <button
            type="button"
            onClick={() => setExpanded(!expanded)}
            className="text-blue-600 hover:text-blue-800 text-sm flex items-center gap-1"
          >
            {expanded ? (
              <>
                <FaEyeSlash />
                Hide Solution
              </>
            ) : (
              <>
                <FaEye />
                Show Solution
              </>
            )}
          </button>
        )}
        <button
          type="button"
          onClick={() => navigateToChapter(question.chapterId)}
          className="text-blue-600 hover:text-blue-800 text-sm flex items-center gap-1"
        >
          Open Chapter <FaArrowRight />
        </button>
      </div>
    </motion.div>
  )
}

