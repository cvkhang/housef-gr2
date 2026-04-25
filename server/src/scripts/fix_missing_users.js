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

async function fix() {
  await client.connect();
  
  console.log("Fixing missing users...");
  
  const pmRes = await client.query('SELECT id, project_id, role_in_project FROM project_members WHERE user_id IS NULL OR user_id = 0');
  
  const allUsersRes = await client.query('SELECT id, role, department FROM users');
  const allUsers = allUsersRes.rows;
  
  for (const row of pmRes.rows) {
    // Get existing user_ids in this project
    const existingRes = await client.query('SELECT user_id FROM project_members WHERE project_id = $1 AND user_id IS NOT NULL', [row.project_id]);
    const existingUserIds = existingRes.rows.map(r => r.user_id);
    
    // Find a valid user
    let candidates = allUsers.filter(u => !existingUserIds.includes(u.id));
    if (row.role_in_project === 'LEAD' || row.role_in_project === 'DEPUTY') {
        candidates = candidates.filter(u => u.role === 'MANAGER' || u.role === 'BOD');
    } else if (row.role_in_project === 'DESIGNER') {
        candidates = candidates.filter(u => u.department === 'DESIGN');
    } else if (row.role_in_project === 'WORKER') {
        candidates = candidates.filter(u => u.department === 'CONSTRUCTION' || u.department === 'TECHNICAL');
    } else if (row.role_in_project === 'SUPERVISOR') {
        candidates = candidates.filter(u => u.department === 'CONSTRUCTION');
    }
    
    if (candidates.length > 0) {
        await client.query('UPDATE project_members SET user_id = $1 WHERE id = $2', [candidates[0].id, row.id]);
    } else {
        console.log(`No valid candidate for pm id ${row.id}, deleting row`);
        await client.query('DELETE FROM project_members WHERE id = $1', [row.id]);
    }
  }
  console.log("Fixed project_members.");

  // Fix tasks.assignee_id
  const tasksRes = await client.query('SELECT id, department FROM tasks WHERE assignee_id IS NULL OR assignee_id = 0');
  for (const row of tasksRes.rows) {
     let newUserId = null;
     if (row.department === 'DESIGN') newUserId = allUsers.find(u => u.department === 'DESIGN')?.id;
     else if (row.department === 'CONSTRUCTION') newUserId = allUsers.find(u => u.department === 'CONSTRUCTION')?.id;
     else if (row.department === 'TECHNICAL') newUserId = allUsers.find(u => u.department === 'TECHNICAL')?.id;
     
     if (newUserId) {
        await client.query('UPDATE tasks SET assignee_id = $1 WHERE id = $2', [newUserId, row.id]);
     } else {
        await client.query('UPDATE tasks SET assignee_id = $1 WHERE id = $2', [allUsers[0].id, row.id]);
     }
  }
  console.log("Fixed tasks.");

  // For others, just use a manager ID (ID 3) or any ID
  await client.query('UPDATE task_reviews SET reviewer_id = 3 WHERE reviewer_id IS NULL OR reviewer_id = 0');
  await client.query('UPDATE task_comments SET author_id = 3 WHERE author_id IS NULL OR author_id = 0');
  await client.query('UPDATE task_evidences SET uploaded_by = 3 WHERE uploaded_by IS NULL OR uploaded_by = 0');
  await client.query('UPDATE notifications SET user_id = 3 WHERE user_id IS NULL OR user_id = 0');
  await client.query('UPDATE activity_logs SET user_id = 3 WHERE user_id IS NULL OR user_id = 0');
  
  await client.end();
}

fix().catch(console.error);
