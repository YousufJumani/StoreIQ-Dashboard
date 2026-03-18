# Client (Dashboard UI)

React + TypeScript + Vite frontend for the StoreIQ dashboard.

## Scripts

- `npm run dev` - start local dev server on port `5174`
- `npm run build` - type-check and build production assets
- `npm run preview` - preview production build locally

## API configuration

By default, the app calls `/api`.

- In local dev, Vite proxies `/api` to `http://localhost:3001`.
- In production, configure `VITE_API_BASE_URL` if your API lives on another domain.

Example `.env`:

```env
VITE_API_BASE_URL=https://your-api-domain.com/api
```

## Local run

```bash
npm install
npm run dev
```

Open `http://localhost:5174`.

## Build

```bash
npm run build
npm run preview
```

## Deploy to Vercel (frontend)

- Framework preset: `Vite`
- Root directory: `client`
- Build command: `npm run build`
- Output directory: `dist`
- Environment variable (if needed): `VITE_API_BASE_URL`
