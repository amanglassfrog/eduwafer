import { useState } from 'react'
import QuestionDisplay from './QuestionDisplay'
import type { Question, QuestionAnswer } from '../types/question'

// Example usage of QuestionDisplay component
export default function QuestionDisplayExample() {
  const [loading, setLoading] = useState(false)

  // Example MCQ Question
  const mcqQuestion: Question = {
    _id: '1',
    topicId: 'topic1',
    type: 'mcq',
    questionText: 'What is the value of $x^2 + 2x + 1$ when $x = 3$?',
    difficulty: 'easy',
    marks: 2,
    hints: ['Try substituting x = 3 into the expression', 'Calculate step by step'],
    cbsePattern: 'Standard',
    solution: 'Substituting x = 3: (3)^2 + 2(3) + 1 = 9 + 6 + 1 = 16',
    correctAnswer: 'option-b',
    options: [
      { id: 'option-a', text: '12' },
      { id: 'option-b', text: '16' },
      { id: 'option-c', text: '20' },
      { id: 'option-d', text: '24' },
    ],
  }

  const handleSubmit = async (answer: QuestionAnswer) => {
    setLoading(true)
    console.log('Submitted answer:', answer)
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    setLoading(false)
  }

  const handleNext = () => {
    console.log('Moving to next question')
  }

  const handlePrevious = () => {
    console.log('Moving to previous question')
  }

  const handleMarkReview = () => {
    console.log('Marked for review')
  }

  return (
    <div className="min-h-screen bg-slate-900 p-6">
      <QuestionDisplay
        question={mcqQuestion}
        onSubmit={handleSubmit}
        showTimer={true}
        allowHints={true}
        currentQuestion={1}
        totalQuestions={10}
        timeLimit={300}
        onNext={handleNext}
        onPrevious={handlePrevious}
        onMarkReview={handleMarkReview}
        loading={loading}
      />
    </div>
  )
}


