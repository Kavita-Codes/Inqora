import mongoose from 'mongoose'
import { SearchHistory } from '../models/SearchHistory.js'
import { SavedItem } from '../models/SavedItem.js'
import { serializeHistory, serializeSaved } from '../utils/serializers.js'

const HISTORY_LIMIT = 100

export const getHistory = async (req, res, next) => {
  try {
    const history = await SearchHistory.find({ userId: req.user._id }).sort({ createdAt: -1 }).limit(HISTORY_LIMIT)
    res.json({ history: history.map(serializeHistory) })
  } catch (error) {
    next(error)
  }
}

export const deleteHistory = async (req, res, next) => {
  try {
    const { id } = req.params
    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ message: 'History entry not found.' })
    }
    const deleted = await SearchHistory.findOneAndDelete({ _id: id, userId: req.user._id })
    if (!deleted) {
      return res.status(404).json({ message: 'History entry not found.' })
    }
    res.json({ success: true })
  } catch (error) {
    next(error)
  }
}

export const getSaved = async (req, res, next) => {
  try {
    const saved = await SavedItem.find({ userId: req.user._id }).sort({ createdAt: -1 })
    res.json({ saved: saved.map(serializeSaved) })
  } catch (error) {
    next(error)
  }
}

export const addSaved = async (req, res, next) => {
  try {
    const { kind, title, url, snippet, source, query } = req.body || {}
    if (!title || !title.trim()) {
      return res.status(400).json({ message: 'A title is required to save this item.' })
    }

    const filter = url ? { userId: req.user._id, url } : { userId: req.user._id, query: query || title }
    const existing = await SavedItem.findOne(filter)
    if (existing) {
      return res.json({ item: serializeSaved(existing), alreadySaved: true })
    }

    const item = await SavedItem.create({
      userId: req.user._id,
      kind: kind === 'query' ? 'query' : 'result',
      title: title.trim(),
      url: url || null,
      snippet: snippet || null,
      source: source || 'All',
      query: query || title
    })

    res.status(201).json({ item: serializeSaved(item) })
  } catch (error) {
    next(error)
  }
}

export const deleteSaved = async (req, res, next) => {
  try {
    const { id } = req.params
    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ message: 'Saved item not found.' })
    }
    const deleted = await SavedItem.findOneAndDelete({ _id: id, userId: req.user._id })
    if (!deleted) {
      return res.status(404).json({ message: 'Saved item not found.' })
    }
    res.json({ success: true })
  } catch (error) {
    next(error)
  }
}
