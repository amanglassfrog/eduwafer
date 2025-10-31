import express from 'express'
import { UserPerformance } from '../models/UserPerformance'
import { StudentAnswer } from '../models/StudentAnswer'
import { Chapter } from '../models/Chapter'
import { Subject } from '../models/Subject'
import { Question } from '../models/Question'
import { ChapterMastery } from '../models/ChapterMastery'
import { StudentProfile } from '../models/StudentProfile'

const router = express.Router()

// Get average scores per subject
router.get('/average-scores', async (req, res) => {
  try {
    const { class: classNum } = req.query
    
    const query: any = {}
    if (classNum) {
      // Get users of this class
      const profiles = await StudentProfile.find({ class: parseInt(classNum as string) })
      const userIds = profiles.map((p) => p.userId)
      query.userId = { $in: userIds }
    }

    const performances = await UserPerformance.find(query)
      .populate('subjectId', 'name class')
      .lean()

    // Group by subject
    const subjectScores: Record<string, { total: number; count: number; name: string }> = {}
    
    performances.forEach((p: any) => {
      if (!p.subjectId) return
      const subjectId = p.subjectId._id.toString()
      const subjectName = p.subjectId.name
      
      if (!subjectScores[subjectId]) {
        subjectScores[subjectId] = { total: 0, count: 0, name: subjectName }
      }
      
      subjectScores[subjectId].total += (p.marksObtained / p.totalMarks) * 100
      subjectScores[subjectId].count += 1
    })

    const averages = Object.entries(subjectScores).map(([id, data]) => ({
      subjectId: id,
      subjectName: data.name,
      averageScore: data.count > 0 ? Math.round((data.total / data.count) * 100) / 100 : 0,
      totalAttempts: data.count,
    }))

    res.json({ success: true, data: averages })
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Error fetching average scores', error: error.message })
  }
})

// Get most attempted chapters
router.get('/most-attempted-chapters', async (req, res) => {
  try {
    const { class: classNum, limit = 10 } = req.query
    
    const query: any = {}
    if (classNum) {
      const profiles = await StudentProfile.find({ class: parseInt(classNum as string) })
      const userIds = profiles.map((p) => p.userId)
      query.userId = { $in: userIds }
    }

    const performances = await UserPerformance.aggregate([
      { $match: query },
      {
        $group: {
          _id: '$chapterId',
          attemptCount: { $sum: 1 },
          uniqueUsers: { $addToSet: '$userId' },
        },
      },
      { $sort: { attemptCount: -1 } },
      { $limit: parseInt(limit as string) },
    ])

    const chapterIds = performances.map((p) => p._id)
    const chapters = await Chapter.find({ _id: { $in: chapterIds } })
      .populate('subjectId', 'name')
      .lean()

    const chapterMap = new Map(chapters.map((c: any) => [c._id.toString(), c]))

    const result = performances.map((p) => {
      const chapter = chapterMap.get(p._id.toString())
      return {
        chapterId: p._id.toString(),
        chapterTitle: chapter?.title || 'Unknown',
        chapterNumber: chapter?.chapterNumber || 0,
        subjectName: chapter?.subjectId?.name || 'Unknown',
        attemptCount: p.attemptCount,
        uniqueUsers: p.uniqueUsers.length,
      }
    })

    res.json({ success: true, data: result })
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Error fetching most attempted chapters', error: error.message })
  }
})

// Get most missed questions
router.get('/most-missed-questions', async (req, res) => {
  try {
    const { class: classNum, limit = 10 } = req.query
    
    const query: any = { isCorrect: false }
    if (classNum) {
      const profiles = await StudentProfile.find({ class: parseInt(classNum as string) })
      const userIds = profiles.map((p) => p.userId)
      query.userId = { $in: userIds }
    }

    const missedQuestions = await UserPerformance.aggregate([
      { $match: query },
      {
        $group: {
          _id: '$questionId',
          missCount: { $sum: 1 },
          uniqueUsers: { $addToSet: '$userId' },
          averageMarks: { $avg: { $divide: ['$marksObtained', '$totalMarks'] } },
        },
      },
      { $sort: { missCount: -1 } },
      { $limit: parseInt(limit as string) },
    ])

    const questionIds = missedQuestions.map((q) => q._id)
    const questions = await Question.find({ _id: { $in: questionIds } })
      .populate('topicId')
      .populate({
        path: 'topicId',
        populate: {
          path: 'chapterId',
          select: 'title chapterNumber subjectId',
          populate: {
            path: 'subjectId',
            select: 'name',
          },
        },
      })
      .lean()

    const questionMap = new Map(questions.map((q: any) => [q._id.toString(), q]))

    const result = missedQuestions.map((q) => {
      const question = questionMap.get(q._id.toString())
      return {
        questionId: q._id.toString(),
        questionText: question?.questionText?.substring(0, 100) || 'Unknown',
        difficulty: question?.difficulty || 'medium',
        chapterTitle: question?.topicId?.chapterId?.title || 'Unknown',
        subjectName: question?.topicId?.chapterId?.subjectId?.name || 'Unknown',
        missCount: q.missCount,
        uniqueUsers: q.uniqueUsers.length,
        averageMarks: Math.round(q.averageMarks * 100) / 100,
      }
    })

    res.json({ success: true, data: result })
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Error fetching most missed questions', error: error.message })
  }
})

// Get student engagement by day/hour
router.get('/engagement', async (req, res) => {
  try {
    const { class: classNum, days = 30 } = req.query
    
    const query: any = {}
    if (classNum) {
      const profiles = await StudentProfile.find({ class: parseInt(classNum as string) })
      const userIds = profiles.map((p) => p.userId)
      query.userId = { $in: userIds }
    }

    const startDate = new Date()
    startDate.setDate(startDate.getDate() - parseInt(days as string))
    query.submittedAt = { $gte: startDate }

    const performances = await UserPerformance.find(query)
      .select('submittedAt userId')
      .lean()

    // Group by day
    const dayCounts: Record<string, number> = {}
    const hourCounts: Record<number, number> = {}
    
    performances.forEach((p: any) => {
      const date = new Date(p.submittedAt)
      const dayKey = date.toISOString().split('T')[0]
      const hour = date.getHours()
      
      dayCounts[dayKey] = (dayCounts[dayKey] || 0) + 1
      hourCounts[hour] = (hourCounts[hour] || 0) + 1
    })

    const dayData = Object.entries(dayCounts)
      .map(([date, count]) => ({ date, count }))
      .sort((a, b) => a.date.localeCompare(b.date))

    const hourData = Array.from({ length: 24 }, (_, i) => ({
      hour: i,
      count: hourCounts[i] || 0,
    }))

    res.json({ success: true, data: { byDay: dayData, byHour: hourData } })
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Error fetching engagement data', error: error.message })
  }
})

// Get AI insights and suggestions
router.get('/ai-insights', async (req, res) => {
  try {
    const { class: classNum } = req.query
    
    if (!classNum) {
      return res.status(400).json({ success: false, message: 'Class parameter is required' })
    }

    // Get users of this class
    const profiles = await StudentProfile.find({ class: parseInt(classNum as string) })
    const userIds = profiles.map((p) => p.userId)

    if (userIds.length === 0) {
      return res.json({ success: true, insights: [] })
    }

    // Get average scores per subject directly
    const performances = await UserPerformance.find({ userId: { $in: userIds } })
      .populate('subjectId', 'name class')
      .lean()

    const subjectScores: Record<string, { total: number; count: number; name: string }> = {}
    
    performances.forEach((p: any) => {
      if (!p.subjectId) return
      const subjectId = p.subjectId._id.toString()
      const subjectName = p.subjectId.name
      
      if (!subjectScores[subjectId]) {
        subjectScores[subjectId] = { total: 0, count: 0, name: subjectName }
      }
      
      subjectScores[subjectId].total += (p.marksObtained / p.totalMarks) * 100
      subjectScores[subjectId].count += 1
    })

    // Get most missed questions
    const missedPerformances = await UserPerformance.aggregate([
      { $match: { userId: { $in: userIds }, isCorrect: false } },
      {
        $group: {
          _id: '$questionId',
          missCount: { $sum: 1 },
          uniqueUsers: { $addToSet: '$userId' },
        },
      },
      { $sort: { missCount: -1 } },
      { $limit: 10 },
    ])

    // Get chapter performance
    const chapterMastery = await ChapterMastery.find({ userId: { $in: userIds } })
      .populate('chapterId', 'title chapterNumber')
      .populate('subjectId', 'name')
      .lean()

    // Find chapters with low average mastery
    const chapterPerformance: Record<string, { total: number; count: number; name: string; subject: string }> = {}
    
    chapterMastery.forEach((cm: any) => {
      if (!cm.chapterId || !cm.subjectId) return
      const chapterId = cm.chapterId._id.toString()
      const chapterName = cm.chapterId.title
      const subjectName = cm.subjectId.name
      
      if (!chapterPerformance[chapterId]) {
        chapterPerformance[chapterId] = { total: 0, count: 0, name: chapterName, subject: subjectName }
      }
      
      chapterPerformance[chapterId].total += cm.masteryLevel || 0
      chapterPerformance[chapterId].count += 1
    })

    const lowPerformingChapters = Object.entries(chapterPerformance)
      .map(([id, data]) => ({
        chapterId: id,
        chapterName: data.name,
        subjectName: data.subject,
        averageMastery: data.count > 0 ? Math.round((data.total / data.count) * 100) / 100 : 0,
        studentCount: data.count,
        underperformancePercent: data.count > 0 ? Math.round((1 - (data.total / data.count) / 100) * 100) : 0,
      }))
      .filter((ch) => ch.averageMastery < 50)
      .sort((a, b) => a.averageMastery - b.averageMastery)
      .slice(0, 5)

    // Generate AI insights
    const insights = []
    
    if (lowPerformingChapters.length > 0) {
      lowPerformingChapters.forEach((chapter) => {
        const suggestion = {
          type: 'underperformance',
          title: `Low Performance Alert: ${chapter.chapterName}`,
          message: `${chapter.underperformancePercent}% of Class ${classNum} students are underperforming in ${chapter.chapterName}. Consider adding more easy-level questions to help students build confidence.`,
          action: 'generate_questions',
          data: {
            chapterId: chapter.chapterId,
            chapterName: chapter.chapterName,
            subjectName: chapter.subjectName,
            difficulty: 'easy',
            count: 10,
            reason: 'Students struggling with this chapter',
          },
          priority: 'high',
        }
        insights.push(suggestion)
      })
    }

    // Check for questions with high miss rate
    if (missedPerformances.length > 0) {
      const topMissed = missedPerformances[0]
      if (topMissed.missCount > 5) {
        const question = await Question.findById(topMissed._id)
          .populate('topicId')
          .populate({
            path: 'topicId',
            populate: {
              path: 'chapterId',
              select: 'title',
            },
          })
          .lean()

        insights.push({
          type: 'high_miss_rate',
          title: `High Miss Rate Detected`,
          message: `A question has been missed ${topMissed.missCount} times by ${topMissed.uniqueUsers.length} students. Consider creating similar practice questions or adding hints.`,
          action: 'review_question',
          data: {
            questionId: topMissed._id.toString(),
            chapterTitle: (question as any)?.topicId?.chapterId?.title || 'Unknown',
            missCount: topMissed.missCount,
          },
          priority: 'medium',
        })
      }
    }

    // Subject performance insights
    Object.entries(subjectScores).forEach(([subjectId, data]) => {
      const avgScore = data.count > 0 ? (data.total / data.count) : 0
      if (avgScore < 60 && data.count > 10) {
        insights.push({
          type: 'low_subject_average',
          title: `Low Average Score: ${data.name}`,
          message: `Class ${classNum} students have an average score of ${Math.round(avgScore)}% in ${data.name} (${data.count} attempts). Consider reviewing the difficulty distribution of questions.`,
          action: 'review_subject',
          data: {
            subjectId,
            subjectName: data.name,
            averageScore: avgScore,
            totalAttempts: data.count,
          },
          priority: 'medium',
        })
      }
    })

    res.json({ success: true, insights })
  } catch (error: any) {
    console.error('Error generating insights:', error)
    res.status(500).json({ success: false, message: 'Error generating insights', error: error.message })
  }
})

// Generate questions based on AI insight
router.post('/generate-questions-from-insight', async (req, res) => {
  try {
    const { chapterId, chapterName, subjectName, difficulty, count, reason } = req.body

    if (!chapterId || !difficulty || !count) {
      return res.status(400).json({ success: false, message: 'Missing required fields' })
    }

    // Import and use AI routes directly
    // For now, we'll return a success response and let the frontend call the AI endpoint
    res.json({
      success: true,
      message: `Request to generate ${count} ${difficulty} questions for ${chapterName}`,
      chapterId,
      chapterName,
      subjectName,
      difficulty,
      count: parseInt(count),
      reason: reason || `AI-generated to address performance gaps`,
    })
  } catch (error: any) {
    console.error('Error generating questions from insight:', error)
    res.status(500).json({ success: false, message: 'Error generating questions', error: error.message })
  }
})

export default router

