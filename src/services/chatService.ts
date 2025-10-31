export type UIMessage = {
  id: string
  role: 'user' | 'assistant'
  content: string
  imageDataUrl?: string | null
}

export interface StudentContext {
  class: number
  board: string
  subjects: Array<{ _id: string; name: string }>
  weakTopics: string[]
  masteryLevel: number
  examDate?: string
  studyPlanProgress?: number
}

export async function streamChat(
  apiBase: string,
  messages: UIMessage[],
  onDelta: (chunk: string) => void,
  studentContext?: StudentContext | null
): Promise<void> {
  const payload = {
    // Only send the last 5 messages for context
    messages: messages.slice(-5).map((m) => ({
      role: m.role,
      content: m.content,
      imageDataUrl: m.imageDataUrl ?? null,
    })),
    context: studentContext || null,
  }

  const response = await fetch(`${apiBase}/api/chat/stream`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })

  if (!response.ok || !response.body) {
    const text = await response.text().catch(() => '')
    throw new Error(text || 'Failed to connect to AI')
  }

  const reader = response.body.getReader()
  const decoder = new TextDecoder('utf-8')
  while (true) {
    const { value, done } = await reader.read()
    if (done) break
    if (value) onDelta(decoder.decode(value, { stream: true }))
  }
}

export async function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}



