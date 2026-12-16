import { randomUUID } from 'node:crypto'
import { supabase } from '../config/supabase.js'
import { ALLOWED_FILE_TYPES } from '../middleware/upload.js'
import AppError from '../utils/app-error.js'

// Bucket riêng tư (QĐ-06, 15/12/2026): ảnh nhà khách, ảnh tin nhắn Zalo là dữ liệu cá nhân,
// URL công khai không thu hồi được. CSDL chỉ lưu đường dẫn tệp; ai xem thì server ký URL có hạn.
export const PRIVATE_BUCKET = 'housef-private'
const SIGNED_URL_TTL_SECONDS = 60 * 60

/**
 * Tải một file (từ multer) lên bucket riêng tư, trả về đường dẫn tệp để lưu vào CSDL.
 * @param {string} folder thư mục trong bucket, ví dụ `tasks/12`
 */
export const uploadFile = async (folder, file) => {
  const filePath = `${folder}/${randomUUID()}.${ALLOWED_FILE_TYPES[file.mimetype]}`

  const { error } = await supabase.storage
    .from(PRIVATE_BUCKET)
    .upload(filePath, file.buffer, { contentType: file.mimetype, upsert: false })

  if (error) {
    throw new AppError(500, 'Lỗi lưu trữ: ' + error.message, 'STORAGE_ERROR')
  }
  return filePath
}

/** Xoá tệp trên Storage theo đường dẫn đã lưu trong CSDL. */
export const removeFile = async (filePath) => {
  if (!filePath) return
  const { error } = await supabase.storage.from(PRIVATE_BUCKET).remove([filePath])
  if (error) console.error('[Storage] File removal failed', error.statusCode)
}

/**
 * Ký nhiều đường dẫn trong một lần gọi Storage, trả về Map đường dẫn → URL ký (hạn 1 giờ).
 * Tệp không còn trên Storage thì không có trong Map (giao diện hiện như tệp hỏng).
 */
export const signPaths = async (paths) => {
  const unique = [...new Set(paths.filter(Boolean))]
  if (unique.length === 0) return new Map()

  const { data, error } = await supabase.storage.from(PRIVATE_BUCKET).createSignedUrls(unique, SIGNED_URL_TTL_SECONDS)
  if (error) {
    throw new AppError(500, 'Lỗi lưu trữ: ' + error.message, 'STORAGE_ERROR')
  }
  return new Map(data.filter((item) => item.signedUrl).map((item) => [item.path, item.signedUrl]))
}

/**
 * Thay `filePath` của từng bản ghi (minh chứng, đính kèm) bằng `fileUrl` đã ký.
 * Nhận mảng object thường (đã toJSON), trả mảng mới; giữ tên trường `fileUrl` mà giao diện đang dùng.
 */
export const withSignedUrls = async (records) => {
  const urls = await signPaths(records.map((r) => r.filePath))
  return records.map(({ filePath, ...rest }) => ({ ...rest, fileUrl: urls.get(filePath) ?? null }))
}
