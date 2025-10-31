import express from 'express'
import { StudyPlanTemplate } from '../models/StudyPlanTemplate'
import { Chapter } from '../models/Chapter'
import { Subject } from '../models/Subject'
import OpenAI from 'openai'

const router = express.Router()
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

// Get all templates
router.get('/', async (req, res) => {
  try {
    const { class: classNum, subjectId } = req.query
    const query: any = {}
    
    if (classNum) query.class = parseInt(classNum as string)
    if (subjectId) query.subjectId = subjectId
    
    const templates = await StudyPlanTemplate.find(query)
      .populate('subjectId', 'name class')
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 })
    
    res.json({ success: true, templates })
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Error fetching templates', error: error.message })
  }
})

// Get template by ID
router.get('/:id', async (req, res) => {
  try {
    const template = await StudyPlanTemplate.findById(req.params.id)
      .populate('subjectId', 'name class')
      .populate('createdBy', 'name email')
      .populate('weeks.chapters')
      .populate('weeks.subjects')
    
    if (!template) {
      return res.status(404).json({ success: false, message: 'Template not found' })
    }
    
    res.json({ success: true, template })
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Error fetching template', error: error.message })
  }
})

// Generate template with AI
router.post('/generate', async (req, res) => {
  try {
    const { class: classNum, subjectId, totalWeeks, examDate, averageHoursPerDay, revisionBufferPercent } = req.body

    if (!subjectId) {
      return res.status(400).json({ success: false, message: 'Subject ID is required for AI generation' })
    }

    const subject = await Subject.findById(subjectId)
    if (!subject) {
      return res.status(404).json({ success: false, message: 'Subject not found' })
    }

    // Fetch all chapters for the subject
    const chapters = await Chapter.find({ subjectId }).sort({ chapterNumber: 1 })
    
    if (chapters.length === 0) {
      return res.status(400).json({ 
        success: false, 
        message: `No chapters found for ${subject.name}. Please add chapters first.` 
      })
    }

    console.log(`Generating ${totalWeeks}-week plan for ${subject.name} with ${chapters.length} chapters`)

    // Calculate time distribution
    const totalHours = totalWeeks * 7 * averageHoursPerDay
    const revisionHours = Math.floor(totalHours * (revisionBufferPercent / 100))
    const studyHours = totalHours - revisionHours

    // Calculate weeks for revision (distribute evenly)
    const revisionWeeks = Math.floor(totalWeeks * (revisionBufferPercent / 100))
    const studyWeeks = totalWeeks - revisionWeeks

    // Calculate hours per chapter
    const hoursPerChapter = studyHours / chapters.length

    // Build weeks array
    const weeks: any[] = []
    let chapterIndex = 0
    let revisionWeekIndex = 0

    // Distribute revision weeks evenly
    const revisionPositions = []
    if (revisionWeeks > 0) {
      const interval = Math.floor(totalWeeks / (revisionWeeks + 1))
      for (let i = interval; i < totalWeeks; i += interval) {
        if (revisionPositions.length < revisionWeeks) {
          revisionPositions.push(i)
        }
      }
    }

    for (let weekNum = 1; weekNum <= totalWeeks; weekNum++) {
      if (revisionPositions.includes(weekNum) && revisionWeekIndex < revisionWeeks) {
        // Revision week
        weeks.push({
          weekNumber: weekNum,
          type: 'revision',
          chapters: [],
          estimatedHours: averageHoursPerDay * 7,
          description: 'Revision week - review previously covered chapters',
        })
        revisionWeekIndex++
      } else if (weekNum % 4 === 0 && Math.random() > 0.5) {
        // Test week (every 4th week, randomly)
        weeks.push({
          weekNumber: weekNum,
          type: 'test',
          chapters: [],
          estimatedHours: averageHoursPerDay * 7,
          description: 'Test week - assess progress',
        })
      } else {
        // Study week
        const chaptersForWeek: string[] = []
        const chaptersPerWeek = Math.ceil(chapters.length / studyWeeks)
        
        for (let i = 0; i < chaptersPerWeek && chapterIndex < chapters.length; i++) {
          chaptersForWeek.push(chapters[chapterIndex]._id.toString())
          chapterIndex++
        }

        weeks.push({
          weekNumber: weekNum,
          type: 'study',
          chapters: chaptersForWeek,
          estimatedHours: averageHoursPerDay * 7,
          description: `Study week covering ${chaptersForWeek.length} chapter(s)`,
        })
      }
    }

    // Fill remaining weeks if chapters run out
    while (weeks.length < totalWeeks) {
      weeks.push({
        weekNumber: weeks.length + 1,
        type: 'study',
        chapters: [],
        estimatedHours: averageHoursPerDay * 7,
        description: 'Additional study week',
      })
    }

    const template = {
      title: `${subject.name} - ${totalWeeks} Week Study Plan`,
      description: `AI-generated ${totalWeeks}-week study plan for ${subject.name} with ${revisionBufferPercent}% revision buffer`,
      class: classNum,
      subjectId: subjectId,
      totalWeeks,
      examDate: examDate || undefined,
      averageHoursPerDay,
      revisionBufferPercent,
      weeks,
      isActive: true,
    }

    console.log(`Generated plan with ${weeks.length} weeks, ${chapters.length} chapters distributed`)

    res.json({
      success: true,
      template,
      message: `Generated ${totalWeeks}-week plan with ${revisionBufferPercent}% revision buffer`,
    })
  } catch (error: any) {
    console.error('Error generating template:', error)
    res.status(500).json({ success: false, message: 'Error generating template', error: error.message })
  }
})

// Create template
router.post('/', async (req, res) => {
  try {
    const templateData = {
      ...req.body,
      createdBy: req.body.createdBy || '507f1f77bcf86cd799439011', // Demo admin ID
    }

    const template = new StudyPlanTemplate(templateData)
    await template.save()

    const populated = await StudyPlanTemplate.findById(template._id)
      .populate('subjectId', 'name class')
      .populate('createdBy', 'name email')

    res.json({ success: true, template: populated })
  } catch (error: any) {
    console.error('Error creating template:', error)
    res.status(500).json({ success: false, message: 'Error creating template', error: error.message })
  }
})

// Update template
router.put('/:id', async (req, res) => {
  try {
    const template = await StudyPlanTemplate.findByIdAndUpdate(req.params.id, req.body, { new: true })
      .populate('subjectId', 'name class')
      .populate('createdBy', 'name email')

    if (!template) {
      return res.status(404).json({ success: false, message: 'Template not found' })
    }

    res.json({ success: true, template })
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Error updating template', error: error.message })
  }
})

// Delete template
router.delete('/:id', async (req, res) => {
  try {
    const template = await StudyPlanTemplate.findByIdAndDelete(req.params.id)
    if (!template) {
      return res.status(404).json({ success: false, message: 'Template not found' })
    }
    res.json({ success: true, message: 'Template deleted successfully' })
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Error deleting template', error: error.message })
  }
})

export default router

