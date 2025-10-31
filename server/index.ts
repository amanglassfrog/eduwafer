import express from 'express'
import cors from 'cors'
import mongoose from 'mongoose'
import dotenv from 'dotenv'
import cron from 'node-cron'
import authRoutes from './routes/auth'
import subjectRoutes from './routes/subjects'
import chapterRoutes from './routes/chapters'
import topicRoutes from './routes/topics'
import evaluationRoutes from './routes/evaluation'
import adaptiveLearningRoutes from './routes/adaptiveLearning'
import gamificationRoutes from './routes/gamification'
import achievementRoutes from './routes/achievements'
import leaderboardRoutes from './routes/leaderboard'
import challengeRoutes from './routes/challenges'
import chatRoutes from './routes/chat'
import studyPlanRoutes from './routes/studyPlan'
import studyPlanTemplateRoutes from './routes/studyPlanTemplates'
import testRoutes from './routes/tests'
import analyticsRoutes from './routes/analytics'
import announcementsRoutes from './routes/announcements'
import optimizationRoutes from './routes/optimization'
import motivationRoutes from './routes/motivation'
import studentProfileRoutes from './routes/studentProfile'
import revisionRoutes from './routes/revision'
import aiRoutes from './routes/ai'
import { generateDailyChallenge } from './services/challengeService'
import { runAIOptimization } from './services/aiOptimizationService'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 3000

// Middleware
app.use(cors())
app.use(express.json({ limit: '50mb' }))
app.use(express.urlencoded({ limit: '50mb', extended: true }))

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/eduwafer')
  .then(() => console.log('Connected to MongoDB'))
  .catch((err) => console.error('MongoDB connection error:', err))

// Routes
app.use('/api/auth', authRoutes)
app.use('/api/subjects', subjectRoutes)
app.use('/api/chapters', chapterRoutes)
app.use('/api/topics', topicRoutes)
app.use('/api/evaluation', evaluationRoutes)
app.use('/api/adaptive-learning', adaptiveLearningRoutes)
app.use('/api/gamification', gamificationRoutes)
app.use('/api/achievements', achievementRoutes)
app.use('/api/leaderboard', leaderboardRoutes)
app.use('/api/challenges', challengeRoutes)
app.use('/api/chat', chatRoutes)
app.use('/api/study-plan', studyPlanRoutes)
app.use('/api/study-plan-templates', studyPlanTemplateRoutes)
app.use('/api/tests', testRoutes)
app.use('/api/analytics', analyticsRoutes)
app.use('/api/announcements', announcementsRoutes)
app.use('/api/optimization', optimizationRoutes)
app.use('/api/motivation', motivationRoutes)
app.use('/api/student-profile', studentProfileRoutes)
app.use('/api/revision', revisionRoutes)
app.use('/api/ai', aiRoutes)

// Test route
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' })
})

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})

// Cron job: Generate daily challenge at midnight
cron.schedule('0 0 * * *', async () => {
  console.log('Generating daily challenge...')
  try {
    const result = await generateDailyChallenge()
    if (result.success) {
      console.log('Daily challenge generated successfully')
    } else {
      console.error('Error generating daily challenge:', result.error)
    }
  } catch (error) {
    console.error('Cron job error:', error)
  }
})

console.log('Cron job scheduled for daily challenge generation at midnight')

// Cron job: AI Optimization Loop - runs every night at 2 AM
cron.schedule('0 2 * * *', async () => {
  console.log('Starting AI Optimization Loop...')
  try {
    const result = await runAIOptimization()
    console.log(`AI Optimization completed successfully:`)
    console.log(`- Questions analyzed: ${result.summary.questionsAnalyzed}`)
    console.log(`- Difficulty updates applied: ${result.summary.difficultyUpdatesCount}`)
    console.log(`- Content health alerts generated: ${result.summary.alertsGenerated}`)
    console.log(`- Syllabus suggestions: ${result.summary.syllabusSuggestionsCount}`)
  } catch (error) {
    console.error('AI Optimization Loop error:', error)
  }
})

console.log('Cron job scheduled for AI Optimization Loop at 2 AM daily')

