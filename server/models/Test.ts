import mongoose, { Schema } from 'mongoose'

interface ITestQuestion {
  questionId: mongoose.Types.ObjectId
  section: 'A' | 'B' | 'C'
  marks: number
  order: number
}

interface ITest extends Document {
  title: string
  subjectId: mongoose.Types.ObjectId
  class: number
  duration: number // in minutes
  difficultyMix: {
    easy: number
    medium: number
    hard: number
  }
  mode: 'manual' | 'ai'
  questions: ITestQuestion[]
  totalMarks: number
  instructions?: string
  assignedTo?: mongoose.Types.ObjectId[] // Array of user IDs or group IDs
  createdBy: mongoose.Types.ObjectId // Admin user ID
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}

const TestQuestionSchema = new Schema<ITestQuestion>({
  questionId: {
    type: Schema.Types.ObjectId,
    ref: 'Question',
    required: true,
  },
  section: {
    type: String,
    enum: ['A', 'B', 'C'],
    required: true,
  },
  marks: {
    type: Number,
    required: true,
  },
  order: {
    type: Number,
    required: true,
  },
})

const TestSchema = new Schema<ITest>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    subjectId: {
      type: Schema.Types.ObjectId,
      ref: 'Subject',
      required: true,
    },
    class: {
      type: Number,
      required: true,
      enum: [9, 10, 11, 12],
    },
    duration: {
      type: Number,
      required: true,
      min: 15, // Minimum 15 minutes
    },
    difficultyMix: {
      easy: { type: Number, default: 0, min: 0, max: 100 },
      medium: { type: Number, default: 0, min: 0, max: 100 },
      hard: { type: Number, default: 0, min: 0, max: 100 },
    },
    mode: {
      type: String,
      enum: ['manual', 'ai'],
      default: 'ai',
    },
    questions: [TestQuestionSchema],
    totalMarks: {
      type: Number,
      required: true,
      min: 1,
    },
    instructions: {
      type: String,
      trim: true,
    },
    assignedTo: [{
      type: Schema.Types.ObjectId,
      ref: 'User',
    }],
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
)

// Indexes
TestSchema.index({ subjectId: 1, class: 1 })
TestSchema.index({ createdBy: 1 })
TestSchema.index({ isActive: 1 })

export const Test = mongoose.model<ITest>('Test', TestSchema)

