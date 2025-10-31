import express from 'express'
import { Chapter } from '../models/Chapter'
import mongoose from 'mongoose'

const router = express.Router()

// Get chapters by subject
router.get('/', async (req, res) => {
  try {
    const { subjectId } = req.query
    const query: any = {}
    
    if (subjectId) {
      query.subjectId = subjectId
    }

    const chapters = await Chapter.find(query)
      .sort({ chapterNumber: 1 })
      .populate('subjectId', 'name class')
    
    res.json({ success: true, chapters })
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Error fetching chapters', error: error.message })
  }
})

// Get chapter by ID
router.get('/:id', async (req, res) => {
  try {
    const chapter = await Chapter.findById(req.params.id).populate('subjectId', 'name class')
    if (!chapter) {
      return res.status(404).json({ success: false, message: 'Chapter not found' })
    }
    res.json({ success: true, chapter })
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Error fetching chapter', error: error.message })
  }
})

// Create chapter
router.post('/', async (req, res) => {
  try {
    const { subjectId, chapterNumber, title, difficulty, marksWeightage, questionTypes, cbseTopics, description } = req.body

    // Check if chapter number already exists for this subject
    const existing = await Chapter.findOne({ subjectId, chapterNumber })
    if (existing) {
      return res.status(400).json({ message: 'Chapter number already exists for this subject' })
    }

    const chapter = new Chapter({
      subjectId,
      chapterNumber,
      title,
      difficulty: difficulty || 'medium',
      marksWeightage,
      questionTypes,
      cbseTopics,
      description,
    })

    await chapter.save()
    const populated = await Chapter.findById(chapter._id).populate('subjectId', 'name class')
    res.status(201).json(populated)
  } catch (error: any) {
    res.status(500).json({ message: 'Error creating chapter', error: error.message })
  }
})

// Update chapter
router.put('/:id', async (req, res) => {
  try {
    const { title, difficulty, marksWeightage, questionTypes, cbseTopics, description, contentBlocks } = req.body

    const updateData: any = {}
    if (title) updateData.title = title
    if (difficulty) updateData.difficulty = difficulty
    if (marksWeightage !== undefined) updateData.marksWeightage = marksWeightage
    if (questionTypes) updateData.questionTypes = questionTypes
    if (cbseTopics) updateData.cbseTopics = cbseTopics
    if (description !== undefined) updateData.description = description
    if (contentBlocks !== undefined) updateData.contentBlocks = contentBlocks

    const chapter = await Chapter.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).populate('subjectId', 'name class')

    if (!chapter) {
      return res.status(404).json({ message: 'Chapter not found' })
    }

    res.json(chapter)
  } catch (error: any) {
    res.status(500).json({ message: 'Error updating chapter', error: error.message })
  }
})

// Delete chapter
router.delete('/:id', async (req, res) => {
  try {
    const chapter = await Chapter.findByIdAndDelete(req.params.id)
    if (!chapter) {
      return res.status(404).json({ message: 'Chapter not found' })
    }
    res.json({ message: 'Chapter deleted successfully' })
  } catch (error: any) {
    res.status(500).json({ message: 'Error deleting chapter', error: error.message })
  }
})

export default router

