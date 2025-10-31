// Base question type
export interface BaseQuestion {
  _id: string
  topicId: string
  questionText: string
  difficulty: 'easy' | 'medium' | 'hard'
  marks: number
  hints: string[]
  cbsePattern: string
  solution: string
  images?: string[] // URLs to question images
}

// MCQ Question
export interface MCQQuestion extends BaseQuestion {
  type: 'mcq'
  options: {
    id: string
    text: string
    image?: string
  }[]
  correctAnswer: string // ID of correct option
}

// Multiple Select Question
export interface MultipleSelectQuestion extends BaseQuestion {
  type: 'multiple-select'
  options: {
    id: string
    text: string
    image?: string
  }[]
  correctAnswers: string[] // IDs of correct options
}

// Subjective Question
export interface SubjectiveQuestion extends BaseQuestion {
  type: 'subjective'
  maxWords: number
  hasImage?: string
}

// Numeric Question
export interface NumericQuestion extends BaseQuestion {
  type: 'numeric'
  correctAnswer: number
  tolerance?: number // Allowable variance
  unit?: string // e.g., "meters", "kg"
}

export type Question = MCQQuestion | MultipleSelectQuestion | SubjectiveQuestion | NumericQuestion

// Answer types
export interface MCQAnswer {
  questionId: string
  selectedOption: string
}

export interface MultipleSelectAnswer {
  questionId: string
  selectedOptions: string[]
}

export interface SubjectiveAnswer {
  questionId: string
  text: string
  wordCount: number
}

export interface NumericAnswer {
  questionId: string
  value: number
}

export type QuestionAnswer = MCQAnswer | MultipleSelectAnswer | SubjectiveAnswer | NumericAnswer

