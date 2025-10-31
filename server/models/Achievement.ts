import mongoose, { Schema } from 'mongoose'

interface IAchievement extends Document {
  name: string
  description: string
  badgeIcon: string
  category: 'learning' | 'consistency' | 'performance' | 'social' | 'exploration'
  criteria: {
    type: string
    target: number
    currentValue?: number
  }
  pointsReward: number
  rarity: 'common' | 'rare' | 'epic' | 'legendary'
  createdAt: Date
  updatedAt: Date
}

const AchievementSchema = new Schema<IAchievement>(
  {
    name: {
      type: String,
      required: true,
      unique: true,
    },
    description: {
      type: String,
      required: true,
    },
    badgeIcon: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      enum: ['learning', 'consistency', 'performance', 'social', 'exploration'],
      required: true,
      index: true,
    },
    criteria: {
      type: {
        type: String,
        required: true,
      },
      target: {
        type: Number,
        required: true,
      },
      currentValue: {
        type: Number,
        default: 0,
      },
    },
    pointsReward: {
      type: Number,
      required: true,
      min: 0,
    },
    rarity: {
      type: String,
      enum: ['common', 'rare', 'epic', 'legendary'],
      default: 'common',
    },
  },
  {
    timestamps: true,
  }
)

// Indexes for performance
AchievementSchema.index({ name: 1 })

export const Achievement = mongoose.model<IAchievement>('Achievement', AchievementSchema)


