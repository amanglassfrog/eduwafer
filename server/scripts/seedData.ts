import mongoose from 'mongoose'
import dotenv from 'dotenv'
import { Achievement } from '../models/Achievement'
import { Subject, Chapter, Topic } from '../models'

dotenv.config()

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/eduwafer'

async function seedData() {
  try {
    await mongoose.connect(MONGODB_URI)
    console.log('Connected to MongoDB')

    // Seed Achievements
    const achievements = [
      {
        name: 'First Steps',
        description: 'Complete your first practice question',
        badgeIcon: '🎯',
        criteria: 'Answer your first question',
        pointsReward: 10,
      },
      {
        name: 'Week Warrior',
        description: 'Maintain a 7-day study streak',
        badgeIcon: '🔥',
        criteria: '7 days of consecutive activity',
        pointsReward: 50,
      },
      {
        name: 'Perfect Score',
        description: 'Score 100% on any practice test',
        badgeIcon: '💯',
        criteria: 'Get full marks on a practice test',
        pointsReward: 100,
      },
      {
        name: 'Math Master',
        description: 'Complete 100 math questions',
        badgeIcon: '📐',
        criteria: 'Answer 100 math questions correctly',
        pointsReward: 150,
      },
      {
        name: 'Science Scholar',
        description: 'Complete 100 science questions',
        badgeIcon: '🔬',
        criteria: 'Answer 100 science questions correctly',
        pointsReward: 150,
      },
    ]

    await Achievement.deleteMany({})
    await Achievement.insertMany(achievements)
    console.log('✅ Achievements seeded')

    // Seed Subjects
    const subjects = [
      { name: 'Mathematics', class: 10, board: 'CBSE' },
      { name: 'Physics', class: 10, board: 'CBSE' },
      { name: 'Chemistry', class: 10, board: 'CBSE' },
      { name: 'Biology', class: 10, board: 'CBSE' },
      { name: 'Mathematics', class: 12, board: 'CBSE' },
      { name: 'Physics', class: 12, board: 'CBSE' },
      { name: 'Chemistry', class: 12, board: 'CBSE' },
      { name: 'Biology', class: 12, board: 'CBSE' },
    ]

    await Subject.deleteMany({})
    const insertedSubjects = await Subject.insertMany(subjects)
    console.log('✅ Subjects seeded')

    // Seed Chapters for Class 10 Math
    const class10Math = insertedSubjects.find((s) => s.name === 'Mathematics' && s.class === 10)
    if (class10Math) {
      const chapters = [
        { subjectId: class10Math._id, chapterNumber: 1, title: 'Real Numbers', difficulty: 'medium' },
        { subjectId: class10Math._id, chapterNumber: 2, title: 'Polynomials', difficulty: 'easy' },
        { subjectId: class10Math._id, chapterNumber: 3, title: 'Pair of Linear Equations', difficulty: 'medium' },
        { subjectId: class10Math._id, chapterNumber: 4, title: 'Quadratic Equations', difficulty: 'medium' },
        { subjectId: class10Math._id, chapterNumber: 5, title: 'Arithmetic Progressions', difficulty: 'easy' },
        { subjectId: class10Math._id, chapterNumber: 6, title: 'Triangles', difficulty: 'medium' },
        { subjectId: class10Math._id, chapterNumber: 7, title: 'Coordinate Geometry', difficulty: 'medium' },
        { subjectId: class10Math._id, chapterNumber: 8, title: 'Introduction to Trigonometry', difficulty: 'medium' },
        { subjectId: class10Math._id, chapterNumber: 9, title: 'Some Applications of Trigonometry', difficulty: 'medium' },
        { subjectId: class10Math._id, chapterNumber: 10, title: 'Circles', difficulty: 'medium' },
        { subjectId: class10Math._id, chapterNumber: 11, title: 'Constructions', difficulty: 'hard' },
        { subjectId: class10Math._id, chapterNumber: 12, title: 'Areas Related to Circles', difficulty: 'medium' },
        { subjectId: class10Math._id, chapterNumber: 13, title: 'Surface Areas and Volumes', difficulty: 'medium' },
        { subjectId: class10Math._id, chapterNumber: 14, title: 'Statistics', difficulty: 'easy' },
        { subjectId: class10Math._id, chapterNumber: 15, title: 'Probability', difficulty: 'easy' },
      ]

      await Chapter.deleteMany({})
      await Chapter.insertMany(chapters)
      console.log('✅ Chapters seeded')

      // Get first chapter to seed topics
      const firstChapter = await Chapter.findOne({ chapterNumber: 1, subjectId: class10Math._id })
      if (firstChapter) {
        const topics = [
          { chapterId: firstChapter._id, title: 'Euclid\'s Division Lemma', estimatedTime: 30 },
          { chapterId: firstChapter._id, title: 'Fundamental Theorem of Arithmetic', estimatedTime: 45 },
          { chapterId: firstChapter._id, title: 'Irrational Numbers', estimatedTime: 30 },
          { chapterId: firstChapter._id, title: 'Rational Numbers', estimatedTime: 25 },
        ]

        await Topic.deleteMany({})
        await Topic.insertMany(topics)
        console.log('✅ Topics seeded')
      }
    }

    console.log('\n🎉 Seed data created successfully!')
    process.exit(0)
  } catch (error) {
    console.error('Error seeding data:', error)
    process.exit(1)
  }
}

seedData()

