// Run all seed SQL files sequentially against the database
import pg from 'pg';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env manually to avoid dotenvx issues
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

const dbUrl = envVars.DATABASE_URL;
console.log('🔗 Connecting to:', dbUrl.replace(/:[^@]+@/, ':***@'));

const seedFiles = [
  // '../../../database/seed_00_prepare.sql', // Already applied
  '../../../database/seed_01_dec2025.sql',
  '../../../database/seed_02_jan2026.sql',
  '../../../database/seed_03_feb2026.sql',
  '../../../database/seed_04_mar2026.sql',
  '../../../database/seed_05_apr2026.sql',
  '../../../database/seed_06_may2026.sql',
];

async function runSeeds() {
  const client = new pg.Client({
    connectionString: dbUrl,
    ssl: { rejectUnauthorized: false },
  });

  try {
    await client.connect();
    console.log('✅ Connected to database\n');

    for (const file of seedFiles) {
      const filePath = path.resolve(__dirname, file);
      const sql = fs.readFileSync(filePath, 'utf-8');
      const fileName = path.basename(filePath);

      try {
        await client.query(sql);
        console.log(`✅ ${fileName} – OK`);
      } catch (err) {
        console.error(`❌ ${fileName} – FAILED:`, err.message);
        if (process.argv.includes('--stop-on-error')) throw err;
      }
    }

    // Print summary
    const tables = ['users', 'projects', 'project_members', 'tasks', 'task_evidences', 'task_reviews', 'task_comments', 'notifications', 'activity_logs'];
    console.log('\n📊 Database Summary:');
    for (const table of tables) {
      const res = await client.query(`SELECT COUNT(*) FROM ${table}`);
      console.log(`   ${table}: ${res.rows[0].count} rows`);
    }

    console.log('\n✨ Seed completed!');
  } catch (err) {
    console.error('❌ Fatal error:', err.message);
    process.exit(1);
  } finally {
    await client.end();
  }
}

runSeeds();
