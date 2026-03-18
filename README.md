# StoreIQ Dashboard

A full-stack analytics dashboard with a React + Vite frontend and an Express + SQLite backend.

## What this project does

- Shows business KPIs (revenue, orders, customers, AOV)
- Visualizes sales by category and region
- Displays customer segmentation, CLV distribution, and top customers
- Lists products and transactions with filtering and CSV export

## Tech stack

- Frontend: React, TypeScript, Vite, Tailwind CSS, Recharts
- Backend: Node.js, Express, better-sqlite3
- Data: SQLite with deterministic seed data (`@faker-js/faker`)

## Project structure

- `client` - React dashboard app
- `server` - Express API + SQLite schema/seed

## Quick start

### 1) Install dependencies

```bash
cd server && npm install
cd ../client && npm install
```

### 2) Seed the database

```bash
cd server
npm run seed
```

### 3) Start backend

```bash
cd server
npm run dev
```

Backend runs on `http://localhost:3001`.

### 4) Start frontend

```bash
cd client
npm run dev
```

Frontend runs on `http://localhost:5174` and proxies `/api` to `http://localhost:3001`.

## Build for production

```bash
cd server && npm run start
cd ../client && npm run build
```

## Environment variables

The frontend supports one optional env var:

- `VITE_API_BASE_URL` (default: `/api`)

Use this when frontend and API are deployed to different domains.

Example `.env` in `client`:

```env
VITE_API_BASE_URL=https://your-api-domain.com/api
```

## API health check

```bash
curl http://localhost:3001/api/health
```

Expected response:

```json
{"status":"ok"}
```

## Notes from verification

- Frontend production build passes.
- Backend starts and health check responds.
- Seed script runs correctly.
- `npm test` currently finds no test files (`server/src/tests/*.test.js`), so there is no automated test coverage yet.

## Deployment plan (Vercel-ready)

Because this backend uses SQLite on local disk, deploying the API directly to Vercel serverless is not ideal for persistent production data.

Recommended setup:

1. Deploy `client` to Vercel.
2. Deploy `server` to a persistent Node host (Railway/Render/Fly.io) or migrate API to serverless + hosted DB.
3. Set `VITE_API_BASE_URL` in Vercel project settings to your API URL.

When you are ready, we can do the Vercel deployment step-by-step.
