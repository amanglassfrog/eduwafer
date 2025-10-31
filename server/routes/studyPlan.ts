import { Router } from 'express'
import { generateStudyPlan, getStudyPlan, updateProgress } from '../services/studyPlanService'

const router = Router()

// Generate new study plan
router.post('/generate', async (req, res) => {
  try {
    const { userId, examDate, chapters, availableHoursPerDay, weakChapters, learningPace } = req.body

    console.log('Study plan generation request:', {
      userId,
      examDate,
      chaptersCount: chapters?.length,
      availableHoursPerDay,
      weakChaptersCount: weakChapters?.length,
      learningPace,
    })

    if (!userId || !examDate || !chapters || !availableHoursPerDay) {
      console.log('Missing fields:', { userId: !!userId, examDate: !!examDate, chapters: !!chapters, availableHoursPerDay: !!availableHoursPerDay })
      return res.status(400).json({
        success: false,
        error: 'Missing required fields',
      })
    }

    const result = await generateStudyPlan({
      userId,
      examDate: new Date(examDate),
      chapters,
      availableHoursPerDay,
      weakChapters: weakChapters || [],
      learningPace: learningPace || 'medium',
    })

    if (result.success) {
      res.json(result)
    } else {
      res.status(400).json(result)
    }
  } catch (error: any) {
    console.error('Error generating study plan:', error)
    res.status(500).json({
      success: false,
      error: error.message,
    })
  }
})

// Get current study plan
router.get('/:userId', async (req, res) => {
  try {
    const { userId } = req.params
    const result = await getStudyPlan(userId)

    if (result.success) {
      res.json(result)
    } else {
      res.status(404).json(result)
    }
  } catch (error: any) {
    console.error('Error fetching study plan:', error)
    res.status(500).json({
      success: false,
      error: error.message,
    })
  }
})

// Update progress
router.patch('/progress/:userId', async (req, res) => {
  try {
    const { userId } = req.params
    const { completedTask } = req.body

    const result = await updateProgress(userId, completedTask)

    if (result.success) {
      res.json(result)
    } else {
      res.status(400).json(result)
    }
  } catch (error: any) {
    console.error('Error updating progress:', error)
    res.status(500).json({
      success: false,
      error: error.message,
    })
  }
})

export default router

