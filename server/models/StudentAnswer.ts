import mongoose, { Schema } from 'mongoose'

interface IStudentAnswer extends Document {
  userId: mongoose.Types.ObjectId
  questionId: mongoose.Types.ObjectId
  answerText: string
  isCorrect: boolean
  marksObtained: number
  aiFeedback: string
  submittedAt: Date
  createdAt: Date
  updatedAt: Date
}

const StudentAnswerSchema = new Schema<IStudentAnswer>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    questionId: {
      type: Schema.Types.ObjectId,
      ref: 'Question',
      required: true,
    },
    answerText: {
      type: String,
      required: true,
    },
    isCorrect: {
      type: Boolean,
      required: true,
    },
    marksObtained: {
      type: Number,
      required: true,
      min: 0,
    },
    aiFeedback: {
      type: String,
      default: '',
    },
    submittedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
)

// Indexes for performance
StudentAnswerSchema.index({ userId: 1, submittedAt: -1 })
StudentAnswerSchema.index({ questionId: 1 })
StudentAnswerSchema.index({ userId: 1, questionId: 1 })

export const StudentAnswer = mongoose.model<IStudentAnswer>('StudentAnswer', StudentAnswerSchema)

