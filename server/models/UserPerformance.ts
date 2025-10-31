import mongoose, { Schema } from 'mongoose'

interface IUserPerformance extends Document {
  userId: mongoose.Types.ObjectId
  questionId: mongoose.Types.ObjectId
  chapterId: mongoose.Types.ObjectId
  topicId: mongoose.Types.ObjectId
  subjectId: mongoose.Types.ObjectId
  isCorrect: boolean
  marksObtained: number
  totalMarks: number
  difficulty: 'easy' | 'medium' | 'hard'
  responseTime: number // in seconds
  attempts: number
  submittedAt: Date
  createdAt: Date
  updatedAt: Date
}

const UserPerformanceSchema = new Schema<IUserPerformance>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    questionId: {
      type: Schema.Types.ObjectId,
      ref: 'Question',
      required: true,
    },
    chapterId: {
      type: Schema.Types.ObjectId,
      ref: 'Chapter',
      required: true,
      index: true,
    },
    topicId: {
      type: Schema.Types.ObjectId,
      ref: 'Topic',
      required: true,
      index: true,
    },
    subjectId: {
      type: Schema.Types.ObjectId,
      ref: 'Subject',
      required: true,
      index: true,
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
    totalMarks: {
      type: Number,
      required: true,
      min: 0,
    },
    difficulty: {
      type: String,
      enum: ['easy', 'medium', 'hard'],
      required: true,
    },
    responseTime: {
      type: Number,
      required: true,
      min: 0,
    },
    attempts: {
      type: Number,
      default: 1,
      min: 1,
    },
    submittedAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  {
    timestamps: true,
  }
)

// Compound indexes for performance queries
UserPerformanceSchema.index({ userId: 1, submittedAt: -1 })
UserPerformanceSchema.index({ userId: 1, chapterId: 1, submittedAt: -1 })
UserPerformanceSchema.index({ userId: 1, topicId: 1, submittedAt: -1 })
UserPerformanceSchema.index({ userId: 1, difficulty: 1, submittedAt: -1 })

export const UserPerformance = mongoose.model<IUserPerformance>('UserPerformance', UserPerformanceSchema)

