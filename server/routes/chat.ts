import { Router, Request, Response } from 'express'
import OpenAI from 'openai'
import { StudentProfile } from '../models/StudentProfile'
import { ChapterMastery } from '../models/ChapterMastery'
import { StudyPlan } from '../models/StudyPlan'
import { Question } from '../models/Question'
import { Chapter } from '../models/Chapter'
import mongoose from 'mongoose'

const router = Router()

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

type ChatMessage = {
  role: 'system' | 'user' | 'assistant'
  content: string
  imageDataUrl?: string | null
}

interface StudentContext {
  class: number
  board: string
  subjects: Array<{ _id: string; name: string }>
  weakTopics: string[]
  masteryLevel: number
  examDate?: string
  studyPlanProgress?: number
}

// POST /api/chat/stream
// Body: { messages: ChatMessage[], context?: StudentContext }
router.post('/stream', async (req: Request, res: Response) => {
  try {
    const body = req.body as { messages: ChatMessage[]; context?: StudentContext | null }
    if (!body || !Array.isArray(body.messages)) {
      return res.status(400).json({ error: 'Invalid body: messages[] required' })
    }

    // Safety: Moderate latest user message
    const latestUser = [...body.messages].reverse().find((m) => m.role === 'user')
    if (latestUser?.content) {
      try {
        const moderation = await client.moderations.create({
          model: 'omni-moderation-latest',
          input: latestUser.content,
        })
        const result = (moderation.results && moderation.results[0]) as any
        if (result?.flagged) {
          return res.status(400).json({
            error: 'Your message was flagged by our safety filters. Please rephrase your doubt respectfully and without sensitive content.',
          })
        }
      } catch (err) {
        // If moderation fails, proceed cautiously but log
        console.error('Moderation error:', err)
      }
    }

    // Build context-aware system prompt
    let systemPrompt = `You are an expert CBSE tutor and personal AI coach. Provide step-by-step solutions. Use simple language for Class 10-12 students. Always cite NCERT concepts.

Your role:
- Explain concepts in simplest terms when asked
- Create study plans and crash plans when requested
- Quiz students on topics when asked
- Use the student's progress data to personalize responses
- Be friendly, academic, and contextual`

    // Add student context if available
    if (body.context) {
      const ctx = body.context
      systemPrompt += `\n\nSTUDENT CONTEXT:
- Class: ${ctx.class} (${ctx.board} board)
- Subjects: ${ctx.subjects.map((s) => s.name).join(', ')}
- Overall Mastery: ${ctx.masteryLevel}%
- Weak Topics: ${ctx.weakTopics.length > 0 ? ctx.weakTopics.join(', ') : 'None identified yet'}
${ctx.examDate ? `- Exam Date: ${new Date(ctx.examDate).toLocaleDateString()}` : ''}
${ctx.studyPlanProgress ? `- Study Plan Progress: ${ctx.studyPlanProgress}%` : ''}

When answering:
1. Reference their class and board when relevant
2. Focus on weak topics if mentioned
3. Use syllabus-aligned examples
4. Consider their exam timeline if provided`

      // Detect special commands
      const userMessage = latestUser?.content.toLowerCase() || ''
      
      if (userMessage.includes('quiz me') || userMessage.includes('test me')) {
        // Extract topic from message
        const topicMatch = userMessage.match(/quiz me on (.+)|test me on (.+)/i)
        const topic = topicMatch?.[1] || topicMatch?.[2] || ''
        
        systemPrompt += `\n\nSPECIAL COMMAND: Generate quiz questions for "${topic}". Create 3-5 questions with answers.`
      } else if (userMessage.includes('crash plan') || userMessage.includes('study plan')) {
        const daysMatch = userMessage.match(/(\d+)-?day/i)
        const days = daysMatch ? parseInt(daysMatch[1]) : 3
        const subjectMatch = userMessage.match(/for (.+?)(?:\.|$)/i)
        const subject = subjectMatch ? subjectMatch[1].trim() : ''
        
        systemPrompt += `\n\nSPECIAL COMMAND: Create a ${days}-day crash plan${subject ? ` for ${subject}` : ''}. Include daily schedule, topics, and practice questions.`
      } else if (userMessage.includes('weak') || userMessage.includes('struggling')) {
        systemPrompt += `\n\nSPECIAL COMMAND: Focus on weak areas. Provide targeted study recommendations.`
      }
    }

    const messages = [] as Array<{ role: 'system' | 'user' | 'assistant'; content: any }>
    messages.push({ role: 'system', content: systemPrompt })

    for (const m of body.messages) {
      if (m.role === 'user' && m.imageDataUrl) {
        messages.push({
          role: 'user',
          content: [
            { type: 'text', text: m.content ?? '' },
            { type: 'image_url', image_url: m.imageDataUrl },
          ],
        } as any)
      } else {
        messages.push({ role: m.role, content: m.content })
      }
    }

    // Stream response
    res.setHeader('Content-Type', 'text/plain; charset=utf-8')
    res.setHeader('Transfer-Encoding', 'chunked')
    res.setHeader('X-Accel-Buffering', 'no')

    const stream = await client.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: messages as any,
      stream: true,
      temperature: 0.3, // Lower temperature for more academic, consistent responses
    })

    for await (const chunk of stream) {
      const delta = chunk.choices?.[0]?.delta?.content
      if (delta) {
        res.write(delta)
      }
    }
    res.end()
  } catch (error) {
    console.error('Chat stream error:', error)
    if (!res.headersSent) {
      res.status(500).json({ error: 'Failed to get response from AI' })
    } else {
      try {
        res.end()
      } catch {}
    }
  }
})

export default router



