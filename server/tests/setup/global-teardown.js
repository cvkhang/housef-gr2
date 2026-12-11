import fs from 'fs'
import { STATE_FILE } from './shared.js'

export default async function globalTeardown() {
  if (globalThis.__EMBEDDED_PG__) await globalThis.__EMBEDDED_PG__.stop()
  fs.rmSync(STATE_FILE, { force: true })
}
