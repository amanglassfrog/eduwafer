import express from 'express'
import mongoose from 'mongoose'
import { StudentAnswer } from '../models'
import { evaluateMCQ, evaluateSubjective, evaluateNumeric } from '../services/evaluationService'
import { awardPoints, calculateAnswerPoints, trackStreak } from '../services/gamificationService'
import { checkAchievements } from '../services/achievementService'

const router = express.Router()

interface EvaluationRequest {
  questionId: string
  userId: string
  answer: any
  question: any
}

// Evaluate answer
router.post('/', async (req, res) => {
  try {
    const { questionId, userId, answer, question } = req.body

    // Validate required fields
    if (!questionId) {
      return res.status(400).json({ success: false, message: 'questionId is required' })
    }
    if (!userId) {
      return res.status(400).json({ success: false, message: 'userId is required' })
    }
    if (!answer) {
      return res.status(400).json({ success: false, message: 'answer is required' })
    }
    if (!question) {
      return res.status(400).json({ success: false, message: 'question is required' })
    }

    // Validate ObjectId format
    if (!mongoose.Types.ObjectId.isValid(questionId)) {
      return res.status(400).json({ 
        success: false, 
        message: `Invalid questionId format: "${questionId}". Must be a valid MongoDB ObjectId (24 hex characters).` 
      })
    }
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ 
        success: false, 
        message: `Invalid userId format: "${userId}". Must be a valid MongoDB ObjectId (24 hex characters).` 
      })
    }

    let evaluationResult

    // Evaluate based on question type
    switch (question.type) {
      case 'mcq':
        evaluationResult = await evaluateMCQ(question, answer.selectedOption)
        break

      case 'subjective':
        evaluationResult = await evaluateSubjective(question, answer.text)
        break

      case 'numeric':
        evaluationResult = await evaluateNumeric(question, answer.value)
        break

      case 'multiple-select':
        // Evaluate multiple select by comparing arrays
        const correctAnswers = question.correctAnswers.sort()
        const selectedAnswers = answer.selectedOptions.sort()
        const isCorrect = JSON.stringify(correctAnswers) === JSON.stringify(selectedAnswers)
        evaluationResult = {
          isCorrect,
          marksObtained: isCorrect ? question.marks : 0,
          totalMarks: question.marks,
          feedback: isCorrect
            ? '✅ All correct!'
            : '❌ Not all correct. Please review the options.',
        }
        break

      default:
        return res.status(400).json({ message: 'Unsupported question type' })
    }

    // Save to database
    const studentAnswer = new StudentAnswer({
      userId,
      questionId,
      answerText: JSON.stringify(answer),
      isCorrect: evaluationResult.isCorrect,
      marksObtained: evaluationResult.marksObtained,
      aiFeedback: evaluationResult.feedback,
      submittedAt: new Date(),
    })

    await studentAnswer.save()

    // Award points if correct
    if (evaluationResult.isCorrect) {
      const points = calculateAnswerPoints(question.difficulty)
      await awardPoints(userId, `Correct answer (${question.difficulty})`, points, {
        questionId,
        chapterId: question.chapterId,
        topicId: question.topicId,
      })
    }

    // Track streak
    await trackStreak(userId, 0, 1)

    // Check for achievements
    const achievementResult = await checkAchievements(
      userId,
      evaluationResult.isCorrect ? 'question_answered_correct' : 'question_answered',
      {
        questionId,
        chapterId: question.chapterId,
        topicId: question.topicId,
        difficulty: question.difficulty,
      }
    )

    // Return evaluation result with achievements
    res.json({
      success: true,
      result: evaluationResult,
      achievements: achievementResult.newlyEarned || [],
    })
  } catch (error: any) {
    console.error('Evaluation error:', error)
    res.status(500).json({
      success: false,
      message: error.message || 'Evaluation failed',
    })
  }
})

// Get evaluation results for a user
router.get('/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params
    const answers = await StudentAnswer.find({ userId })
      .sort({ submittedAt: -1 })
      .limit(50)

    res.json(answers)
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Failed to fetch results' })
  }
})

export default router


