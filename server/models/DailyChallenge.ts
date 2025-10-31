import mongoose, { Schema } from 'mongoose'

interface IDailyChallenge extends Document {
  date: Date
  questions: mongoose.Types.ObjectId[]
  pointsReward: number
  minimumAccuracy: number
  description: string
  status: 'active' | 'completed' | 'expired'
  createdAt: Date
  updatedAt: Date
}

const DailyChallengeSchema = new Schema<IDailyChallenge>(
  {
    date: {
      type: Date,
      required: true,
      unique: true,
      index: true,
    },
    questions: [{
      type: Schema.Types.ObjectId,
      ref: 'Question',
      required: true,
    }],
    pointsReward: {
      type: Number,
      required: true,
      min: 0,
    },
    minimumAccuracy: {
      type: Number,
      default: 60,
      min: 0,
      max: 100,
    },
    description: {
      type: String,
      default: 'Complete all questions to earn rewards!',
    },
    status: {
      type: String,
      enum: ['active', 'completed', 'expired'],
      default: 'active',
    },
  },
  {
    timestamps: true,
  }
)

export const DailyChallenge = mongoose.model<IDailyChallenge>('DailyChallenge', DailyChallengeSchema)

