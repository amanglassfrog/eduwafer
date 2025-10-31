import mongoose from 'mongoose'
import dotenv from 'dotenv'
import {
  Subject,
  Chapter,
  Topic,
  Question,
  StudentProfile,
  StudentAnswer,
  UserPoints,
  Achievement,
  UserAchievement,
  Subscription,
} from '../models'

dotenv.config()

async function createIndexes() {
  try {
    // Connect to MongoDB
    const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/eduwafer'
    await mongoose.connect(MONGODB_URI)
    console.log('Connected to MongoDB')

    // Create indexes for all collections
    await Subject.createIndexes()
    console.log('✅ Subject indexes created')

    await Chapter.createIndexes()
    console.log('✅ Chapter indexes created')

    await Topic.createIndexes()
    console.log('✅ Topic indexes created')

    await Question.createIndexes()
    console.log('✅ Question indexes created')

    await StudentProfile.createIndexes()
    console.log('✅ StudentProfile indexes created')

    await StudentAnswer.createIndexes()
    console.log('✅ StudentAnswer indexes created')

    await UserPoints.createIndexes()
    console.log('✅ UserPoints indexes created')

    await Achievement.createIndexes()
    console.log('✅ Achievement indexes created')

    await UserAchievement.createIndexes()
    console.log('✅ UserAchievement indexes created')

    await Subscription.createIndexes()
    console.log('✅ Subscription indexes created')

    console.log('\n🎉 All indexes created successfully!')
    process.exit(0)
  } catch (error) {
    console.error('Error creating indexes:', error)
    process.exit(1)
  }
}

createIndexes()


