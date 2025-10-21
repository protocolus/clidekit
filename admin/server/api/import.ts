import { Hono } from 'hono';
import { nanoid } from 'nanoid';
import db from '../db';
import frontMatter from 'front-matter';

const app = new Hono();

// Import from URL
app.post('/from-url', async (c) => {
  const { url, sourceType } = await c.req.json();

  if (!url) {
    return c.json({ error: 'URL required' }, 400);
  }

  try {
    // Fetch content
    const response = await fetch(url);

    if (!response.ok) {
      return c.json({ error: 'Failed to fetch URL' }, 400);
    }

    const content = await response.text();

    // Parse frontmatter
    const parsed = frontMatter(content);
    const attributes = parsed.attributes as any;
    const body = parsed.body;

    // Detect type from frontmatter or URL
    let type = attributes.type || 'agent';
    let category = attributes.category || 'general';
    const name = attributes.name || attributes.title || 'imported-component';

    // Try to detect from URL path
    if (url.includes('/agents/')) type = 'agent';
    if (url.includes('/commands/')) type = 'command';
    if (url.includes('/mcps/')) type = 'mcp';
    if (url.includes('/hooks/')) type = 'hook';
    if (url.includes('/settings/')) type = 'setting';
    if (url.includes('/skills/')) type = 'skill';

    // Extract category from URL if possible
    const pathParts = url.split('/');
    const typeIndex = pathParts.findIndex((part) => ['agents', 'commands', 'mcps', 'hooks', 'settings', 'skills'].includes(part));
    if (typeIndex >= 0 && pathParts[typeIndex + 1]) {
      category = pathParts[typeIndex + 1];
    }

    // Create component object
    const uuid = nanoid();
    const slug = `${type}s/${category}/${name}`.toLowerCase().replace(/\s+/g, '-');
    const file_path = `components/${type}s/${category}/${name}.md`;

    const componentData = {
      uuid,
      name,
      type,
      category,
      slug,
      content: body || content,
      frontmatter: attributes,
      description: attributes.description || '',
      version: attributes.version || '1.0.0',
      license: attributes.license || 'MIT',
      keywords: attributes.keywords || [],
      original_source_url: url,
      original_author: attributes.author?.name || attributes.author || '',
      original_marketplace: sourceType || 'external',
      file_path,
    };

    // Save to database
    const insert = db.prepare(`
      INSERT INTO components (
        uuid, name, type, category, slug, content, frontmatter, description,
        file_path, version, license, keywords, original_source_url,
        original_author, original_marketplace, import_date, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP, 'draft')
    `);

    const result = insert.run(
      componentData.uuid,
      componentData.name,
      componentData.type,
      componentData.category,
      componentData.slug,
      componentData.content,
      JSON.stringify(componentData.frontmatter),
      componentData.description,
      componentData.file_path,
      componentData.version,
      componentData.license,
      JSON.stringify(componentData.keywords),
      componentData.original_source_url,
      componentData.original_author,
      componentData.original_marketplace
    );

    // Log import history
    db.prepare(
      'INSERT INTO import_history (component_id, source_url, source_type, import_method) VALUES (?, ?, ?, ?)'
    ).run(result.lastInsertRowid, url, sourceType || 'url', 'web');

    const component = db.prepare('SELECT * FROM components WHERE id = ?').get(result.lastInsertRowid);

    return c.json({ component, message: 'Component imported successfully' }, 201);
  } catch (error: any) {
    console.error('Import error:', error);
    return c.json({ error: error.message || 'Failed to import component' }, 500);
  }
});

// Preview import (without saving)
app.post('/preview', async (c) => {
  const { url } = await c.req.json();

  if (!url) {
    return c.json({ error: 'URL required' }, 400);
  }

  try {
    const response = await fetch(url);

    if (!response.ok) {
      return c.json({ error: 'Failed to fetch URL' }, 400);
    }

    const content = await response.text();
    const parsed = frontMatter(content);

    return c.json({
      content: parsed.body || content,
      frontmatter: parsed.attributes,
    });
  } catch (error: any) {
    return c.json({ error: error.message || 'Failed to preview' }, 500);
  }
});

// Get import history
app.get('/history', (c) => {
  const history = db
    .prepare(
      `
    SELECT ih.*, c.name, c.type, c.category
    FROM import_history ih
    LEFT JOIN components c ON ih.component_id = c.id
    ORDER BY ih.imported_at DESC
    LIMIT 100
  `
    )
    .all();

  return c.json({ history });
});

export default app;
