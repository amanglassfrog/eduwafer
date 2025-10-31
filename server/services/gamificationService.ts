import mongoose from 'mongoose'
import { UserPoints, UserStreak, UserCoins } from '../models'

// Level thresholds
const LEVEL_THRESHOLDS = [
  { level: 1, minPoints: 0, maxPoints: 500, name: 'Beginner' },
  { level: 2, minPoints: 501, maxPoints: 1500, name: 'Learner' },
  { level: 3, minPoints: 1501, maxPoints: 3500, name: 'Scholar' },
  { level: 4, minPoints: 3501, maxPoints: 7000, name: 'Expert' },
  { level: 5, minPoints: 7001, maxPoints: Infinity, name: 'Master' },
]

// Difficulty multipliers
const DIFFICULTY_MULTIPLIERS = {
  easy: 1,
  medium: 1.5,
  hard: 2,
}

// Calculate level from points
function calculateLevel(points: number): { level: number; name: string; progress: number } {
  for (const threshold of LEVEL_THRESHOLDS) {
    if (points >= threshold.minPoints && points <= threshold.maxPoints) {
      const progress = threshold.maxPoints === Infinity
        ? 100
        : ((points - threshold.minPoints) / (threshold.maxPoints - threshold.minPoints)) * 100
      
      return {
        level: threshold.level,
        name: threshold.name,
        progress: Math.round(progress),
      }
    }
  }
  
  return { level: 1, name: 'Beginner', progress: 0 }
}

// Award points
export async function awardPoints(
  userId: string,
  action: string,
  points: number,
  metadata?: any
) {
  try {
    // Get or create user points
    let userPoints = await UserPoints.findOne({ userId })
    
    if (!userPoints) {
      userPoints = new UserPoints({
        userId,
        totalPoints: 0,
        level: 1,
        lastActivityDate: new Date(),
        transactions: [],
      })
    }
    
    // Add points
    userPoints.totalPoints += points
    userPoints.lastActivityDate = new Date()
    
    // Add transaction
    userPoints.transactions.push({
      action,
      points,
      timestamp: new Date(),
    })
    
    // Calculate new level
    const levelInfo = calculateLevel(userPoints.totalPoints)
    userPoints.level = levelInfo.level
    
    await userPoints.save()
    
    // Award coins (1 coin per 50 points)
    const coinsEarned = Math.floor(points / 50)
    if (coinsEarned > 0) {
      await awardCoins(userId, `Points earned (${points} points)`, coinsEarned)
    }
    
    return {
      success: true,
      userPoints: {
        totalPoints: userPoints.totalPoints,
        level: userPoints.level,
        levelName: levelInfo.name,
        progress: levelInfo.progress,
        coinsEarned,
      },
    }
  } catch (error: any) {
    console.error('Error awarding points:', error)
    return {
      success: false,
      error: error.message,
    }
  }
}

// Award coins
export async function awardCoins(userId: string, reason: string, amount: number) {
  try {
    let userCoins = await UserCoins.findOne({ userId })
    
    if (!userCoins) {
      userCoins = new UserCoins({
        userId,
        balance: 0,
        totalEarned: 0,
        totalSpent: 0,
        transactions: [],
      })
    }
    
    userCoins.balance += amount
    userCoins.totalEarned += amount
    
    userCoins.transactions.push({
      type: 'earn',
      amount,
      reason,
      timestamp: new Date(),
    })
    
    await userCoins.save()
    
    return {
      success: true,
      balance: userCoins.balance,
    }
  } catch (error: any) {
    console.error('Error awarding coins:', error)
    return {
      success: false,
      error: error.message,
    }
  }
}

// Spend coins
export async function spendCoins(userId: string, reason: string, amount: number) {
  try {
    const userCoins = await UserCoins.findOne({ userId })
    
    if (!userCoins || userCoins.balance < amount) {
      return {
        success: false,
        error: 'Insufficient coins',
      }
    }
    
    userCoins.balance -= amount
    userCoins.totalSpent += amount
    
    userCoins.transactions.push({
      type: 'spend',
      amount,
      reason,
      timestamp: new Date(),
    })
    
    await userCoins.save()
    
    return {
      success: true,
      balance: userCoins.balance,
    }
  } catch (error: any) {
    console.error('Error spending coins:', error)
    return {
      success: false,
      error: error.message,
    }
  }
}

// Track daily streak
export async function trackStreak(userId: string, activityMinutes: number = 0, questionsAttempted: number = 0) {
  try {
    let userStreak = await UserStreak.findOne({ userId })
    
    if (!userStreak) {
      userStreak = new UserStreak({
        userId,
        currentStreak: 0,
        longestStreak: 0,
        lastActiveDate: new Date(),
        freezeCoinsUsed: 0,
        streakStartDate: new Date(),
      })
    }
    
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    
    const lastActive = new Date(userStreak.lastActiveDate)
    lastActive.setHours(0, 0, 0, 0)
    
    const daysDiff = Math.floor((today.getTime() - lastActive.getTime()) / (1000 * 60 * 60 * 24))
    
    // Check if user was active today (≥5 questions or ≥15 minutes)
    const isActiveToday = questionsAttempted >= 5 || activityMinutes >= 15
    
    if (isActiveToday) {
      if (daysDiff === 0) {
        // Already counted today
        return {
          success: true,
          currentStreak: userStreak.currentStreak,
          isNewActivity: false,
        }
      } else if (daysDiff === 1) {
        // Continuing streak
        userStreak.currentStreak += 1
        userStreak.lastActiveDate = today
        
        // Check for 7-day streak bonus
        if (userStreak.currentStreak % 7 === 0) {
          await awardPoints(userId, '7-day streak bonus', 50)
        }
      } else {
        // Streak broken
        userStreak.currentStreak = 1
        userStreak.streakStartDate = today
        userStreak.lastActiveDate = today
      }
      
      // Update longest streak
      if (userStreak.currentStreak > userStreak.longestStreak) {
        userStreak.longestStreak = userStreak.currentStreak
      }
      
      await userStreak.save()
      
      return {
        success: true,
        currentStreak: userStreak.currentStreak,
        longestStreak: userStreak.longestStreak,
        isNewActivity: true,
      }
    }
    
    return {
      success: true,
      currentStreak: userStreak.currentStreak,
      isNewActivity: false,
    }
  } catch (error: any) {
    console.error('Error tracking streak:', error)
    return {
      success: false,
      error: error.message,
    }
  }
}

// Freeze streak
export async function freezeStreak(userId: string) {
  try {
    const userCoins = await UserCoins.findOne({ userId })
    
    if (!userCoins || userCoins.balance < 5) {
      return {
        success: false,
        error: 'Insufficient coins (need 5 coins)',
      }
    }
    
    // Spend coins
    const coinResult = await spendCoins(userId, 'Freeze streak', 5)
    
    if (!coinResult.success) {
      return coinResult
    }
    
    // Update streak
    const userStreak = await UserStreak.findOne({ userId })
    if (userStreak) {
      userStreak.freezeCoinsUsed += 5
      await userStreak.save()
    }
    
    return {
      success: true,
      balance: coinResult.balance,
    }
  } catch (error: any) {
    console.error('Error freezing streak:', error)
    return {
      success: false,
      error: error.message,
    }
  }
}

// Get user gamification stats
export async function getUserGamificationStats(userId: string) {
  try {
    const [userPoints, userStreak, userCoins] = await Promise.all([
      UserPoints.findOne({ userId }),
      UserStreak.findOne({ userId }),
      UserCoins.findOne({ userId }),
    ])
    
    const points = userPoints?.totalPoints || 0
    const levelInfo = calculateLevel(points)
    
    return {
      success: true,
      stats: {
        points: points,
        level: levelInfo.level,
        levelName: levelInfo.name,
        progress: levelInfo.progress,
        streak: userStreak?.currentStreak || 0,
        longestStreak: userStreak?.longestStreak || 0,
        coins: userCoins?.balance || 0,
      },
    }
  } catch (error: any) {
    console.error('Error getting gamification stats:', error)
    return {
      success: false,
      error: error.message,
    }
  }
}

// Calculate points for correct answer
export function calculateAnswerPoints(difficulty: 'easy' | 'medium' | 'hard'): number {
  const basePoints = 10
  const multiplier = DIFFICULTY_MULTIPLIERS[difficulty]
  return Math.round(basePoints * multiplier)
}

export { calculateLevel, DIFFICULTY_MULTIPLIERS, LEVEL_THRESHOLDS }

