import mongoose, { Schema } from 'mongoose'

interface IUserStreak extends Document {
  userId: mongoose.Types.ObjectId
  currentStreak: number
  longestStreak: number
  lastActiveDate: Date
  freezeCoinsUsed: number
  streakStartDate: Date
  createdAt: Date
  updatedAt: Date
}

const UserStreakSchema = new Schema<IUserStreak>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    currentStreak: {
      type: Number,
      default: 0,
      min: 0,
    },
    longestStreak: {
      type: Number,
      default: 0,
      min: 0,
    },
    lastActiveDate: {
      type: Date,
      default: Date.now,
    },
    freezeCoinsUsed: {
      type: Number,
      default: 0,
    },
    streakStartDate: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
)

export const UserStreak = mongoose.model<IUserStreak>('UserStreak', UserStreakSchema)

