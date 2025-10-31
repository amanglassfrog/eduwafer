import express from 'express'
import { Chapter } from '../models/Chapter'
import { Question } from '../models/Question'
import mongoose from 'mongoose'

const router = express.Router()

// Get flashcards for a user
router.get('/flashcards', async (req, res) => {
  try {
    const { userId, subjects } = req.query

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: 'userId is required',
      })
    }

    const subjectIds = subjects ? (subjects as string).split(',').map((id) => new mongoose.Types.ObjectId(id)) : []

    const query: any = {}
    if (subjectIds.length > 0) {
      query.subjectId = { $in: subjectIds }
    }

    const chapters = await Chapter.find(query)
      .populate('subjectId', 'name class')
      .sort({ chapterNumber: 1 })

    const flashcards: any[] = []

    chapters.forEach((chapter: any) => {
      chapter.contentBlocks?.forEach((block: any) => {
        if (block.type === 'flashcard' && block.data) {
          if (block.data.flashcards && Array.isArray(block.data.flashcards)) {
            block.data.flashcards.forEach((fc: any, idx: number) => {
              flashcards.push({
                id: `${block.id}-${idx}`,
                question: fc.question || '',
                answer: fc.answer || '',
                chapterId: chapter._id,
                chapterTitle: chapter.title,
                subjectId: chapter.subjectId._id || chapter.subjectId,
                subjectName: chapter.subjectId.name || 'Subject',
                mnemonic: fc.mnemonic,
              })
            })
          } else if (block.data.question && block.data.answer) {
            flashcards.push({
              id: block.id,
              question: block.data.question,
              answer: block.data.answer,
              chapterId: chapter._id,
              chapterTitle: chapter.title,
              subjectId: chapter.subjectId._id || chapter.subjectId,
              subjectName: chapter.subjectId.name || 'Subject',
              mnemonic: block.data.mnemonic,
            })
          }
        }
      })
    })

    res.json({
      success: true,
      flashcards,
    })
  } catch (error: any) {
    console.error('Error fetching flashcards:', error)
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
})

export default router


