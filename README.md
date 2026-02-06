# DianiConnect Deployment Starter

This repo now has a production-ready baseline:
- `frontend/` static HTML pages
- `backend/` Node.js API (Express + Postgres)
- `db/schema.sql` for initial database tables

## Repository
- GitLab: https://gitlab.com/paulmasai-group/diani-connect

## Stack (Supabase + Vercel)
- Supabase: Postgres database + Auth (email/password)
- Vercel: static frontend + serverless API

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
3. Fill in `.env` (see Supabase setup below)
4. `npm install`
5. `npm run dev`

## Supabase Setup
1. Create a Supabase project.
2. In the Supabase SQL editor, run `db/schema.sql`.
3. (Optional) Run `db/seed.providers.sql` for starter providers.
4. From Project Settings → Database, copy a Postgres connection string.
   - Prefer the Transaction Pooler connection string for serverless.
5. From Project Settings → API, copy:
   - `SUPABASE_URL`
   - `SUPABASE_ANON_KEY`
6. In Auth settings, decide if you want email confirmations enabled (disable for quick testing).

## Vercel Deployment (Frontend + API)
1. Deploy the repo root to Vercel. `vercel.json` maps:
   - `/api/*` → Express API
   - `/*` → `frontend/` static pages
2. Set Vercel environment variables:
   - `DATABASE_URL`
   - `DB_SSL=true`
   - `SUPABASE_URL`
   - `SUPABASE_ANON_KEY`
   - `SERVE_STATIC=false`
   - `CORS_ORIGIN` (only if hosting the frontend separately)
   - Twilio variables if you want WhatsApp booking notifications
3. Redeploy, then visit `/api/health` to verify.

## Auth Notes
- The login/signup/account pages load Supabase config from `/api/config`.
- Signup stores metadata (first name, last name, phone, preferred location) in Supabase Auth user metadata.

## Seed Data (Optional)
- Run `db/seed.providers.sql` to insert starter providers.
- Update locations or details in that file before running it.

## API Endpoints (Starter)
- `GET /api/health`
- `GET /api/health?db=1`
- `GET /api/config`
- `GET /api/providers`
- `POST /api/providers`
- `POST /api/bookings`

When the frontend is served by the same app, call the API with same-origin paths like `/api/providers`.

# dianiconnect
