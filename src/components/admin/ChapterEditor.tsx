import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Placeholder from '@tiptap/extension-placeholder'
import { useState, useCallback, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  FaBold, 
  FaItalic, 
  FaListUl, 
  FaListOl, 
  FaQuoteLeft, 
  FaCode,
  FaHeading,
  FaImage,
  FaPlus,
  FaTimes,
  FaLightbulb,
  FaCalculator,
  FaQuestionCircle,
  FaBookOpen,
  FaRobot
} from 'react-icons/fa'

interface Chapter {
  _id: string
  chapterNumber: number
  title: string
  difficulty: string
  marksWeightage?: number
  questionTypes?: string[]
  cbseTopics?: string[]
}

interface Block {
  id: string
  type: 'note' | 'formula' | 'quiz' | 'flashcard' | 'ai-assist' | 'paragraph'
  content: string
  data?: any
}

interface ChapterEditorProps {
  chapter: Chapter
  onClose: () => void
}

const blockTypes = [
  { type: 'note', label: 'Note', icon: FaBookOpen, description: 'Add study notes' },
  { type: 'formula', label: 'Formula', icon: FaCalculator, description: 'Add formula block' },
  { type: 'quiz', label: 'Quiz', icon: FaQuestionCircle, description: 'Create practice quiz' },
  { type: 'flashcard', label: 'Flashcard', icon: FaLightbulb, description: 'Add flashcard' },
  { type: 'ai-assist', label: 'AI Assist', icon: FaRobot, description: 'Generate content with AI' },
]

export default function ChapterEditor({ chapter, onClose }: ChapterEditorProps) {
  const [blocks, setBlocks] = useState<Block[]>([])
  const [showCommandPalette, setShowCommandPalette] = useState(false)
  const [commandPalettePosition, setCommandPalettePosition] = useState({ top: 0, left: 0 })
  const [activeBlockIndex, setActiveBlockIndex] = useState<number | null>(null)
  const commandPaletteRef = useRef<HTMLDivElement>(null)

  // Close command palette when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (commandPaletteRef.current && !commandPaletteRef.current.contains(event.target as Node)) {
        setShowCommandPalette(false)
      }
    }

    if (showCommandPalette) {
      document.addEventListener('mousedown', handleClickOutside)
      return () => document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [showCommandPalette])

  const editor = useEditor({
    extensions: [
      StarterKit,
      Placeholder.configure({
        placeholder: 'Type "/" to insert blocks...',
      }),
    ],
    content: chapter.description || '<p></p>',
    editorProps: {
      attributes: {
        class: 'prose prose-sm sm:prose lg:prose-lg xl:prose-xl mx-auto focus:outline-none min-h-[200px] px-4 py-4',
      },
    },
    onUpdate: ({ editor }) => {
      // Save description
      console.log('Content updated:', editor.getHTML())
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

  const addBlock = (type: Block['type']) => {
    const newBlock: Block = {
      id: Date.now().toString(),
      type,
      content: '',
      data: type === 'formula' ? { formula: '' } : type === 'quiz' ? { questions: [] } : {},
    }
    setBlocks([...blocks, newBlock])
    setShowCommandPalette(false)
    setActiveBlockIndex(blocks.length)
  }

  const renderBlock = (block: Block, index: number) => {
    switch (block.type) {
      case 'note':
        return <NoteBlock block={block} index={index} onUpdate={(content) => updateBlock(index, content)} />
      case 'formula':
        return <FormulaBlock block={block} index={index} onUpdate={(data) => updateBlockData(index, data)} />
      case 'quiz':
        return <QuizBlock block={block} index={index} onUpdate={(data) => updateBlockData(index, data)} />
      case 'flashcard':
        return <FlashcardBlock block={block} index={index} onUpdate={(data) => updateBlockData(index, data)} />
      case 'ai-assist':
        return <AIAssistBlock block={block} index={index} onUpdate={(content) => updateBlock(index, content)} />
      default:
        return null
    }
  }

  const updateBlock = (index: number, content: string) => {
    const newBlocks = [...blocks]
    newBlocks[index].content = content
    setBlocks(newBlocks)
  }

  const updateBlockData = (index: number, data: any) => {
    const newBlocks = [...blocks]
    newBlocks[index].data = { ...newBlocks[index].data, ...data }
    setBlocks(newBlocks)
  }

  const deleteBlock = (index: number) => {
    setBlocks(blocks.filter((_, i) => i !== index))
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="border-b border-gray-200 bg-white sticky top-0 z-20">
        <div className="max-w-4xl mx-auto px-8 py-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <h1 className="text-4xl font-bold text-gray-900 mb-3">{chapter.title}</h1>
              <div className="flex items-center gap-4 text-sm text-gray-500">
                <span>Chapter {chapter.chapterNumber}</span>
                <span>•</span>
                <span className="capitalize px-2 py-1 bg-gray-100 rounded">{chapter.difficulty}</span>
                {chapter.marksWeightage && (
                  <>
                    <span>•</span>
                    <span>{chapter.marksWeightage}% marks</span>
                  </>
                )}
                {chapter.questionTypes && chapter.questionTypes.length > 0 && (
                  <>
                    <span>•</span>
                    <span>{chapter.questionTypes.join(', ')}</span>
                  </>
                )}
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition"
            >
              <FaTimes className="text-xl" />
            </button>
          </div>

          {/* Chapter Metadata Tags */}
          {chapter.cbseTopics && chapter.cbseTopics.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-4">
              {chapter.cbseTopics.map((topic, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1 bg-blue-50 text-blue-700 text-xs font-medium rounded-full"
                >
                  {topic}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Editor Content */}
      <div className="max-w-4xl mx-auto px-8 py-8">
        {/* Chapter Description Editor */}
        <div className="mb-8">
          <div className="bg-white border border-gray-200 rounded-lg p-2 mb-2">
            <div className="flex items-center gap-2 px-2 py-1">
              <button
                onClick={() => editor?.chain().focus().toggleBold().run()}
                className={`p-2 rounded hover:bg-gray-100 transition ${editor?.isActive('bold') ? 'bg-gray-200' : ''}`}
                disabled={!editor}
              >
                <FaBold />
              </button>
              <button
                onClick={() => editor?.chain().focus().toggleItalic().run()}
                className={`p-2 rounded hover:bg-gray-100 transition ${editor?.isActive('italic') ? 'bg-gray-200' : ''}`}
                disabled={!editor}
              >
                <FaItalic />
              </button>
              <button
                onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}
                className={`p-2 rounded hover:bg-gray-100 transition ${editor?.isActive('heading', { level: 2 }) ? 'bg-gray-200' : ''}`}
                disabled={!editor}
              >
                <FaHeading />
              </button>
              <div className="w-px h-6 bg-gray-300 mx-1" />
              <button
                onClick={() => editor?.chain().focus().toggleBulletList().run()}
                className={`p-2 rounded hover:bg-gray-100 transition ${editor?.isActive('bulletList') ? 'bg-gray-200' : ''}`}
                disabled={!editor}
              >
                <FaListUl />
              </button>
              <button
                onClick={() => editor?.chain().focus().toggleOrderedList().run()}
                className={`p-2 rounded hover:bg-gray-100 transition ${editor?.isActive('orderedList') ? 'bg-gray-200' : ''}`}
                disabled={!editor}
              >
                <FaListOl />
              </button>
              <button
                onClick={() => editor?.chain().focus().toggleBlockquote().run()}
                className={`p-2 rounded hover:bg-gray-100 transition ${editor?.isActive('blockquote') ? 'bg-gray-200' : ''}`}
                disabled={!editor}
              >
                <FaQuoteLeft />
              </button>
              <button
                onClick={() => editor?.chain().focus().toggleCodeBlock().run()}
                className={`p-2 rounded hover:bg-gray-100 transition ${editor?.isActive('codeBlock') ? 'bg-gray-200' : ''}`}
                disabled={!editor}
              >
                <FaCode />
              </button>
            </div>
          </div>
          <div className="bg-white border border-gray-200 rounded-lg min-h-[200px] p-6">
            {editor && <EditorContent editor={editor} />}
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
              <button
                onClick={() => deleteBlock(index)}
                className="absolute -left-8 top-0 opacity-0 group-hover:opacity-100 p-1 text-gray-400 hover:text-red-500 transition"
              >
                <FaTimes className="text-sm" />
              </button>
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
                  onClick={() => addBlock(item.type as Block['type'])}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-gray-100 transition text-left"
                >
                  <div className="w-8 h-8 rounded bg-gray-100 flex items-center justify-center">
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
function NoteBlock({ block, index, onUpdate }: { block: Block; index: number; onUpdate: (content: string) => void }) {
  const editor = useEditor({
    extensions: [StarterKit, Placeholder.configure({ placeholder: 'Write your notes here...' })],
    content: block.content,
    onUpdate: ({ editor }) => onUpdate(editor.getHTML()),
  })

  return (
    <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
      <div className="flex items-center gap-2 mb-4">
        <FaBookOpen className="text-blue-600" />
        <span className="font-semibold text-blue-900">Note</span>
      </div>
      <EditorContent editor={editor} />
    </div>
  )
}

function FormulaBlock({ block, index, onUpdate }: { block: Block; index: number; onUpdate: (data: any) => void }) {
  return (
    <div className="bg-purple-50 border border-purple-200 rounded-lg p-6">
      <div className="flex items-center gap-2 mb-4">
        <FaCalculator className="text-purple-600" />
        <span className="font-semibold text-purple-900">Formula</span>
      </div>
      <input
        type="text"
        value={block.data?.formula || ''}
        onChange={(e) => onUpdate({ formula: e.target.value })}
        placeholder="E.g., E = mc²"
        className="w-full px-4 py-2 bg-white border border-purple-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 font-mono text-lg"
      />
    </div>
  )
}

function QuizBlock({ block, index, onUpdate }: { block: Block; index: number; onUpdate: (data: any) => void }) {
  return (
    <div className="bg-green-50 border border-green-200 rounded-lg p-6">
      <div className="flex items-center gap-2 mb-4">
        <FaQuestionCircle className="text-green-600" />
        <span className="font-semibold text-green-900">Quiz</span>
      </div>
      <p className="text-gray-600 text-sm mb-4">Quiz builder coming soon...</p>
    </div>
  )
}

function FlashcardBlock({ block, index, onUpdate }: { block: Block; index: number; onUpdate: (data: any) => void }) {
  return (
    <div className="bg-orange-50 border border-orange-200 rounded-lg p-6">
      <div className="flex items-center gap-2 mb-4">
        <FaLightbulb className="text-orange-600" />
        <span className="font-semibold text-orange-900">Flashcard</span>
      </div>
      <div className="space-y-3">
        <input
          type="text"
          placeholder="Question"
          className="w-full px-4 py-2 bg-white border border-orange-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
        />
        <input
          type="text"
          placeholder="Answer"
          className="w-full px-4 py-2 bg-white border border-orange-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
        />
      </div>
    </div>
  )
}

function AIAssistBlock({ block, index, onUpdate }: { block: Block; index: number; onUpdate: (content: string) => void }) {
  const [prompt, setPrompt] = useState('')
  const [generating, setGenerating] = useState(false)

  const handleGenerate = async () => {
    setGenerating(true)
    // TODO: Call AI API
    setTimeout(() => {
      onUpdate('<p>AI-generated content will appear here...</p>')
      setGenerating(false)
    }, 2000)
  }

  return (
    <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-6">
      <div className="flex items-center gap-2 mb-4">
        <FaRobot className="text-indigo-600" />
        <span className="font-semibold text-indigo-900">AI Assist</span>
      </div>
      <div className="space-y-3">
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Describe what you want to generate..."
          className="w-full px-4 py-2 bg-white border border-indigo-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 min-h-[100px]"
        />
        <button
          onClick={handleGenerate}
          disabled={generating || !prompt.trim()}
          className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {generating ? 'Generating...' : 'Generate'}
        </button>
      </div>
    </div>
  )
}

