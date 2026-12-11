import os from 'os'
import path from 'path'

// File trung gian để globalSetup báo địa chỉ CSDL test cho các file test.
export const STATE_FILE = path.join(os.tmpdir(), 'housef-test-db.json')
export const EMBEDDED_PORT = 54329
export const EMBEDDED_DIR = path.join(os.tmpdir(), 'housef-test-pg')
