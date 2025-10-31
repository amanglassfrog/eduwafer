import express from 'express'
import {
  awardPoints,
  awardCoins,
  spendCoins,
  trackStreak,
  freezeStreak,
  getUserGamificationStats,
  calculateAnswerPoints,
} from '../services/gamificationService'
import { UserStreak } from '../models/UserStreak'

const router = express.Router()

// Get user streak
router.get('/streak/:userId', async (req, res) => {
  try {
    const { userId } = req.params
    const streak = await UserStreak.findOne({ userId })
    
    if (!streak) {
      return res.json({
        success: true,
        streak: {
          currentStreak: 0,
          longestStreak: 0,
          lastActiveDate: new Date(),
        },
      })
    }
    
    res.json({ success: true, streak })
  } catch (error: any) {
    console.error('Error getting streak:', error)
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
})

// Get user gamification stats
router.get('/stats/:userId', async (req, res) => {
  try {
    const { userId } = req.params
    const result = await getUserGamificationStats(userId)
    
    if (result.success) {
      res.json(result)
    } else {
      res.status(500).json(result)
    }
  } catch (error: any) {
    console.error('Error getting gamification stats:', error)
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
})

// Award points
router.post('/points/award', async (req, res) => {
  try {
    const { userId, action, points, metadata } = req.body
    
    if (!userId || !action || points === undefined) {
      return res.status(400).json({
        success: false,
        message: 'userId, action, and points are required',
      })
    }
    
    const result = await awardPoints(userId, action, points, metadata)
    
    if (result.success) {
      res.json(result)
    } else {
      res.status(500).json(result)
    }
  } catch (error: any) {
    console.error('Error awarding points:', error)
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
})

// Award coins
router.post('/coins/award', async (req, res) => {
  try {
    const { userId, reason, amount } = req.body
    
    if (!userId || !reason || amount === undefined) {
      return res.status(400).json({
        success: false,
        message: 'userId, reason, and amount are required',
      })
    }
    
    const result = await awardCoins(userId, reason, amount)
    
    if (result.success) {
      res.json(result)
    } else {
      res.status(500).json(result)
    }
  } catch (error: any) {
    console.error('Error awarding coins:', error)
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
})

// Spend coins
router.post('/coins/spend', async (req, res) => {
  try {
    const { userId, reason, amount } = req.body
    
    if (!userId || !reason || amount === undefined) {
      return res.status(400).json({
        success: false,
        message: 'userId, reason, and amount are required',
      })
    }
    
    const result = await spendCoins(userId, reason, amount)
    
    if (result.success) {
      res.json(result)
    } else {
      res.status(400).json(result)
    }
  } catch (error: any) {
    console.error('Error spending coins:', error)
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
})

// Track streak
router.post('/streak/track', async (req, res) => {
  try {
    const { userId, activityMinutes, questionsAttempted } = req.body
    
    if (!userId) {
      return res.status(400).json({
        success: false,
        message: 'userId is required',
      })
    }
    
    const result = await trackStreak(
      userId,
      activityMinutes || 0,
      questionsAttempted || 0
    )
    
    if (result.success) {
      res.json(result)
    } else {
      res.status(500).json(result)
    }
  } catch (error: any) {
    console.error('Error tracking streak:', error)
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
})

// Freeze streak
router.post('/streak/freeze', async (req, res) => {
  try {
    const { userId } = req.body
    
    if (!userId) {
      return res.status(400).json({
        success: false,
        message: 'userId is required',
      })
    }
    
    const result = await freezeStreak(userId)
    
    if (result.success) {
      res.json(result)
    } else {
      res.status(400).json(result)
    }
  } catch (error: any) {
    console.error('Error freezing streak:', error)
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
})

export default router

