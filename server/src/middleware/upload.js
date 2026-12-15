import multer from 'multer'
import AppError from '../utils/app-error.js'

// Loại file được phép tải lên và phần mở rộng lưu trên Storage.
// Phần mở rộng lấy theo loại file, không lấy theo tên file người dùng gửi.
export const ALLOWED_FILE_TYPES = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'application/pdf': 'pdf',
  'application/msword': 'doc',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
}

const fileFilter = (req, file, cb) => {
  if (ALLOWED_FILE_TYPES[file.mimetype]) {
    cb(null, true)
  } else {
    cb(new AppError(400, 'Invalid file type. Only JPG, PNG, WEBP, PDF, DOC, DOCX are allowed.', 'INVALID_FILE_TYPE'), false)
  }
}

export const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB
  },
  fileFilter
})

// Bản thiết kế khách xem trên điện thoại: chỉ ảnh và PDF, không nhận Word.
const DRAWING_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf']

export const uploadDrawing = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (DRAWING_TYPES.includes(file.mimetype)) cb(null, true)
    else cb(new AppError(400, 'Bản thiết kế chỉ nhận JPG, PNG, WEBP hoặc PDF.', 'INVALID_FILE_TYPE'), false)
  },
})

export const uploadMaterialPhoto = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)) cb(null, true)
    else cb(new AppError(400, 'Ảnh vật tư chỉ nhận JPG, PNG hoặc WEBP.', 'INVALID_FILE_TYPE'), false)
  },
})
