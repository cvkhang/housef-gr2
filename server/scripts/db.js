// Quản lý CSDL: chạy migration và dữ liệu mẫu từ thư mục database/.
//
//   npm run db:status               xem migration nào đã chạy, nào chưa
//   npm run db:migrate              chạy các migration chưa chạy
//   npm run db:seed                 nạp dữ liệu mẫu (chỉ khi CSDL chưa có người dùng)
//   npm run db:reset -- --yes       xóa sạch schema public, migrate rồi seed lại
//   npm run db:baseline -- <file>   đánh dấu các migration tới <file> là đã chạy
//                                   (dùng cho CSDL cũ đã có sẵn bảng từ GR2)
//
// CSDL lấy từ DATABASE_URL trong server/.env. Biến PROTECTED_DB_REFS (danh sách
// ref project Supabase, cách nhau bằng dấu phẩy) đánh dấu CSDL đang dùng để demo:
// với CSDL đó, seed và reset bị chặn, migrate phải thêm --allow-protected.
import fs from 'fs'
import path from 'path'
import { fileURLToPath, pathToFileURL } from 'url'
import pg from 'pg'
import dotenv from 'dotenv'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DATABASE_DIR = path.resolve(__dirname, '..', '..', 'database')
const MIGRATIONS_DIR = path.join(DATABASE_DIR, 'migrations')
const SEEDS_DIR = path.join(DATABASE_DIR, 'seeds')

const listSqlFiles = (dir) =>
  fs.readdirSync(dir).filter((f) => f.endsWith('.sql')).sort()

export const createClient = (connectionString = process.env.DATABASE_URL) => {
  if (!connectionString) throw new Error('Thiếu DATABASE_URL')
  const ssl = process.env.DB_SSL === 'false' ? false : { rejectUnauthorized: false }
  return new pg.Client({ connectionString, ssl })
}

const ensureMigrationsTable = (client) =>
  client.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      name        VARCHAR(255) PRIMARY KEY,
      applied_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
    )
  `)

const appliedMigrations = async (client) => {
  await ensureMigrationsTable(client)
  const { rows } = await client.query('SELECT name FROM schema_migrations')
  return new Set(rows.map((r) => r.name))
}

const runFile = async (client, file) => {
  const sql = fs.readFileSync(file, 'utf8')
  try {
    await client.query(sql)
  } catch (err) {
    // Nếu file có BEGIN mà lỗi giữa chừng thì phải ROLLBACK để kết nối dùng tiếp được.
    await client.query('ROLLBACK').catch(() => {})
    throw new Error(`${path.basename(file)}: ${err.message}`, { cause: err })
  }
}

export const migrate = async (client, { log = console.log } = {}) => {
  const applied = await appliedMigrations(client)
  const pending = listSqlFiles(MIGRATIONS_DIR).filter((f) => !applied.has(f))
  for (const name of pending) {
    log(`  migrate ${name}`)
    await runFile(client, path.join(MIGRATIONS_DIR, name))
    await client.query('INSERT INTO schema_migrations (name) VALUES ($1)', [name])
  }
  return pending
}

export const seed = async (client, { log = console.log } = {}) => {
  const { rows } = await client.query('SELECT COUNT(*)::int AS n FROM users')
  if (rows[0].n > 0) {
    throw new Error('CSDL đã có người dùng, bỏ qua seed. Dùng db:reset nếu muốn làm lại từ đầu.')
  }
  for (const name of listSqlFiles(SEEDS_DIR)) {
    log(`  seed ${name}`)
    await runFile(client, path.join(SEEDS_DIR, name))
  }
}

export const resetSchema = (client) =>
  client.query('DROP SCHEMA public CASCADE; CREATE SCHEMA public; GRANT ALL ON SCHEMA public TO public;')

const baseline = async (client, upTo) => {
  const files = listSqlFiles(MIGRATIONS_DIR)
  if (!files.includes(upTo)) throw new Error(`Không có migration ${upTo}`)
  await ensureMigrationsTable(client)
  for (const name of files.slice(0, files.indexOf(upTo) + 1)) {
    await client.query(
      'INSERT INTO schema_migrations (name) VALUES ($1) ON CONFLICT DO NOTHING',
      [name]
    )
    console.log(`  baseline ${name}`)
  }
}

const status = async (client) => {
  const applied = await appliedMigrations(client)
  for (const name of listSqlFiles(MIGRATIONS_DIR)) {
    console.log(`  ${applied.has(name) ? '[x]' : '[ ]'} ${name}`)
  }
}

const isProtected = (url) =>
  (process.env.PROTECTED_DB_REFS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .some((ref) => url.includes(ref))

const main = async () => {
  dotenv.config({ path: path.resolve(__dirname, '..', '.env'), quiet: true })
  const [command, ...args] = process.argv.slice(2)
  const url = process.env.DATABASE_URL || ''
  const protectedDb = isProtected(url)

  if (protectedDb && ['seed', 'reset'].includes(command)) {
    throw new Error(`DATABASE_URL trỏ vào CSDL demo (PROTECTED_DB_REFS), không cho phép ${command}.`)
  }
  if (protectedDb && command === 'migrate' && !args.includes('--allow-protected')) {
    throw new Error('DATABASE_URL trỏ vào CSDL demo. Thêm --allow-protected nếu chắc chắn muốn migrate.')
  }
  if (command === 'reset' && !args.includes('--yes')) {
    throw new Error('reset xóa toàn bộ dữ liệu. Chạy lại với: npm run db:reset -- --yes')
  }

  const client = createClient(url)
  await client.connect()
  try {
    switch (command) {
      case 'status':
        await status(client)
        break
      case 'migrate': {
        const done = await migrate(client)
        console.log(done.length ? `Đã chạy ${done.length} migration.` : 'Không có migration mới.')
        break
      }
      case 'seed':
        await seed(client)
        console.log('Đã nạp dữ liệu mẫu.')
        break
      case 'reset':
        await resetSchema(client)
        await migrate(client)
        await seed(client)
        console.log('Đã tạo lại CSDL và nạp dữ liệu mẫu.')
        break
      case 'baseline':
        if (!args[0]) throw new Error('Cần tên file migration, ví dụ: npm run db:baseline -- 002_add_branch.sql')
        await baseline(client, args[0])
        break
      default:
        console.log('Lệnh: status | migrate | seed | reset --yes | baseline <file>')
        process.exitCode = 1
    }
  } finally {
    await client.end()
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((err) => {
    console.error(`Lỗi: ${err.message}`)
    process.exit(1)
  })
}
