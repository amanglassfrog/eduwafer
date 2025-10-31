// Frontend service for adaptive learning API calls
import type { Question } from '../types/question'

const API_BASE_URL = 'http://localhost:3000/api/adaptive-learning'

export interface DiagnosticResult {
  questionId: string
  chapterId: string
  topicId: string
  subjectId: string
  isCorrect: boolean
  marksObtained: number
  totalMarks: number
  difficulty: string
  responseTime: number
  attempts?: number
}

export interface AdaptiveQuestion extends Question {
  recommendationReason?: string
}

export interface StudyPlan {
  _id: string
  userId: string
  examDate: string
  totalDays: number
  averageHoursPerDay: number
  currentDay: number
  progressPercentage: number
  dailyPlans: DailyPlan[]
  weakAreas: any[]
  masteredAreas: any[]
  status: 'active' | 'completed' | 'paused'
}

export interface DailyPlan {
  date: string
  topics: string[]
  estimatedHours: number
  recommendedQuestions: number
  priority: 'high' | 'medium' | 'low'
  description: string
}

export interface TopicRevision {
  _id: string
  topicId: any
  chapterId: any
  subjectId: any
  lastStudiedAt: string
  nextRevisionDate: string
  revisionCount: number
  masteryLevel: number
  isDueForRevision: boolean
}

// Diagnostic Test API
export async function createDiagnosticTest(userId: string, subjectId: string) {
  try {
    const response = await fetch(`${API_BASE_URL}/diagnostic/create`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ userId, subjectId }),
    })

    const data = await response.json()
    return data
  } catch (error: any) {
    console.error('Error creating diagnostic test:', error)
    return { success: false, error: error.message }
  }
}

export async function submitDiagnosticTest(userId: string, results: DiagnosticResult[]) {
  try {
    const response = await fetch(`${API_BASE_URL}/diagnostic/submit`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ userId, results }),
    })

    const data = await response.json()
    return data
  } catch (error: any) {
    console.error('Error submitting diagnostic test:', error)
    return { success: false, error: error.message }
  }
}

// Adaptive Questions API
export async function getAdaptiveQuestions(
  userId: string,
  subjectId: string,
  count: number = 10
) {
  try {
    const response = await fetch(
      `${API_BASE_URL}/questions/adaptive?userId=${userId}&subjectId=${subjectId}&count=${count}`
    )

    const data = await response.json()
    return data
  } catch (error: any) {
    console.error('Error getting adaptive questions:', error)
    return { success: false, error: error.message }
  }
}

// Spaced Repetition API
export async function updateRevisionSchedule(
  userId: string,
  topicId: string,
  chapterId: string,
  subjectId: string,
  masteryLevel: number
) {
  try {
    const response = await fetch(`${API_BASE_URL}/revision/update`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        userId,
        topicId,
        chapterId,
        subjectId,
        masteryLevel,
      }),
    })

    const data = await response.json()
    return data
  } catch (error: any) {
    console.error('Error updating revision schedule:', error)
    return { success: false, error: error.message }
  }
}

export async function getTopicsDueForRevision(userId: string) {
  try {
    const response = await fetch(`${API_BASE_URL}/revision/due?userId=${userId}`)
    const data = await response.json()
    return data
  } catch (error: any) {
    console.error('Error getting topics due for revision:', error)
    return { success: false, error: error.message }
  }
}

// Study Plan API
export async function generateStudyPlan(
  userId: string,
  examDate: string,
  availableHoursPerDay: number,
  subjectId: string
) {
  try {
    const response = await fetch(`${API_BASE_URL}/study-plan/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        userId,
        examDate,
        availableHoursPerDay,
        subjectId,
      }),
    })

    const data = await response.json()
    return data
  } catch (error: any) {
    console.error('Error generating study plan:', error)
    return { success: false, error: error.message }
  }
}

export async function getUserStudyPlan(userId: string) {
  try {
    const response = await fetch(`${API_BASE_URL}/study-plan?userId=${userId}`)
    const data = await response.json()
    return data
  } catch (error: any) {
    console.error('Error getting study plan:', error)
    return { success: false, error: error.message }
  }
}

export async function updateStudyPlanProgress(userId: string, progressPercentage: number) {
  try {
    const response = await fetch(`${API_BASE_URL}/study-plan/progress`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ userId, progressPercentage }),
    })

    const data = await response.json()
    return data
  } catch (error: any) {
    console.error('Error updating study plan progress:', error)
    return { success: false, error: error.message }
  }
}

