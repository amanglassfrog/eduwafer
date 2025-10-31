// Frontend service for challenge API calls

const API_BASE_URL = 'http://localhost:3000/api/challenges'

export interface Challenge {
  _id: string
  date: string
  questions: any[]
  pointsReward: number
  minimumAccuracy: number
  description: string
  status: string
}

// Get today's challenge
export async function getTodayChallenge(): Promise<{
  success: boolean
  challenge?: Challenge
  error?: string
}> {
  try {
    const response = await fetch(`${API_BASE_URL}/today`)
    const data = await response.json()
    return data
  } catch (error: any) {
    console.error('Error getting today challenge:', error)
    return { success: false, error: error.message }
  }
}

// Get user's challenge progress
export async function getUserChallengeProgress(
  userId: string,
  challengeId: string
): Promise<{
  success: boolean
  userChallenge?: any
  error?: string
}> {
  try {
    const response = await fetch(`${API_BASE_URL}/progress/${userId}/${challengeId}`)
    const data = await response.json()
    return data
  } catch (error: any) {
    console.error('Error getting challenge progress:', error)
    return { success: false, error: error.message }
  }
}

// Submit challenge answer
export async function submitChallengeAnswer(
  userId: string,
  challengeId: string,
  questionId: string,
  isCorrect: boolean
): Promise<{
  success: boolean
  userChallenge?: any
  error?: string
}> {
  try {
    const response = await fetch(`${API_BASE_URL}/answer`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ userId, challengeId, questionId, isCorrect }),
    })

    const data = await response.json()
    return data
  } catch (error: any) {
    console.error('Error submitting challenge answer:', error)
    return { success: false, error: error.message }
  }
}

// Complete challenge
export async function completeChallenge(
  userId: string,
  challengeId: string
): Promise<{
  success: boolean
  accuracy?: number
  pointsEarned?: number
  error?: string
}> {
  try {
    const response = await fetch(`${API_BASE_URL}/complete`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ userId, challengeId }),
    })

    const data = await response.json()
    return data
  } catch (error: any) {
    console.error('Error completing challenge:', error)
    return { success: false, error: error.message }
  }
}

// Get challenge history
export async function getChallengeHistory(
  userId: string,
  days: number = 30
): Promise<{
  success: boolean
  history?: any[]
  error?: string
}> {
  try {
    const response = await fetch(`${API_BASE_URL}/history/${userId}?days=${days}`)
    const data = await response.json()
    return data
  } catch (error: any) {
    console.error('Error getting challenge history:', error)
    return { success: false, error: error.message }
  }
}

// Get challenge streak
export async function getChallengeStreak(userId: string): Promise<{
  success: boolean
  streak?: number
  longestStreak?: number
  error?: string
}> {
  try {
    const response = await fetch(`${API_BASE_URL}/streak/${userId}`)
    const data = await response.json()
    return data
  } catch (error: any) {
    console.error('Error getting challenge streak:', error)
    return { success: false, error: error.message }
  }
}

