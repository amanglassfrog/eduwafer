import express from 'express'
import OpenAI from 'openai'
import { Question } from '../models/Question'
import { Chapter } from '../models/Chapter'
import { Topic } from '../models/Topic'
import { StudentProfile } from '../models/StudentProfile'

const router = express.Router()

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

// Generate content suggestions
router.post('/generate-content-suggestions', async (req, res) => {
  try {
    const { chapterTitle, difficulty, marksWeightage, questionTypes } = req.body

    const prompt = `You are an expert CBSE tutor. For the chapter "${chapterTitle}" (Difficulty: ${difficulty}, Marks: ${marksWeightage}%, Question Types: ${questionTypes?.join(', ') || 'N/A'}), suggest 4 specific content generation ideas that would help students learn this chapter effectively. Return only a JSON array of strings, each describing one suggestion.

Example format:
["Generate a 200-word summary for this chapter", "Create a list of key formulas", "Generate 5 sample questions", "Create flashcards for important concepts"]

Return only the JSON array, no other text.`

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
    })

    const response = completion.choices[0]?.message?.content || ''
    let suggestions: string[] = []

    try {
      // Try to parse as JSON array
      suggestions = JSON.parse(response)
    } catch {
      // Fallback: split by newlines and clean
      suggestions = response
        .split('\n')
        .filter((line: string) => line.trim())
        .map((line: string) => line.replace(/^[-•]\s*/, '').replace(/^["']|["']$/g, '').trim())
        .filter((line: string) => line.length > 0)
        .slice(0, 4)
    }

    // Fallback suggestions if AI fails
    if (suggestions.length === 0) {
      suggestions = [
        `Generate a 200-word summary for ${chapterTitle}`,
        'Create a list of key formulas',
        'Generate 5 sample questions',
        'Create flashcards for important concepts',
      ]
    }

    res.json({ suggestions })
  } catch (error: any) {
    console.error('Error generating suggestions:', error)
    // Return fallback suggestions
    res.json({
      suggestions: [
        'Generate a 200-word summary for this chapter',
        'Create a list of key formulas',
        'Generate 5 sample questions',
        'Create flashcards for important concepts',
      ],
    })
  }
})

// Generate actual content
router.post('/generate-content', async (req, res) => {
  try {
    const { chapterTitle, suggestion, existingBlocks } = req.body

    let prompt = `You are an expert CBSE tutor. For the chapter "${chapterTitle}", ${suggestion}.

Generate the content in a structured format. Return a JSON object with:
- type: one of "note", "ai-summary", "formula", "flashcard"
- content: HTML formatted content for the block
- data: any additional data needed (like formulas array, flashcard Q&A, etc.)

Example for summary:
{
  "type": "ai-summary",
  "content": "<p>Chapter summary content here...</p>",
  "data": {}
}

Example for formulas:
{
  "type": "formula",
  "content": "",
  "data": {
    "formulas": ["E = mc²", "F = ma"]
  }
}

Return only valid JSON, no markdown code blocks.`

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
    })

    const response = completion.choices[0]?.message?.content || ''
    let content: any = {}

    try {
      // Remove markdown code blocks if present
      const cleaned = response.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim()
      content = JSON.parse(cleaned)
    } catch (error) {
      console.error('Error parsing AI response:', error)
      // Fallback content
      content = {
        type: 'ai-summary',
        content: '<p>Failed to generate content. Please try again.</p>',
        data: {},
      }
    }

    res.json({ content })
  } catch (error: any) {
    console.error('Error generating content:', error)
    res.status(500).json({ message: 'Error generating content', error: error.message })
  }
})

// Generate questions from chapter
router.post('/generate-questions', async (req, res) => {
  try {
    const { chapterId, count, type, difficulty, markDistribution } = req.body

    if (!chapterId) {
      return res.status(400).json({ message: 'Chapter ID is required' })
    }

    // Fetch chapter details
    const chapter = await Chapter.findById(chapterId).populate('subjectId', 'name class')
    if (!chapter) {
      return res.status(404).json({ message: 'Chapter not found' })
    }

    // Fetch topics for this chapter
    const topics = await Topic.find({ chapterId })
    if (topics.length === 0) {
      return res.status(400).json({ message: 'No topics found for this chapter. Please add topics first.' })
    }

    // Get existing questions to avoid duplicates
    const existingQuestions = await Question.find({ 
      chapterId: chapter._id 
    }).select('questionText solution')

    const existingTexts = existingQuestions.map(q => q.questionText.toLowerCase().trim())

    // Build prompt for AI
    const difficultyPrompt = difficulty ? `with ${difficulty} difficulty` : 'with varied difficulty levels (easy, medium, hard)'
    const typePrompt = type === 'mcq' ? 'multiple choice questions (MCQ) with 4 options each' :
                       type === 'subjective' ? 'short answer questions' :
                       'numeric answer questions'

    const prompt = `You are an expert CBSE tutor. Generate ${count} ${typePrompt} ${difficultyPrompt} for the chapter "${chapter.title}" (${chapter.subjectId.name}, Class ${chapter.subjectId.class}).

Requirements:
1. Use CBSE-style phrasing and exam patterns
2. Questions should be relevant to Class ${chapter.subjectId.class} level
3. ${difficulty ? `All questions must be ${difficulty} difficulty` : 'Distribute difficulty: approximately 30% easy, 50% medium, 20% hard'}
4. ${type === 'mcq' ? 'For MCQs: Provide 4 options (a, b, c, d) with 1 correct answer and 3 plausible distractors. Distractors should be common mistakes or misconceptions.' : ''}
5. ${difficulty ? `Marks distribution: ${difficulty === 'easy' ? markDistribution?.easy || 1 : difficulty === 'medium' ? markDistribution?.medium || 2 : markDistribution?.hard || 3} marks per question` : `Marks distribution: Easy (${markDistribution?.easy || 1} marks), Medium (${markDistribution?.medium || 2} marks), Hard (${markDistribution?.hard || 3} marks)`}
6. Each question must have a clear, step-by-step solution
7. Questions should cover different topics from: ${topics.map(t => t.title).join(', ')}

Return a JSON array of questions. Each question object should have:
{
  "questionText": "The question text (can include LaTeX using $ for math)",
  "type": "${type}",
  "difficulty": "easy|medium|hard",
  "marks": number,
  "solution": "Step-by-step solution",
  "correctAnswer": "${type === 'mcq' ? 'option-a|option-b|option-c|option-d' : type === 'numeric' ? 'numeric value' : 'short answer'}",
  "options": ${type === 'mcq' ? '[{"id": "option-a", "text": "Option A"}, {"id": "option-b", "text": "Option B"}, {"id": "option-c", "text": "Option C"}, {"id": "option-d", "text": "Option D"}]' : '[]'},
  "cbsePattern": "Standard",
  "hints": ["Hint 1", "Hint 2"]
}

Return only valid JSON array, no markdown code blocks.`

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.8,
    })

    const response = completion.choices[0]?.message?.content || ''
    let generatedQuestions: any[] = []

    try {
      // Remove markdown code blocks if present
      const cleaned = response.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim()
      generatedQuestions = JSON.parse(cleaned)
      
      if (!Array.isArray(generatedQuestions)) {
        generatedQuestions = []
      }
    } catch (error) {
      console.error('Error parsing AI response:', error)
      return res.status(500).json({ message: 'Failed to parse AI response', error: 'Invalid JSON format' })
    }

    // Filter out duplicates
    const uniqueQuestions = generatedQuestions.filter(q => {
      const qText = q.questionText?.toLowerCase().trim() || ''
      return !existingTexts.some(existing => existing.includes(qText) || qText.includes(existing))
    })

    // Create questions in database
    const savedQuestions = []
    const selectedTopic = topics[0] // Use first topic, or distribute based on count

    for (const q of uniqueQuestions.slice(0, count)) {
      try {
        const question = new Question({
          topicId: selectedTopic._id,
          chapterId: chapter._id,
          subjectId: chapter.subjectId._id,
          type: q.type || type,
          questionText: q.questionText || '',
          difficulty: q.difficulty || difficulty || 'medium',
          marks: q.marks || (q.difficulty === 'easy' ? markDistribution?.easy : q.difficulty === 'medium' ? markDistribution?.medium : markDistribution?.hard) || 1,
          solution: q.solution || '',
          correctAnswer: q.correctAnswer || '',
          options: q.options || [],
          cbsePattern: q.cbsePattern || 'Standard',
          hints: q.hints || [],
        })

        await question.save()
        savedQuestions.push(question)
      } catch (error) {
        console.error('Error saving question:', error)
        // Continue with next question
      }
    }

    res.json({ 
      success: true,
      questions: savedQuestions,
      count: savedQuestions.length,
      message: `Generated ${savedQuestions.length} questions successfully`
    })
  } catch (error: any) {
    console.error('Error generating questions:', error)
    res.status(500).json({ message: 'Error generating questions', error: error.message })
  }
})

// Explain text in simple terms (Explain Like I'm 12)
router.post('/explain-simple', async (req, res) => {
  try {
    const { text, chapterTitle } = req.body

    if (!text) {
      return res.status(400).json({ success: false, message: 'Text is required' })
    }

    const prompt = `You are an expert CBSE tutor. Explain the following text in very simple terms, as if explaining to a 12-year-old student. Use simple language, short sentences, and relatable examples. Make it easy to understand.

Text to explain: "${text}"
${chapterTitle ? `Context: This is from the chapter "${chapterTitle}"` : ''}

Keep the explanation concise (2-3 sentences maximum) and friendly.`

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
    })

    const explanation = completion.choices[0]?.message?.content || 'Unable to generate explanation. Please try again.'

    res.json({ success: true, explanation })
  } catch (error: any) {
    console.error('Error generating explanation:', error)
    res.status(500).json({ success: false, message: 'Error generating explanation', error: error.message })
  }
})

// AI Catch-up suggestion for missed study days
router.post('/catch-up-suggestion', async (req, res) => {
  try {
    const { missedDate, currentDay, upcomingPlans } = req.body

    if (!missedDate || currentDay === undefined) {
      return res.status(400).json({ success: false, message: 'Missing required fields' })
    }

    const prompt = `You are an expert study planner AI assistant. A student missed a study day on ${missedDate} (Day ${currentDay}). They have upcoming plans for the next few days:

${upcomingPlans.map((p: any, idx: number) => `Day ${idx + 1}: ${p.date} - ${p.estimatedHours}h - ${p.description}`).join('\n')}

Generate a friendly, encouraging catch-up suggestion that:
1. Acknowledges the missed day without being harsh
2. Suggests merging the missed day's content with upcoming days
3. Recommends reducing test load by 20% to compensate
4. Provides a clear, actionable plan
5. Keeps it concise (2-3 sentences maximum)

Format: Start with "You missed Day X. I'll merge it with Day Y and reduce test load by 20%." Then add a brief explanation.`

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
    })

    const suggestion = completion.choices[0]?.message?.content || 'I suggest merging the missed day with the next day and reducing test load to compensate.'

    res.json({ success: true, suggestion })
  } catch (error: any) {
    console.error('Error generating catch-up suggestion:', error)
    res.status(500).json({ success: false, message: 'Error generating suggestion', error: error.message })
  }
})

// Generate Top 10 Questions for Exam
router.post('/generate-top-questions', async (req, res) => {
  try {
    const { userId, class: classNum, board, examDate, subjects } = req.body

    if (!userId || !classNum || !subjects) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields',
      })
    }

    // Fetch student profile to get weak areas
    const profile = await StudentProfile.findOne({ userId }).populate('subjects')
    const weakChapters = profile?.avoidedSubjects || []

    // Fetch high-weightage questions from student's subjects
    const questions = await Question.find({
      subjectId: { $in: subjects },
    })
      .populate('chapterId', 'title marksWeightage')
      .populate('subjectId', 'name class')
      .sort({ marks: -1, difficulty: 1 })
      .limit(50)

    if (questions.length === 0) {
      return res.json({
        success: true,
        questions: [],
      })
    }

    // Use AI to select top 10 most important questions
    const prompt = `You are an expert CBSE tutor. Select the top 10 most important questions from this list for ${classNum}th grade ${board} board exam preparation:

${questions.map((q, idx) => `${idx + 1}. ${q.questionText.substring(0, 200)}... (${q.marks} marks, ${q.difficulty})`).join('\n')}

${weakChapters.length > 0 ? `The student struggles with: ${weakChapters.join(', ')}. Prioritize questions that help strengthen these areas.` : ''}

Return a JSON array of question indices (1-based) that should be prioritized. Example: [1, 3, 5, 7, 9, 12, 15, 18, 22, 28]`

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.3,
    })

    const response = completion.choices[0]?.message?.content || ''
    let selectedIndices: number[] = []

    try {
      selectedIndices = JSON.parse(response)
    } catch {
      // Fallback: select top 10 by marks weightage
      selectedIndices = questions
        .slice(0, 10)
        .map((_, idx) => idx + 1)
    }

    const topQuestions = selectedIndices
      .slice(0, 10)
      .map((idx) => questions[idx - 1])
      .filter((q) => q)

    res.json({
      success: true,
      questions: topQuestions.map((q) => ({
        _id: q._id,
        questionText: q.questionText,
        type: q.type,
        difficulty: q.difficulty,
        marks: q.marks,
        chapterId: q.chapterId?._id || q.chapterId,
        chapterTitle: q.chapterId?.title || 'Unknown Chapter',
        subjectId: q.subjectId?._id || q.subjectId,
        subjectName: q.subjectId?.name || 'Unknown Subject',
        solution: q.solution,
        marksWeightage: q.chapterId?.marksWeightage || 0,
      })),
    })
  } catch (error: any) {
    console.error('Error generating top questions:', error)
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
})

// Generate Mnemonic for Flashcard
router.post('/generate-mnemonic', async (req, res) => {
  try {
    const { question, answer, chapter } = req.body

    if (!question || !answer) {
      return res.status(400).json({
        success: false,
        message: 'Question and answer are required',
      })
    }

    const prompt = `Create a memorable mnemonic or memory aid to help remember this fact:

Question: ${question}
Answer: ${answer}
${chapter ? `Chapter: ${chapter}` : ''}

Return only the mnemonic (max 100 words), nothing else. Make it creative, fun, and easy to remember.`

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.8,
      max_tokens: 150,
    })

    const mnemonic = completion.choices[0]?.message?.content?.trim() || ''

    res.json({
      success: true,
      mnemonic,
    })
  } catch (error: any) {
    console.error('Error generating mnemonic:', error)
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
})

// Generate Motivational Nudge
router.post('/motivational-nudge', async (req, res) => {
  try {
    const { userId, currentPoints, streak, level, pointsNeeded, nextTierPoints, rank } = req.body

    const prompt = `You are an encouraging AI tutor. A student has:
- ${currentPoints} XP points
- Level ${level}
- ${streak}-day streak
- Rank #${rank}
${pointsNeeded > 0 ? `- ${pointsNeeded} points away from next tier (${nextTierPoints} points)` : ''}

Generate a short, friendly, motivating message (1-2 sentences max) that:
1. Acknowledges their progress
2. Encourages them to take the next small action
3. Uses casual, warm language

Examples:
- "You're crushing it! Just ${pointsNeeded} more points to unlock the next tier. Complete one more test to level up!"
- "Amazing ${streak}-day streak! You're #${rank} on the leaderboard. Keep it up!"
- "Level ${level} unlocked! Ready to take on the next challenge?"

Return only the motivational message, no extra text.`

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.8,
      max_tokens: 100,
    })

    const message = completion.choices[0]?.message?.content?.trim() || 'Keep up the great work!'

    res.json({
      success: true,
      message,
    })
  } catch (error: any) {
    console.error('Error generating motivational nudge:', error)
    res.status(500).json({
      success: false,
      message: 'Error generating motivational message',
      error: error.message,
    })
  }
})

export default router

