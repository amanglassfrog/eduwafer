import express from 'express'
import mongoose from 'mongoose'
import { Subject, Question } from '../models'
import { Topic } from '../models/Topic'

const router = express.Router()

// Get all subjects
router.get('/', async (req, res) => {
  try {
    const { class: classNum, board } = req.query
    const query: any = {}
    
    if (classNum) {
      query.class = parseInt(classNum as string)
    }
    
    if (board) {
      query.board = board
    }
    
    const subjects = await Subject.find(query).sort({ class: 1, name: 1 })
    res.json({ subjects })
  } catch (error: any) {
    console.error('Error fetching subjects:', error)
    res.status(500).json({ message: 'Error fetching subjects', error: error.message })
  }
})

// Create new subject
router.post('/', async (req, res) => {
  try {
    const { name, class: classNum, board } = req.body

    // Check if subject already exists
    const existing = await Subject.findOne({ name, class: classNum, board })
    if (existing) {
      return res.status(400).json({ message: 'Subject already exists' })
    }

    const subject = new Subject({
      name,
      class: classNum,
      board: board || 'CBSE',
    })

    await subject.save()
    res.status(201).json(subject)
  } catch (error) {
    res.status(500).json({ message: 'Error creating subject', error })
  }
})

// Question CRUD operations (MUST come before /:id routes)
// Get all questions
router.get('/questions', async (req, res) => {
  try {
    const questions = await Question.find()
      .populate('topicId', 'title chapterId')
      .populate({
        path: 'topicId',
        populate: {
          path: 'chapterId',
          select: 'title chapterNumber subjectId',
          populate: {
            path: 'subjectId',
            select: 'name class'
          }
        }
      })
      .limit(100)
      .sort({ createdAt: -1 })
    res.json({ success: true, questions })
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Error fetching questions', error: error.message })
  }
})

// Create question
router.post('/questions', async (req, res) => {
  try {
    console.log('Creating question:', req.body)
    
    // If topicId is provided, fetch topic to get chapterId and subjectId
    let chapterId = req.body.chapterId
    let subjectId = req.body.subjectId
    
    if (req.body.topicId && !chapterId) {
      const topic = await Topic.findById(req.body.topicId).populate({
        path: 'chapterId',
        select: 'subjectId',
        populate: {
          path: 'subjectId',
          select: '_id'
        }
      })
      if (topic && topic.chapterId) {
        chapterId = topic.chapterId._id
        if (topic.chapterId.subjectId) {
          subjectId = topic.chapterId.subjectId._id || topic.chapterId.subjectId
        }
      }
    }
    
    const questionData = {
      ...req.body,
      ...(chapterId && { chapterId }),
      ...(subjectId && { subjectId }),
    }
    
    const question = new Question(questionData)
    await question.save()
    console.log('Question created:', question)
    res.json({ success: true, question })
  } catch (error: any) {
    console.error('Error creating question:', error)
    res.status(500).json({ success: false, message: 'Error creating question', error: error.message })
  }
})

// Update question
router.put('/questions/:id', async (req, res) => {
  try {
    const question = await Question.findByIdAndUpdate(req.params.id, req.body, { new: true })
    if (!question) {
      return res.status(404).json({ success: false, message: 'Question not found' })
    }
    res.json({ success: true, question })
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Error updating question', error: error.message })
  }
})

// Delete question
router.delete('/questions/:id', async (req, res) => {
  try {
    const question = await Question.findByIdAndDelete(req.params.id)
    if (!question) {
      return res.status(404).json({ success: false, message: 'Question not found' })
    }
    res.json({ success: true, message: 'Question deleted successfully' })
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Error deleting question', error: error.message })
  }
})

// Get subject by ID (MUST come after specific routes)
router.get('/:id', async (req, res) => {
  try {
    const subject = await Subject.findById(req.params.id)
    if (!subject) {
      return res.status(404).json({ message: 'Subject not found' })
    }
    res.json(subject)
  } catch (error) {
    res.status(500).json({ message: 'Error fetching subject', error })
  }
})

// Update subject
router.put('/:id', async (req, res) => {
  try {
    const subject = await Subject.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    )
    if (!subject) {
      return res.status(404).json({ message: 'Subject not found' })
    }
    res.json(subject)
  } catch (error) {
    res.status(500).json({ message: 'Error updating subject', error })
  }
})

// Delete subject
router.delete('/:id', async (req, res) => {
  try {
    const subject = await Subject.findByIdAndDelete(req.params.id)
    if (!subject) {
      return res.status(404).json({ message: 'Subject not found' })
    }
    res.json({ message: 'Subject deleted successfully' })
  } catch (error) {
    res.status(500).json({ message: 'Error deleting subject', error })
  }
})

export default router

