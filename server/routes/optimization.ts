import express from 'express'
import { runAIOptimization, getLatestOptimizationResults } from '../services/aiOptimizationService'
import { OptimizationResult } from '../models/OptimizationResult'

const router = express.Router()

// Get latest optimization results
router.get('/latest', async (req, res) => {
  try {
    const results = await getLatestOptimizationResults()
    res.json({ success: true, results })
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Error fetching optimization results', error: error.message })
  }
})

// Get all optimization results (history)
router.get('/', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit as string) || 10
    const results = await OptimizationResult.find()
      .sort({ timestamp: -1 })
      .limit(limit)
      .populate('difficultyUpdates.questionId', 'questionText type difficulty')
      .populate('contentHealthAlerts.chapterId', 'title chapterNumber')
      .populate('contentHealthAlerts.subjectId', 'name')
      .populate('syllabusSuggestions.chapterId', 'title chapterNumber')
      .lean()

    res.json({ success: true, results })
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Error fetching optimization results', error: error.message })
  }
})

// Get unacknowledged alerts
router.get('/alerts/unacknowledged', async (req, res) => {
  try {
    const latest = await OptimizationResult.findOne()
      .sort({ timestamp: -1 })
      .select('contentHealthAlerts')
      .lean()

    if (!latest) {
      return res.json({ success: true, alerts: [] })
    }

    const unacknowledged = latest.contentHealthAlerts.filter((alert: any) => !alert.acknowledged)
    res.json({ success: true, alerts: unacknowledged })
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Error fetching alerts', error: error.message })
  }
})

// Acknowledge an alert
router.post('/alerts/:alertIndex/acknowledge', async (req, res) => {
  try {
    const alertIndex = parseInt(req.params.alertIndex)
    const latest = await OptimizationResult.findOne().sort({ timestamp: -1 })

    if (!latest) {
      return res.status(404).json({ success: false, message: 'No optimization results found' })
    }

    if (latest.contentHealthAlerts[alertIndex]) {
      latest.contentHealthAlerts[alertIndex].acknowledged = true
      await latest.save()
      res.json({ success: true, message: 'Alert acknowledged' })
    } else {
      res.status(404).json({ success: false, message: 'Alert not found' })
    }
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Error acknowledging alert', error: error.message })
  }
})

// Manually trigger optimization (for testing)
router.post('/run', async (req, res) => {
  try {
    console.log('Manual AI optimization triggered')
    const result = await runAIOptimization()
    res.json({ success: true, result })
  } catch (error: any) {
    console.error('Error running optimization:', error)
    res.status(500).json({ success: false, message: 'Error running optimization', error: error.message })
  }
})

export default router

