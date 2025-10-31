import mongoose, { Schema } from 'mongoose'

interface IChapterMastery extends Document {
  userId: mongoose.Types.ObjectId
  chapterId: mongoose.Types.ObjectId
  subjectId: mongoose.Types.ObjectId
  masteryLevel: number // 0-100
  totalQuestions: number
  correctAnswers: number
  lastStudiedAt: Date
  averageResponseTime: number
  difficultyBreakdown: {
    easy: { attempted: number; correct: number }
    medium: { attempted: number; correct: number }
    hard: { attempted: number; correct: number }
  }
  updatedAt: Date
  createdAt: Date
}

const ChapterMasterySchema = new Schema<IChapterMastery>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    chapterId: {
      type: Schema.Types.ObjectId,
      ref: 'Chapter',
      required: true,
      index: true,
    },
    subjectId: {
      type: Schema.Types.ObjectId,
      ref: 'Subject',
      required: true,
      index: true,
    },
    masteryLevel: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
      default: 0,
    },
    totalQuestions: {
      type: Number,
      default: 0,
      min: 0,
    },
    correctAnswers: {
      type: Number,
      default: 0,
      min: 0,
    },
    lastStudiedAt: {
      type: Date,
      default: Date.now,
    },
    averageResponseTime: {
      type: Number,
      default: 0,
      min: 0,
    },
    difficultyBreakdown: {
      easy: {
        attempted: { type: Number, default: 0 },
        correct: { type: Number, default: 0 },
      },
      medium: {
        attempted: { type: Number, default: 0 },
        correct: { type: Number, default: 0 },
      },
      hard: {
        attempted: { type: Number, default: 0 },
        correct: { type: Number, default: 0 },
      },
    },
  },
  {
    timestamps: true,
  }
)

// Compound index for quick lookups
ChapterMasterySchema.index({ userId: 1, chapterId: 1 }, { unique: true })
ChapterMasterySchema.index({ userId: 1, masteryLevel: 1 })

export const ChapterMastery = mongoose.model<IChapterMastery>('ChapterMastery', ChapterMasterySchema)

