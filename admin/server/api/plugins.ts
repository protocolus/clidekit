import { Hono } from 'hono';
import db from '../db';

const app = new Hono();

// List all plugins
app.get('/', (c) => {
  const plugins = db.prepare('SELECT * FROM plugins ORDER BY created_at DESC').all();

  // Get component count for each plugin
  const pluginsWithCounts = plugins.map((plugin: any) => {
    const counts = db
      .prepare(
        `
      SELECT c.type, COUNT(*) as count
      FROM plugin_components pc
      JOIN components c ON pc.component_id = c.id
      WHERE pc.plugin_id = ?
      GROUP BY c.type
    `
      )
      .all(plugin.id);

    return {
      ...plugin,
      componentCounts: counts,
    };
  });

  return c.json({ plugins: pluginsWithCounts });
});

// Get single plugin with components
app.get('/:id', (c) => {
  const id = c.req.param('id');
  const plugin = db.prepare('SELECT * FROM plugins WHERE id = ?').get(id);

  if (!plugin) {
    return c.json({ error: 'Plugin not found' }, 404);
  }

  // Get all components for this plugin
  const components = db
    .prepare(
      `
    SELECT c.*
    FROM plugin_components pc
    JOIN components c ON pc.component_id = c.id
    WHERE pc.plugin_id = ?
    ORDER BY c.type, c.name
  `
    )
    .all(id);

  return c.json({ plugin, components });
});

// Create plugin
app.post('/', (c) => {
  return c.json(async () => {
    const data = await c.req.json();

    const { name, display_name, description, version, author_name, license, keywords, strict, componentIds } = data;

    if (!name || !display_name) {
      return c.json({ error: 'Name and display_name required' }, 400);
    }

    const insert = db.prepare(`
      INSERT INTO plugins (name, display_name, description, version, author_name, license, keywords, strict)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const result = insert.run(
      name,
      display_name,
      description || null,
      version || '1.0.0',
      author_name || 'Clidekit',
      license || 'MIT',
      keywords ? JSON.stringify(keywords) : null,
      strict ? 1 : 0
    );

    const pluginId = result.lastInsertRowid;

    // Add components to plugin
    if (componentIds && Array.isArray(componentIds) && componentIds.length > 0) {
      const insertComponent = db.prepare('INSERT INTO plugin_components (plugin_id, component_id) VALUES (?, ?)');

      for (const componentId of componentIds) {
        insertComponent.run(pluginId, componentId);
      }
    }

    const plugin = db.prepare('SELECT * FROM plugins WHERE id = ?').get(pluginId);

    return c.json({ plugin }, 201);
  });
});

// Update plugin
app.put('/:id', (c) => {
  return c.json(async () => {
    const id = c.req.param('id');
    const data = await c.req.json();

    const plugin = db.prepare('SELECT * FROM plugins WHERE id = ?').get(id);

    if (!plugin) {
      return c.json({ error: 'Plugin not found' }, 404);
    }

    const { name, display_name, description, version, author_name, license, keywords, strict, componentIds } = data;

    const update = db.prepare(`
      UPDATE plugins
      SET name = ?, display_name = ?, description = ?, version = ?, author_name = ?,
          license = ?, keywords = ?, strict = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `);

    update.run(
      name,
      display_name,
      description,
      version,
      author_name,
      license,
      keywords ? JSON.stringify(keywords) : null,
      strict ? 1 : 0,
      id
    );

    // Update components
    if (componentIds && Array.isArray(componentIds)) {
      // Remove all existing
      db.prepare('DELETE FROM plugin_components WHERE plugin_id = ?').run(id);

      // Add new ones
      if (componentIds.length > 0) {
        const insertComponent = db.prepare('INSERT INTO plugin_components (plugin_id, component_id) VALUES (?, ?)');

        for (const componentId of componentIds) {
          insertComponent.run(id, componentId);
        }
      }
    }

    const updated = db.prepare('SELECT * FROM plugins WHERE id = ?').get(id);

    return c.json({ plugin: updated });
  });
});

// Delete plugin
app.delete('/:id', (c) => {
  const id = c.req.param('id');

  const plugin = db.prepare('SELECT * FROM plugins WHERE id = ?').get(id);

  if (!plugin) {
    return c.json({ error: 'Plugin not found' }, 404);
  }

  db.prepare('DELETE FROM plugins WHERE id = ?').run(id);

  return c.json({ message: 'Plugin deleted' });
});

// Add component to plugin
app.post('/:id/components/:componentId', (c) => {
  const pluginId = c.req.param('id');
  const componentId = c.req.param('componentId');

  const plugin = db.prepare('SELECT * FROM plugins WHERE id = ?').get(pluginId);
  const component = db.prepare('SELECT * FROM components WHERE id = ?').get(componentId);

  if (!plugin) {
    return c.json({ error: 'Plugin not found' }, 404);
  }

  if (!component) {
    return c.json({ error: 'Component not found' }, 404);
  }

  const insert = db.prepare('INSERT OR IGNORE INTO plugin_components (plugin_id, component_id) VALUES (?, ?)');

  insert.run(pluginId, componentId);

  return c.json({ message: 'Component added to plugin' });
});

// Remove component from plugin
app.delete('/:id/components/:componentId', (c) => {
  const pluginId = c.req.param('id');
  const componentId = c.req.param('componentId');

  db.prepare('DELETE FROM plugin_components WHERE plugin_id = ? AND component_id = ?').run(pluginId, componentId);

  return c.json({ message: 'Component removed from plugin' });
});

export default app;
