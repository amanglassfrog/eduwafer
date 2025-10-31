import mongoose, { Schema } from 'mongoose'

interface IQuestion extends Document {
  topicId: mongoose.Types.ObjectId
  chapterId?: mongoose.Types.ObjectId
  subjectId?: mongoose.Types.ObjectId
  type: 'mcq' | 'multiple-select' | 'subjective' | 'numeric'
  questionText: string
  difficulty: 'easy' | 'medium' | 'hard'
  marks: number
  solution: string
  hints: string[]
  cbsePattern: string
  correctAnswer: any
  options?: Array<{ id: string; text: string; image?: string }>
  correctAnswers?: string[]
  tolerance?: number
  unit?: string
  maxWords?: number
  images?: string[]
  hasImage?: boolean
  createdAt: Date
  updatedAt: Date
}

const QuestionSchema = new Schema<IQuestion>(
  {
    topicId: {
      type: Schema.Types.ObjectId,
      ref: 'Topic',
      required: true,
    },
    chapterId: {
      type: Schema.Types.ObjectId,
      ref: 'Chapter',
    },
    subjectId: {
      type: Schema.Types.ObjectId,
      ref: 'Subject',
    },
    type: {
      type: String,
      enum: ['mcq', 'multiple-select', 'subjective', 'numeric'],
      required: true,
    },
    questionText: {
      type: String,
      required: true,
    },
    difficulty: {
      type: String,
      enum: ['easy', 'medium', 'hard'],
      required: true,
    },
    marks: {
      type: Number,
      required: true,
      min: 1,
    },
    solution: {
      type: String,
      required: true,
    },
    hints: {
      type: [String],
      default: [],
    },
    cbsePattern: {
      type: String,
      required: true,
    },
    correctAnswer: {
      type: Schema.Types.Mixed,
      required: true,
    },
    options: [{
      id: String,
      text: String,
      image: String,
    }],
    correctAnswers: [String],
    tolerance: Number,
    unit: String,
    maxWords: Number,
    images: [String],
    hasImage: Boolean,
  },
  {
    timestamps: true,
  }
)

// Indexes for performance
QuestionSchema.index({ topicId: 1, difficulty: 1 })
QuestionSchema.index({ topicId: 1 })
QuestionSchema.index({ difficulty: 1 })

export const Question = mongoose.model<IQuestion>('Question', QuestionSchema)


