import mongoose, { Schema } from 'mongoose'

interface ISubject extends Document {
  name: string
  class: number
  board: string
  createdAt: Date
  updatedAt: Date
}

const SubjectSchema = new Schema<ISubject>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    class: {
      type: Number,
      required: true,
      enum: [10, 12],
    },
    board: {
      type: String,
      required: true,
      default: 'CBSE',
    },
  },
  {
    timestamps: true,
  }
)

// Indexes for performance
SubjectSchema.index({ class: 1, board: 1 })
SubjectSchema.index({ name: 1, class: 1 }, { unique: true })

export const Subject = mongoose.model<ISubject>('Subject', SubjectSchema)


