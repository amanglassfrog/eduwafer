import mongoose, { Schema } from 'mongoose'

interface ISubscription extends Document {
  userId: mongoose.Types.ObjectId
  planType: 'free' | 'basic' | 'premium' | 'pro'
  startDate: Date
  endDate: Date
  autoRenew: boolean
  createdAt: Date
  updatedAt: Date
}

const SubscriptionSchema = new Schema<ISubscription>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    planType: {
      type: String,
      enum: ['free', 'basic', 'premium', 'pro'],
      default: 'free',
    },
    startDate: {
      type: Date,
      default: Date.now,
    },
    endDate: {
      type: Date,
      required: true,
    },
    autoRenew: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
)

// Indexes for performance
SubscriptionSchema.index({ userId: 1 })
SubscriptionSchema.index({ endDate: 1 })
SubscriptionSchema.index({ planType: 1 })

export const Subscription = mongoose.model<ISubscription>('Subscription', SubscriptionSchema)

