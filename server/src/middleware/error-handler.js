function errorHandler(err, req, res, _next) {
  const statusCode = err.statusCode || 500
  const code = err.code || 'INTERNAL_ERROR'
  const message = err.isOperational ? err.message : 'An unexpected error occurred'

  if (process.env.NODE_ENV === 'development') {
    console.error('[Error]', err.stack)
  }

  res.status(statusCode).json({
    success: false,
    error: {
      code,
      message,
      ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
    },
  })
}

export default errorHandler
