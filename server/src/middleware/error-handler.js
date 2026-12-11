import multer from 'multer'

// Lỗi multer (file quá lớn, quá nhiều file...) là lỗi của request, trả 400 thay vì 500.
const toClientError = (err) => {
  if (err instanceof multer.MulterError) {
    return { statusCode: 400, code: err.code, message: err.message }
  }
  // Lỗi 4xx do Express/body-parser ném ra (JSON sai cú pháp, body quá lớn...)
  if (err.status >= 400 && err.status < 500) {
    return { statusCode: err.status, code: err.type || 'BAD_REQUEST', message: err.message }
  }
  return null
}

function errorHandler(err, req, res, _next) {
  let statusCode = err.statusCode || 500
  let code = err.code || 'INTERNAL_ERROR'
  let message = err.isOperational ? err.message : 'An unexpected error occurred'

  const clientError = err.isOperational ? null : toClientError(err)
  if (clientError) ({ statusCode, code, message } = clientError)

  // Lỗi ngoài dự kiến luôn được ghi log (kể cả production) để còn tìm nguyên nhân.
  if (statusCode >= 500) {
    console.error(`[Error] ${req.method} ${req.originalUrl}`, err)
  }

  res.status(statusCode).json({
    success: false,
    error: {
      code,
      message,
      ...(err.details && { details: err.details }),
      ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
    },
  })
}

export default errorHandler
