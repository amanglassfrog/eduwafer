import mongoose from 'mongoose'
import { DailyChallenge, UserChallenge, Question } from '../models'
import { awardPoints } from './gamificationService'
import { UserStreak } from '../models'

// Generate daily challenge
export async function generateDailyChallenge() {
  try {
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    // Check if challenge already exists for today
    const existingChallenge = await DailyChallenge.findOne({ date: today })
    if (existingChallenge) {
      return {
        success: true,
        challenge: existingChallenge,
        message: 'Challenge already exists for today',
      }
    }

    // Get random questions with mixed difficulty
    const easyQuestions = await Question.find({ difficulty: 'easy' }).limit(2)
    const mediumQuestions = await Question.find({ difficulty: 'medium' }).limit(2)
    const hardQuestions = await Question.find({ difficulty: 'hard' }).limit(1)

    const allQuestions = [...easyQuestions, ...mediumQuestions, ...hardQuestions]

    if (allQuestions.length < 5) {
      // Fallback: get any 5 questions
      const fallbackQuestions = await Question.find().limit(5)
      allQuestions.push(...fallbackQuestions.slice(0, 5 - allQuestions.length))
    }

    // Calculate points reward based on difficulty
    const pointsReward = calculatePointsReward(allQuestions)

    // Create challenge
    const challenge = new DailyChallenge({
      date: today,
      questions: allQuestions.map(q => q._id),
      pointsReward,
      minimumAccuracy: 60,
      description: `Complete all 5 questions to earn ${pointsReward} points!`,
      status: 'active',
    })

    await challenge.save()

    return {
      success: true,
      challenge,
    }
  } catch (error: any) {
    console.error('Error generating daily challenge:', error)
    return {
      success: false,
      error: error.message,
    }
  }
}

// Calculate points reward based on questions
function calculatePointsReward(questions: any[]): number {
  let totalPoints = 0

  for (const question of questions) {
    switch (question.difficulty) {
      case 'easy':
        totalPoints += 20
        break
      case 'medium':
        totalPoints += 30
        break
      case 'hard':
        totalPoints += 40
        break
      default:
        totalPoints += 25
    }
  }

  return totalPoints
}

// Get today's challenge
export async function getTodayChallenge() {
  try {
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const challenge = await DailyChallenge.findOne({ date: today })
      .populate('questions')

    if (!challenge) {
      // Generate challenge if it doesn't exist
      const result = await generateDailyChallenge()
      return result
    }

    return {
      success: true,
      challenge,
    }
  } catch (error: any) {
    console.error('Error getting today challenge:', error)
    return {
      success: false,
      error: error.message,
    }
  }
}

// Get user's challenge progress
export async function getUserChallengeProgress(userId: string, challengeId: string) {
  try {
    const userChallenge = await UserChallenge.findOne({ userId, challengeId })
      .populate('challengeId')

    return {
      success: true,
      userChallenge,
    }
  } catch (error: any) {
    console.error('Error getting user challenge progress:', error)
    return {
      success: false,
      error: error.message,
    }
  }
}

// Submit challenge answer
export async function submitChallengeAnswer(
  userId: string,
  challengeId: string,
  questionId: string,
  isCorrect: boolean
) {
  try {
    let userChallenge = await UserChallenge.findOne({ userId, challengeId })

    if (!userChallenge) {
      userChallenge = new UserChallenge({
        userId,
        challengeId,
        answers: [],
      })
    }

    // Add answer
    userChallenge.answers.push({
      questionId: new mongoose.Types.ObjectId(questionId),
      isCorrect,
      submittedAt: new Date(),
    })

    await userChallenge.save()

    return {
      success: true,
      userChallenge,
    }
  } catch (error: any) {
    console.error('Error submitting challenge answer:', error)
    return {
      success: false,
      error: error.message,
    }
  }
}

// Complete challenge
export async function completeChallenge(userId: string, challengeId: string) {
  try {
    const userChallenge = await UserChallenge.findOne({ userId, challengeId })
      .populate('challengeId')

    if (!userChallenge) {
      return {
        success: false,
        error: 'Challenge not found',
      }
    }

    const challenge = userChallenge.challengeId as any

    // Check if all questions answered
    if (userChallenge.answers.length < challenge.questions.length) {
      return {
        success: false,
        error: 'Not all questions answered',
      }
    }

    // Calculate accuracy
    const correctAnswers = userChallenge.answers.filter(a => a.isCorrect).length
    const accuracy = (correctAnswers / userChallenge.answers.length) * 100

    // Check minimum accuracy
    if (accuracy < challenge.minimumAccuracy) {
      return {
        success: false,
        error: `Minimum accuracy of ${challenge.minimumAccuracy}% required`,
        accuracy,
      }
    }

    // Check if already completed
    if (userChallenge.completedAt) {
      return {
        success: false,
        error: 'Challenge already completed',
      }
    }

    // Update user challenge
    userChallenge.completedAt = new Date()
    userChallenge.accuracy = accuracy
    userChallenge.pointsEarned = challenge.pointsReward

    await userChallenge.save()

    // Award points
    await awardPoints(userId, 'Daily Challenge Completed', challenge.pointsReward)

    // Track challenge streak
    await trackChallengeStreak(userId)

    return {
      success: true,
      userChallenge,
      accuracy,
      pointsEarned: challenge.pointsReward,
    }
  } catch (error: any) {
    console.error('Error completing challenge:', error)
    return {
      success: false,
      error: error.message,
    }
  }
}

// Track challenge streak
async function trackChallengeStreak(userId: string) {
  try {
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    // Get user's challenge completion history
    const recentCompletions = await UserChallenge.find({
      userId,
      completedAt: { $gte: new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000) },
    }).sort({ completedAt: -1 })

    // Check for 7-day streak
    if (recentCompletions.length >= 7) {
      // Award bonus points
      await awardPoints(userId, '7-Day Challenge Streak Bonus', 100)
    }
  } catch (error: any) {
    console.error('Error tracking challenge streak:', error)
  }
}

// Get challenge history
export async function getChallengeHistory(userId: string, days: number = 30) {
  try {
    const startDate = new Date()
    startDate.setDate(startDate.getDate() - days)
    startDate.setHours(0, 0, 0, 0)

    const challenges = await DailyChallenge.find({
      date: { $gte: startDate },
    }).sort({ date: -1 })

    const userChallenges = await UserChallenge.find({
      userId,
      challengeId: { $in: challenges.map(c => c._id) },
    })

    const history = challenges.map(challenge => {
      const userChallenge = userChallenges.find(
        uc => uc.challengeId.toString() === challenge._id.toString()
      )

      return {
        date: challenge.date,
        pointsReward: challenge.pointsReward,
        completed: !!userChallenge?.completedAt,
        accuracy: userChallenge?.accuracy,
        pointsEarned: userChallenge?.pointsEarned,
      }
    })

    return {
      success: true,
      history,
    }
  } catch (error: any) {
    console.error('Error getting challenge history:', error)
    return {
      success: false,
      error: error.message,
    }
  }
}

// Get challenge streak
export async function getChallengeStreak(userId: string) {
  try {
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const recentCompletions = await UserChallenge.find({
      userId,
      completedAt: { $gte: new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000) },
    }).sort({ completedAt: -1 })

    let streak = 0
    let currentDate = new Date(today)

    for (const completion of recentCompletions) {
      const completionDate = new Date(completion.completedAt!)
      completionDate.setHours(0, 0, 0, 0)

      if (completionDate.getTime() === currentDate.getTime()) {
        streak++
        currentDate.setDate(currentDate.getDate() - 1)
      } else {
        break
      }
    }

    return {
      success: true,
      streak,
      longestStreak: Math.max(...recentCompletions.map(() => streak)),
    }
  } catch (error: any) {
    console.error('Error getting challenge streak:', error)
    return {
      success: false,
      error: error.message,
    }
  }
}

