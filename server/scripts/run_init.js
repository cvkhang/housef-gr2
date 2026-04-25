import fs from 'fs';
import pkg from 'pg';
import path from 'path';
import dotenv from 'dotenv';
dotenv.config();

const { Client } = pkg;

async function runInitSQL() {
  const client = new Client({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();
    console.log('Connected to database.');

    // Drop public schema to clean slate
    console.log('Dropping public schema to reset database...');
    await client.query('DROP SCHEMA public CASCADE; CREATE SCHEMA public; GRANT ALL ON SCHEMA public TO postgres; GRANT ALL ON SCHEMA public TO public;');
    
    // Read and execute init.sql
    console.log('Executing init.sql...');
    const initSqlPath = path.resolve('../database/init.sql');
    const sql = fs.readFileSync(initSqlPath, 'utf8');
    
    await client.query(sql);
    console.log('Reset and init.sql applied successfully!');
  } catch (err) {
    console.error('Error executing SQL:', err);
  } finally {
    await client.end();
  }
}

runInitSQL();
