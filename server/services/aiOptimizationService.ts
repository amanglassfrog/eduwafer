import { UserPerformance } from '../models/UserPerformance'
import { Question } from '../models/Question'
import { Chapter } from '../models/Chapter'
import { StudentAnswer } from '../models/StudentAnswer'
import { ChapterMastery } from '../models/ChapterMastery'
import { OptimizationResult } from '../models/OptimizationResult'
import OpenAI from 'openai'

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

interface DifficultyUpdate {
  questionId: string
  currentDifficulty: string
  suggestedDifficulty: string
  confidence: number
  reason: string
  applied?: boolean
}

interface ContentHealthAlert {
  type: 'low_performance' | 'content_gap' | 'difficulty_mismatch' | 'low_engagement'
  priority: 'high' | 'medium' | 'low'
  title: string
  message: string
  chapterId?: string
  subjectId?: string
  action: string
  data: any
}

interface OptimizationResult {
  timestamp: Date
  difficultyUpdates: DifficultyUpdate[]
  contentHealthAlerts: ContentHealthAlert[]
  syllabusSuggestions: Array<{
    chapterId: string
    chapterTitle: string
    subjectName: string
    reason: string
    priority: string
  }>
  summary: {
    questionsAnalyzed: number
    difficultyUpdatesCount: number
    alertsGenerated: number
    syllabusSuggestionsCount: number
  }
}

export async function runAIOptimization(): Promise<OptimizationResult> {
  console.log('Starting AI Optimization Loop...')
  const startTime = Date.now()

  try {
    // 1. Analyze test outcomes and activity logs
    const last24Hours = new Date()
    last24Hours.setHours(last24Hours.getHours() - 24)

    const recentPerformances = await UserPerformance.find({
      submittedAt: { $gte: last24Hours },
    })
      .populate('questionId')
      .populate('chapterId')
      .populate('subjectId')
      .lean()

    console.log(`Analyzing ${recentPerformances.length} recent performances`)

    // 2. Update difficulty ratings for questions automatically
    const difficultyUpdates = await analyzeQuestionDifficulty(recentPerformances)

    // 3. Suggest syllabus areas needing fresh content
    const syllabusSuggestions = await analyzeSyllabusContentGaps(recentPerformances)

    // 4. Generate content health alerts
    const contentHealthAlerts = await generateContentHealthAlerts(recentPerformances)

    // Apply difficulty updates
    let updatesApplied = 0
    for (const update of difficultyUpdates) {
      if (update.confidence > 0.7) {
        try {
          await Question.findByIdAndUpdate(update.questionId, {
            difficulty: update.suggestedDifficulty,
          })
          updatesApplied++
        } catch (error) {
          console.error(`Error updating question ${update.questionId}:`, error)
        }
      }
    }

    console.log(`Applied ${updatesApplied} difficulty updates`)

    const result: OptimizationResult = {
      timestamp: new Date(),
      difficultyUpdates: difficultyUpdates.map((u) => ({
        ...u,
        applied: u.confidence > 0.7,
      })),
      contentHealthAlerts,
      syllabusSuggestions,
      summary: {
        questionsAnalyzed: recentPerformances.length,
        difficultyUpdatesCount: updatesApplied,
        alertsGenerated: contentHealthAlerts.length,
        syllabusSuggestionsCount: syllabusSuggestions.length,
      },
    }

    // Save optimization result to database
    const optimizationRecord = new OptimizationResult({
      timestamp: result.timestamp,
      difficultyUpdates: result.difficultyUpdates.map((u) => ({
        questionId: u.questionId,
        currentDifficulty: u.currentDifficulty,
        suggestedDifficulty: u.suggestedDifficulty,
        confidence: u.confidence,
        reason: u.reason,
        applied: u.applied,
      })),
      contentHealthAlerts: result.contentHealthAlerts.map((a) => ({
        ...a,
        chapterId: a.chapterId ? a.chapterId : undefined,
        subjectId: a.subjectId ? a.subjectId : undefined,
        acknowledged: false,
      })),
      syllabusSuggestions: result.syllabusSuggestions.map((s) => ({
        chapterId: s.chapterId,
        chapterTitle: s.chapterTitle,
        subjectName: s.subjectName,
        reason: s.reason,
        priority: s.priority,
        actionTaken: false,
      })),
      summary: result.summary,
    })

    await optimizationRecord.save()
    console.log('Optimization result saved to database')

    const duration = Date.now() - startTime
    console.log(`AI Optimization completed in ${duration}ms`)
    console.log(`Summary: ${result.summary.difficultyUpdatesCount} updates, ${result.summary.alertsGenerated} alerts, ${result.summary.syllabusSuggestionsCount} suggestions`)

    return result
  } catch (error: any) {
    console.error('Error in AI Optimization Loop:', error)
    throw error
  }
}

async function analyzeQuestionDifficulty(performances: any[]): Promise<DifficultyUpdate[]> {
  const updates: DifficultyUpdate[] = []

  // Group performances by question
  const questionStats: Record<string, {
    total: number
    correct: number
    avgMarks: number
    avgResponseTime: number
    currentDifficulty: string
  }> = {}

  performances.forEach((p: any) => {
    if (!p.questionId) return
    const qId = p.questionId._id.toString()
    
    if (!questionStats[qId]) {
      questionStats[qId] = {
        total: 0,
        correct: 0,
        avgMarks: 0,
        avgResponseTime: 0,
        currentDifficulty: p.difficulty || 'medium',
      }
    }

    questionStats[qId].total++
    if (p.isCorrect) questionStats[qId].correct++
    questionStats[qId].avgMarks += p.marksObtained / p.totalMarks
    questionStats[qId].avgResponseTime += p.responseTime
  })

  // Calculate suggested difficulty for each question
  for (const [questionId, stats] of Object.entries(questionStats)) {
    if (stats.total < 5) continue // Need at least 5 attempts

    const accuracy = stats.correct / stats.total
    const avgMarks = stats.avgMarks / stats.total
    const avgResponseTime = stats.avgResponseTime / stats.total

    let suggestedDifficulty = stats.currentDifficulty
    let confidence = 0.5
    let reason = ''

    // AI Logic: Adjust difficulty based on performance
    if (accuracy > 0.8 && avgMarks > 0.85 && avgResponseTime < 120) {
      // Students are doing well - might be too easy
      if (stats.currentDifficulty === 'easy') {
        suggestedDifficulty = 'medium'
        confidence = 0.7
        reason = `High accuracy (${Math.round(accuracy * 100)}%) and fast response time suggest question is too easy`
      }
    } else if (accuracy < 0.4 && avgMarks < 0.5) {
      // Students are struggling - might be too hard
      if (stats.currentDifficulty === 'hard') {
        suggestedDifficulty = 'medium'
        confidence = 0.8
        reason = `Low accuracy (${Math.round(accuracy * 100)}%) suggests question is too difficult`
      } else if (stats.currentDifficulty === 'medium') {
        suggestedDifficulty = 'easy'
        confidence = 0.75
        reason = `Very low accuracy (${Math.round(accuracy * 100)}%) suggests question needs to be easier`
      }
    } else if (accuracy >= 0.5 && accuracy <= 0.7 && avgMarks >= 0.5 && avgMarks <= 0.75) {
      // Well-balanced performance
      confidence = 0.9
      reason = `Balanced performance (${Math.round(accuracy * 100)}% accuracy) confirms current difficulty level`
    }

    if (suggestedDifficulty !== stats.currentDifficulty) {
      updates.push({
        questionId,
        currentDifficulty: stats.currentDifficulty,
        suggestedDifficulty,
        confidence,
        reason,
      })
    }
  }

  return updates
}

async function analyzeSyllabusContentGaps(performances: any[]): Promise<Array<{
  chapterId: string
  chapterTitle: string
  subjectName: string
  reason: string
  priority: string
}>> {
  const suggestions: Array<{
    chapterId: string
    chapterTitle: string
    subjectName: string
    reason: string
    priority: string
  }> = []

  // Group by chapter
  const chapterStats: Record<string, {
    totalAttempts: number
    avgMastery: number
    lowMasteryCount: number
    chapterTitle: string
    subjectName: string
  }> = {}

  performances.forEach((p: any) => {
    if (!p.chapterId || !p.subjectId) return
    const chId = p.chapterId._id.toString()
    
    if (!chapterStats[chId]) {
      chapterStats[chId] = {
        totalAttempts: 0,
        avgMastery: 0,
        lowMasteryCount: 0,
        chapterTitle: p.chapterId.title || 'Unknown',
        subjectName: p.subjectId.name || 'Unknown',
      }
    }

    chapterStats[chId].totalAttempts++
  })

  // Get chapter mastery data
  const chapterIds = Object.keys(chapterStats)
  const masteryData = await ChapterMastery.find({
    chapterId: { $in: chapterIds },
  })
    .populate('chapterId', 'title')
    .populate('subjectId', 'name')
    .lean()

  masteryData.forEach((m: any) => {
    const chId = m.chapterId._id.toString()
    if (chapterStats[chId]) {
      chapterStats[chId].avgMastery += m.masteryLevel || 0
      if (m.masteryLevel < 50) {
        chapterStats[chId].lowMasteryCount++
      }
    }
  })

  // Calculate average mastery per chapter
  const chapterMasteryCounts: Record<string, number> = {}
  masteryData.forEach((m: any) => {
    const chId = m.chapterId._id.toString()
    chapterMasteryCounts[chId] = (chapterMasteryCounts[chId] || 0) + 1
  })

  // Identify chapters needing content
  for (const [chapterId, stats] of Object.entries(chapterStats)) {
    const studentCount = chapterMasteryCounts[chapterId] || 0
    if (studentCount === 0) continue

    const avgMastery = stats.avgMastery / studentCount

    if (avgMastery < 40 && stats.totalAttempts > 20) {
      suggestions.push({
        chapterId,
        chapterTitle: stats.chapterTitle,
        subjectName: stats.subjectName,
        reason: `Low average mastery (${Math.round(avgMastery)}%) with ${stats.totalAttempts} attempts suggests need for more practice content`,
        priority: 'high',
      })
    } else if (avgMastery < 50 && stats.totalAttempts > 10) {
      suggestions.push({
        chapterId,
        chapterTitle: stats.chapterTitle,
        subjectName: stats.subjectName,
        reason: `Below-average mastery (${Math.round(avgMastery)}%) indicates need for additional learning resources`,
        priority: 'medium',
      })
    }
  }

  return suggestions
}

async function generateContentHealthAlerts(performances: any[]): Promise<ContentHealthAlert[]> {
  const alerts: ContentHealthAlert[] = []

  // Analyze chapter performance
  const chapterStats: Record<string, {
    totalAttempts: number
    correctCount: number
    avgMarks: number
    chapterTitle: string
    subjectName: string
  }> = {}

  performances.forEach((p: any) => {
    if (!p.chapterId || !p.subjectId) return
    const chId = p.chapterId._id.toString()
    
    if (!chapterStats[chId]) {
      chapterStats[chId] = {
        totalAttempts: 0,
        correctCount: 0,
        avgMarks: 0,
        chapterTitle: p.chapterId.title || 'Unknown',
        subjectName: p.subjectId.name || 'Unknown',
      }
    }

    chapterStats[chId].totalAttempts++
    if (p.isCorrect) chapterStats[chId].correctCount++
    chapterStats[chId].avgMarks += p.marksObtained / p.totalMarks
  })

  // Generate alerts
  for (const [chapterId, stats] of Object.entries(chapterStats)) {
    const accuracy = stats.avgMarks / stats.totalAttempts

    if (stats.totalAttempts > 30 && accuracy < 0.4) {
      const chapter = await Chapter.findById(chapterId).populate('subjectId', 'name').lean()
      alerts.push({
        type: 'low_performance',
        priority: 'high',
        title: `Low Performance: ${stats.chapterTitle}`,
        message: `Students are struggling with ${stats.chapterTitle} (${Math.round(accuracy * 100)}% average score). Consider reviewing content difficulty and adding more practice material.`,
        chapterId,
        subjectId: (chapter as any)?.subjectId?._id?.toString(),
        action: 'review_content',
        data: {
          accuracy,
          totalAttempts: stats.totalAttempts,
          subjectName: stats.subjectName,
        },
      })
    }

    if (stats.totalAttempts < 5) {
      const chapter = await Chapter.findById(chapterId).populate('subjectId', 'name').lean()
      alerts.push({
        type: 'low_engagement',
        priority: 'medium',
        title: `Low Engagement: ${stats.chapterTitle}`,
        message: `Only ${stats.totalAttempts} attempts on ${stats.chapterTitle}. Consider creating more engaging content or practice questions.`,
        chapterId,
        subjectId: (chapter as any)?.subjectId?._id?.toString(),
        action: 'create_content',
        data: {
          totalAttempts: stats.totalAttempts,
          subjectName: stats.subjectName,
        },
      })
    }
  }

  // Check for difficulty mismatches
  const difficultyStats: Record<string, {
    easy: { attempts: number; correct: number }
    medium: { attempts: number; correct: number }
    hard: { attempts: number; correct: number }
    chapterTitle: string
    subjectName: string
  }> = {}

  performances.forEach((p: any) => {
    if (!p.chapterId || !p.subjectId) return
    const chId = p.chapterId._id.toString()
    
    if (!difficultyStats[chId]) {
      difficultyStats[chId] = {
        easy: { attempts: 0, correct: 0 },
        medium: { attempts: 0, correct: 0 },
        hard: { attempts: 0, correct: 0 },
        chapterTitle: p.chapterId.title || 'Unknown',
        subjectName: p.subjectId.name || 'Unknown',
      }
    }

    const diff = p.difficulty || 'medium'
    difficultyStats[chId][diff as keyof typeof difficultyStats[string]].attempts++
    if (p.isCorrect) {
      difficultyStats[chId][diff as keyof typeof difficultyStats[string]].correct++
    }
  })

  for (const [chapterId, stats] of Object.entries(difficultyStats)) {
    const easyAccuracy = stats.easy.attempts > 0 ? stats.easy.correct / stats.easy.attempts : 0
    const hardAccuracy = stats.hard.attempts > 0 ? stats.hard.correct / stats.hard.attempts : 0

    if (stats.hard.attempts > 10 && hardAccuracy < 0.3) {
      const chapter = await Chapter.findById(chapterId).populate('subjectId', 'name').lean()
      alerts.push({
        type: 'difficulty_mismatch',
        priority: 'high',
        title: `Difficulty Mismatch: ${stats.chapterTitle}`,
        message: `Hard questions in ${stats.chapterTitle} show only ${Math.round(hardAccuracy * 100)}% accuracy. Consider adjusting difficulty or adding more medium-difficulty questions as a bridge.`,
        chapterId,
        subjectId: (chapter as any)?.subjectId?._id?.toString(),
        action: 'adjust_difficulty',
        data: {
          hardAccuracy,
          hardAttempts: stats.hard.attempts,
          subjectName: stats.subjectName,
        },
      })
    }
  }

  return alerts
}

export async function getLatestOptimizationResults() {
  try {
    const latest = await OptimizationResult.findOne()
      .sort({ timestamp: -1 })
      .populate('difficultyUpdates.questionId')
      .populate('contentHealthAlerts.chapterId')
      .populate('contentHealthAlerts.subjectId')
      .populate('syllabusSuggestions.chapterId')
      .lean()

    if (!latest) {
      return {
        timestamp: new Date(),
        difficultyUpdates: [],
        contentHealthAlerts: [],
        syllabusSuggestions: [],
        summary: {
          questionsAnalyzed: 0,
          difficultyUpdatesCount: 0,
          alertsGenerated: 0,
          syllabusSuggestionsCount: 0,
        },
      }
    }

    return latest
  } catch (error) {
    console.error('Error fetching optimization results:', error)
    return {
      timestamp: new Date(),
      difficultyUpdates: [],
      contentHealthAlerts: [],
      syllabusSuggestions: [],
      summary: {
        questionsAnalyzed: 0,
        difficultyUpdatesCount: 0,
        alertsGenerated: 0,
        syllabusSuggestionsCount: 0,
      },
    }
  }
}

