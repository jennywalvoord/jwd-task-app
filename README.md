# JWD Task App

Client request portal and admin dashboard for a freelance design and marketing business. Uses Supabase for auth and data, and Tally for request intake (MVP).

## Quick start

1. **Setup Supabase**: Create a project, run SQL migrations in `supabase/migrations/` in order.
2. **Env**: Copy `.env.local.example` to `.env.local` and set Supabase URL and keys.
3. **Run**: `npm install && npm run dev`
4. **Admin**: Create a user (e.g. via Supabase Auth or seed script), set `profiles.role = 'admin'` and `profiles.client_id = null`.

See [docs/SETUP.md](docs/SETUP.md) for full setup, Tally webhook, and Vercel deployment.

## Structure

- **Client portal** (`/dashboard`, `/requests`, `/requests/[id]`, `/submit`): Clients see only their requests, status, links, and comments.
- **Admin** (`/admin/dashboard`, `/admin/requests`, `/admin/clients`, `/admin/request-types`): Full CRUD, filters, internal notes, status history.
- **Webhook**: `POST /api/webhooks/tally` ingests Tally form submissions and creates requests.

## Tech

- Next.js 15 (App Router), TypeScript, Tailwind, Supabase (Auth + Postgres + RLS), Vercel.

## Future

- Native in-app request forms, email intake, Google Calendar event creation, email notifications (Resend). See [docs/GOOGLE_CALENDAR.md](docs/GOOGLE_CALENDAR.md) for calendar steps.
