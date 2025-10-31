// Frontend service for achievement API calls

const API_BASE_URL = '/api/achievements'

export interface Achievement {
  _id: string
  name: string
  description: string
  badgeIcon: string
  category: 'learning' | 'consistency' | 'performance' | 'social' | 'exploration'
  rarity: 'common' | 'rare' | 'epic' | 'legendary'
  pointsReward: number
  earned: boolean
  progress: number
  target: number
  earnedAt?: string
  notified: boolean
}

// Initialize achievements
export async function initializeAchievements(): Promise<{
  success: boolean
  error?: string
}> {
  try {
    const response = await fetch(`${API_BASE_URL}/initialize`, {
      method: 'POST',
    })
    const data = await response.json()
    return data
  } catch (error: any) {
    console.error('Error initializing achievements:', error)
    return { success: false, error: error.message }
  }
}

// Check achievements
export async function checkAchievements(
  userId: string,
  action: string,
  metadata?: any
): Promise<{
  success: boolean
  newlyEarned?: Achievement[]
  error?: string
}> {
  try {
    const response = await fetch(`${API_BASE_URL}/check`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ userId, action, metadata }),
    })

    const data = await response.json()
    return data
  } catch (error: any) {
    console.error('Error checking achievements:', error)
    return { success: false, error: error.message }
  }
}

// Get user achievements
export async function getUserAchievements(userId: string): Promise<{
  success: boolean
  achievements?: Achievement[]
  error?: string
}> {
  try {
    const response = await fetch(`${API_BASE_URL}/user/${userId}`)
    const data = await response.json()
    return data
  } catch (error: any) {
    console.error('Error getting user achievements:', error)
    return { success: false, error: error.message }
  }
}

// Mark achievement as notified
export async function markAchievementNotified(
  userId: string,
  achievementId: string
): Promise<{
  success: boolean
  error?: string
}> {
  try {
    const response = await fetch(`${API_BASE_URL}/notify/${userId}/${achievementId}`, {
      method: 'PUT',
    })

    const data = await response.json()
    return data
  } catch (error: any) {
    console.error('Error marking achievement as notified:', error)
    return { success: false, error: error.message }
  }
}

