import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import authRoutes from './api/auth';
import componentsRoutes from './api/components';
import pluginsRoutes from './api/plugins';
import importRoutes from './api/import';
import publishRoutes from './api/publish';

const app = new Hono();

// Middleware
app.use('*', cors());
app.use('*', logger());

// Routes
app.route('/api/auth', authRoutes);
app.route('/api/components', componentsRoutes);
app.route('/api/plugins', pluginsRoutes);
app.route('/api/import', importRoutes);
app.route('/api/publish', publishRoutes);

// Health check
app.get('/health', (c) => {
  return c.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 404
app.notFound((c) => {
  return c.json({ error: 'Not found' }, 404);
});

// Error handler
app.onError((err, c) => {
  console.error('Server error:', err);
  return c.json({ error: err.message }, 500);
});

const port = process.env.PORT || 3000;

console.log(`🚀 Admin server running on http://localhost:${port}`);

export default {
  port,
  fetch: app.fetch,
};
