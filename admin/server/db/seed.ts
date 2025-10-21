import Database from 'better-sqlite3';
import bcrypt from 'bcrypt';
import { join } from 'path';

const dbPath = join(import.meta.dir, '../../database/clidekit.db');
const db = new Database(dbPath);

console.log('🌱 Seeding database...');

// Create default admin user
const username = 'admin';
const password = 'admin123'; // Change this after first login!
const passwordHash = await bcrypt.hash(password, 10);

const insert = db.prepare(`
  INSERT OR IGNORE INTO admin_users (username, password_hash, email)
  VALUES (?, ?, ?)
`);

insert.run(username, passwordHash, 'admin@clidekit.local');

console.log('✅ Seed data created!');
console.log('');
console.log('👤 Default Admin User:');
console.log('   Username: admin');
console.log('   Password: admin123');
console.log('');
console.log('⚠️  Please change the password after first login!');

db.close();
