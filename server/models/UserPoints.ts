import mongoose, { Schema } from 'mongoose'

interface IUserPoints extends Document {
  userId: mongoose.Types.ObjectId
  totalPoints: number
  level: number
  lastActivityDate: Date
  transactions: Array<{
    action: string
    points: number
    timestamp: Date
  }>
  createdAt: Date
  updatedAt: Date
}

const UserPointsSchema = new Schema<IUserPoints>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    totalPoints: {
      type: Number,
      default: 0,
      min: 0,
    },
    level: {
      type: Number,
      default: 1,
      min: 1,
      max: 5,
    },
    lastActivityDate: {
      type: Date,
      default: Date.now,
    },
    transactions: [
      {
        action: {
          type: String,
          required: true,
        },
        points: {
          type: Number,
          required: true,
        },
        timestamp: {
          type: Date,
          default: Date.now,
        },
      },
    ],
  },
  {
    timestamps: true,
  }
)

// Indexes for performance
UserPointsSchema.index({ userId: 1 })
UserPointsSchema.index({ totalPoints: -1 })

export const UserPoints = mongoose.model<IUserPoints>('UserPoints', UserPointsSchema)

