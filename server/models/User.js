import mongoose from 'mongoose'

const membershipSchema = new mongoose.Schema(
  {
    plan: { type: String, enum: ['free', '1_month', '6_months', '1_year'], default: 'free' },
    status: { type: String, enum: ['active', 'expired'], default: 'active' },
    startDate: { type: Date, default: null },
    endDate: { type: Date, default: null }
  },
  { _id: false }
)

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    passwordHash: { type: String, required: true },
    membership: { type: membershipSchema, default: () => ({}) },
    dailySearchCount: { type: Number, default: 0 },
    lastSearchDate: { type: Date, default: null }
  },
  { timestamps: true }
)

export const User = mongoose.model('User', userSchema)
