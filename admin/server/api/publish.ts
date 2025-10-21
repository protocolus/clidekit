import { Hono } from 'hono';
import { simpleGit } from 'simple-git';
import { join } from 'path';
import { mkdir, writeFile } from 'fs/promises';
import { existsSync } from 'fs';
import db from '../db';

const app = new Hono();

const REPO_PATH = join(import.meta.dir, '../../../repo');

// Generate marketplace.json and push to GitHub
app.post('/generate', async (c) => {
  try {
    console.log('🔄 Starting publish process...');

    // Get all published plugins
    const plugins = db.prepare('SELECT * FROM plugins WHERE status = ?').all('published') as any[];

    const marketplacePlugins = [];

    for (const plugin of plugins) {
      // Get components for this plugin
      const components = db
        .prepare(
          `
        SELECT c.*
        FROM plugin_components pc
        JOIN components c ON pc.component_id = c.id
        WHERE pc.plugin_id = ? AND c.status = 'published'
      `
        )
        .all(plugin.id) as any[];

      // Group components by type
      const agents: string[] = [];
      const commands: string[] = [];
      const mcpServers: string[] = [];
      const hooks: string[] = [];
      const settings: string[] = [];
      const skills: string[] = [];

      for (const component of components) {
        const path = `./${component.file_path}`;

        switch (component.type) {
          case 'agent':
            agents.push(path);
            break;
          case 'command':
            commands.push(path);
            break;
          case 'mcp':
            mcpServers.push(path);
            break;
          case 'hook':
            hooks.push(path);
            break;
          case 'setting':
            settings.push(path);
            break;
          case 'skill':
            skills.push(path);
            break;
        }

        // Write component file
        const filePath = join(REPO_PATH, component.file_path);
        const dirPath = join(filePath, '..');

        if (!existsSync(dirPath)) {
          await mkdir(dirPath, { recursive: true });
        }

        await writeFile(filePath, component.content, 'utf-8');
      }

      // Build plugin object
      const pluginObj: any = {
        name: plugin.name,
        source: './',
        description: plugin.description || '',
        version: plugin.version || '1.0.0',
        author: { name: plugin.author_name || 'Clidekit' },
        license: plugin.license || 'MIT',
        keywords: plugin.keywords ? JSON.parse(plugin.keywords) : [],
        strict: plugin.strict === 1,
      };

      if (agents.length > 0) pluginObj.agents = agents;
      if (commands.length > 0) pluginObj.commands = commands;
      if (mcpServers.length > 0) pluginObj.mcpServers = mcpServers;
      if (hooks.length > 0) pluginObj.hooks = hooks;
      if (settings.length > 0) pluginObj.settings = settings;
      if (skills.length > 0) pluginObj.skills = skills;

      marketplacePlugins.push(pluginObj);
    }

    // Build marketplace.json
    const marketplaceJson = {
      name: 'clidekit',
      owner: {
        name: process.env.OWNER_NAME || 'Clidekit',
        email: process.env.OWNER_EMAIL || 'admin@clidekit.local',
        url: process.env.OWNER_URL || 'https://github.com/protocolus',
      },
      metadata: {
        description: 'Curated Claude Code components from multiple sources',
        version: '1.0.0',
      },
      plugins: marketplacePlugins,
    };

    // Write marketplace.json
    const marketplacePath = join(REPO_PATH, '.claude-plugin');
    if (!existsSync(marketplacePath)) {
      await mkdir(marketplacePath, { recursive: true });
    }

    await writeFile(join(marketplacePath, 'marketplace.json'), JSON.stringify(marketplaceJson, null, 2), 'utf-8');

    console.log('✅ Files generated successfully');

    // Git operations
    const git = simpleGit(REPO_PATH);

    // Initialize git if needed
    const isRepo = await git.checkIsRepo();
    if (!isRepo) {
      await git.init();
      await git.addRemote('origin', process.env.GIT_REMOTE || 'https://github.com/protocolus/clidekit.git');
    }

    // Add all files
    await git.add('.');

    // Commit
    const timestamp = new Date().toISOString();
    const commitMessage = `Update marketplace - ${timestamp}`;
    await git.commit(commitMessage);

    console.log('✅ Git commit created');

    // Push (if credentials configured)
    if (process.env.GIT_PUSH === 'true') {
      try {
        await git.push('origin', 'main');
        console.log('✅ Pushed to GitHub');
      } catch (pushError: any) {
        console.error('⚠️  Git push failed:', pushError.message);
        console.log('   Commit created locally but not pushed');
      }
    }

    // Log publish history
    const componentsCount = db.prepare('SELECT COUNT(*) as count FROM components WHERE status = ?').get('published') as any;

    db.prepare(
      `
      INSERT INTO publish_history (commit_message, components_count, plugins_count, status)
      VALUES (?, ?, ?, ?)
    `
    ).run(commitMessage, componentsCount.count, plugins.length, 'success');

    return c.json({
      message: 'Published successfully',
      plugins: plugins.length,
      components: componentsCount.count,
      timestamp,
    });
  } catch (error: any) {
    console.error('Publish error:', error);

    db.prepare(
      `
      INSERT INTO publish_history (status, error_log)
      VALUES (?, ?)
    `
    ).run('failed', error.message);

    return c.json({ error: error.message || 'Publish failed' }, 500);
  }
});

// Get publish history
app.get('/history', (c) => {
  const history = db.prepare('SELECT * FROM publish_history ORDER BY published_at DESC LIMIT 50').all();

  return c.json({ history });
});

export default app;
