import Database from 'better-sqlite3';
import { createTables } from './schema';
import { join } from 'path';

const dbPath = join(import.meta.dir, '../../database/clidekit.db');
const db = new Database(dbPath);

console.log('🔄 Running database migrations...');
createTables(db);
console.log('✅ Migrations completed!');

db.close();
