import fs from 'fs';
let data = fs.readFileSync('../database/init.sql', 'utf8');

// The missing 'NOT NULL' was also stripped from some lines because of the shell variable expansion eating $1REFERENCES.
// E.g. `manager_id        UUID         NOT NULL REFERENCES users(id)` became `manager_id        INTEGER users(id)`.
// We need to restore `NOT NULL REFERENCES` where it applies.

const replacements = [
  ['manager_id        INTEGER users(id)', 'manager_id        INTEGER NOT NULL REFERENCES users(id)'],
  ['project_id        INTEGER projects(id)', 'project_id        INTEGER NOT NULL REFERENCES projects(id)'],
  ['user_id           INTEGER users(id)', 'user_id           INTEGER NOT NULL REFERENCES users(id)'],
  ['assignee_id       INTEGER users(id)', 'assignee_id       INTEGER REFERENCES users(id)'],
  ['task_id           INTEGER tasks(id)', 'task_id           INTEGER NOT NULL REFERENCES tasks(id)'],
  ['uploaded_by       INTEGER users(id)', 'uploaded_by       INTEGER NOT NULL REFERENCES users(id)'],
  ['reviewer_id       INTEGER users(id)', 'reviewer_id       INTEGER NOT NULL REFERENCES users(id)'],
  ['author_id         INTEGER users(id)', 'author_id         INTEGER NOT NULL REFERENCES users(id)']
];

for (const [search, replace] of replacements) {
  data = data.split(search).join(replace);
}

fs.writeFileSync('../database/init.sql', data);
