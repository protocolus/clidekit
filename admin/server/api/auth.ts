import { Hono } from 'hono';
import bcrypt from 'bcrypt';
import { SignJWT, jwtVerify } from 'jose';
import db from '../db';

const app = new Hono();

const SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || 'clidekit-secret-change-in-production'
);

// Login
app.post('/login', async (c) => {
  const { username, password } = await c.req.json();

  if (!username || !password) {
    return c.json({ error: 'Username and password required' }, 400);
  }

  // Find user
  const user = db.prepare('SELECT * FROM admin_users WHERE username = ?').get(username) as any;

  if (!user) {
    return c.json({ error: 'Invalid credentials' }, 401);
  }

  // Verify password
  const valid = await bcrypt.compare(password, user.password_hash);

  if (!valid) {
    return c.json({ error: 'Invalid credentials' }, 401);
  }

  // Update last login
  db.prepare('UPDATE admin_users SET last_login = CURRENT_TIMESTAMP WHERE id = ?').run(user.id);

  // Create JWT
  const token = await new SignJWT({ userId: user.id, username: user.username })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('24h')
    .sign(SECRET);

  return c.json({
    token,
    user: {
      id: user.id,
      username: user.username,
      email: user.email,
    },
  });
});

// Verify token
app.get('/me', async (c) => {
  const authHeader = c.req.header('Authorization');

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return c.json({ error: 'No token provided' }, 401);
  }

  const token = authHeader.substring(7);

  try {
    const { payload } = await jwtVerify(token, SECRET);

    const user = db.prepare('SELECT id, username, email FROM admin_users WHERE id = ?').get(payload.userId as number);

    if (!user) {
      return c.json({ error: 'User not found' }, 404);
    }

    return c.json({ user });
  } catch (err) {
    return c.json({ error: 'Invalid token' }, 401);
  }
});

// Logout (client-side only, just return success)
app.post('/logout', (c) => {
  return c.json({ message: 'Logged out successfully' });
});

export default app;
