import mongoose, { Schema } from 'mongoose'

interface IUserAchievement extends Document {
  userId: mongoose.Types.ObjectId
  achievementId: mongoose.Types.ObjectId
  progress: number
  earnedAt?: Date
  notified: boolean
  createdAt: Date
  updatedAt: Date
}

const UserAchievementSchema = new Schema<IUserAchievement>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    achievementId: {
      type: Schema.Types.ObjectId,
      ref: 'Achievement',
      required: true,
    },
    progress: {
      type: Number,
      default: 0,
      min: 0,
    },
    earnedAt: {
      type: Date,
    },
    notified: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
)

// Indexes for performance
UserAchievementSchema.index({ userId: 1, earnedAt: -1 })
UserAchievementSchema.index({ achievementId: 1 })
UserAchievementSchema.index({ userId: 1, achievementId: 1 }, { unique: true })

export const UserAchievement = mongoose.model<IUserAchievement>('UserAchievement', UserAchievementSchema)

