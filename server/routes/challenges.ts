import express from 'express'
import {
  generateDailyChallenge,
  getTodayChallenge,
  getUserChallengeProgress,
  submitChallengeAnswer,
  completeChallenge,
  getChallengeHistory,
  getChallengeStreak,
} from '../services/challengeService'

const router = express.Router()

// Generate daily challenge (manual trigger)
router.post('/generate', async (req, res) => {
  try {
    const result = await generateDailyChallenge()

    if (result.success) {
      res.json(result)
    } else {
      res.status(500).json(result)
    }
  } catch (error: any) {
    console.error('Error generating challenge:', error)
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
})

// Get today's challenge
router.get('/today', async (req, res) => {
  try {
    const result = await getTodayChallenge()

    if (result.success) {
      res.json(result)
    } else {
      res.status(500).json(result)
    }
  } catch (error: any) {
    console.error('Error getting today challenge:', error)
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
})

// Get user's challenge progress
router.get('/progress/:userId/:challengeId', async (req, res) => {
  try {
    const { userId, challengeId } = req.params
    const result = await getUserChallengeProgress(userId, challengeId)

    if (result.success) {
      res.json(result)
    } else {
      res.status(500).json(result)
    }
  } catch (error: any) {
    console.error('Error getting challenge progress:', error)
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
})

// Submit challenge answer
router.post('/answer', async (req, res) => {
  try {
    const { userId, challengeId, questionId, isCorrect } = req.body

    if (!userId || !challengeId || !questionId || isCorrect === undefined) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required',
      })
    }

    const result = await submitChallengeAnswer(userId, challengeId, questionId, isCorrect)

    if (result.success) {
      res.json(result)
    } else {
      res.status(500).json(result)
    }
  } catch (error: any) {
    console.error('Error submitting challenge answer:', error)
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
})

// Complete challenge
router.post('/complete', async (req, res) => {
  try {
    const { userId, challengeId } = req.body

    if (!userId || !challengeId) {
      return res.status(400).json({
        success: false,
        message: 'userId and challengeId are required',
      })
    }

    const result = await completeChallenge(userId, challengeId)

    if (result.success) {
      res.json(result)
    } else {
      res.status(400).json(result)
    }
  } catch (error: any) {
    console.error('Error completing challenge:', error)
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
})

// Get challenge history
router.get('/history/:userId', async (req, res) => {
  try {
    const { userId } = req.params
    const { days = 30 } = req.query

    const result = await getChallengeHistory(userId, parseInt(days as string))

    if (result.success) {
      res.json(result)
    } else {
      res.status(500).json(result)
    }
  } catch (error: any) {
    console.error('Error getting challenge history:', error)
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
})

// Get challenge streak
router.get('/streak/:userId', async (req, res) => {
  try {
    const { userId } = req.params
    const result = await getChallengeStreak(userId)

    if (result.success) {
      res.json(result)
    } else {
      res.status(500).json(result)
    }
  } catch (error: any) {
    console.error('Error getting challenge streak:', error)
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
})

export default router

