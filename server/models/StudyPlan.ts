import mongoose, { Schema } from 'mongoose'

interface IDailyPlan {
  date: Date
  topics: mongoose.Types.ObjectId[]
  estimatedHours: number
  recommendedQuestions: number
  priority: 'high' | 'medium' | 'low'
  description: string
}

interface IStudyPlan extends Document {
  userId: mongoose.Types.ObjectId
  examDate: Date
  totalDays: number
  averageHoursPerDay: number
  currentDay: number
  progressPercentage: number
  dailyPlans: IDailyPlan[]
  weakAreas: mongoose.Types.ObjectId[] // chapter IDs
  masteredAreas: mongoose.Types.ObjectId[] // chapter IDs
  status: 'active' | 'completed' | 'paused'
  createdAt: Date
  updatedAt: Date
}

const DailyPlanSchema = new Schema<IDailyPlan>({
  date: { type: Date, required: true },
  topics: [{ type: Schema.Types.ObjectId, ref: 'Topic' }],
  estimatedHours: { type: Number, required: true, min: 0 },
  recommendedQuestions: { type: Number, default: 10, min: 0 },
  priority: {
    type: String,
    enum: ['high', 'medium', 'low'],
    default: 'medium',
  },
  description: { type: String, default: '' },
})

const StudyPlanSchema = new Schema<IStudyPlan>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    examDate: {
      type: Date,
      required: true,
    },
    totalDays: {
      type: Number,
      required: true,
      min: 1,
    },
    averageHoursPerDay: {
      type: Number,
      required: true,
      min: 0.5,
      max: 12,
    },
    currentDay: {
      type: Number,
      default: 0,
      min: 0,
    },
    progressPercentage: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    dailyPlans: [DailyPlanSchema],
    weakAreas: [{ type: Schema.Types.ObjectId, ref: 'Chapter' }],
    masteredAreas: [{ type: Schema.Types.ObjectId, ref: 'Chapter' }],
    status: {
      type: String,
      enum: ['active', 'completed', 'paused'],
      default: 'active',
      index: true,
    },
  },
  {
    timestamps: true,
  }
)

StudyPlanSchema.index({ userId: 1, status: 1 })

export const StudyPlan = mongoose.model<IStudyPlan>('StudyPlan', StudyPlanSchema)

