import mongoose, { Schema, Document } from 'mongoose'

interface IOptimizationResult extends Document {
  timestamp: Date
  difficultyUpdates: Array<{
    questionId: mongoose.Types.ObjectId
    currentDifficulty: string
    suggestedDifficulty: string
    confidence: number
    reason: string
    applied: boolean
  }>
  contentHealthAlerts: Array<{
    type: string
    priority: string
    title: string
    message: string
    chapterId?: mongoose.Types.ObjectId
    subjectId?: mongoose.Types.ObjectId
    action: string
    data: any
    acknowledged: boolean
  }>
  syllabusSuggestions: Array<{
    chapterId: mongoose.Types.ObjectId
    chapterTitle: string
    subjectName: string
    reason: string
    priority: string
    actionTaken: boolean
  }>
  summary: {
    questionsAnalyzed: number
    difficultyUpdatesCount: number
    alertsGenerated: number
    syllabusSuggestionsCount: number
  }
}

const OptimizationResultSchema = new Schema<IOptimizationResult>(
  {
    timestamp: { type: Date, required: true, default: Date.now },
    difficultyUpdates: [
      {
        questionId: { type: Schema.Types.ObjectId, ref: 'Question', required: true },
        currentDifficulty: { type: String, required: true },
        suggestedDifficulty: { type: String, required: true },
        confidence: { type: Number, required: true, min: 0, max: 1 },
        reason: { type: String, required: true },
        applied: { type: Boolean, default: false },
      },
    ],
    contentHealthAlerts: [
      {
        type: { type: String, required: true },
        priority: { type: String, required: true },
        title: { type: String, required: true },
        message: { type: String, required: true },
        chapterId: { type: Schema.Types.ObjectId, ref: 'Chapter' },
        subjectId: { type: Schema.Types.ObjectId, ref: 'Subject' },
        action: { type: String, required: true },
        data: { type: Schema.Types.Mixed },
        acknowledged: { type: Boolean, default: false },
      },
    ],
    syllabusSuggestions: [
      {
        chapterId: { type: Schema.Types.ObjectId, ref: 'Chapter', required: true },
        chapterTitle: { type: String, required: true },
        subjectName: { type: String, required: true },
        reason: { type: String, required: true },
        priority: { type: String, required: true },
        actionTaken: { type: Boolean, default: false },
      },
    ],
    summary: {
      questionsAnalyzed: { type: Number, default: 0 },
      difficultyUpdatesCount: { type: Number, default: 0 },
      alertsGenerated: { type: Number, default: 0 },
      syllabusSuggestionsCount: { type: Number, default: 0 },
    },
  },
  {
    timestamps: true,
  }
)

OptimizationResultSchema.index({ timestamp: -1 })
OptimizationResultSchema.index({ 'contentHealthAlerts.acknowledged': 1 })

export const OptimizationResult = mongoose.model<IOptimizationResult>(
  'OptimizationResult',
  OptimizationResultSchema
)

