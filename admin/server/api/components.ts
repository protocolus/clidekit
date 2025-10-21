import { Hono } from 'hono';
import { nanoid } from 'nanoid';
import db from '../db';

const app = new Hono();

// List all components with filters
app.get('/', (c) => {
  const type = c.req.query('type');
  const category = c.req.query('category');
  const status = c.req.query('status') || 'published';
  const search = c.req.query('search');

  let query = 'SELECT * FROM components WHERE 1=1';
  const params: any[] = [];

  if (type) {
    query += ' AND type = ?';
    params.push(type);
  }

  if (category) {
    query += ' AND category = ?';
    params.push(category);
  }

  if (status) {
    query += ' AND status = ?';
    params.push(status);
  }

  if (search) {
    query += ' AND (name LIKE ? OR description LIKE ?)';
    params.push(`%${search}%`, `%${search}%`);
  }

  query += ' ORDER BY created_at DESC';

  const components = db.prepare(query).all(...params);

  return c.json({ components });
});

// Get single component
app.get('/:id', (c) => {
  const id = c.req.param('id');
  const component = db.prepare('SELECT * FROM components WHERE id = ?').get(id);

  if (!component) {
    return c.json({ error: 'Component not found' }, 404);
  }

  return c.json({ component });
});

// Create component
app.post('/', (c) => {
  return c.json(async () => {
    const data = await c.req.json();

    const {
      name,
      type,
      category,
      content,
      frontmatter,
      description,
      version,
      license,
      keywords,
      original_source_url,
      original_author,
      original_marketplace,
    } = data;

    if (!name || !type || !category || !content) {
      return c.json({ error: 'Missing required fields' }, 400);
    }

    const uuid = nanoid();
    const slug = `${type}s/${category}/${name}`.toLowerCase().replace(/\s+/g, '-');
    const file_path = `components/${type}s/${category}/${name}.md`;

    const insert = db.prepare(`
      INSERT INTO components (
        uuid, name, type, category, slug, content, frontmatter, description,
        file_path, version, license, keywords, original_source_url,
        original_author, original_marketplace, import_date
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
    `);

    const result = insert.run(
      uuid,
      name,
      type,
      category,
      slug,
      content,
      frontmatter ? JSON.stringify(frontmatter) : null,
      description || null,
      file_path,
      version || '1.0.0',
      license || 'MIT',
      keywords ? JSON.stringify(keywords) : null,
      original_source_url || null,
      original_author || null,
      original_marketplace || null
    );

    const component = db.prepare('SELECT * FROM components WHERE id = ?').get(result.lastInsertRowid);

    return c.json({ component }, 201);
  });
});

// Update component
app.put('/:id', (c) => {
  return c.json(async () => {
    const id = c.req.param('id');
    const data = await c.req.json();

    const component = db.prepare('SELECT * FROM components WHERE id = ?').get(id);

    if (!component) {
      return c.json({ error: 'Component not found' }, 404);
    }

    const {
      name,
      category,
      content,
      frontmatter,
      description,
      version,
      license,
      keywords,
      status,
    } = data;

    const update = db.prepare(`
      UPDATE components
      SET name = ?, category = ?, content = ?, frontmatter = ?, description = ?,
          version = ?, license = ?, keywords = ?, status = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `);

    update.run(
      name,
      category,
      content,
      frontmatter ? JSON.stringify(frontmatter) : null,
      description,
      version,
      license,
      keywords ? JSON.stringify(keywords) : null,
      status,
      id
    );

    const updated = db.prepare('SELECT * FROM components WHERE id = ?').get(id);

    return c.json({ component: updated });
  });
});

// Delete component
app.delete('/:id', (c) => {
  const id = c.req.param('id');

  const component = db.prepare('SELECT * FROM components WHERE id = ?').get(id);

  if (!component) {
    return c.json({ error: 'Component not found' }, 404);
  }

  db.prepare('DELETE FROM components WHERE id = ?').run(id);

  return c.json({ message: 'Component deleted' });
});

// Publish component
app.post('/:id/publish', (c) => {
  const id = c.req.param('id');

  const component = db.prepare('SELECT * FROM components WHERE id = ?').get(id);

  if (!component) {
    return c.json({ error: 'Component not found' }, 404);
  }

  db.prepare('UPDATE components SET status = ? WHERE id = ?').run('published', id);

  const updated = db.prepare('SELECT * FROM components WHERE id = ?').get(id);

  return c.json({ component: updated });
});

export default app;
