import mongoose from 'mongoose'
import { UserPoints, UserStreak, StudentAnswer } from '../models'
import { User } from '../models'

// In-memory cache (simulating Redis sorted sets)
const leaderboardCache: Map<string, { data: any[], timestamp: number }> = new Map()
const CACHE_TTL = 5 * 60 * 1000 // 5 minutes

interface LeaderboardEntry {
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

interface LeaderboardOptions {
  type: 'global' | 'class' | 'subject' | 'school' | 'friends'
  limit?: number
  offset?: number
  userId?: string
  class?: string
  subjectId?: string
  schoolId?: string
}

// Calculate leaderboard based on criteria
export async function getLeaderboard(options: LeaderboardOptions) {
  try {
    const cacheKey = JSON.stringify(options)
    const cached = leaderboardCache.get(cacheKey)
    
    // Return cached data if valid
    if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
      return {
        success: true,
        leaderboard: cached.data,
        cached: true,
      }
    }

    let query: any = {}
    
    // Apply filters based on type
    switch (options.type) {
      case 'class':
        if (options.class) {
          query['profile.class'] = options.class
        }
        break
      case 'subject':
        // Filter by subject-specific questions
        query['questions.subjectId'] = options.subjectId
        break
      case 'school':
        if (options.schoolId) {
          query['profile.schoolId'] = options.schoolId
        }
        break
      case 'friends':
        // Get friends list (would be implemented separately)
        if (options.userId) {
          // For now, return all users as fallback
        }
        break
    }

    // Get all users with points
    const userPoints = await UserPoints.find({})
      .populate('userId', 'name email avatar')
      .sort({ totalPoints: -1 })
      .limit(options.limit || 50)

    // Calculate extended stats for each user
    const leaderboard: LeaderboardEntry[] = []
    
    for (let i = 0; i < userPoints.length; i++) {
      const up = userPoints[i] as any
      const user = up.userId

      if (!user) continue

      // Get streak
      const streak = await UserStreak.findOne({ userId: up.userId._id })

      // Get answered questions
      const answers = await StudentAnswer.find({ userId: up.userId._id })
      const correctAnswers = answers.filter(a => a.isCorrect).length
      const averageAccuracy = answers.length > 0 ? (correctAnswers / answers.length) * 100 : 0

      leaderboard.push({
        userId: up.userId._id.toString(),
        userName: user.name || 'Anonymous',
        realName: user.name,
        points: up.totalPoints,
        questionsSolved: answers.length,
        averageAccuracy: Math.round(averageAccuracy * 10) / 10,
        currentStreak: streak?.currentStreak || 0,
        mockTestScores: 0, // Would be calculated separately
        rank: i + 1,
        avatar: user.avatar,
      })
    }

    // Sort by primary criteria (points)
    leaderboard.sort((a, b) => b.points - a.points)

    // Update ranks
    leaderboard.forEach((entry, index) => {
      entry.rank = index + 1
    })

    // Apply pagination
    const offset = options.offset || 0
    const limit = options.limit || 50
    const paginatedLeaderboard = leaderboard.slice(offset, offset + limit)

    // Cache the result
    leaderboardCache.set(cacheKey, {
      data: paginatedLeaderboard,
      timestamp: Date.now(),
    })

    return {
      success: true,
      leaderboard: paginatedLeaderboard,
      total: leaderboard.length,
      cached: false,
    }
  } catch (error: any) {
    console.error('Error getting leaderboard:', error)
    return {
      success: false,
      error: error.message,
    }
  }
}

// Get user's rank
export async function getUserRank(userId: string, type: string = 'global') {
  try {
    const leaderboard = await getLeaderboard({ type: type as any, limit: 1000 })
    
    if (!leaderboard.success) {
      return { success: false, error: leaderboard.error }
    }

    const userEntry = leaderboard.leaderboard.find((entry: LeaderboardEntry) => entry.userId === userId)
    
    if (!userEntry) {
      return {
        success: true,
        rank: null,
        totalUsers: leaderboard.total,
      }
    }

    return {
      success: true,
      rank: userEntry.rank,
      totalUsers: leaderboard.total,
      stats: {
        points: userEntry.points,
        questionsSolved: userEntry.questionsSolved,
        averageAccuracy: userEntry.averageAccuracy,
        currentStreak: userEntry.currentStreak,
      },
    }
  } catch (error: any) {
    console.error('Error getting user rank:', error)
    return {
      success: false,
      error: error.message,
    }
  }
}

// Clear cache (for manual refresh)
export function clearLeaderboardCache() {
  leaderboardCache.clear()
  return { success: true, message: 'Cache cleared' }
}

// Get specific leaderboard type
export async function getGlobalLeaderboard(limit: number = 50) {
  return getLeaderboard({ type: 'global', limit })
}

export async function getClassLeaderboard(classLevel: string, limit: number = 50) {
  return getLeaderboard({ type: 'class', class: classLevel, limit })
}

export async function getSubjectLeaderboard(subjectId: string, limit: number = 50) {
  return getLeaderboard({ type: 'subject', subjectId, limit })
}

export async function getSchoolLeaderboard(schoolId: string, limit: number = 50) {
  return getLeaderboard({ type: 'school', schoolId, limit })
}

export async function getFriendsLeaderboard(userId: string, limit: number = 50) {
  return getLeaderboard({ type: 'friends', userId, limit })
}

