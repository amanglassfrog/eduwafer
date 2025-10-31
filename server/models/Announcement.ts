import mongoose, { Schema, Document } from 'mongoose'

interface IAnnouncementTarget {
  classes?: number[] // [9, 10, 11, 12]
  subjects?: mongoose.Types.ObjectId[] // Specific subjects
  streams?: string[] // ['science', 'commerce', 'arts']
  userIds?: mongoose.Types.ObjectId[] // Specific users
}

interface IAnnouncementSchedule {
  type: 'once' | 'daily' | 'weekly' | 'monthly'
  scheduledAt?: Date
  repeatDays?: number[] // [0,1,2,3,4,5,6] for weekly (0=Sunday)
  timeOfDay?: string // HH:MM format
  endDate?: Date
}

interface IAnnouncement extends Document {
  title: string
  content: string // HTML content
  type: 'general' | 'motivational' | 'exam' | 'achievement' | 'reminder'
  priority: 'low' | 'medium' | 'high' | 'urgent'
  target: IAnnouncementTarget
  schedule?: IAnnouncementSchedule
  isActive: boolean
  isSent: boolean
  sentAt?: Date
  readBy?: mongoose.Types.ObjectId[] // User IDs who read it
  createdBy: mongoose.Types.ObjectId
  createdAt: Date
  updatedAt: Date
}

const AnnouncementTargetSchema = new Schema<IAnnouncementTarget>({
  classes: [{ type: Number, enum: [9, 10, 11, 12] }],
  subjects: [{ type: Schema.Types.ObjectId, ref: 'Subject' }],
  streams: [{ type: String }],
  userIds: [{ type: Schema.Types.ObjectId, ref: 'User' }],
})

const AnnouncementScheduleSchema = new Schema<IAnnouncementSchedule>({
  type: {
    type: String,
    enum: ['once', 'daily', 'weekly', 'monthly'],
    required: true,
  },
  scheduledAt: { type: Date },
  repeatDays: [{ type: Number, min: 0, max: 6 }], // 0=Sunday, 6=Saturday
  timeOfDay: { type: String }, // HH:MM format
  endDate: { type: Date },
})

const AnnouncementSchema = new Schema<IAnnouncement>(
  {
    title: { type: String, required: true, trim: true },
    content: { type: String, required: true },
    type: {
      type: String,
      enum: ['general', 'motivational', 'exam', 'achievement', 'reminder'],
      default: 'general',
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'urgent'],
      default: 'medium',
    },
    target: {
      type: AnnouncementTargetSchema,
      required: true,
    },
    schedule: {
      type: AnnouncementScheduleSchema,
    },
    isActive: { type: Boolean, default: true },
    isSent: { type: Boolean, default: false },
    sentAt: { type: Date },
    readBy: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  {
    timestamps: true,
  }
)

AnnouncementSchema.index({ isActive: 1, 'schedule.scheduledAt': 1 })
AnnouncementSchema.index({ createdBy: 1 })
AnnouncementSchema.index({ 'target.classes': 1 })

export const Announcement = mongoose.model<IAnnouncement>('Announcement', AnnouncementSchema)

