# Clidekit Development Guide

## Project Structure

```
clidekit/
├── admin/              - Admin interface for managing the marketplace
│   ├── server/         - Bun backend API
│   ├── client/         - React admin UI
│   └── database/       - SQLite database
├── repo/               - Generated marketplace files (pushed to GitHub)
│   ├── .claude-plugin/ - marketplace.json
│   └── components/     - All component files
├── website/            - Public marketing website
└── scripts/            - Utility scripts
```

## Setup

### Prerequisites

- Bun installed
- Git configured
- GitHub repository access

### Initial Setup

```bash
# Install dependencies
bun install

# Setup database
cd admin/server
bun run db:migrate
bun run db:seed

# Start admin (runs both backend and frontend)
cd ../..
bun run admin:dev
```

### Development Workflow

1. **Import Components**
   - Go to Admin → Import
   - Enter URL from aitmpl.com or GitHub
   - Preview and import

2. **Create Plugins**
   - Go to Admin → Plugins
   - Create new plugin
   - Select components to bundle
   - Save

3. **Publish**
   - Go to Admin → Publish
   - Click "Generate & Push to GitHub"
   - Files are generated and committed

4. **Test Public Site**
   ```bash
   bun run website:dev
   ```

## Configuration

Create `admin/server/.env`:

```env
PORT=3000
JWT_SECRET=your-secret-here
GIT_REMOTE=https://github.com/protocolus/clidekit.git
GIT_PUSH=true
OWNER_NAME=Your Name
OWNER_EMAIL=your@email.com
OWNER_URL=https://github.com/yourname
```

## API Endpoints

### Authentication
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user

### Components
- `GET /api/components` - List components
- `POST /api/components` - Create component
- `PUT /api/components/:id` - Update component
- `DELETE /api/components/:id` - Delete component

### Plugins
- `GET /api/plugins` - List plugins
- `POST /api/plugins` - Create plugin
- `PUT /api/plugins/:id` - Update plugin
- `DELETE /api/plugins/:id` - Delete plugin

### Import
- `POST /api/import/from-url` - Import from URL
- `POST /api/import/preview` - Preview before import

### Publish
- `POST /api/publish/generate` - Generate and push
- `GET /api/publish/history` - Publish history

## Database Schema

See `admin/server/db/schema.ts` for full schema.

Key tables:
- `components` - Individual components
- `plugins` - Plugin bundles
- `plugin_components` - Many-to-many relationship
- `import_history` - Import tracking
- `publish_history` - Publish tracking

## Deployment

### Ubuntu Server

1. Install Bun and dependencies
2. Clone repository
3. Setup environment variables
4. Run database migrations
5. Setup systemd service (see README.md)
6. Configure Nginx
7. Start services

See main README.md for detailed deployment instructions.

## Testing

```bash
# Test admin backend
cd admin/server
bun run dev

# Test admin frontend
cd admin/client
bun run dev

# Test public website
cd website
bun run dev
```

## Troubleshooting

### Database Issues
```bash
cd admin/server
rm -f ../database/clidekit.db
bun run db:migrate
bun run db:seed
```

### Git Push Failures
- Check GIT_REMOTE configuration
- Verify git credentials
- Check network connectivity
- Try manual push from repo/ directory

### Import Failures
- Verify URL is accessible
- Check markdown format
- Ensure frontmatter is valid YAML
- Check network/CORS issues

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request
