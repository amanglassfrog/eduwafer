import { Question, MCQQuestion, SubjectiveQuestion } from '../../src/types/question'

// Initialize OpenAI only if API key is available
let openai: any = null
try {
  if (process.env.OPENAI_API_KEY) {
    const OpenAI = (await import('openai')).default
    openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    })
  }
} catch (error) {
  console.warn('OpenAI not available:', error)
}

interface EvaluationResult {
  isCorrect: boolean
  marksObtained: number
  totalMarks: number
  feedback: string
  improvements?: string[]
}

// Auto-evaluation for MCQ
export async function evaluateMCQ(
  question: MCQQuestion,
  selectedAnswer: string
): Promise<EvaluationResult> {
  const isCorrect = selectedAnswer === question.correctAnswer
  const marksObtained = isCorrect ? question.marks : 0

  // Calculate points based on difficulty
  const points = isCorrect ? calculatePoints(question.difficulty, question.marks) : 0

  let feedback = isCorrect
    ? `✅ Correct! Well done. You earned ${points} points.`
    : `❌ Incorrect. The correct answer is option ${question.correctAnswer.toUpperCase()}.`

  return {
    isCorrect,
    marksObtained,
    totalMarks: question.marks,
    feedback,
  }
}

// AI evaluation for subjective answers
export async function evaluateSubjective(
  question: SubjectiveQuestion,
  studentAnswer: string,
  retryCount: number = 3
): Promise<EvaluationResult> {
  if (!openai || !process.env.OPENAI_API_KEY) {
    // Fallback to basic evaluation if API key not configured
    return {
      isCorrect: false,
      marksObtained: 0,
      totalMarks: question.marks,
      feedback: 'AI evaluation not configured. Please contact support.',
    }
  }

  const systemPrompt = `You are an expert CBSE board examiner evaluating a student's answer. 
Be fair, encouraging, and constructive in your feedback.`

  const userPrompt = `Question: ${question.questionText}

Correct Answer/Marking Scheme: ${question.solution}

Student's Answer: ${studentAnswer}

Maximum Marks: ${question.marks}

Evaluate the answer based on:
1. Keyword coverage and conceptual understanding
2. Step-by-step solution correctness
3. Diagram labels and references (if applicable)
4. Structure and presentation
5. Completeness

Provide:
- Marks obtained (0 to ${question.marks})
- Detailed feedback explaining what was correct and what was missing
- Specific improvement suggestions

Respond in JSON format:
{
  "marksObtained": number,
  "feedback": "string",
  "improvements": ["string", "string", ...]
}`

  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      temperature: 0.3,
      max_tokens: 1000,
    })

    const responseContent = completion.choices[0].message.content
    const parsedResult = JSON.parse(responseContent || '{}')

    const isCorrect = parsedResult.marksObtained >= question.marks * 0.6

    return {
      isCorrect,
      marksObtained: Math.min(parsedResult.marksObtained, question.marks),
      totalMarks: question.marks,
      feedback: parsedResult.feedback || 'Evaluation completed.',
      improvements: parsedResult.improvements || [],
    }
  } catch (error) {
    console.error('OpenAI API error:', error)

    if (retryCount > 0) {
      // Retry logic
      console.log(`Retrying evaluation... Attempts left: ${retryCount}`)
      await new Promise((resolve) => setTimeout(resolve, 2000))
      return evaluateSubjective(question, studentAnswer, retryCount - 1)
    }

    // Fallback on complete failure
    return {
      isCorrect: false,
      marksObtained: 0,
      totalMarks: question.marks,
      feedback: 'AI evaluation failed after multiple attempts. Please try again later.',
    }
  }
}

// Calculate points based on difficulty
function calculatePoints(difficulty: string, marks: number): number {
  const multipliers = {
    easy: 10,
    medium: 15,
    hard: 20,
  }
  return marks * (multipliers[difficulty as keyof typeof multipliers] || 10)
}

// Evaluate numeric answers with tolerance
export async function evaluateNumeric(
  question: any,
  studentAnswer: number
): Promise<EvaluationResult> {
  const tolerance = question.tolerance || 0
  const correctAnswer = question.correctAnswer
  const difference = Math.abs(studentAnswer - correctAnswer)
  const isCorrect = difference <= tolerance

  const marksObtained = isCorrect ? question.marks : 0

  let feedback = isCorrect
    ? `✅ Correct! Your answer (${studentAnswer}) is within acceptable range.`
    : `❌ Incorrect. Expected answer: ${correctAnswer}${tolerance > 0 ? ` ± ${tolerance}` : ''}`

  return {
    isCorrect,
    marksObtained,
    totalMarks: question.marks,
    feedback,
  }
}

