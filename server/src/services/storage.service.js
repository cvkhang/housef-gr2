import { randomUUID } from 'node:crypto'
import { supabase } from '../config/supabase.js'
import { ALLOWED_FILE_TYPES } from '../middleware/upload.js'
import AppError from '../utils/app-error.js'

const BUCKET = 'evidences'

/**
 * Tải một file (từ multer) lên Supabase Storage, trả về URL công khai.
 * @param {string} folder thư mục trong bucket, ví dụ `tasks/12`
 */
export const uploadFile = async (folder, file) => {
  const filePath = `${folder}/${randomUUID()}.${ALLOWED_FILE_TYPES[file.mimetype]}`

  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(filePath, file.buffer, { contentType: file.mimetype, upsert: false })

  if (error) {
    throw new AppError(500, 'Lỗi lưu trữ: ' + error.message, 'STORAGE_ERROR')
  }

  return supabase.storage.from(BUCKET).getPublicUrl(filePath).data.publicUrl
}

/** Xoá file trên Storage theo URL công khai đã lưu trong CSDL. */
export const removeFileByUrl = async (fileUrl) => {
  const [, filePath] = fileUrl.split(`/${BUCKET}/`)
  if (filePath) {
    await supabase.storage.from(BUCKET).remove([filePath])
  }
}
