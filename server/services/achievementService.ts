import mongoose from 'mongoose'
import { Achievement, UserAchievement } from '../models'
import { awardPoints } from './gamificationService'
import { StudentAnswer, UserStreak } from '../models'

// Predefined achievements
const PREDEFINED_ACHIEVEMENTS = [
  // Learning Milestones
  {
    name: 'First Question',
    description: 'Answered your first question',
    badgeIcon: 'FaCertificate',
    category: 'learning',
    criteria: { type: 'questions_solved', target: 1 },
    pointsReward: 50,
    rarity: 'common',
  },
  {
    name: 'Century Club',
    description: 'Solved 100 questions',
    badgeIcon: 'FaTrophy',
    category: 'learning',
    criteria: { type: 'questions_solved', target: 100 },
    pointsReward: 500,
    rarity: 'rare',
  },
  {
    name: 'Chapter Master',
    description: 'Completed all questions in a chapter',
    badgeIcon: 'FaGraduationCap',
    category: 'learning',
    criteria: { type: 'chapters_completed', target: 1 },
    pointsReward: 300,
    rarity: 'rare',
  },
  
  // Consistency
  {
    name: 'Week Warrior',
    description: 'Maintained a 7-day streak',
    badgeIcon: 'FaFire',
    category: 'consistency',
    criteria: { type: 'streak_days', target: 7 },
    pointsReward: 250,
    rarity: 'rare',
  },
  {
    name: 'Month Legend',
    description: 'Maintained a 30-day streak',
    badgeIcon: 'FaCrown',
    category: 'consistency',
    criteria: { type: 'streak_days', target: 30 },
    pointsReward: 1000,
    rarity: 'legendary',
  },
  
  // Performance
  {
    name: 'Perfectionist',
    description: 'Got 10 questions 100% correct in a row',
    badgeIcon: 'FaStar',
    category: 'performance',
    criteria: { type: 'perfect_streak', target: 10 },
    pointsReward: 400,
    rarity: 'epic',
  },
  {
    name: 'Speed Demon',
    description: 'Answered 5 questions in under 30 seconds each',
    badgeIcon: 'FaBolt',
    category: 'performance',
    criteria: { type: 'fast_answers', target: 5 },
    pointsReward: 350,
    rarity: 'epic',
  },
  
  // Social
  {
    name: 'Helpful Hero',
    description: 'Helped 10 peers',
    badgeIcon: 'FaHandsHelping',
    category: 'social',
    criteria: { type: 'peers_helped', target: 10 },
    pointsReward: 450,
    rarity: 'epic',
  },
  {
    name: 'Discussion Leader',
    description: 'Posted 10 forum messages',
    badgeIcon: 'FaComments',
    category: 'social',
    criteria: { type: 'forum_posts', target: 10 },
    pointsReward: 300,
    rarity: 'rare',
  },
  
  // Exploration
  {
    name: 'Curious Cat',
    description: 'Tried all question types',
    badgeIcon: 'FaCat',
    category: 'exploration',
    criteria: { type: 'question_types', target: 4 },
    pointsReward: 200,
    rarity: 'rare',
  },
  {
    name: 'Test Taker',
    description: 'Completed 5 mock tests',
    badgeIcon: 'FaFileAlt',
    category: 'exploration',
    criteria: { type: 'mock_tests', target: 5 },
    pointsReward: 600,
    rarity: 'epic',
  },
]

// Initialize achievements in database
export async function initializeAchievements() {
  try {
    for (const achievement of PREDEFINED_ACHIEVEMENTS) {
      await Achievement.findOneAndUpdate(
        { name: achievement.name },
        achievement,
        { upsert: true, new: true }
      )
    }
    console.log('Achievements initialized successfully')
  } catch (error: any) {
    console.error('Error initializing achievements:', error)
  }
}

// Check for achievement eligibility
export async function checkAchievements(userId: string, action: string, metadata?: any) {
  try {
    const achievements = await Achievement.find()
    const newlyEarned: any[] = []

    for (const achievement of achievements) {
      // Check if user already earned this achievement
      const userAchievement = await UserAchievement.findOne({
        userId,
        achievementId: achievement._id,
      })

      if (userAchievement?.earnedAt) {
        continue // Already earned
      }

      // Check if achievement is triggered by this action
      if (!isAchievementTriggered(achievement, action)) {
        continue
      }

      // Get current progress
      const progress = await getAchievementProgress(userId, achievement, metadata)

      // Update or create user achievement
      const updatedAchievement = await UserAchievement.findOneAndUpdate(
        { userId, achievementId: achievement._id },
        {
          userId,
          achievementId: achievement._id,
          progress,
          earnedAt: progress >= achievement.criteria.target ? new Date() : undefined,
          notified: false,
        },
        { upsert: true, new: true }
      )

      // If achievement is earned
      if (progress >= achievement.criteria.target && !userAchievement?.earnedAt) {
        // Award points
        await awardPoints(userId, `Achievement: ${achievement.name}`, achievement.pointsReward)

        newlyEarned.push({
          achievement: {
            _id: achievement._id,
            name: achievement.name,
            description: achievement.description,
            badgeIcon: achievement.badgeIcon,
            category: achievement.category,
            rarity: achievement.rarity,
            pointsReward: achievement.pointsReward,
          },
          earnedAt: updatedAchievement.earnedAt,
        })
      }
    }

    return {
      success: true,
      newlyEarned,
    }
  } catch (error: any) {
    console.error('Error checking achievements:', error)
    return {
      success: false,
      error: error.message,
    }
  }
}

// Check if achievement is triggered by action
function isAchievementTriggered(achievement: any, action: string): boolean {
  const criteriaType = achievement.criteria.type

  switch (criteriaType) {
    case 'questions_solved':
      return action === 'question_answered'
    case 'chapters_completed':
      return action === 'chapter_completed'
    case 'streak_days':
      return action === 'streak_updated'
    case 'perfect_streak':
      return action === 'question_answered_correct'
    case 'fast_answers':
      return action === 'question_answered'
    case 'peers_helped':
      return action === 'peer_helped'
    case 'forum_posts':
      return action === 'forum_posted'
    case 'question_types':
      return action === 'question_answered'
    case 'mock_tests':
      return action === 'mock_test_completed'
    default:
      return false
  }
}

// Get current progress for achievement
async function getAchievementProgress(userId: string, achievement: any, metadata?: any): Promise<number> {
  const criteriaType = achievement.criteria.type

  switch (criteriaType) {
    case 'questions_solved':
      const totalQuestions = await StudentAnswer.countDocuments({ userId })
      return totalQuestions

    case 'chapters_completed':
      // Count chapters where user has answered all questions
      // This is simplified - in production, you'd check actual chapter completion
      return metadata?.chaptersCompleted || 0

    case 'streak_days':
      const streak = await UserStreak.findOne({ userId })
      return streak?.currentStreak || 0

    case 'perfect_streak':
      // Count consecutive correct answers
      const correctAnswers = await StudentAnswer.find({ userId, isCorrect: true })
        .sort({ submittedAt: -1 })
        .limit(achievement.criteria.target)
      
      return correctAnswers.filter(a => a.isCorrect).length

    case 'fast_answers':
      // Count answers completed in under 30 seconds
      // Note: responseTime needs to be tracked in StudentAnswer
      return metadata?.fastAnswers || 0

    case 'peers_helped':
      return metadata?.peersHelped || 0

    case 'forum_posts':
      return metadata?.forumPosts || 0

    case 'question_types':
      // Count distinct question types attempted
      const questionTypes = await StudentAnswer.distinct('questionId', { userId })
      const questions = await mongoose.model('Question').find({ _id: { $in: questionTypes } })
      const types = new Set(questions.map(q => q.type))
      return types.size

    case 'mock_tests':
      return metadata?.mockTestsCompleted || 0

    default:
      return 0
  }
}

// Get user achievements
export async function getUserAchievements(userId: string) {
  try {
    const userAchievements = await UserAchievement.find({ userId })
      .populate('achievementId')
      .sort({ earnedAt: -1 })

    const allAchievements = await Achievement.find()

    const achievementsMap = new Map(
      userAchievements.map((ua: any) => [ua.achievementId._id.toString(), ua])
    )

    const result = allAchievements.map((achievement) => {
      const userAchievement = achievementsMap.get(achievement._id.toString())
      return {
        _id: achievement._id,
        name: achievement.name,
        description: achievement.description,
        badgeIcon: achievement.badgeIcon,
        category: achievement.category,
        rarity: achievement.rarity,
        pointsReward: achievement.pointsReward,
        earned: !!userAchievement?.earnedAt,
        progress: userAchievement?.progress || 0,
        target: achievement.criteria.target,
        earnedAt: userAchievement?.earnedAt,
        notified: userAchievement?.notified || false,
      }
    })

    return {
      success: true,
      achievements: result,
    }
  } catch (error: any) {
    console.error('Error getting user achievements:', error)
    return {
      success: false,
      error: error.message,
    }
  }
}

// Mark achievement as notified
export async function markAchievementNotified(userId: string, achievementId: string) {
  try {
    await UserAchievement.findOneAndUpdate(
      { userId, achievementId },
      { notified: true }
    )

    return { success: true }
  } catch (error: any) {
    console.error('Error marking achievement as notified:', error)
    return {
      success: false,
      error: error.message,
    }
  }
}

