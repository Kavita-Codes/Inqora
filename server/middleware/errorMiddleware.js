export const notFound = (req, res) => {
  res.status(404).json({ message: `Route ${req.method} ${req.originalUrl} not found` })
}

export const errorHandler = (error, req, res, next) => {
  if (res.headersSent) return next(error)

  const status = error.status || error.statusCode || 500
  const isOperational = Boolean(error.status || error.statusCode)
  const message = isOperational ? error.message : 'Something went wrong on the Inqora server.'

  if (!isOperational) console.error('Inqora API error:', error)

  res.status(status).json({ message })
}
