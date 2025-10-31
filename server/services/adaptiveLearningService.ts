import mongoose from 'mongoose'
import { 
  UserPerformance, 
  ChapterMastery, 
  TopicRevision, 
  StudyPlan,
  Question,
  Chapter,
  Topic 
} from '../models'

// Diagnostic Test Service
export async function createDiagnosticTest(userId: string, subjectId: string) {
  try {
    // Get all chapters for the subject
    const chapters = await Chapter.find({ subjectId })
    
    // Generate questions across all chapters
    const questions: any[] = []
    const questionsPerChapter = Math.floor(15 / chapters.length)
    
    for (const chapter of chapters) {
      const chapterQuestions = await Question.find({
        chapterId: chapter._id,
      })
        .limit(questionsPerChapter)
      
      questions.push(...chapterQuestions)
    }
    
    // Fill remaining spots with random questions
    const remaining = 15 - questions.length
    if (remaining > 0) {
      const randomQuestions = await Question.find({
        subjectId,
        _id: { $nin: questions.map(q => q._id) },
      })
        .limit(remaining)
      
      questions.push(...randomQuestions)
    }
    
    // If no questions found, return empty array
    if (questions.length === 0) {
      return {
        success: true,
        test: {
          questions: [],
          totalQuestions: 0,
          chapters: chapters.map(c => ({
            _id: c._id,
            name: c.name,
            description: c.description,
          })),
          message: 'No questions available in the database. Please add questions first.',
        },
      }
    }

    return {
      success: true,
      test: {
        questions,
        totalQuestions: questions.length,
        chapters: chapters.map(c => ({
          _id: c._id,
          name: c.name,
          description: c.description,
        })),
      },
    }
  } catch (error: any) {
    console.error('Error creating diagnostic test:', error)
    return {
      success: false,
      error: error.message,
    }
  }
}

// Calculate mastery levels based on diagnostic test results
export async function calculateMasteryLevels(
  userId: string,
  results: Array<{
    questionId: string
    chapterId: string
    topicId: string
    subjectId: string
    isCorrect: boolean
    marksObtained: number
    totalMarks: number
    difficulty: string
    responseTime: number
  }>
) {
  try {
    const chapterStats: Record<string, any> = {}
    
    // Process results and calculate statistics
    for (const result of results) {
      if (!chapterStats[result.chapterId]) {
        chapterStats[result.chapterId] = {
          totalQuestions: 0,
          correctAnswers: 0,
          totalMarks: 0,
          obtainedMarks: 0,
          responseTimes: [],
          difficultyBreakdown: {
            easy: { attempted: 0, correct: 0 },
            medium: { attempted: 0, correct: 0 },
            hard: { attempted: 0, correct: 0 },
          },
        }
      }
      
      const stats = chapterStats[result.chapterId]
      stats.totalQuestions++
      stats.totalMarks += result.totalMarks
      stats.obtainedMarks += result.marksObtained
      stats.responseTimes.push(result.responseTime)
      
      if (result.isCorrect) {
        stats.correctAnswers++
        stats.difficultyBreakdown[result.difficulty as 'easy' | 'medium' | 'hard'].correct++
      }
      
      stats.difficultyBreakdown[result.difficulty as 'easy' | 'medium' | 'hard'].attempted++
    }
    
    // Save or update mastery levels
    const masteryDocs = []
    for (const [chapterId, stats] of Object.entries(chapterStats)) {
      const masteryLevel = Math.round((stats.obtainedMarks / stats.totalMarks) * 100)
      const avgResponseTime = stats.responseTimes.reduce((a: number, b: number) => a + b, 0) / stats.responseTimes.length
      
      const masteryDoc = await ChapterMastery.findOneAndUpdate(
        { userId, chapterId },
        {
          userId,
          chapterId,
          subjectId: results[0].subjectId,
          masteryLevel,
          totalQuestions: stats.totalQuestions,
          correctAnswers: stats.correctAnswers,
          averageResponseTime: avgResponseTime,
          difficultyBreakdown: stats.difficultyBreakdown,
          lastStudiedAt: new Date(),
        },
        { upsert: true, new: true }
      )
      
      masteryDocs.push(masteryDoc)
    }
    
    // Identify weak areas (mastery < 50%)
    const weakAreas = masteryDocs
      .filter((doc) => doc.masteryLevel < 50)
      .map((doc) => doc.chapterId)
    
    return {
      success: true,
      masteryLevels: masteryDocs.map((doc) => ({
        chapterId: doc.chapterId,
        masteryLevel: doc.masteryLevel,
        totalQuestions: doc.totalQuestions,
        correctAnswers: doc.correctAnswers,
      })),
      weakAreas,
    }
  } catch (error: any) {
    console.error('Error calculating mastery levels:', error)
    return {
      success: false,
      error: error.message,
    }
  }
}

// Get user's recent performance
export async function getUserRecentPerformance(userId: string, limit: number = 20) {
  try {
    const performances = await UserPerformance.find({ userId })
      .sort({ submittedAt: -1 })
      .limit(limit)
      .populate('questionId', 'difficulty')
      .populate('chapterId', 'name')
      .populate('topicId', 'name')
    
    return {
      success: true,
      performances,
    }
  } catch (error: any) {
    console.error('Error fetching recent performance:', error)
    return {
      success: false,
      error: error.message,
    }
  }
}

// Calculate rolling accuracy
export function calculateRollingAccuracy(performances: any[]): number {
  if (performances.length === 0) return 0
  
  const correct = performances.filter((p) => p.isCorrect).length
  return Math.round((correct / performances.length) * 100)
}

// Adaptive question selection
export async function getAdaptiveQuestions(
  userId: string,
  subjectId: string,
  count: number = 10
) {
  try {
    // Get user's recent performance
    const recentPerformance = await getUserRecentPerformance(userId, 20)
    const rollingAccuracy = calculateRollingAccuracy(recentPerformance.performances || [])
    
    // Get mastery levels
    const masteryLevels = await ChapterMastery.find({ userId, subjectId })
    
    // Identify weak areas
    const weakAreas = masteryLevels
      .filter((m) => m.masteryLevel < 50)
      .map((m) => m.chapterId)
    
    // Determine target difficulty based on rolling accuracy
    let targetDifficulty: 'easy' | 'medium' | 'hard'
    if (rollingAccuracy > 80) {
      targetDifficulty = 'hard'
    } else if (rollingAccuracy < 50) {
      targetDifficulty = 'easy'
    } else {
      targetDifficulty = 'medium'
    }
    
    // Get topics due for revision
    const dueRevisions = await TopicRevision.find({
      userId,
      isDueForRevision: true,
      nextRevisionDate: { $lte: new Date() },
    })
    
    const dueTopicIds = dueRevisions.map((tr) => tr.topicId)
    
    // Query questions with adaptive logic
    const query: any = { subjectId }
    
    // Prioritize weak areas and due revisions
    const priorityTopicIds = [...weakAreas, ...dueTopicIds]
    
    let questions: any[] = []
    
    if (priorityTopicIds.length > 0) {
      // Get questions from weak areas first
      const priorityQuestions = await Question.find({
        ...query,
        topicId: { $in: priorityTopicIds },
        difficulty: targetDifficulty,
      }).limit(Math.floor(count * 0.6))
      
      questions.push(...priorityQuestions)
    }
    
    // Fill remaining with balanced questions
    const remaining = count - questions.length
    if (remaining > 0) {
      const balancedQuestions = await Question.find({
        ...query,
        _id: { $nin: questions.map((q) => q._id) },
        difficulty: targetDifficulty,
      }).limit(remaining)
      
      questions.push(...balancedQuestions)
    }
    
    // If not enough questions, add any available
    if (questions.length < count) {
      const additionalQuestions = await Question.find({
        ...query,
        _id: { $nin: questions.map((q) => q._id) },
      }).limit(count - questions.length)
      
      questions.push(...additionalQuestions)
    }
    
    return {
      success: true,
      questions,
      recommendations: {
        rollingAccuracy,
        targetDifficulty,
        weakAreasCount: weakAreas.length,
        dueRevisionsCount: dueTopicIds.length,
      },
    }
  } catch (error: any) {
    console.error('Error getting adaptive questions:', error)
    return {
      success: false,
      error: error.message,
    }
  }
}

// Spaced Repetition: Update next revision date using Ebbinghaus curve
export async function updateRevisionSchedule(
  userId: string,
  topicId: string,
  chapterId: string,
  subjectId: string,
  masteryLevel: number
) {
  try {
    const topicRevision = await TopicRevision.findOne({ userId, topicId })
    
    if (!topicRevision) {
      // First time studying
      const intervals = [1, 3, 7, 14, 30, 60, 90]
      const nextRevisionDate = new Date()
      nextRevisionDate.setDate(nextRevisionDate.getDate() + intervals[0])
      
      const newRevision = new TopicRevision({
        userId,
        topicId,
        chapterId,
        subjectId,
        lastStudiedAt: new Date(),
        nextRevisionDate,
        revisionCount: 0,
        masteryLevel,
        isDueForRevision: false,
        ebbinghausCurve: {
          initialStrength: masteryLevel,
          decayRate: 0.3,
          intervals,
        },
      })
      
      await newRevision.save()
      return { success: true, revision: newRevision }
    }
    
    // Update existing revision
    topicRevision.revisionCount++
    topicRevision.lastStudiedAt = new Date()
    topicRevision.masteryLevel = masteryLevel
    topicRevision.isDueForRevision = false
    
    // Calculate next revision date based on Ebbinghaus curve
    const intervals = topicRevision.ebbinghausCurve.intervals
    const intervalIndex = Math.min(topicRevision.revisionCount, intervals.length - 1)
    const daysUntilNext = intervals[intervalIndex]
    
    const nextRevisionDate = new Date()
    nextRevisionDate.setDate(nextRevisionDate.getDate() + daysUntilNext)
    topicRevision.nextRevisionDate = nextRevisionDate
    
    await topicRevision.save()
    
    return { success: true, revision: topicRevision }
  } catch (error: any) {
    console.error('Error updating revision schedule:', error)
    return {
      success: false,
      error: error.message,
    }
  }
}

// Check for topics due for revision
export async function getTopicsDueForRevision(userId: string) {
  try {
    const dueTopics = await TopicRevision.find({
      userId,
      isDueForRevision: true,
      nextRevisionDate: { $lte: new Date() },
    })
      .populate('topicId', 'name')
      .populate('chapterId', 'name')
      .populate('subjectId', 'name')
    
    return {
      success: true,
      topics: dueTopics,
      count: dueTopics.length,
    }
  } catch (error: any) {
    console.error('Error getting topics due for revision:', error)
    return {
      success: false,
      error: error.message,
    }
  }
}

// Generate study plan
export async function generateStudyPlan(
  userId: string,
  examDate: Date,
  availableHoursPerDay: number,
  subjectId: string
) {
  try {
    const today = new Date()
    const totalDays = Math.ceil((examDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
    
    if (totalDays <= 0) {
      return {
        success: false,
        error: 'Exam date must be in the future',
      }
    }
    
    // Get mastery levels
    const masteryLevels = await ChapterMastery.find({ userId, subjectId })
    
    // Identify weak and mastered areas
    const weakAreas = masteryLevels
      .filter((m) => m.masteryLevel < 50)
      .map((m) => m.chapterId)
    
    const masteredAreas = masteryLevels
      .filter((m) => m.masteryLevel >= 80)
      .map((m) => m.chapterId)
    
    // Get all chapters
    const chapters = await Chapter.find({ subjectId })
    
    // Generate daily plans
    const dailyPlans = []
    let currentDate = new Date(today)
    
    // Allocate time to weak areas first
    const weakChapters = chapters.filter((c) => weakAreas.includes(c._id))
    const masteredChapters = chapters.filter((c) => masteredAreas.includes(c._id))
    const otherChapters = chapters.filter(
      (c) => !weakAreas.includes(c._id) && !masteredAreas.includes(c._id)
    )
    
    // Distribute chapters across days
    const allChapters = [...weakChapters, ...otherChapters, ...masteredChapters]
    const chaptersPerDay = Math.ceil(allChapters.length / totalDays)
    
    for (let day = 0; day < totalDays; day++) {
      const chaptersForDay = allChapters.slice(day * chaptersPerDay, (day + 1) * chaptersPerDay)
      
      if (chaptersForDay.length === 0) break
      
      const topics = []
      for (const chapter of chaptersForDay) {
        const chapterTopics = await Topic.find({ chapterId: chapter._id })
        topics.push(...chapterTopics.map((t) => t._id))
      }
      
      const isWeakArea = chaptersForDay.some((c) => weakAreas.includes(c._id))
      const priority = isWeakArea ? 'high' : chaptersForDay.length > 1 ? 'medium' : 'low'
      
      dailyPlans.push({
        date: new Date(currentDate),
        topics,
        estimatedHours: availableHoursPerDay,
        recommendedQuestions: isWeakArea ? 15 : 10,
        priority,
        description: `Cover topics from ${chaptersForDay.map((c) => c.name).join(', ')}`,
      })
      
      currentDate.setDate(currentDate.getDate() + 1)
    }
    
    // Create or update study plan
    const studyPlan = await StudyPlan.findOneAndUpdate(
      { userId, status: 'active' },
      {
        userId,
        examDate,
        totalDays,
        averageHoursPerDay: availableHoursPerDay,
        currentDay: 0,
        progressPercentage: 0,
        dailyPlans,
        weakAreas,
        masteredAreas,
        status: 'active',
      },
      { upsert: true, new: true }
    )
    
    return {
      success: true,
      studyPlan,
    }
  } catch (error: any) {
    console.error('Error generating study plan:', error)
    return {
      success: false,
      error: error.message,
    }
  }
}

// Get user's study plan
export async function getUserStudyPlan(userId: string) {
  try {
    const studyPlan = await StudyPlan.findOne({ userId, status: 'active' })
      .populate('weakAreas', 'name')
      .populate('masteredAreas', 'name')
    
    if (!studyPlan) {
      return {
        success: false,
        error: 'No active study plan found',
      }
    }
    
    return {
      success: true,
      studyPlan,
    }
  } catch (error: any) {
    console.error('Error getting study plan:', error)
    return {
      success: false,
      error: error.message,
    }
  }
}

// Update study plan progress
export async function updateStudyPlanProgress(userId: string, progressPercentage: number) {
  try {
    const studyPlan = await StudyPlan.findOne({ userId, status: 'active' })
    
    if (!studyPlan) {
      return {
        success: false,
        error: 'No active study plan found',
      }
    }
    
    studyPlan.progressPercentage = progressPercentage
    studyPlan.currentDay = Math.floor((progressPercentage / 100) * studyPlan.totalDays)
    
    if (progressPercentage >= 100) {
      studyPlan.status = 'completed'
    }
    
    await studyPlan.save()
    
    return {
      success: true,
      studyPlan,
    }
  } catch (error: any) {
    console.error('Error updating study plan progress:', error)
    return {
      success: false,
      error: error.message,
    }
  }
}

