# Server (Analytics API)

Express API backed by SQLite for dashboard analytics data.

## Scripts

- `npm run dev` - run with Node watch mode
- `npm run start` - run in production mode
- `npm run seed` - seed database
- `npm test` - run tests from `src/tests/*.test.js`

## Default runtime

- Port: `3001` (or `PORT` env variable)
- Health endpoint: `/api/health`

## Database

- Engine: SQLite (`better-sqlite3`)
- File location: `server/data/dashboard.db`
- Schema initializer: `src/db/schema.js`
- Seed script: `src/db/seed.js`

## Local run

```bash
npm install
npm run seed
npm run dev
```

Then test:

```bash
curl http://localhost:3001/api/health
```

Expected:

```json
{"status":"ok"}
```

## Re-seed data

```bash
npm run seed -- --force
```

## Native module note (`better-sqlite3`)

If Node version changes and you see a native module mismatch error, run:

```bash
npm rebuild better-sqlite3
```

## Current testing status

The test command is configured, but there are currently no test files in `src/tests`, so it reports zero tests.
