import { useEffect, useMemo, useRef, useState } from 'react'
import { streamChat, fileToDataUrl, type UIMessage } from '../services/chatService'
import { BlockMath, InlineMath } from 'react-katex'
import 'katex/dist/katex.min.css'

function renderWithKatex(text: string) {
  // Simple parser: $$...$$ as block, $...$ as inline
  const parts: Array<{ type: 'text' | 'inline' | 'block'; value: string }> = []
  let i = 0
  while (i < text.length) {
    if (text.startsWith('$$', i)) {
      const end = text.indexOf('$$', i + 2)
      if (end !== -1) {
        parts.push({ type: 'block', value: text.slice(i + 2, end) })
        i = end + 2
        continue
      }
    }
    if (text[i] === '$') {
      const end = text.indexOf('$', i + 1)
      if (end !== -1) {
        parts.push({ type: 'inline', value: text.slice(i + 1, end) })
        i = end + 1
        continue
      }
    }
    const next = (() => {
      const a = text.indexOf('$$', i)
      const b = text.indexOf('$', i)
      const candidates = [a, b].filter((x) => x !== -1)
      return candidates.length ? Math.min(...candidates) : -1
    })()
    if (next === -1) {
      parts.push({ type: 'text', value: text.slice(i) })
      break
    } else {
      parts.push({ type: 'text', value: text.slice(i, next) })
      i = next
    }
  }

  return (
    <span>
      {parts.map((p, idx) => {
        if (p.type === 'block') return <BlockMath key={idx}>{p.value}</BlockMath>
        if (p.type === 'inline') return <InlineMath key={idx}>{p.value}</InlineMath>
        // Basic code block support for ```...```
        const segments = p.value.split(/```/)
        if (segments.length > 1) {
          return (
            <span key={idx} className="whitespace-pre-wrap">
              {segments.map((seg, sIdx) =>
                sIdx % 2 === 1 ? (
                  <pre key={sIdx} className="bg-gray-900 text-gray-100 p-3 rounded-md overflow-auto text-sm">
                    <code>{seg}</code>
                  </pre>
                ) : (
                  <span key={sIdx}>{seg}</span>
                )
              )}
            </span>
          )
        }
        return (
          <span key={idx} className="whitespace-pre-wrap">{p.value}</span>
        )
      })}
    </span>
  )
}

export default function Chatbot() {
  const [messages, setMessages] = useState<UIMessage[]>([])
  const [input, setInput] = useState('')
  const [upload, setUpload] = useState<File | null>(null)
  const [uploadPreview, setUploadPreview] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const listRef = useRef<HTMLDivElement>(null)

  const apiBase = useMemo(() => {
    // Assuming same host different port for server in dev, adjust if needed via proxy
    // If frontend serves via vite dev with proxy, you can keep as ''
    return ''
  }, [])

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages, loading])

  async function handleSend() {
    if (!input.trim() && !upload) return
    setError(null)
    const id = crypto.randomUUID()
    let imageDataUrl: string | null = null
    if (upload) imageDataUrl = await fileToDataUrl(upload)

    const userMsg: UIMessage = { id, role: 'user', content: input.trim(), imageDataUrl }
    const assistantMsg: UIMessage = { id: id + '-ai', role: 'assistant', content: '' }
    setMessages((prev) => [...prev, userMsg, assistantMsg])
    setInput('')
    setUpload(null)
    setUploadPreview(null)
    setLoading(true)

    try {
      await streamChat(apiBase, [...messages, userMsg], (chunk) => {
        setMessages((prev) =>
          prev.map((m) => (m.id === assistantMsg.id ? { ...m, content: m.content + chunk } : m))
        )
      })
    } catch (e: any) {
      setError(e?.message || 'Something went wrong')
      setMessages((prev) =>
        prev.map((m) => (m.id === assistantMsg.id ? { ...m, content: 'Failed to get response.' } : m))
      )
    } finally {
      setLoading(false)
    }
  }

  function clearChat() {
    setMessages([])
    setError(null)
  }

  function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setUpload(file)
    const url = URL.createObjectURL(file)
    setUploadPreview(url)
  }

  function copyText(text: string) {
    navigator.clipboard.writeText(text)
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-slate-50 flex flex-col">
      <div className="max-w-4xl w-full mx-auto px-4 py-6 flex-0">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold">CBSE Doubt Solver (AI)</h1>
          <div className="flex gap-2">
            <button
              onClick={clearChat}
              className="px-3 py-2 rounded-md border text-sm hover:bg-slate-100"
            >
              Clear
            </button>
          </div>
        </div>
        <p className="text-sm text-slate-500 mt-1">
          Ask in text, include LaTeX like $x^2+2x+1$, or attach an image of the question.
        </p>
      </div>

      <div ref={listRef} className="max-w-4xl w-full mx-auto px-4 flex-1 overflow-y-auto">
        <div className="space-y-4 pb-6">
          {messages.map((m) => (
            <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-3 shadow-sm border ${
                  m.role === 'user' ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-slate-900'
                }`}
              >
                <div className="prose prose-sm max-w-none">
                  {renderWithKatex(m.content || '')}
                </div>
                {m.role === 'assistant' && m.content && (
                  <div className="mt-2 text-right">
                    <button
                      onClick={() => copyText(m.content)}
                      className="text-xs text-slate-500 hover:text-slate-700"
                    >
                      Copy
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="bg-white border rounded-2xl px-4 py-3 text-slate-500 text-sm">
                Typing...
              </div>
            </div>
          )}
          {error && <div className="text-red-600 text-sm">{error}</div>}
        </div>
      </div>

      <div className="max-w-4xl w-full mx-auto px-4 py-4 border-t bg-white">
        {uploadPreview && (
          <div className="mb-3">
            <div className="flex items-center gap-3">
              <img src={uploadPreview} alt="preview" className="h-16 w-16 object-cover rounded-md border" />
              <button
                onClick={() => {
                  setUpload(null)
                  setUploadPreview(null)
                }}
                className="text-sm text-slate-600 hover:text-slate-900"
              >
                Remove
              </button>
            </div>
          </div>
        )}
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your doubt..."
            className="flex-1 border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                handleSend()
              }
            }}
          />
          <label className="inline-flex items-center px-3 py-2 border rounded-lg cursor-pointer bg-slate-50 hover:bg-slate-100">
            <input type="file" accept="image/*" className="hidden" onChange={onFileChange} />
            Upload
          </label>
          <button
            onClick={handleSend}
            disabled={loading}
            className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-60"
          >
            Send
          </button>
        </div>
        <p className="text-[11px] text-slate-500 mt-2">
          AI may make mistakes. For verified references, consult NCERT textbooks and exemplar.
        </p>
      </div>
    </div>
  )
}


