import mongoose, { Schema } from 'mongoose'

interface IUserChallenge extends Document {
  userId: mongoose.Types.ObjectId
  challengeId: mongoose.Types.ObjectId
  completedAt?: Date
  accuracy: number
  pointsEarned: number
  answers: Array<{
    questionId: mongoose.Types.ObjectId
    isCorrect: boolean
    submittedAt: Date
  }>
  createdAt: Date
  updatedAt: Date
}

const UserChallengeSchema = new Schema<IUserChallenge>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    challengeId: {
      type: Schema.Types.ObjectId,
      ref: 'DailyChallenge',
      required: true,
      index: true,
    },
    completedAt: {
      type: Date,
    },
    accuracy: {
      type: Number,
      min: 0,
      max: 100,
    },
    pointsEarned: {
      type: Number,
      default: 0,
      min: 0,
    },
    answers: [{
      questionId: {
        type: Schema.Types.ObjectId,
        ref: 'Question',
        required: true,
      },
      isCorrect: {
        type: Boolean,
        required: true,
      },
      submittedAt: {
        type: Date,
        default: Date.now,
      },
    }],
  },
  {
    timestamps: true,
  }
)

// Compound index for quick lookups
UserChallengeSchema.index({ userId: 1, challengeId: 1 }, { unique: true })
UserChallengeSchema.index({ userId: 1, completedAt: -1 })

export const UserChallenge = mongoose.model<IUserChallenge>('UserChallenge', UserChallengeSchema)

