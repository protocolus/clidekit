import Database from 'better-sqlite3';

export const createTables = (db: Database.Database) => {
  // Components table (individual items)
  db.exec(`
    CREATE TABLE IF NOT EXISTS components (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      uuid TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      type TEXT NOT NULL,
      category TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,

      content TEXT NOT NULL,
      frontmatter TEXT,
      description TEXT,

      file_path TEXT,

      version TEXT DEFAULT '1.0.0',
      license TEXT DEFAULT 'MIT',
      keywords TEXT,

      original_source_url TEXT,
      original_author TEXT,
      original_marketplace TEXT,
      import_date DATETIME,

      security_validated INTEGER DEFAULT 0,
      security_score INTEGER,
      security_report TEXT,

      status TEXT DEFAULT 'draft',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Plugins table (bundles of components)
  db.exec(`
    CREATE TABLE IF NOT EXISTS plugins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT UNIQUE NOT NULL,
      display_name TEXT,
      description TEXT,
      version TEXT DEFAULT '1.0.0',
      author_name TEXT,
      license TEXT DEFAULT 'MIT',
      keywords TEXT,
      strict INTEGER DEFAULT 0,
      status TEXT DEFAULT 'published',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Plugin components (many-to-many)
  db.exec(`
    CREATE TABLE IF NOT EXISTS plugin_components (
      plugin_id INTEGER,
      component_id INTEGER,
      PRIMARY KEY (plugin_id, component_id),
      FOREIGN KEY (plugin_id) REFERENCES plugins(id) ON DELETE CASCADE,
      FOREIGN KEY (component_id) REFERENCES components(id) ON DELETE CASCADE
    )
  `);

  // Import history
  db.exec(`
    CREATE TABLE IF NOT EXISTS import_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      component_id INTEGER,
      source_url TEXT NOT NULL,
      source_type TEXT,
      import_method TEXT,
      imported_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (component_id) REFERENCES components(id) ON DELETE SET NULL
    )
  `);

  // Publish history
  db.exec(`
    CREATE TABLE IF NOT EXISTS publish_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      commit_hash TEXT,
      commit_message TEXT,
      components_count INTEGER,
      plugins_count INTEGER,
      status TEXT,
      error_log TEXT,
      published_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Admin users
  db.exec(`
    CREATE TABLE IF NOT EXISTS admin_users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      email TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      last_login DATETIME
    )
  `);

  // Indexes
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_components_type ON components(type);
    CREATE INDEX IF NOT EXISTS idx_components_category ON components(category);
    CREATE INDEX IF NOT EXISTS idx_components_status ON components(status);
    CREATE INDEX IF NOT EXISTS idx_components_slug ON components(slug);
  `);

  console.log('✅ Database tables created successfully');
};
