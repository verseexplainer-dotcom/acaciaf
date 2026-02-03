# DianiConnect Deployment Starter

This repo now has a production-ready baseline:
- `frontend/` static HTML pages
- `backend/` Node.js API (Express + Postgres) that can also serve the frontend
- `db/schema.sql` for initial database tables

## Structure
- `frontend/index.html` (home)
- `frontend/provider-registration.html`
- `frontend/providers.html`
- `frontend/provider-profile.html`
- `backend/src/server.js` (API entrypoint)
- `backend/src/routes/*` (API routes)
- `backend/.env.example` (env template)
- `db/schema.sql` (Postgres schema)

## Local Setup
1. `cd backend`
2. `cp .env.example .env`
3. Fill in `.env`
4. `npm install`
5. `npm run dev`

## Database Setup (Postgres)
- Run `db/schema.sql` in your Truehost Postgres database.

## Seed Data (Optional)
- Run `db/seed.providers.sql` to insert starter providers.
- Update locations or details in that file before running it.

## Truehost (cPanel) Node.js App
1. Upload both `backend/` and `frontend/` folders so they remain siblings.
2. Create a Node.js app with application root set to `backend/`.
3. Set the startup file to `src/server.js`.
4. Add environment variables from `backend/.env.example`.
5. Set `SERVE_STATIC=true` and `STATIC_DIR=../frontend` to serve the frontend and API on the same domain.
6. Set `DATABASE_URL` (preferred) or the `DB_*` variables.
7. Keep `CORS_ORIGIN` empty for same-origin; only set it if you host the frontend separately.

## API Endpoints (Starter)
- `GET /api/health`
- `GET /api/health?db=1`
- `GET /api/providers`
- `POST /api/providers`

When the frontend is served by the same app, call the API with same-origin paths like `/api/providers`.
