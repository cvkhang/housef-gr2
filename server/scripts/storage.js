// Chuyển tệp sang bucket riêng tư (QĐ-06, 15/12/2026). Chạy một lần sau migration 007:
//
//   yarn storage:migrate --yes
//
// 1. Tạo bucket riêng tư `housef-private` nếu chưa có (giới hạn 10 MB, chỉ loại tệp cho phép).
// 2. Chép mọi tệp mà CSDL đang trỏ tới từ bucket công khai cũ `evidences` sang bucket mới,
//    giữ nguyên đường dẫn. Tệp đã có ở bucket mới thì bỏ qua, nên chạy lại nhiều lần vẫn an toàn.
// Script không xoá gì. Kiểm tra ứng dụng xem ảnh được rồi mới xoá bucket `evidences` trên Supabase.
import path from 'path'
import { fileURLToPath } from 'url'
import dotenv from 'dotenv'
import { createClient } from './db.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const OLD_BUCKET = 'evidences'

const PATH_QUERY = `
  SELECT file_path AS path FROM task_evidences
  UNION SELECT file_path FROM task_attachments
  UNION SELECT decision_evidence_path FROM change_orders WHERE decision_evidence_path IS NOT NULL
`

const main = async () => {
  dotenv.config({ path: path.resolve(__dirname, '..', '.env'), quiet: true })
  const [command, ...args] = process.argv.slice(2)
  if (command !== 'migrate' || !args.includes('--yes')) {
    console.log('Lệnh: yarn storage:migrate --yes (tạo bucket riêng tư và chép tệp cũ sang)')
    process.exitCode = 1
    return
  }

  // Nạp sau dotenv vì config/supabase.js đọc biến môi trường ngay khi import.
  const { supabase } = await import('../src/config/supabase.js')
  const { PRIVATE_BUCKET } = await import('../src/services/storage.service.js')
  const { ALLOWED_FILE_TYPES } = await import('../src/middleware/upload.js')

  const { error: missing } = await supabase.storage.getBucket(PRIVATE_BUCKET)
  if (missing) {
    const { error } = await supabase.storage.createBucket(PRIVATE_BUCKET, {
      public: false,
      fileSizeLimit: '10MB',
      allowedMimeTypes: Object.keys(ALLOWED_FILE_TYPES),
    })
    if (error) throw new Error(`Không tạo được bucket ${PRIVATE_BUCKET}: ${error.message}`)
    console.log(`Đã tạo bucket riêng tư ${PRIVATE_BUCKET}.`)
  }

  const client = createClient()
  await client.connect()
  const { rows } = await client.query(PATH_QUERY).finally(() => client.end())

  let copied = 0
  const failed = []
  for (const { path: filePath } of rows) {
    const { data: file, error: downloadError } = await supabase.storage.from(OLD_BUCKET).download(filePath)
    if (downloadError) {
      failed.push(`${filePath}: ${downloadError.message}`)
      continue
    }
    const { error: uploadError } = await supabase.storage
      .from(PRIVATE_BUCKET)
      .upload(filePath, file, { contentType: file.type, upsert: false })
    if (!uploadError) copied += 1
    else if (!/exists/i.test(uploadError.message)) failed.push(`${filePath}: ${uploadError.message}`)
  }

  console.log(`CSDL trỏ tới ${rows.length} tệp; đã chép ${copied} tệp sang ${PRIVATE_BUCKET}.`)
  if (failed.length) {
    console.log(`${failed.length} tệp không chép được (thường là dữ liệu mẫu không có tệp thật):`)
    failed.forEach((line) => console.log(`  - ${line}`))
  }
}

main().catch((err) => {
  console.error(err.message)
  process.exitCode = 1
})
