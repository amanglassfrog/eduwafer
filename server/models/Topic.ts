import mongoose, { Schema } from 'mongoose'

interface ITopic extends Document {
  chapterId: mongoose.Types.ObjectId
  title: string
  estimatedTime: number // in minutes
  createdAt: Date
  updatedAt: Date
}

const TopicSchema = new Schema<ITopic>(
  {
    chapterId: {
      type: Schema.Types.ObjectId,
      ref: 'Chapter',
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    estimatedTime: {
      type: Number,
      required: true,
      min: 1,
    },
  },
  {
    timestamps: true,
  }
)

// Indexes for performance
TopicSchema.index({ chapterId: 1 })

export const Topic = mongoose.model<ITopic>('Topic', TopicSchema)


