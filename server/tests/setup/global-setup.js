// Chuẩn bị CSDL test trước khi chạy Jest.
// - Có TEST_DATABASE_URL (ví dụ CI có service Postgres): dùng CSDL đó.
// - Không có: tự bật một Postgres nhúng (embedded-postgres) trong thư mục tạm.
// Schema public của CSDL test bị xóa và tạo lại bằng các migration trong database/migrations.
import fs from 'fs'
import EmbeddedPostgres from 'embedded-postgres'
import { createClient, migrate, resetSchema } from '../../scripts/db.js'
import { STATE_FILE, EMBEDDED_PORT, EMBEDDED_DIR } from './shared.js'

const assertSafeTarget = (url) => {
  const refs = (process.env.PROTECTED_DB_REFS || '').split(',').map((s) => s.trim()).filter(Boolean)
  if (url.includes('supabase.co') || url.includes('supabase.com') || refs.some((r) => url.includes(r))) {
    throw new Error('TEST_DATABASE_URL không được trỏ vào Supabase: CSDL test bị xóa sạch mỗi lần chạy.')
  }
}

const startEmbedded = async () => {
  const pg = new EmbeddedPostgres({
    databaseDir: EMBEDDED_DIR,
    user: 'postgres',
    password: 'postgres',
    port: EMBEDDED_PORT,
    persistent: false,
    // Windows mặc định tạo cụm với encoding WIN1252, không chứa được tiếng Việt trong migration.
    initdbFlags: ['--encoding=UTF8', '--locale=C'],
    onLog: () => {},
  })
  if (fs.existsSync(EMBEDDED_DIR)) fs.rmSync(EMBEDDED_DIR, { recursive: true, force: true })
  await pg.initialise()
  await pg.start()
  await pg.createDatabase('housef_test')
  globalThis.__EMBEDDED_PG__ = pg
  return `postgres://postgres:postgres@localhost:${EMBEDDED_PORT}/housef_test`
}

export default async function globalSetup() {
  let url = process.env.TEST_DATABASE_URL
  if (url) {
    assertSafeTarget(url)
  } else {
    url = await startEmbedded()
  }

  process.env.DB_SSL = 'false'
  const client = createClient(url)
  await client.connect()
  try {
    await resetSchema(client)
    await migrate(client, { log: () => {} })
  } finally {
    await client.end()
  }

  fs.writeFileSync(STATE_FILE, JSON.stringify({ url }))
}
