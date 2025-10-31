import express from 'express'
import {
  getLeaderboard,
  getUserRank,
  clearLeaderboardCache,
  getGlobalLeaderboard,
  getClassLeaderboard,
  getSubjectLeaderboard,
  getSchoolLeaderboard,
  getFriendsLeaderboard,
} from '../services/leaderboardService'

const router = express.Router()

// Get leaderboard
router.get('/', async (req, res) => {
  try {
    const {
      type = 'global',
      limit,
      offset,
      userId,
      class: classLevel,
      subjectId,
      schoolId,
    } = req.query

    const options = {
      type: type as any,
      limit: limit ? parseInt(limit as string) : 50,
      offset: offset ? parseInt(offset as string) : 0,
      userId: userId as string,
      class: classLevel as string,
      subjectId: subjectId as string,
      schoolId: schoolId as string,
    }

    const result = await getLeaderboard(options)

    if (result.success) {
      res.json(result)
    } else {
      res.status(500).json(result)
    }
  } catch (error: any) {
    console.error('Error getting leaderboard:', error)
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
})

// Get global leaderboard
router.get('/global', async (req, res) => {
  try {
    const { limit = 50 } = req.query
    const result = await getGlobalLeaderboard(parseInt(limit as string))

    if (result.success) {
      res.json(result)
    } else {
      res.status(500).json(result)
    }
  } catch (error: any) {
    console.error('Error getting global leaderboard:', error)
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
})

// Get class leaderboard
router.get('/class/:class', async (req, res) => {
  try {
    const { class: classLevel } = req.params
    const { limit = 50 } = req.query
    const result = await getClassLeaderboard(classLevel, parseInt(limit as string))

    if (result.success) {
      res.json(result)
    } else {
      res.status(500).json(result)
    }
  } catch (error: any) {
    console.error('Error getting class leaderboard:', error)
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
})

// Get subject leaderboard
router.get('/subject/:subjectId', async (req, res) => {
  try {
    const { subjectId } = req.params
    const { limit = 50 } = req.query
    const result = await getSubjectLeaderboard(subjectId, parseInt(limit as string))

    if (result.success) {
      res.json(result)
    } else {
      res.status(500).json(result)
    }
  } catch (error: any) {
    console.error('Error getting subject leaderboard:', error)
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
})

// Get school leaderboard
router.get('/school/:schoolId', async (req, res) => {
  try {
    const { schoolId } = req.params
    const { limit = 50 } = req.query
    const result = await getSchoolLeaderboard(schoolId, parseInt(limit as string))

    if (result.success) {
      res.json(result)
    } else {
      res.status(500).json(result)
    }
  } catch (error: any) {
    console.error('Error getting school leaderboard:', error)
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
})

// Get friends leaderboard
router.get('/friends/:userId', async (req, res) => {
  try {
    const { userId } = req.params
    const { limit = 50 } = req.query
    const result = await getFriendsLeaderboard(userId, parseInt(limit as string))

    if (result.success) {
      res.json(result)
    } else {
      res.status(500).json(result)
    }
  } catch (error: any) {
    console.error('Error getting friends leaderboard:', error)
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
})

// Get user's rank
router.get('/rank/:userId', async (req, res) => {
  try {
    const { userId } = req.params
    const { type = 'global' } = req.query

    const result = await getUserRank(userId, type as string)

    if (result.success) {
      res.json(result)
    } else {
      res.status(500).json(result)
    }
  } catch (error: any) {
    console.error('Error getting user rank:', error)
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
})

// Clear cache (admin only)
router.post('/cache/clear', async (req, res) => {
  try {
    const result = clearLeaderboardCache()
    res.json(result)
  } catch (error: any) {
    console.error('Error clearing cache:', error)
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
})

export default router

