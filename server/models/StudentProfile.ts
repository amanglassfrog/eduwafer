import mongoose, { Schema, Document } from 'mongoose'

interface IStudentProfile extends Document {
  userId: mongoose.Types.ObjectId
  name: string
  class: number
  board: string
  dateOfBirth?: Date
  schoolId?: string
  parentContact?: string
  examDate?: Date
  subjects?: mongoose.Types.ObjectId[]
  favoriteSubject?: mongoose.Types.ObjectId
  avoidedSubjects?: mongoose.Types.ObjectId[]
  generalWeakness?: string
  targetScore?: number
  isProfileComplete: boolean
  lastActiveAt?: Date
  createdAt: Date
  updatedAt: Date
}

const StudentProfileSchema = new Schema<IStudentProfile>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    class: {
      type: Number,
      required: true,
      enum: [9, 10, 11, 12],
    },
    board: {
      type: String,
      required: true,
      default: 'CBSE',
      enum: ['CBSE', 'ICSE', 'State Board'],
    },
    schoolId: {
      type: String,
      trim: true,
    },
    parentContact: {
      type: String,
      trim: true,
    },
    examDate: {
      type: Date,
    },
    dateOfBirth: {
      type: Date,
    },
    subjects: [{
      type: Schema.Types.ObjectId,
      ref: 'Subject',
    }],
    favoriteSubject: {
      type: Schema.Types.ObjectId,
      ref: 'Subject',
    },
    avoidedSubjects: [{
      type: Schema.Types.ObjectId,
      ref: 'Subject',
    }],
    generalWeakness: {
      type: String,
      trim: true,
    },
    targetScore: {
      type: Number,
      min: 0,
      max: 100,
    },
    isProfileComplete: {
      type: Boolean,
      default: false,
    },
    lastActiveAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
)

// Indexes for performance
StudentProfileSchema.index({ userId: 1 })
StudentProfileSchema.index({ class: 1, board: 1 })

export const StudentProfile = mongoose.model<IStudentProfile>('StudentProfile', StudentProfileSchema)


