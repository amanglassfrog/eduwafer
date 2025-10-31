import express from 'express'
import { Announcement } from '../models/Announcement'
import { StudentProfile } from '../models/StudentProfile'
import OpenAI from 'openai'

const router = express.Router()
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

// Get all announcements
router.get('/', async (req, res) => {
  try {
    const { active, sent } = req.query
    const query: any = {}
    
    if (active !== undefined) {
      query.isActive = active === 'true'
    }
    if (sent !== undefined) {
      query.isSent = sent === 'true'
    }

    const announcements = await Announcement.find(query)
      .populate('createdBy', 'name email')
      .populate('target.subjects', 'name')
      .sort({ createdAt: -1 })
    
    res.json({ success: true, announcements })
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Error fetching announcements', error: error.message })
  }
})

// Get announcement by ID
router.get('/:id', async (req, res) => {
  try {
    const announcement = await Announcement.findById(req.params.id)
      .populate('createdBy', 'name email')
      .populate('target.subjects', 'name')
    
    if (!announcement) {
      return res.status(404).json({ success: false, message: 'Announcement not found' })
    }
    
    res.json({ success: true, announcement })
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Error fetching announcement', error: error.message })
  }
})

// Generate announcement with AI
router.post('/generate', async (req, res) => {
  try {
    const { prompt, type, tone, targetAudience } = req.body

    if (!prompt) {
      return res.status(400).json({ success: false, message: 'Prompt is required' })
    }

    const systemPrompt = `You are a friendly and motivational educational assistant for CBSE students in Classes 9-12. 
Create warm, conversational, and encouraging announcements that:
- Use simple, relatable language
- Are age-appropriate for ${targetAudience || 'students'}
- Include specific, actionable advice
- Maintain a positive and supportive tone
- Are concise (100-200 words)
- Feel personal and authentic

Tone: ${tone || 'warm and motivational'}
Type: ${type || 'general'}`

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: prompt },
      ],
      temperature: 0.8,
      max_tokens: 500,
    })

    const generatedContent = completion.choices[0]?.message?.content || ''

    res.json({
      success: true,
      content: generatedContent,
      title: `Announcement - ${new Date().toLocaleDateString()}`,
    })
  } catch (error: any) {
    console.error('Error generating announcement:', error)
    res.status(500).json({ success: false, message: 'Error generating announcement', error: error.message })
  }
})

// Create announcement
router.post('/', async (req, res) => {
  try {
    const announcementData = {
      ...req.body,
      createdBy: req.body.createdBy || '507f1f77bcf86cd799439011', // Demo admin ID
    }

    const announcement = new Announcement(announcementData)
    await announcement.save()

    const populated = await Announcement.findById(announcement._id)
      .populate('createdBy', 'name email')
      .populate('target.subjects', 'name')

    res.json({ success: true, announcement: populated })
  } catch (error: any) {
    console.error('Error creating announcement:', error)
    res.status(500).json({ success: false, message: 'Error creating announcement', error: error.message })
  }
})

// Update announcement
router.put('/:id', async (req, res) => {
  try {
    const announcement = await Announcement.findByIdAndUpdate(req.params.id, req.body, { new: true })
      .populate('createdBy', 'name email')
      .populate('target.subjects', 'name')

    if (!announcement) {
      return res.status(404).json({ success: false, message: 'Announcement not found' })
    }

    res.json({ success: true, announcement })
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Error updating announcement', error: error.message })
  }
})

// Delete announcement
router.delete('/:id', async (req, res) => {
  try {
    const announcement = await Announcement.findByIdAndDelete(req.params.id)
    if (!announcement) {
      return res.status(404).json({ success: false, message: 'Announcement not found' })
    }
    res.json({ success: true, message: 'Announcement deleted successfully' })
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Error deleting announcement', error: error.message })
  }
})

// Send announcement (mark as sent and schedule if needed)
router.post('/:id/send', async (req, res) => {
  try {
    const announcement = await Announcement.findById(req.params.id)
    if (!announcement) {
      return res.status(404).json({ success: false, message: 'Announcement not found' })
    }

    announcement.isSent = true
    announcement.sentAt = new Date()
    await announcement.save()

    // TODO: Implement actual sending logic (email, push notifications, etc.)

    res.json({ success: true, message: 'Announcement sent successfully' })
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Error sending announcement', error: error.message })
  }
})

export default router

