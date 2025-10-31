import { useState, useEffect, useRef } from 'react'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Placeholder from '@tiptap/extension-placeholder'
import Image from '@tiptap/extension-image'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FaBold,
  FaItalic,
  FaListUl,
  FaListOl,
  FaQuoteLeft,
  FaCode,
  FaHeading,
  FaPlus,
  FaTimes,
  FaBookOpen,
  FaQuestionCircle,
  FaVideo,
  FaRobot,
  FaCalculator,
  FaLightbulb,
  FaArrowLeft,
  FaSave,
  FaBolt,
  FaTag,
  FaImage,
} from 'react-icons/fa'

interface Chapter {
  _id: string
  chapterNumber: number
  title: string
  difficulty: string
  marksWeightage?: number
  questionTypes?: string[]
  cbseTopics?: string[]
  description?: string
  contentBlocks?: ContentBlock[]
  subjectId?: {
    _id: string
    name: string
    class: number
  }
}

interface ContentBlock {
  id: string
  type: 'note' | 'quiz' | 'video' | 'ai-summary' | 'formula' | 'flashcard'
  content: string
  data?: any
  order: number
}

interface ContentEditorProps {
  chapter: Chapter | null
  onBack: () => void
  onSave: () => void
}

const blockTypes = [
  { type: 'note', label: 'Note', icon: FaBookOpen, description: 'Add study notes', color: 'bg-blue-50 border-blue-200' },
  { type: 'quiz', label: 'Quiz', icon: FaQuestionCircle, description: 'Create practice quiz', color: 'bg-green-50 border-green-200' },
  { type: 'video', label: 'Video', icon: FaVideo, description: 'Add video content', color: 'bg-purple-50 border-purple-200' },
  { type: 'ai-summary', label: 'AI Summary', icon: FaRobot, description: 'Generate AI summary', color: 'bg-indigo-50 border-indigo-200' },
  { type: 'formula', label: 'Formula', icon: FaCalculator, description: 'Add formula block', color: 'bg-orange-50 border-orange-200' },
  { type: 'flashcard', label: 'Flashcard', icon: FaLightbulb, description: 'Add flashcard', color: 'bg-yellow-50 border-yellow-200' },
]

export default function ContentEditor({ chapter, onBack, onSave }: ContentEditorProps) {
  const [blocks, setBlocks] = useState<ContentBlock[]>(chapter?.contentBlocks || [])
  const [showCommandPalette, setShowCommandPalette] = useState(false)
  const [commandPalettePosition, setCommandPalettePosition] = useState({ top: 0, left: 0 })
  const [showAIAssistant, setShowAIAssistant] = useState(false)
  const [aiSuggestions, setAISuggestions] = useState<string[]>([])
  const [generating, setGenerating] = useState(false)
  const [syllabusTags, setSyllabusTags] = useState({
    class: chapter?.subjectId?.class || 10,
    subject: chapter?.subjectId?.name || '',
    marksWeightage: chapter?.marksWeightage || 0,
    questionTypes: chapter?.questionTypes || [],
    cbseTopics: chapter?.cbseTopics || [],
  })
  const commandPaletteRef = useRef<HTMLDivElement>(null)
  const aiAssistantRef = useRef<HTMLDivElement>(null)

  // Main editor for chapter description
  const mainEditor = useEditor({
    extensions: [
      StarterKit,
      Image.configure({
        inline: true,
        allowBase64: true,
      }),
      Placeholder.configure({ placeholder: 'Start typing or type "/" to insert blocks...' })
    ],
    content: chapter?.description || '<p></p>',
    editorProps: {
      attributes: {
        class: 'prose prose-sm max-w-none focus:outline-none min-h-[100px] px-4 py-4',
      },
      handleDrop: (view, event, slice, moved) => {
        if (!moved && event.dataTransfer && event.dataTransfer.files && event.dataTransfer.files[0]) {
          const file = event.dataTransfer.files[0]
          if (file.type.startsWith('image/')) {
            handleImageUpload(file, mainEditor)
            return true
          }
        }
        return false
      },
      handlePaste: (view, event, slice) => {
        const items = Array.from(event.clipboardData?.items || [])
        for (const item of items) {
          if (item.type.startsWith('image/')) {
            const file = item.getAsFile()
            if (file) {
              handleImageUpload(file, mainEditor)
              return true
            }
          }
        }
        return false
      },
    },
    onUpdate: ({ editor }) => {
      // Auto-save description
      console.log('Description updated:', editor.getHTML())
    },
    onKeyDown: ({ event }) => {
      if (event.key === '/') {
        event.preventDefault()
        const selection = window.getSelection()
        if (selection && selection.rangeCount > 0) {
          const range = selection.getRangeAt(0)
          const rect = range.getBoundingClientRect()
          setCommandPalettePosition({
            top: rect.bottom + window.scrollY + 8,
            left: rect.left + window.scrollX,
          })
          setShowCommandPalette(true)
        }
      }
    },
  })

  const handleImageUpload = async (file: File, editor: any) => {
    if (!file.type.startsWith('image/')) return
    
    try {
      // Convert to base64 data URL
      const reader = new FileReader()
      reader.onload = () => {
        const dataUrl = reader.result as string
        if (editor) {
          editor.chain().focus().setImage({ src: dataUrl }).run()
        }
      }
      reader.readAsDataURL(file)
    } catch (error) {
      console.error('Error uploading image:', error)
      alert('Failed to upload image')
    }
  }

  // Close command palette when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (commandPaletteRef.current && !commandPaletteRef.current.contains(event.target as Node)) {
        setShowCommandPalette(false)
      }
      if (aiAssistantRef.current && !aiAssistantRef.current.contains(event.target as Node)) {
        setShowAIAssistant(false)
      }
    }

    if (showCommandPalette || showAIAssistant) {
      document.addEventListener('mousedown', handleClickOutside)
      return () => document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [showCommandPalette, showAIAssistant])

  // Fetch full chapter data when chapter prop changes
  useEffect(() => {
    const fetchChapterData = async () => {
      if (chapter?._id) {
        try {
          const response = await fetch(`/api/chapters/${chapter._id}`)
          if (response.ok) {
            const fullChapter = await response.json()
            setBlocks(fullChapter.contentBlocks || [])
            setSyllabusTags({
              class: fullChapter.subjectId?.class || 10,
              subject: fullChapter.subjectId?.name || '',
              marksWeightage: fullChapter.marksWeightage || 0,
              questionTypes: fullChapter.questionTypes || [],
              cbseTopics: fullChapter.cbseTopics || [],
            })
            if (mainEditor) {
              mainEditor.commands.setContent(fullChapter.description || '')
            }
          }
        } catch (error) {
          console.error('Error fetching chapter data:', error)
          // Fallback to chapter prop data
          if (chapter) {
            setBlocks(chapter.contentBlocks || [])
            setSyllabusTags({
              class: chapter.subjectId?.class || 10,
              subject: chapter.subjectId?.name || '',
              marksWeightage: chapter.marksWeightage || 0,
              questionTypes: chapter.questionTypes || [],
              cbseTopics: chapter.cbseTopics || [],
            })
            if (mainEditor) {
              mainEditor.commands.setContent(chapter.description || '')
            }
          }
        }
      } else if (chapter === null) {
        // Reset for new chapter
        setBlocks([])
        setSyllabusTags({
          class: 10,
          subject: '',
          marksWeightage: 0,
          questionTypes: [],
          cbseTopics: [],
        })
        if (mainEditor) {
          mainEditor.commands.setContent('<p></p>')
        }
      }
    }

    fetchChapterData()
  }, [chapter?._id, mainEditor]) // Include mainEditor in dependencies

  // Fetch AI suggestions on mount
  useEffect(() => {
    if (chapter) {
      generateAISuggestions()
    }
  }, [chapter])

  const generateAISuggestions = async () => {
    if (!chapter) return
    
    setGenerating(true)
    try {
      const response = await fetch('/api/ai/generate-content-suggestions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chapterTitle: chapter.title,
          difficulty: chapter.difficulty,
          marksWeightage: chapter.marksWeightage,
          questionTypes: chapter.questionTypes,
        }),
      })
      
      if (response.ok) {
        const data = await response.json()
        setAISuggestions(data.suggestions || [])
      }
    } catch (error) {
      console.error('Error generating AI suggestions:', error)
      // Fallback suggestions
      setAISuggestions([
        'Generate a 200-word summary for this chapter',
        'Create a list of key formulas',
        'Generate 5 sample questions',
        'Create flashcards for important concepts',
      ])
    } finally {
      setGenerating(false)
    }
  }

  const handleAISuggestion = async (suggestion: string) => {
    setGenerating(true)
    try {
      const response = await fetch('/api/ai/generate-content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chapterTitle: chapter?.title,
          suggestion,
          existingBlocks: blocks,
        }),
      })

      if (response.ok) {
        const data = await response.json()
        // Add generated content as new blocks
        if (data.content) {
          addBlockFromAI(data.content)
        }
      }
    } catch (error) {
      console.error('Error generating content:', error)
      alert('Failed to generate content. Please try again.')
    } finally {
      setGenerating(false)
      setShowAIAssistant(false)
    }
  }

  const addBlockFromAI = (content: any) => {
    const newBlock: ContentBlock = {
      id: Date.now().toString(),
      type: content.type || 'note',
      content: content.content || '',
      data: content.data || {},
      order: blocks.length,
    }
    setBlocks([...blocks, newBlock])
  }

  const addBlock = (type: ContentBlock['type']) => {
    const newBlock: ContentBlock = {
      id: Date.now().toString(),
      type,
      content: '',
      data: type === 'video' ? { videoUrl: '' } : type === 'quiz' ? { questions: [] } : {},
      order: blocks.length,
    }
    setBlocks([...blocks, newBlock])
    setShowCommandPalette(false)
  }

  const updateBlock = (blockId: string, updates: Partial<ContentBlock>) => {
    setBlocks(blocks.map(block => block.id === blockId ? { ...block, ...updates } : block))
  }

  const deleteBlock = (blockId: string) => {
    setBlocks(blocks.filter(block => block.id !== blockId))
  }

  const moveBlock = (blockId: string, direction: 'up' | 'down') => {
    const index = blocks.findIndex(b => b.id === blockId)
    if (index === -1) return

    const newBlocks = [...blocks]
    if (direction === 'up' && index > 0) {
      [newBlocks[index - 1], newBlocks[index]] = [newBlocks[index], newBlocks[index - 1]]
      newBlocks[index - 1].order = index - 1
      newBlocks[index].order = index
    } else if (direction === 'down' && index < blocks.length - 1) {
      [newBlocks[index], newBlocks[index + 1]] = [newBlocks[index + 1], newBlocks[index]]
      newBlocks[index].order = index
      newBlocks[index + 1].order = index + 1
    }
    setBlocks(newBlocks)
  }

  const handleSave = async () => {
    if (!chapter) return

    try {
      const saveData = {
        description: mainEditor?.getHTML() || '',
        contentBlocks: blocks.map((block, index) => ({
          ...block,
          order: index, // Ensure order is correct
        })),
      }

      console.log('Saving chapter:', chapter._id, saveData)

      const response = await fetch(`/api/chapters/${chapter._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(saveData),
      })

      if (response.ok) {
        const updatedChapter = await response.json()
        console.log('Chapter saved successfully:', updatedChapter)
        
        // Update local state with saved data
        setBlocks(updatedChapter.contentBlocks || [])
        if (mainEditor) {
          mainEditor.commands.setContent(updatedChapter.description || '')
        }
        
        alert('Content saved successfully!')
        onSave()
      } else {
        const errorData = await response.json()
        console.error('Failed to save:', errorData)
        alert('Failed to save content: ' + (errorData.message || 'Unknown error'))
      }
    } catch (error) {
      console.error('Error saving content:', error)
      alert('Error saving content: ' + (error as Error).message)
    }
  }

  const renderBlock = (block: ContentBlock, index: number) => {
    switch (block.type) {
      case 'note':
        return <NoteBlock block={block} index={index} onUpdate={(content) => updateBlock(block.id, { content })} onDelete={() => deleteBlock(block.id)} />
      case 'quiz':
        return <QuizBlock block={block} index={index} onUpdate={(data) => updateBlock(block.id, { data })} onDelete={() => deleteBlock(block.id)} />
      case 'video':
        return <VideoBlock block={block} index={index} onUpdate={(data) => updateBlock(block.id, { data })} onDelete={() => deleteBlock(block.id)} />
      case 'ai-summary':
        return <AISummaryBlock block={block} index={index} onUpdate={(content) => updateBlock(block.id, { content })} onDelete={() => deleteBlock(block.id)} />
      case 'formula':
        return <FormulaBlock block={block} index={index} onUpdate={(data) => updateBlock(block.id, { data })} onDelete={() => deleteBlock(block.id)} />
      case 'flashcard':
        return <FlashcardBlock block={block} index={index} onUpdate={(data) => updateBlock(block.id, { data })} onDelete={() => deleteBlock(block.id)} />
      default:
        return null
    }
  }

  if (!chapter) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-400">No chapter selected</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="border-b border-gray-200 bg-white sticky top-0 z-20">
        <div className="max-w-5xl mx-auto px-8 py-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <button
                  onClick={onBack}
                  className="p-2 hover:bg-gray-100 rounded-lg transition"
                >
                  <FaArrowLeft className="text-gray-600" />
                </button>
                <h1 className="text-3xl font-bold text-gray-900">{chapter.title}</h1>
              </div>
              <div className="flex items-center gap-4 text-sm text-gray-500 ml-11">
                <span>Chapter {chapter.chapterNumber}</span>
                <span>•</span>
                <span className="capitalize px-2 py-1 bg-gray-100 rounded">{chapter.difficulty}</span>
                {chapter.marksWeightage && (
                  <>
                    <span>•</span>
                    <span>{chapter.marksWeightage}% marks</span>
                  </>
                )}
              </div>
            </div>
            <button
              onClick={handleSave}
              className="flex items-center gap-2 px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition shadow-sm"
            >
              <FaSave />
              Save
            </button>
          </div>
        </div>
      </div>

      <div className="flex max-w-7xl mx-auto">
        {/* Main Editor */}
        <div className="flex-1 min-w-0">
          <div className="max-w-4xl mx-auto px-8 py-8">
            {/* Chapter Description Editor */}
            <div className="mb-8">
              <div className="border border-gray-200 rounded-lg overflow-hidden">
                <div className="border-b border-gray-200 bg-gray-50 px-4 py-2 flex items-center gap-2">
                  <label className="cursor-pointer text-gray-600 hover:text-gray-900 p-1">
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0]
                        if (file && mainEditor) handleImageUpload(file, mainEditor)
                      }}
                    />
                    <FaImage className="text-sm" />
                  </label>
                  <span className="text-xs text-gray-500">Drag & drop or paste images</span>
                </div>
                {mainEditor && <EditorContent editor={mainEditor} />}
              </div>
            </div>

            {/* Content Blocks */}
            <div className="space-y-4">
              {blocks.map((block, index) => (
                <motion.div
                  key={block.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="group relative"
                >
                  {renderBlock(block, index)}
                </motion.div>
              ))}

              {/* Add Block Button */}
              <button
                onClick={() => {
                  const rect = document.querySelector('.max-w-4xl')?.getBoundingClientRect()
                  if (rect) {
                    setCommandPalettePosition({
                      top: rect.bottom + window.scrollY + 8,
                      left: rect.left + window.scrollX,
                    })
                  }
                  setShowCommandPalette(true)
                }}
                className="w-full border-2 border-dashed border-gray-300 rounded-lg p-6 hover:border-gray-400 hover:bg-gray-50 transition text-gray-500 flex items-center justify-center gap-2"
              >
                <FaPlus />
                <span>Add block</span>
              </button>
            </div>
          </div>
        </div>

        {/* Sidebar - Syllabus Tags */}
        <div className="w-80 border-l border-gray-200 bg-gray-50 p-6">
          <div className="sticky top-24">
            <h3 className="text-sm font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <FaTag />
              Syllabus Tags
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Class</label>
                <div className="px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm text-gray-900">
                  Class {syllabusTags.class}
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Subject</label>
                <div className="px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm text-gray-900">
                  {syllabusTags.subject}
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Marks Weightage</label>
                <div className="px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm text-gray-900">
                  {syllabusTags.marksWeightage}%
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Question Types</label>
                <div className="flex flex-wrap gap-2">
                  {syllabusTags.questionTypes.map((type, idx) => (
                    <span key={idx} className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded">
                      {type}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">CBSE Topics</label>
                <div className="flex flex-wrap gap-2">
                  {syllabusTags.cbseTopics.map((topic, idx) => (
                    <span key={idx} className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded">
                      {topic}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Floating AI Assistant Button */}
      <button
        onClick={() => setShowAIAssistant(true)}
        className="fixed bottom-8 right-8 w-14 h-14 bg-gradient-to-br from-purple-500 to-indigo-600 text-white rounded-full shadow-lg hover:shadow-xl transition-all hover:scale-110 flex items-center justify-center z-50"
      >
        <FaBolt className="text-xl" />
      </button>

      {/* AI Assistant Panel */}
      <AnimatePresence>
        {showAIAssistant && (
          <motion.div
            ref={aiAssistantRef}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-24 right-8 w-96 bg-white rounded-lg shadow-xl border border-gray-200 p-6 z-50"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <FaRobot className="text-purple-600" />
                <h3 className="font-semibold text-gray-900">AI Assistant</h3>
              </div>
              <button
                onClick={() => setShowAIAssistant(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <FaTimes />
              </button>
            </div>
            <p className="text-sm text-gray-600 mb-4">
              Would you like me to generate content for this chapter?
            </p>
            <div className="space-y-2">
              {generating ? (
                <div className="text-center text-gray-400 py-4">Generating suggestions...</div>
              ) : (
                aiSuggestions.map((suggestion, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleAISuggestion(suggestion)}
                    className="w-full text-left px-4 py-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition text-sm text-gray-700"
                  >
                    {suggestion}
                  </button>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Command Palette */}
      <AnimatePresence>
        {showCommandPalette && (
          <motion.div
            ref={commandPaletteRef}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="fixed z-50 bg-white rounded-lg shadow-xl border border-gray-200 p-2 min-w-[280px]"
            style={{
              top: commandPalettePosition.top,
              left: commandPalettePosition.left,
            }}
          >
            <div className="text-xs text-gray-500 px-3 py-2 font-semibold">Insert blocks</div>
            {blockTypes.map((item) => {
              const Icon = item.icon
              return (
                <button
                  key={item.type}
                  onClick={() => addBlock(item.type as ContentBlock['type'])}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-gray-100 transition text-left"
                >
                  <div className={`w-8 h-8 rounded flex items-center justify-center ${item.color}`}>
                    <Icon className="text-gray-600 text-sm" />
                  </div>
                  <div className="flex-1">
                    <div className="font-medium text-gray-900">{item.label}</div>
                    <div className="text-xs text-gray-500">{item.description}</div>
                  </div>
                </button>
              )
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// Block Components
function NoteBlock({ block, index, onUpdate, onDelete }: { block: ContentBlock; index: number; onUpdate: (content: string) => void; onDelete: () => void }) {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Image.configure({
        inline: true,
        allowBase64: true,
      }),
      Placeholder.configure({ placeholder: 'Write your notes here...' })
    ],
    content: block.content || '<p></p>',
    editorProps: {
      handleDrop: (view, event, slice, moved) => {
        if (!moved && event.dataTransfer && event.dataTransfer.files && event.dataTransfer.files[0]) {
          const file = event.dataTransfer.files[0]
          if (file.type.startsWith('image/')) {
            handleImageUpload(file, editor)
            return true
          }
        }
        return false
      },
      handlePaste: (view, event, slice) => {
        const items = Array.from(event.clipboardData?.items || [])
        for (const item of items) {
          if (item.type.startsWith('image/')) {
            const file = item.getAsFile()
            if (file) {
              handleImageUpload(file, editor)
              return true
            }
          }
        }
        return false
      },
    },
    onUpdate: ({ editor }) => {
      onUpdate(editor.getHTML())
    },
  })

  useEffect(() => {
    if (editor && block.content !== editor.getHTML()) {
      editor.commands.setContent(block.content || '<p></p>')
    }
  }, [block.content, editor])

  const handleImageUpload = async (file: File, editor: any) => {
    if (!file.type.startsWith('image/')) return
    
    try {
      const reader = new FileReader()
      reader.onload = () => {
        const dataUrl = reader.result as string
        if (editor) {
          editor.chain().focus().setImage({ src: dataUrl }).run()
        }
      }
      reader.readAsDataURL(file)
    } catch (error) {
      console.error('Error uploading image:', error)
      alert('Failed to upload image')
    }
  }

  return (
    <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <FaBookOpen className="text-blue-600" />
          <span className="font-semibold text-blue-900">Note</span>
        </div>
        <div className="flex items-center gap-2">
          <label className="cursor-pointer text-gray-400 hover:text-blue-600 p-1">
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) handleImageUpload(file, editor)
              }}
            />
            <FaImage />
          </label>
          <button onClick={onDelete} className="text-gray-400 hover:text-red-600">
            <FaTimes />
          </button>
        </div>
      </div>
      {editor && <EditorContent editor={editor} />}
    </div>
  )
}

function QuizBlock({ block, index, onUpdate, onDelete }: { block: ContentBlock; index: number; onUpdate: (data: any) => void; onDelete: () => void }) {
  const [questions, setQuestions] = useState<any[]>(block.data?.questions || [])

  useEffect(() => {
    // Sync questions when block.data changes
    if (block.data?.questions) {
      setQuestions(block.data.questions)
    }
  }, [block.data?.questions])

  useEffect(() => {
    // Save questions whenever they change
    onUpdate({ ...block.data, questions })
  }, [questions])

  const addQuestion = () => {
    setQuestions([...questions, { 
      id: Date.now().toString(),
      question: '', 
      options: ['', '', '', ''], 
      correctAnswer: '', 
      explanation: '' 
    }])
  }

  const updateQuestion = (index: number, updates: any) => {
    const updated = [...questions]
    updated[index] = { ...updated[index], ...updates }
    setQuestions(updated)
  }

  const deleteQuestion = (index: number) => {
    setQuestions(questions.filter((_, i) => i !== index))
  }

  return (
    <div className="bg-green-50 border border-green-200 rounded-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <FaQuestionCircle className="text-green-600" />
          <span className="font-semibold text-green-900">Quiz</span>
          <span className="text-xs text-gray-500">({questions.length} questions)</span>
        </div>
        <button onClick={onDelete} className="text-gray-400 hover:text-red-600">
          <FaTimes />
        </button>
      </div>

      <div className="space-y-4">
        {questions.map((q, qIdx) => (
          <div key={q.id || qIdx} className="bg-white rounded-lg p-4 border border-green-200">
            <div className="flex items-start justify-between mb-2">
              <span className="text-sm font-medium text-gray-700">Question {qIdx + 1}</span>
              <button onClick={() => deleteQuestion(qIdx)} className="text-xs text-red-600 hover:text-red-800">
                Delete
              </button>
            </div>
            <input
              type="text"
              value={q.question}
              onChange={(e) => updateQuestion(qIdx, { question: e.target.value })}
              placeholder="Enter question"
              className="w-full px-3 py-2 mb-3 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 text-sm"
            />
            <div className="space-y-2 mb-3">
              {q.options.map((opt: string, optIdx: number) => (
                <div key={optIdx} className="flex items-center gap-2">
                  <input
                    type="radio"
                    name={`correct-${qIdx}`}
                    checked={q.correctAnswer === String.fromCharCode(97 + optIdx)}
                    onChange={() => updateQuestion(qIdx, { correctAnswer: String.fromCharCode(97 + optIdx) })}
                    className="text-green-600"
                  />
                  <input
                    type="text"
                    value={opt}
                    onChange={(e) => {
                      const newOptions = [...q.options]
                      newOptions[optIdx] = e.target.value
                      updateQuestion(qIdx, { options: newOptions })
                    }}
                    placeholder={`Option ${String.fromCharCode(97 + optIdx)}`}
                    className="flex-1 px-3 py-2 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 text-sm"
                  />
                </div>
              ))}
            </div>
            <textarea
              value={q.explanation || ''}
              onChange={(e) => updateQuestion(qIdx, { explanation: e.target.value })}
              placeholder="Explanation (optional)"
              className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 text-sm"
              rows={2}
            />
          </div>
        ))}

        <div className="bg-white rounded-lg p-4 border-2 border-dashed border-green-300">
          <h4 className="text-sm font-medium text-gray-700 mb-3">Add New Question</h4>
          <button
            onClick={addQuestion}
            className="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm font-medium"
          >
            + Add New Question
          </button>
        </div>
      </div>
    </div>
  )
}

function VideoBlock({ block, index, onUpdate, onDelete }: { block: ContentBlock; index: number; onUpdate: (data: any) => void; onDelete: () => void }) {
  return (
    <div className="bg-purple-50 border border-purple-200 rounded-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <FaVideo className="text-purple-600" />
          <span className="font-semibold text-purple-900">Video</span>
        </div>
        <button onClick={onDelete} className="text-gray-400 hover:text-red-600">
          <FaTimes />
        </button>
      </div>
      <input
        type="text"
        value={block.data?.videoUrl || ''}
        onChange={(e) => onUpdate({ videoUrl: e.target.value })}
        placeholder="Paste video URL (YouTube, Vimeo, etc.)"
        className="w-full px-4 py-2 bg-white border border-purple-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
      />
    </div>
  )
}

function AISummaryBlock({ block, index, onUpdate, onDelete }: { block: ContentBlock; index: number; onUpdate: (content: string) => void; onDelete: () => void }) {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Image.configure({
        inline: true,
        allowBase64: true,
      }),
      Placeholder.configure({ placeholder: 'AI-generated summary will appear here...' })
    ],
    content: block.content || '<p></p>',
    editorProps: {
      handleDrop: (view, event, slice, moved) => {
        if (!moved && event.dataTransfer && event.dataTransfer.files && event.dataTransfer.files[0]) {
          const file = event.dataTransfer.files[0]
          if (file.type.startsWith('image/')) {
            handleImageUpload(file, editor)
            return true
          }
        }
        return false
      },
      handlePaste: (view, event, slice) => {
        const items = Array.from(event.clipboardData?.items || [])
        for (const item of items) {
          if (item.type.startsWith('image/')) {
            const file = item.getAsFile()
            if (file) {
              handleImageUpload(file, editor)
              return true
            }
          }
        }
        return false
      },
    },
    onUpdate: ({ editor }) => {
      onUpdate(editor.getHTML())
    },
  })

  useEffect(() => {
    if (editor && block.content !== editor.getHTML()) {
      editor.commands.setContent(block.content || '<p></p>')
    }
  }, [block.content, editor])

  const handleImageUpload = async (file: File, editor: any) => {
    if (!file.type.startsWith('image/')) return
    
    try {
      const reader = new FileReader()
      reader.onload = () => {
        const dataUrl = reader.result as string
        if (editor) {
          editor.chain().focus().setImage({ src: dataUrl }).run()
        }
      }
      reader.readAsDataURL(file)
    } catch (error) {
      console.error('Error uploading image:', error)
      alert('Failed to upload image')
    }
  }

  return (
    <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <FaRobot className="text-indigo-600" />
          <span className="font-semibold text-indigo-900">AI Summary</span>
        </div>
        <div className="flex items-center gap-2">
          <label className="cursor-pointer text-gray-400 hover:text-indigo-600 p-1">
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) handleImageUpload(file, editor)
              }}
            />
            <FaImage />
          </label>
          <button onClick={onDelete} className="text-gray-400 hover:text-red-600">
            <FaTimes />
          </button>
        </div>
      </div>
      {editor && <EditorContent editor={editor} />}
    </div>
  )
}

function FormulaBlock({ block, index, onUpdate, onDelete }: { block: ContentBlock; index: number; onUpdate: (data: any) => void; onDelete: () => void }) {
  return (
    <div className="bg-orange-50 border border-orange-200 rounded-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <FaCalculator className="text-orange-600" />
          <span className="font-semibold text-orange-900">Formula</span>
        </div>
        <button onClick={onDelete} className="text-gray-400 hover:text-red-600">
          <FaTimes />
        </button>
      </div>
      <input
        type="text"
        value={block.data?.formula || ''}
        onChange={(e) => onUpdate({ formula: e.target.value })}
        placeholder="E.g., E = mc²"
        className="w-full px-4 py-2 bg-white border border-orange-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 font-mono text-lg"
      />
    </div>
  )
}

function FlashcardBlock({ block, index, onUpdate, onDelete }: { block: ContentBlock; index: number; onUpdate: (data: any) => void; onDelete: () => void }) {
  return (
    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <FaLightbulb className="text-yellow-600" />
          <span className="font-semibold text-yellow-900">Flashcard</span>
        </div>
        <button onClick={onDelete} className="text-gray-400 hover:text-red-600">
          <FaTimes />
        </button>
      </div>
      <div className="space-y-3">
        <input
          type="text"
          placeholder="Question"
          value={block.data?.question || ''}
          onChange={(e) => onUpdate({ ...block.data, question: e.target.value })}
          className="w-full px-4 py-2 bg-white border border-yellow-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500"
        />
        <input
          type="text"
          placeholder="Answer"
          value={block.data?.answer || ''}
          onChange={(e) => onUpdate({ ...block.data, answer: e.target.value })}
          className="w-full px-4 py-2 bg-white border border-yellow-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500"
        />
      </div>
    </div>
  )
}

