# Model Arena — Admin Stats Worker (Cloudflare Workers + D1)

Lightweight, privacy-first analytics backend for `arena.voxel3ds.com/admin`.

## Deploy

```bash
cd worker
wrangler d1 create arena-stats
# Copy the returned database_id into wrangler.toml

wrangler d1 execute arena-stats --remote --file=./schema.sql
wrangler secret put ADMIN_KEY
wrangler deploy
```

Then set `window.ARENA_STATS_API` (or edit `STATS_API_URL` in `assets/tracker.js` and `admin/index.html`) to your deployed Worker URL (e.g. `https://arena-stats.<subdomain>.workers.dev`).
