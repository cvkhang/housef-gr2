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
  const res = await client.query(`
    SELECT pm.id, pm.project_id, p.name AS project_name, pm.user_id, pm.role_in_project
    FROM project_members pm
    LEFT JOIN projects p ON pm.project_id = p.id
    ORDER BY pm.id DESC
    LIMIT 20
  `);
  console.table(res.rows);
  
  const res2 = await client.query(`
    SELECT pm.id, pm.project_id, p.name AS project_name, pm.user_id, pm.role_in_project
    FROM project_members pm
    LEFT JOIN projects p ON pm.project_id = p.id
    WHERE pm.user_id IS NULL OR pm.user_id = 0
  `);
  console.log("Empty or 0 user_ids:");
  console.table(res2.rows);
  
  await client.end();
}
check().catch(console.error);
