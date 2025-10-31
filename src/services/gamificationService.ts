// Frontend service for gamification API calls

const API_BASE_URL = 'http://localhost:3000/api/gamification'

export interface GamificationStats {
  points: number
  level: number
  levelName: string
  progress: number
  streak: number
  longestStreak: number
  coins: number
}

// Get user gamification stats
export async function getUserGamificationStats(userId: string): Promise<{
  success: boolean
  stats?: GamificationStats
  error?: string
}> {
  try {
    const response = await fetch(`${API_BASE_URL}/stats/${userId}`)
    const data = await response.json()
    return data
  } catch (error: any) {
    console.error('Error getting gamification stats:', error)
    return { success: false, error: error.message }
  }
}

// Award points
export async function awardPoints(
  userId: string,
  action: string,
  points: number,
  metadata?: any
): Promise<{
  success: boolean
  userPoints?: {
    totalPoints: number
    level: number
    levelName: string
    progress: number
    coinsEarned: number
  }
  error?: string
}> {
  try {
    const response = await fetch(`${API_BASE_URL}/points/award`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ userId, action, points, metadata }),
    })

    const data = await response.json()
    return data
  } catch (error: any) {
    console.error('Error awarding points:', error)
    return { success: false, error: error.message }
  }
}

// Award coins
export async function awardCoins(
  userId: string,
  reason: string,
  amount: number
): Promise<{
  success: boolean
  balance?: number
  error?: string
}> {
  try {
    const response = await fetch(`${API_BASE_URL}/coins/award`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ userId, reason, amount }),
    })

    const data = await response.json()
    return data
  } catch (error: any) {
    console.error('Error awarding coins:', error)
    return { success: false, error: error.message }
  }
}

// Spend coins
export async function spendCoins(
  userId: string,
  reason: string,
  amount: number
): Promise<{
  success: boolean
  balance?: number
  error?: string
}> {
  try {
    const response = await fetch(`${API_BASE_URL}/coins/spend`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ userId, reason, amount }),
    })

    const data = await response.json()
    return data
  } catch (error: any) {
    console.error('Error spending coins:', error)
    return { success: false, error: error.message }
  }
}

// Track streak
export async function trackStreak(
  userId: string,
  activityMinutes: number = 0,
  questionsAttempted: number = 0
): Promise<{
  success: boolean
  currentStreak?: number
  longestStreak?: number
  isNewActivity?: boolean
  error?: string
}> {
  try {
    const response = await fetch(`${API_BASE_URL}/streak/track`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ userId, activityMinutes, questionsAttempted }),
    })

    const data = await response.json()
    return data
  } catch (error: any) {
    console.error('Error tracking streak:', error)
    return { success: false, error: error.message }
  }
}

// Freeze streak
export async function freezeStreak(userId: string): Promise<{
  success: boolean
  balance?: number
  error?: string
}> {
  try {
    const response = await fetch(`${API_BASE_URL}/streak/freeze`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ userId }),
    })

    const data = await response.json()
    return data
  } catch (error: any) {
    console.error('Error freezing streak:', error)
    return { success: false, error: error.message }
  }
}

