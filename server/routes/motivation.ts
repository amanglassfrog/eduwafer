import express from 'express'
import OpenAI from 'openai'
import { UserPerformance } from '../models/UserPerformance'
import { ChapterMastery } from '../models/ChapterMastery'

const router = express.Router()
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

// Generate motivational message for student
router.post('/generate-motivation', async (req, res) => {
  try {
    const { userId } = req.body

    if (!userId) {
      return res.status(400).json({ success: false, message: 'userId is required' })
    }

    // Get student's recent performance
    const recentPerformance = await UserPerformance.find({ userId })
      .sort({ submittedAt: -1 })
      .limit(10)
      .populate('chapterId', 'title')
      .lean()

    // Get chapter mastery
    const mastery = await ChapterMastery.find({ userId })
      .populate('chapterId', 'title')
      .lean()

    // Calculate stats
    const avgScore = recentPerformance.length > 0
      ? recentPerformance.reduce((sum, p) => sum + (p.marksObtained / p.totalMarks) * 100, 0) / recentPerformance.length
      : 0

    const masteredChapters = mastery.filter((m: any) => (m.masteryLevel || 0) >= 70).length
    const totalChapters = mastery.length

    // Generate personalized motivation
    const prompt = `You are a motivational educational coach for CBSE students in Classes 9-12. 
Generate a short, warm, and personalized motivational message (2-3 sentences) based on this student's performance:

- Average Score: ${Math.round(avgScore)}%
- Mastered Chapters: ${masteredChapters} out of ${totalChapters}
- Recent Activity: ${recentPerformance.length > 0 ? 'Active' : 'Starting out'}

Make it encouraging, specific, and actionable. Use a friendly, conversational tone.`

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: 'You are a supportive and motivational educational coach. Keep responses concise (2-3 sentences) and encouraging.' },
        { role: 'user', content: prompt },
      ],
      temperature: 0.8,
      max_tokens: 150,
    })

    const message = completion.choices[0]?.message?.content || 'Keep pushing forward! Every step counts.'

    res.json({ success: true, message })
  } catch (error: any) {
    console.error('Error generating motivation:', error)
    res.status(500).json({ success: false, message: 'Error generating motivation', error: error.message })
  }
})

export default router

