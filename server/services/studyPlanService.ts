import { StudyPlan } from '../models/StudyPlan'
import { Chapter } from '../models/Chapter'
import { ChapterMastery } from '../models/ChapterMastery'
import OpenAI from 'openai'

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

interface ChapterInput {
  chapterId: string
  completion: number // 0-100
}

interface StudyPlanInput {
  userId: string
  examDate: Date
  chapters: ChapterInput[]
  availableHoursPerDay: number
  weakChapters: string[]
  learningPace: 'slow' | 'medium' | 'fast'
}

function calculateChapterWeight(
  chapter: any,
  completion: number,
  isWeak: boolean,
  learningPace: string
): number {
  const baseWeight = chapter.difficulty === 'hard' ? 3 : chapter.difficulty === 'medium' ? 2 : 1
  const completionFactor = (100 - completion) / 100
  const weakMultiplier = isWeak ? 1.5 : 1
  const paceMultiplier = learningPace === 'slow' ? 1.2 : learningPace === 'fast' ? 0.8 : 1
  
  return baseWeight * completionFactor * weakMultiplier * paceMultiplier
}

export async function generateStudyPlan(input: StudyPlanInput) {
  try {
    console.log('Generating study plan for user:', input.userId)
    console.log('Input chapters:', input.chapters)
    
    const today = new Date()
    const daysRemaining = Math.ceil((input.examDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
    
    console.log('Days remaining:', daysRemaining)
    
    if (daysRemaining <= 0) {
      return {
        success: false,
        error: 'Exam date must be in the future',
      }
    }

    // Fetch chapters with details or use mock data
    const chapterIds = input.chapters.map(c => c.chapterId)
    console.log('Looking for chapters:', chapterIds)
    
    let chapters = await Chapter.find({ _id: { $in: chapterIds } }).lean()
    console.log('Found chapters:', chapters.length)
    
    // If no chapters found in DB, create mock chapters
    if (chapters.length === 0) {
      console.log('No chapters found in DB, using mock data')
      chapters = input.chapters.map((c, idx) => ({
        _id: c.chapterId,
        title: `Chapter ${idx + 1}`,
        difficulty: (idx % 3 === 0 ? 'hard' : idx % 2 === 0 ? 'medium' : 'easy') as 'easy' | 'medium' | 'hard',
        chapterNumber: idx + 1,
        subjectId: '507f1f77bcf86cd799439010',
        createdAt: new Date(),
        updatedAt: new Date(),
      }))
    }
    
    // Build chapter map
    const chapterMap = new Map()
    input.chapters.forEach(c => {
      chapterMap.set(c.chapterId, c)
    })

    // Calculate total study hours needed
    let totalWeightedHours = 0
    const chapterWeights: Array<{ chapter: any; completion: number; isWeak: boolean; weight: number; hours: number }> = []
    
    for (const chapter of chapters) {
      const inputData = chapterMap.get(chapter._id.toString())
      const completion = inputData?.completion || 0
      const isWeak = input.weakChapters.includes(chapter._id.toString())
      const weight = calculateChapterWeight(chapter, completion, isWeak, input.learningPace)
      
      // Estimate hours needed: base time × weight
      const baseHours = chapter.difficulty === 'hard' ? 4 : chapter.difficulty === 'medium' ? 3 : 2
      const hoursNeeded = baseHours * weight * (1 - completion / 100)
      
      chapterWeights.push({ chapter, completion, isWeak, weight, hours: hoursNeeded })
      totalWeightedHours += hoursNeeded
    }

    // Add revision cycles (3 passes = 50% of original time)
    const revisionHours = totalWeightedHours * 0.5
    const totalHours = totalWeightedHours + revisionHours

    // Calculate if schedule is feasible
    const availableHours = daysRemaining * input.availableHoursPerDay
    const hoursPerChapter = totalHours / chapters.length

    if (availableHours < totalHours * 0.7) {
      return {
        success: false,
        error: `Not enough time! Need ${Math.ceil(totalHours)} hours but only have ${availableHours} hours available. Consider increasing study hours or adjusting exam date.`,
      }
    }

    // Generate daily plan
    const dailyPlans = []
    let currentDay = 0
    let chapterIndex = 0
    
    // Distribute chapters across days
    const hoursPerDay = input.availableHoursPerDay
    const chapterSchedule: Array<{ date: Date; chapters: Array<{ chapter: any; hours: number; tasks: string[] }> }> = []
    
    // First pass: Learning new concepts
    let dayDate = new Date(today)
    let dailyHoursUsed = 0
    
    for (const { chapter, completion, isWeak, hours } of chapterWeights) {
      const remainingToMaster = hours
      let chapterHours = Math.min(remainingToMaster, hoursPerDay - dailyHoursUsed)
      
      if (chapterHours < 0.5) {
        // Start new day
        dayDate.setDate(dayDate.getDate() + 1)
        dailyHoursUsed = 0
        chapterHours = Math.min(remainingToMaster, hoursPerDay)
      }
      
      if (!chapterSchedule.find(d => d.date.toDateString() === dayDate.toDateString())) {
        chapterSchedule.push({ date: new Date(dayDate), chapters: [] })
      }
      
      const dayPlan = chapterSchedule.find(d => d.date.toDateString() === dayDate.toDateString())!
      
      const tasks = generateTasksForChapter(chapter, completion, isWeak)
      dayPlan.chapters.push({ chapter, hours: chapterHours, tasks })
      dailyHoursUsed += chapterHours
      
      if (dailyHoursUsed >= hoursPerDay * 0.8) {
        dayDate.setDate(dayDate.getDate() + 1)
        dailyHoursUsed = 0
      }
    }

    // Add revision sessions (spread throughout)
    const revisionInterval = Math.floor(daysRemaining / 3)
    for (let rev = 1; rev <= 3; rev++) {
      const revDate = new Date(today)
      revDate.setDate(revDate.getDate() + revisionInterval * rev)
      
      if (!chapterSchedule.find(d => d.date.toDateString() === revDate.toDateString())) {
        chapterSchedule.push({ date: revDate, chapters: [] })
      }
      
      const dayPlan = chapterSchedule.find(d => d.date.toDateString() === revDate.toDateString())!
      dayPlan.chapters.push({
        chapter: null,
        hours: hoursPerDay * 0.5,
        tasks: [`Revision cycle ${rev}: Review all topics studied so far`],
      })
    }

    // Add mock test days (every 7 days)
    for (let i = 7; i < daysRemaining; i += 7) {
      const testDate = new Date(today)
      testDate.setDate(testDate.getDate() + i)
      
      if (!chapterSchedule.find(d => d.date.toDateString() === testDate.toDateString())) {
        chapterSchedule.push({ date: testDate, chapters: [] })
      }
      
      const dayPlan = chapterSchedule.find(d => d.date.toDateString() === testDate.toDateString())!
      dayPlan.chapters.push({
        chapter: null,
        hours: hoursPerDay,
        tasks: ['Mock Test: Complete full paper and analyze performance'],
      })
    }

    // Sort by date and create daily plans
    chapterSchedule.sort((a, b) => a.date.getTime() - b.date.getTime())
    
    for (const daySchedule of chapterSchedule) {
      const estimatedHours = daySchedule.chapters.reduce((sum, c) => sum + c.hours, 0)
      const allTasks = daySchedule.chapters.flatMap(c => c.tasks)
      
      dailyPlans.push({
        date: daySchedule.date,
        topics: daySchedule.chapters.filter(c => c.chapter).map(c => c.chapter._id),
        estimatedHours: Math.min(estimatedHours, hoursPerDay),
        recommendedQuestions: daySchedule.chapters.some(c => c.chapter) ? 20 : 0,
        priority: daySchedule.chapters.some(c => !c.chapter) ? 'high' : 'medium',
        description: allTasks.join(' | '),
      })
    }

    // Get AI-generated tips
    const aiTips = await generateAIStudyTips(chapterWeights.map(c => ({
      title: c.chapter.title,
      difficulty: c.chapter.difficulty,
      completion: c.completion,
      isWeak: c.isWeak,
    })))

    // Create study plan document
    const studyPlan = new StudyPlan({
      userId: input.userId,
      examDate: input.examDate,
      totalDays: daysRemaining,
      averageHoursPerDay: input.availableHoursPerDay,
      dailyPlans,
      weakAreas: input.weakChapters,
      status: 'active',
    })

    await studyPlan.save()

    return {
      success: true,
      studyPlan: {
        ...studyPlan.toObject(),
        aiTips,
        summary: {
          totalDays: daysRemaining,
          totalChapters: chapters.length,
          weakChapters: input.weakChapters.length,
          totalHours: Math.ceil(totalHours),
          availableHours,
          feasibility: availableHours >= totalHours ? 'good' : 'tight',
        },
      },
    }
  } catch (error: any) {
    console.error('Error generating study plan:', error)
    return {
      success: false,
      error: error.message,
    }
  }
}

function generateTasksForChapter(chapter: any, completion: number, isWeak: boolean): string[] {
  const tasks = []
  
  if (completion < 30) {
    tasks.push(`Morning: Read ${chapter.title} theory`)
    tasks.push(`Afternoon: Solve 10 easy + 5 medium questions`)
  } else if (completion < 70) {
    tasks.push(`Morning: Review ${chapter.title} concepts`)
    tasks.push(`Afternoon: Solve 8 medium + 7 hard questions`)
  } else {
    tasks.push(`Morning: Quick revision of ${chapter.title}`)
    tasks.push(`Afternoon: Solve 15 hard questions for mastery`)
  }
  
  if (isWeak) {
    tasks.push(`Evening: Extra practice on weak areas`)
  } else {
    tasks.push(`Evening: Mixed practice from random topics`)
  }
  
  return tasks
}

async function generateAIStudyTips(chapters: Array<{ title: string; difficulty: string; completion: number; isWeak: boolean }>): Promise<string[]> {
  try {
    const prompt = `You are an expert CBSE tutor for Class 10-12 students. Provide 5 concise, actionable study tips based on these chapters:

${chapters.map(c => `- ${c.title} (${c.difficulty}, ${c.completion}% complete${c.isWeak ? ', WEAK AREA' : ''})`).join('\n')}

Provide 5 tips (one sentence each) that are:
1. Specific to CBSE syllabus
2. Practical and actionable
3. Motivational
4. Include NCERT reference when relevant

Return ONLY a valid JSON array of strings, no markdown, no code blocks, just pure JSON like: ["tip1", "tip2", "tip3", "tip4", "tip5"]`

    const response = await client.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
    })

    let content = response.choices[0]?.message?.content || '[]'
    
    // Clean up markdown formatting if present
    content = content.trim()
    if (content.startsWith('```json')) {
      content = content.replace(/```json\n?/g, '').replace(/```\n?/g, '')
    } else if (content.startsWith('```')) {
      content = content.replace(/```\n?/g, '')
    }
    content = content.trim()
    
    const tips = JSON.parse(content)
    
    return Array.isArray(tips) ? tips : []
  } catch (error) {
    console.error('Error generating AI tips:', error)
    return [
      'Follow NCERT textbooks as primary reference',
      'Practice previous year papers regularly',
      'Focus on conceptual understanding over rote learning',
      'Take breaks between study sessions for better retention',
      'Review your mistakes and learn from them',
    ]
  }
}

export async function getStudyPlan(userId: string) {
  try {
    const plan = await StudyPlan.findOne({ userId, status: 'active' })
      .populate('dailyPlans.topics')
      .populate('weakAreas')
      .lean()

    if (!plan) {
      return {
        success: false,
        error: 'No active study plan found',
      }
    }

    return {
      success: true,
      studyPlan: plan,
    }
  } catch (error: any) {
    return {
      success: false,
      error: error.message,
    }
  }
}

export async function updateProgress(userId: string, completedTask: string) {
  try {
    const plan = await StudyPlan.findOne({ userId, status: 'active' })
    
    if (!plan) {
      return { success: false, error: 'No active study plan' }
    }

    // Update progress logic
    plan.progressPercentage = Math.min(plan.progressPercentage + 2, 100)
    plan.currentDay += 1
    
    await plan.save()

    return {
      success: true,
      plan,
    }
  } catch (error: any) {
    return {
      success: false,
      error: error.message,
    }
  }
}

