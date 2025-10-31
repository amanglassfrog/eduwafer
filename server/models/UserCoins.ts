import mongoose, { Schema } from 'mongoose'

interface IUserCoins extends Document {
  userId: mongoose.Types.ObjectId
  balance: number
  totalEarned: number
  totalSpent: number
  transactions: Array<{
    type: 'earn' | 'spend'
    amount: number
    reason: string
    timestamp: Date
  }>
  createdAt: Date
  updatedAt: Date
}

const UserCoinsSchema = new Schema<IUserCoins>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    balance: {
      type: Number,
      default: 0,
      min: 0,
    },
    totalEarned: {
      type: Number,
      default: 0,
      min: 0,
    },
    totalSpent: {
      type: Number,
      default: 0,
      min: 0,
    },
    transactions: [
      {
        type: {
          type: String,
          enum: ['earn', 'spend'],
          required: true,
        },
        amount: {
          type: Number,
          required: true,
        },
        reason: {
          type: String,
          required: true,
        },
        timestamp: {
          type: Date,
          default: Date.now,
        },
      },
    ],
  },
  {
    timestamps: true,
  }
)

export const UserCoins = mongoose.model<IUserCoins>('UserCoins', UserCoinsSchema)

