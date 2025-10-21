import Database from 'better-sqlite3';
import { join } from 'path';

const dbPath = join(import.meta.dir, '../../database/clidekit.db');

export const db = new Database(dbPath);

// Enable foreign keys
db.pragma('foreign_keys = ON');

console.log('📊 Database connected:', dbPath);

export default db;
