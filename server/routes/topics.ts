import express from 'express'
import { Topic } from '../models/Topic'

const router = express.Router()

// Get topics by chapter
router.get('/', async (req, res) => {
  try {
    const { chapterId } = req.query
    const query: any = {}
    
    if (chapterId) {
      query.chapterId = chapterId
    }

    const topics = await Topic.find(query)
      .sort({ createdAt: 1 })
      .populate({
        path: 'chapterId',
        select: 'title chapterNumber subjectId',
        populate: {
          path: 'subjectId',
          select: 'name class'
        }
      })
    
    res.json(topics)
  } catch (error: any) {
    res.status(500).json({ message: 'Error fetching topics', error: error.message })
  }
})

// Get topic by ID
router.get('/:id', async (req, res) => {
  try {
    const topic = await Topic.findById(req.params.id).populate({
      path: 'chapterId',
      select: 'title chapterNumber subjectId',
      populate: {
        path: 'subjectId',
        select: 'name class'
      }
    })
    if (!topic) {
      return res.status(404).json({ message: 'Topic not found' })
    }
    res.json(topic)
  } catch (error: any) {
    res.status(500).json({ message: 'Error fetching topic', error: error.message })
  }
})

// Create topic
router.post('/', async (req, res) => {
  try {
    const { chapterId, title, estimatedTime } = req.body

    if (!chapterId || !title || !estimatedTime) {
      return res.status(400).json({ message: 'chapterId, title, and estimatedTime are required' })
    }

    const topic = new Topic({
      chapterId,
      title,
      estimatedTime,
    })

    await topic.save()
    const populated = await Topic.findById(topic._id).populate({
      path: 'chapterId',
      select: 'title chapterNumber subjectId',
      populate: {
        path: 'subjectId',
        select: 'name class'
      }
    })
    res.status(201).json(populated)
  } catch (error: any) {
    res.status(500).json({ message: 'Error creating topic', error: error.message })
  }
})

// Update topic
router.put('/:id', async (req, res) => {
  try {
    const topic = await Topic.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate({
      path: 'chapterId',
      select: 'title chapterNumber subjectId',
      populate: {
        path: 'subjectId',
        select: 'name class'
      }
    })

    if (!topic) {
      return res.status(404).json({ message: 'Topic not found' })
    }

    res.json(topic)
  } catch (error: any) {
    res.status(500).json({ message: 'Error updating topic', error: error.message })
  }
})

// Delete topic
router.delete('/:id', async (req, res) => {
  try {
    const topic = await Topic.findByIdAndDelete(req.params.id)
    if (!topic) {
      return res.status(404).json({ message: 'Topic not found' })
    }
    res.json({ message: 'Topic deleted successfully' })
  } catch (error: any) {
    res.status(500).json({ message: 'Error deleting topic', error: error.message })
  }
})

export default router
