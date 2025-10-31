import mongoose, { Schema } from 'mongoose'

interface ITopicRevision extends Document {
  userId: mongoose.Types.ObjectId
  topicId: mongoose.Types.ObjectId
  chapterId: mongoose.Types.ObjectId
  subjectId: mongoose.Types.ObjectId
  lastStudiedAt: Date
  nextRevisionDate: Date
  revisionCount: number
  masteryLevel: number // 0-100
  isDueForRevision: boolean
  ebbinghausCurve: {
    initialStrength: number
    decayRate: number
    intervals: number[] // days between revisions
  }
  createdAt: Date
  updatedAt: Date
}

const TopicRevisionSchema = new Schema<ITopicRevision>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    topicId: {
      type: Schema.Types.ObjectId,
      ref: 'Topic',
      required: true,
      index: true,
    },
    chapterId: {
      type: Schema.Types.ObjectId,
      ref: 'Chapter',
      required: true,
    },
    subjectId: {
      type: Schema.Types.ObjectId,
      ref: 'Subject',
      required: true,
    },
    lastStudiedAt: {
      type: Date,
      default: Date.now,
    },
    nextRevisionDate: {
      type: Date,
      required: true,
      index: true,
    },
    revisionCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    masteryLevel: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    isDueForRevision: {
      type: Boolean,
      default: false,
      index: true,
    },
    ebbinghausCurve: {
      initialStrength: { type: Number, default: 100 },
      decayRate: { type: Number, default: 0.3 }, // retention decay per day
      intervals: {
        type: [Number],
        default: [1, 3, 7, 14, 30, 60, 90], // Spaced intervals in days
      },
    },
  },
  {
    timestamps: true,
  }
)

// Compound indexes
TopicRevisionSchema.index({ userId: 1, topicId: 1 }, { unique: true })
TopicRevisionSchema.index({ userId: 1, isDueForRevision: 1, nextRevisionDate: 1 })
TopicRevisionSchema.index({ userId: 1, nextRevisionDate: 1 })

export const TopicRevision = mongoose.model<ITopicRevision>('TopicRevision', TopicRevisionSchema)

