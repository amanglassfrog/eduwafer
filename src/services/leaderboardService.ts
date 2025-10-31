// Frontend service for leaderboard API calls

const API_BASE_URL = '/api/leaderboard'

export interface LeaderboardEntry {
  userId: string
  userName: string
  realName?: string
  points: number
  questionsSolved: number
  averageAccuracy: number
  currentStreak: number
  mockTestScores: number
  rank: number
  avatar?: string
}

export interface LeaderboardOptions {
  type?: 'global' | 'class' | 'subject' | 'school' | 'friends'
  limit?: number
  offset?: number
  userId?: string
  class?: string
  subjectId?: string
  schoolId?: string
}

// Get leaderboard
export async function getLeaderboard(options: LeaderboardOptions = {}): Promise<{
  success: boolean
  leaderboard?: LeaderboardEntry[]
  total?: number
  cached?: boolean
  error?: string
}> {
  try {
    const params = new URLSearchParams()
    
    if (options.type) params.append('type', options.type)
    if (options.limit) params.append('limit', options.limit.toString())
    if (options.offset) params.append('offset', options.offset.toString())
    if (options.userId) params.append('userId', options.userId)
    if (options.class) params.append('class', options.class)
    if (options.subjectId) params.append('subjectId', options.subjectId)
    if (options.schoolId) params.append('schoolId', options.schoolId)

    const response = await fetch(`${API_BASE_URL}?${params.toString()}`)
    const data = await response.json()
    return data
  } catch (error: any) {
    console.error('Error getting leaderboard:', error)
    return { success: false, error: error.message }
  }
}

// Get global leaderboard
export async function getGlobalLeaderboard(limit: number = 50) {
  return getLeaderboard({ type: 'global', limit })
}

// Get class leaderboard
export async function getClassLeaderboard(classLevel: string, limit: number = 50) {
  return getLeaderboard({ type: 'class', class: classLevel, limit })
}

// Get subject leaderboard
export async function getSubjectLeaderboard(subjectId: string, limit: number = 50) {
  return getLeaderboard({ type: 'subject', subjectId, limit })
}

// Get school leaderboard
export async function getSchoolLeaderboard(schoolId: string, limit: number = 50) {
  return getLeaderboard({ type: 'school', schoolId, limit })
}

// Get friends leaderboard
export async function getFriendsLeaderboard(userId: string, limit: number = 50) {
  return getLeaderboard({ type: 'friends', userId, limit })
}

// Get user's rank
export async function getUserRank(userId: string, type: string = 'global'): Promise<{
  success: boolean
  rank?: number | null
  totalUsers?: number
  stats?: {
    points: number
    questionsSolved: number
    averageAccuracy: number
    currentStreak: number
  }
  error?: string
}> {
  try {
    const response = await fetch(`${API_BASE_URL}/rank/${userId}?type=${type}`)
    const data = await response.json()
    return data
  } catch (error: any) {
    console.error('Error getting user rank:', error)
    return { success: false, error: error.message }
  }
}

// Clear cache
export async function clearLeaderboardCache(): Promise<{
  success: boolean
  error?: string
}> {
  try {
    const response = await fetch(`${API_BASE_URL}/cache/clear`, {
      method: 'POST',
    })
    const data = await response.json()
    return data
  } catch (error: any) {
    console.error('Error clearing cache:', error)
    return { success: false, error: error.message }
  }
}

