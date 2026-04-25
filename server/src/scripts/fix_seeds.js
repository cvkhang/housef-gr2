// Fix: add updated_at to project_members INSERT statements in all seed files
// Also need to duplicate the created_at value as updated_at in each row
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbDir = path.join(__dirname, '..', '..', '..', 'database');

const files = fs.readdirSync(dbDir).filter(f => f.startsWith('seed_0') && f.endsWith('.sql'));

for (const file of files) {
  const filePath = path.join(dbDir, file);
  let content = fs.readFileSync(filePath, 'utf-8');

  // Fix project_members: add updated_at column header
  content = content.replace(
    /INSERT INTO project_members \(project_id, user_id, role_in_project, joined_at, created_at\)/g,
    'INSERT INTO project_members (project_id, user_id, role_in_project, joined_at, created_at, updated_at)'
  );

  // Fix project_members rows: duplicate the last timestamp (created_at) as updated_at
  // Pattern: 'TIMESTAMP'), or 'TIMESTAMP');  -> add same timestamp
  // Each row ends with 'TIMESTAMP+07'),  or 'TIMESTAMP+07');
  // We need to find lines with created_at values in project_members context
  // Simpler: just find all lines that end with a timestamp followed by ), or );
  // within project_members blocks

  // Fix task_comments: they might also need updated_at
  content = content.replace(
    /INSERT INTO task_comments \(task_id, author_id, content, created_at\)/g,
    'INSERT INTO task_comments (task_id, author_id, content, created_at, updated_at)'
  );

  // Fix task_evidences: they also need updated_at
  content = content.replace(
    /INSERT INTO task_evidences \(task_id, file_url, file_type, file_name, file_size, uploaded_by, created_at\)/g,
    'INSERT INTO task_evidences (task_id, file_url, file_type, file_name, file_size, uploaded_by, created_at, updated_at)'
  );

  // Now we need to add the updated_at value to each row
  // For project_members rows that have updated_at in header:
  // Each VALUES row ends with: 'TIMESTAMP')  where TIMESTAMP is the created_at
  // We need to duplicate it: 'TIMESTAMP', 'TIMESTAMP')

  // Generic approach: find lines matching the pattern and add duplicated timestamp
  const lines = content.split('\n');
  const result = [];
  let insideProjectMembers = false;
  let insideTaskComments = false;
  let insideTaskEvidences = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    if (line.includes('INSERT INTO project_members') && line.includes('updated_at')) {
      insideProjectMembers = true;
    } else if (line.includes('INSERT INTO task_comments') && line.includes('updated_at')) {
      insideTaskComments = true;
    } else if (line.includes('INSERT INTO task_evidences') && line.includes('updated_at')) {
      insideTaskEvidences = true;
    }

    if ((insideProjectMembers || insideTaskComments || insideTaskEvidences) && !line.includes('INSERT INTO') && !line.includes('VALUES')) {
      // Match timestamp at end of row: 'TIMESTAMP'), or 'TIMESTAMP');
      const match = line.match(/('[\d\-\s:+]+'\s*)([\),;]+)\s*$/);
      if (match) {
        const timestamp = match[1].trim();
        const ending = match[2];
        const newLine = line.replace(match[0], `${match[1].trim()}, ${timestamp}${ending}`);
        result.push(newLine);

        if (ending.includes(';')) {
          insideProjectMembers = false;
          insideTaskComments = false;
          insideTaskEvidences = false;
        }
        continue;
      }
    }

    // Reset flags on semicolons
    if (line.trim() === ';' || (line.includes(';') && !line.includes('INSERT'))) {
      insideProjectMembers = false;
      insideTaskComments = false;
      insideTaskEvidences = false;
    }

    result.push(line);
  }

  fs.writeFileSync(filePath, result.join('\n'), 'utf-8');
  console.log(`Fixed: ${file}`);
}

console.log('Done!');
