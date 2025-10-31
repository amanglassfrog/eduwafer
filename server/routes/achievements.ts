import express from 'express'
import {
  initializeAchievements,
  checkAchievements,
  getUserAchievements,
  markAchievementNotified,
} from '../services/achievementService'

const router = express.Router()

// Initialize achievements (admin only)
router.post('/initialize', async (req, res) => {
  try {
    await initializeAchievements()
    res.json({ success: true, message: 'Achievements initialized' })
  } catch (error: any) {
    console.error('Error initializing achievements:', error)
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
})

// Check achievements (background job)
router.post('/check', async (req, res) => {
  try {
    const { userId, action, metadata } = req.body

    if (!userId || !action) {
      return res.status(400).json({
        success: false,
        message: 'userId and action are required',
      })
    }

    const result = await checkAchievements(userId, action, metadata)

    if (result.success) {
      res.json(result)
    } else {
      res.status(500).json(result)
    }
  } catch (error: any) {
    console.error('Error checking achievements:', error)
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
})

// Get user achievements
router.get('/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params
    const result = await getUserAchievements(userId)

    if (result.success) {
      res.json(result)
    } else {
      res.status(500).json(result)
    }
  } catch (error: any) {
    console.error('Error getting user achievements:', error)
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
})

// Mark achievement as notified
router.put('/notify/:userId/:achievementId', async (req, res) => {
  try {
    const { userId, achievementId } = req.params
    const result = await markAchievementNotified(userId, achievementId)

    if (result.success) {
      res.json(result)
    } else {
      res.status(500).json(result)
    }
  } catch (error: any) {
    console.error('Error marking achievement as notified:', error)
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
})

export default router

