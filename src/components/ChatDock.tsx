import { useEffect, useMemo, useRef, useState } from 'react'
import { streamChat, fileToDataUrl, type UIMessage } from '../services/chatService'
import { InlineMath, BlockMath } from 'react-katex'
import 'katex/dist/katex.min.css'

function renderWithKatex(text: string) {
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
        return (
          <span key={idx} className="whitespace-pre-wrap">{p.value}</span>
        )
      })}
    </span>
  )
}

export default function ChatDock() {
  const [messages, setMessages] = useState<UIMessage[]>([])
  const [input, setInput] = useState('')
  const [upload, setUpload] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const listRef = useRef<HTMLDivElement>(null)

  const apiBase = useMemo(() => '', [])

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
    setLoading(true)

    try {
      await streamChat(apiBase, [...messages, userMsg], (chunk) => {
        setMessages((prev) =>
          prev.map((m) => (m.id === assistantMsg.id ? { ...m, content: m.content + chunk } : m))
        )
      })
    } catch (e: any) {
      setError(e?.message || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="w-full h-[520px] bg-white/5 border border-white/10 rounded-xl overflow-hidden flex flex-col">
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
        <div>
          <h3 className="text-white font-semibold">Ask Doubts (AI)</h3>
          <p className="text-xs text-gray-400">CBSE tutor with step-by-step NCERT-backed solutions</p>
        </div>
        <button
          onClick={() => setMessages([])}
          className="text-xs px-2 py-1 rounded-md border border-white/10 text-gray-300 hover:bg-white/10"
        >
          Clear
        </button>
      </div>
      <div ref={listRef} className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((m) => (
          <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] px-3 py-2 rounded-2xl text-sm border ${
              m.role === 'user' ? 'bg-blue-600 text-white border-blue-600' : 'bg-white/5 text-white border-white/10'
            }`}>
              {renderWithKatex(m.content)}
            </div>
          </div>
        ))}
        {loading && (
          <div className="text-sm text-gray-300">Typing…</div>
        )}
        {error && <div className="text-sm text-red-400">{error}</div>}
      </div>
      <div className="p-3 border-t border-white/10 bg-white/5">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your doubt (LaTeX supported with $ ... $)"
            className="flex-1 bg-transparent border border-white/15 rounded-lg px-3 py-2 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                handleSend()
              }
            }}
          />
          <label className="inline-flex items-center px-3 py-2 border border-white/15 rounded-lg cursor-pointer text-gray-200 hover:bg-white/10">
            <input type="file" accept="image/*" className="hidden" onChange={async (e) => {
              const file = e.target.files?.[0]
              if (!file) return
              setUpload(file)
            }} />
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
        <p className="text-[10px] text-gray-400 mt-2">Always cross-check with NCERT.</p>
      </div>
    </div>
  )
}


