// Frontend evaluation service for API calls

export interface EvaluationRequest {
  questionId: string
  userId: string
  answer: any
  question: any
}

export interface EvaluationResult {
  isCorrect: boolean
  marksObtained: number
  totalMarks: number
  feedback: string
  improvements?: string[]
}

export async function submitAnswer(
  questionId: string,
  userId: string,
  answer: any,
  question: any,
  retryCount: number = 3
): Promise<{ success: boolean; result?: EvaluationResult; error?: string }> {
  try {
    const response = await fetch('http://localhost:3000/api/evaluation', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        questionId,
        userId,
        answer,
        question,
      }),
    })

    const data = await response.json()

    if (response.ok && data.success) {
      return { success: true, result: data.result }
    } else {
      const errorMessage = data.message || data.error || 'Evaluation failed'
      console.error('Evaluation API error:', errorMessage)
      throw new Error(errorMessage)
    }
  } catch (error: any) {
    console.error('Evaluation error:', error)

    // Retry logic
    if (retryCount > 0 && error.message !== 'User ID required') {
      console.log(`Retrying evaluation... Attempts left: ${retryCount}`)
      await new Promise((resolve) => setTimeout(resolve, 2000))
      return submitAnswer(questionId, userId, answer, question, retryCount - 1)
    }

    return {
      success: false,
      error: error.message || 'Failed to evaluate answer. Please try again.',
    }
  }
}


