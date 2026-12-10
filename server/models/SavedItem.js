import mongoose from 'mongoose'

const savedItemSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    kind: { type: String, enum: ['result', 'query'], default: 'result' },
    title: { type: String, required: true, trim: true },
    url: { type: String, default: null },
    snippet: { type: String, default: null },
    source: { type: String, default: 'All' },
    query: { type: String, required: true, trim: true }
  },
  { timestamps: true }
)

savedItemSchema.index({ userId: 1, createdAt: -1 })

export const SavedItem = mongoose.model('SavedItem', savedItemSchema)
