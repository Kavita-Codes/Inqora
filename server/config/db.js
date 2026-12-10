import mongoose from 'mongoose'

export const connectDB = async () => {
  const uri = process.env.MONGO_URI
  if (!uri) {
    throw new Error(
      'MONGO_URI is not set. Add your MongoDB Atlas connection string to server/.env before starting the API.'
    )
  }

  mongoose.set('strictQuery', true)
  const connection = await mongoose.connect(uri, { serverSelectionTimeoutMS: 12000 })
  return connection
}
