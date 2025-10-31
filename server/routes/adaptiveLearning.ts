import express from 'express'
import mongoose from 'mongoose'
import {
  createDiagnosticTest,
  calculateMasteryLevels,
  getAdaptiveQuestions,
  updateRevisionSchedule,
  getTopicsDueForRevision,
  generateStudyPlan,
  getUserStudyPlan,
  updateStudyPlanProgress,
} from '../services/adaptiveLearningService'
import { UserPerformance, ChapterMastery } from '../models'

const router = express.Router()

// Get chapter mastery for a user
router.get('/chapter-mastery', async (req, res) => {
  try {
    const { userId, chapterId } = req.query

    if (!userId || !chapterId) {
      return res.status(400).json({
        success: false,
        message: 'userId and chapterId are required',
      })
    }

    const mastery = await ChapterMastery.findOne({
      userId: new mongoose.Types.ObjectId(userId as string),
      chapterId: new mongoose.Types.ObjectId(chapterId as string),
    })

    if (!mastery) {
      return res.json({
        success: true,
        mastery: {
          masteryLevel: 0,
          totalQuestions: 0,
          correctAnswers: 0,
        },
      })
    }

    res.json({ success: true, mastery })
  } catch (error: any) {
    console.error('Error fetching chapter mastery:', error)
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
})

// Diagnostic Test Routes
router.post('/diagnostic/create', async (req, res) => {
  try {
    const { userId, subjectId } = req.body

    if (!userId || !subjectId) {
      return res.status(400).json({
        success: false,
        message: 'userId and subjectId are required',
      })
    }

    const result = await createDiagnosticTest(userId, subjectId)

    if (result.success) {
      res.json(result)
    } else {
      res.status(500).json(result)
    }
  } catch (error: any) {
    console.error('Error creating diagnostic test:', error)
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
})

router.post('/diagnostic/submit', async (req, res) => {
  try {
    const { userId, results } = req.body

    if (!userId || !results || !Array.isArray(results)) {
      return res.status(400).json({
        success: false,
        message: 'userId and results array are required',
      })
    }

    // Save performance data
    const performanceDocs = results.map((result: any) => ({
      userId: new mongoose.Types.ObjectId(userId),
      questionId: new mongoose.Types.ObjectId(result.questionId),
      chapterId: new mongoose.Types.ObjectId(result.chapterId),
      topicId: new mongoose.Types.ObjectId(result.topicId),
      subjectId: new mongoose.Types.ObjectId(result.subjectId),
      isCorrect: result.isCorrect,
      marksObtained: result.marksObtained,
      totalMarks: result.totalMarks,
      difficulty: result.difficulty,
      responseTime: result.responseTime || 0,
      attempts: result.attempts || 1,
      submittedAt: new Date(),
    }))

    await UserPerformance.insertMany(performanceDocs)

    // Calculate mastery levels
    const masteryResult = await calculateMasteryLevels(userId, results)

    if (masteryResult.success) {
      res.json(masteryResult)
    } else {
      res.status(500).json(masteryResult)
    }
  } catch (error: any) {
    console.error('Error submitting diagnostic test:', error)
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
})

// Adaptive Question Selection Routes
router.get('/questions/adaptive', async (req, res) => {
  try {
    const { userId, subjectId, count } = req.query

    if (!userId || !subjectId) {
      return res.status(400).json({
        success: false,
        message: 'userId and subjectId are required',
      })
    }

    const result = await getAdaptiveQuestions(
      userId as string,
      subjectId as string,
      count ? parseInt(count as string) : 10
    )

    if (result.success) {
      res.json(result)
    } else {
      res.status(500).json(result)
    }
  } catch (error: any) {
    console.error('Error getting adaptive questions:', error)
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
})

// Spaced Repetition Routes
router.post('/revision/update', async (req, res) => {
  try {
    const { userId, topicId, chapterId, subjectId, masteryLevel } = req.body

    if (!userId || !topicId || !chapterId || !subjectId || masteryLevel === undefined) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required',
      })
    }

    const result = await updateRevisionSchedule(
      userId,
      topicId,
      chapterId,
      subjectId,
      masteryLevel
    )

    if (result.success) {
      res.json(result)
    } else {
      res.status(500).json(result)
    }
  } catch (error: any) {
    console.error('Error updating revision schedule:', error)
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
})

router.get('/revision/due', async (req, res) => {
  try {
    const { userId } = req.query

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: 'userId is required',
      })
    }

    const result = await getTopicsDueForRevision(userId as string)

    if (result.success) {
      res.json(result)
    } else {
      res.status(500).json(result)
    }
  } catch (error: any) {
    console.error('Error getting topics due for revision:', error)
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
})

// Study Plan Routes
router.post('/study-plan/generate', async (req, res) => {
  try {
    const { userId, examDate, availableHoursPerDay, subjectId } = req.body

    if (!userId || !examDate || !availableHoursPerDay || !subjectId) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required',
      })
    }

    const result = await generateStudyPlan(
      userId,
      new Date(examDate),
      availableHoursPerDay,
      subjectId
    )

    if (result.success) {
      res.json(result)
    } else {
      res.status(500).json(result)
    }
  } catch (error: any) {
    console.error('Error generating study plan:', error)
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
})

router.get('/study-plan', async (req, res) => {
  try {
    const { userId } = req.query

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: 'userId is required',
      })
    }

    const result = await getUserStudyPlan(userId as string)

    if (result.success) {
      res.json(result)
    } else {
      res.status(404).json(result)
    }
  } catch (error: any) {
    console.error('Error getting study plan:', error)
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
})

router.put('/study-plan/progress', async (req, res) => {
  try {
    const { userId, progressPercentage } = req.body

    if (!userId || progressPercentage === undefined) {
      return res.status(400).json({
        success: false,
        message: 'userId and progressPercentage are required',
      })
    }

    const result = await updateStudyPlanProgress(userId, progressPercentage)

    if (result.success) {
      res.json(result)
    } else {
      res.status(500).json(result)
    }
  } catch (error: any) {
    console.error('Error updating study plan progress:', error)
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
})

export default router

