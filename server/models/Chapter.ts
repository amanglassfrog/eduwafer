import mongoose, { Schema } from 'mongoose'

interface IContentBlock {
  id: string
  type: 'note' | 'quiz' | 'video' | 'ai-summary' | 'formula' | 'flashcard'
  content: string // HTML content from TipTap
  data?: {
    videoUrl?: string
    quizQuestions?: any[]
    formulas?: string[]
    summary?: string
    [key: string]: any
  }
  order: number
}

interface IChapter extends Document {
  subjectId: mongoose.Types.ObjectId
  chapterNumber: number
  title: string
  difficulty: 'easy' | 'medium' | 'hard'
  // Syllabus metadata
  marksWeightage?: number // Percentage of total marks
  questionTypes?: string[] // e.g., ['1M', '3M', '5M']
  cbseTopics?: string[] // CBSE topic tags
  description?: string // Chapter description/overview
  // Content blocks for rich content
  contentBlocks?: IContentBlock[]
  createdAt: Date
  updatedAt: Date
}

const ChapterSchema = new Schema<IChapter>(
  {
    subjectId: {
      type: Schema.Types.ObjectId,
      ref: 'Subject',
      required: true,
    },
    chapterNumber: {
      type: Number,
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    difficulty: {
      type: String,
      enum: ['easy', 'medium', 'hard'],
      default: 'medium',
    },
    marksWeightage: {
      type: Number,
      min: 0,
      max: 100,
    },
    questionTypes: [{
      type: String,
      enum: ['1M', '2M', '3M', '4M', '5M', '6M'],
    }],
    cbseTopics: [{
      type: String,
      trim: true,
    }],
    description: {
      type: String,
      trim: true,
    },
    contentBlocks: [{
      id: { type: String, required: true },
      type: {
        type: String,
        enum: ['note', 'quiz', 'video', 'ai-summary', 'formula', 'flashcard'],
        required: true,
      },
      content: { type: String, default: '' },
      data: { type: Schema.Types.Mixed, default: {} },
      order: { type: Number, required: true },
    }],
  },
  {
    timestamps: true,
  }
)

// Indexes for performance
ChapterSchema.index({ subjectId: 1, chapterNumber: 1 }, { unique: true })
ChapterSchema.index({ subjectId: 1 })

export const Chapter = mongoose.model<IChapter>('Chapter', ChapterSchema)


