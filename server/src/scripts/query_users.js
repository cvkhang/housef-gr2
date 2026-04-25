import pg from 'pg';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const envPath = path.join(__dirname, '..', '..', '.env');
const envContent = fs.readFileSync(envPath, 'utf-8');
const envVars = {};
envContent.split('\n').forEach(line => {
  line = line.trim();
  if (!line || line.startsWith('#')) return;
  const eqIdx = line.indexOf('=');
  if (eqIdx > 0) {
    envVars[line.substring(0, eqIdx)] = line.substring(eqIdx + 1);
  }
});

const client = new pg.Client({
  connectionString: envVars.DATABASE_URL,
});

async function check() {
  await client.connect();
  const res = await client.query(`SELECT id, email, role, department FROM users ORDER BY id ASC LIMIT 10`);
  console.table(res.rows);
  await client.end();
}
check().catch(console.error);
