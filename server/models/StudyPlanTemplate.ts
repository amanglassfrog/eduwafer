import mongoose, { Schema, Document } from 'mongoose'

interface IWeekSlot {
  weekNumber: number
  type: 'study' | 'test' | 'revision' | 'break'
  chapters: mongoose.Types.ObjectId[]
  subjects?: mongoose.Types.ObjectId[] // For entire subjects
  description?: string
  estimatedHours?: number
}

interface IStudyPlanTemplate extends Document {
  title: string
  description?: string
  class: number
  subjectId?: mongoose.Types.ObjectId // Optional: specific subject, or null for all subjects
  totalWeeks: number
  examDate?: Date
  averageHoursPerDay: number
  revisionBufferPercent: number // Percentage of time allocated for revision
  weeks: IWeekSlot[]
  isActive: boolean
  createdBy: mongoose.Types.ObjectId
  createdAt: Date
  updatedAt: Date
}

const WeekSlotSchema = new Schema<IWeekSlot>({
  weekNumber: { type: Number, required: true, min: 1 },
  type: {
    type: String,
    enum: ['study', 'test', 'revision', 'break'],
    default: 'study',
  },
  chapters: [{ type: Schema.Types.ObjectId, ref: 'Chapter' }],
  subjects: [{ type: Schema.Types.ObjectId, ref: 'Subject' }],
  description: { type: String, default: '' },
  estimatedHours: { type: Number, min: 0 },
})

const StudyPlanTemplateSchema = new Schema<IStudyPlanTemplate>(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    class: { type: Number, required: true, enum: [9, 10, 11, 12] },
    subjectId: { type: Schema.Types.ObjectId, ref: 'Subject' },
    totalWeeks: { type: Number, required: true, min: 1, max: 52 },
    examDate: { type: Date },
    averageHoursPerDay: { type: Number, required: true, min: 0.5, max: 12, default: 3 },
    revisionBufferPercent: { type: Number, default: 20, min: 0, max: 50 },
    weeks: [WeekSlotSchema],
    isActive: { type: Boolean, default: true },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  {
    timestamps: true,
  }
)

StudyPlanTemplateSchema.index({ class: 1, subjectId: 1 })
StudyPlanTemplateSchema.index({ createdBy: 1 })
StudyPlanTemplateSchema.index({ isActive: 1 })

export const StudyPlanTemplate = mongoose.model<IStudyPlanTemplate>('StudyPlanTemplate', StudyPlanTemplateSchema)

