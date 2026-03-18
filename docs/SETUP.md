# JWD Task App – Setup

## Local development

### 1. Prerequisites

- Node.js 18+
- npm or pnpm
- Supabase account

### 2. Clone and install

```bash
cd jwd-task-app
npm install
```

### 3. Supabase project

1. Create a project at [supabase.com](https://supabase.com).
2. In **Project Settings → API**: copy **Project URL** and **anon public** key. For webhook and seed, copy **service_role** key (keep secret).
3. In **SQL Editor**, run the migrations in order:
   - `supabase/migrations/001_schema.sql`
   - `supabase/migrations/002_rls.sql`
   - `supabase/migrations/003_seed_request_types.sql`
   - `supabase/migrations/004_auth_profile_trigger.sql`
   - `supabase/migrations/005_clients_tally_form_url.sql`

### 4. Environment variables

Create `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Optional: Tally webhook default client (UUID) when form has no client_id
# TALLY_DEFAULT_CLIENT_ID=
# Optional: Tally webhook secret if you set one in Tally
# TALLY_WEBHOOK_SECRET=

# Optional: client submit page link to Tally form
# NEXT_PUBLIC_TALLY_REQUEST_FORM_URL=https://tally.so/r/yourform
```

### 5. Run app

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). You’ll be redirected to login.

### 6. First admin user

- **Option A**: Sign up via the app (e.g. `/login` with “Sign up” if you add it), then in Supabase **Table Editor → profiles** set that user’s `role` to `admin` and `client_id` to `null`.
- **Option B**: Run the seed script to create an admin user and demo data:

```bash
SEED_ADMIN_EMAIL=you@example.com SEED_ADMIN_PASSWORD=your-password npx tsx supabase/seed.ts
```

Then sign in with that email/password.

### 7. Client users

- Create users in **Supabase Dashboard → Authentication → Users** (or add a sign-up flow).
- In **Table Editor → profiles**, set `client_id` to the client UUID and keep `role` as `client_user`. Client users only see requests for that client.

---

## Tally webhook

1. In Tally, open your form → **Integrations → Webhooks**.
2. Add a webhook URL: `https://your-domain.com/api/webhooks/tally` (for local testing use a tunnel like ngrok).
3. Optional: add a hidden field **client_id** and set its value to the client UUID so each form (or link) maps to one client. Otherwise set `TALLY_DEFAULT_CLIENT_ID` in env.
4. Map form fields to the names expected by the app (see `lib/requests/normalize.ts` and `lib/integrations/tally/types.ts`). Default mapping includes: title, description, request_type, desired_due_date, priority, google_drive_link, google_drive_url, task_description, notes. **File uploads** (10MB limit on Tally free tier): add a file upload block; URLs are stored in `request_links` as "File from submission".
5. **Per-client form URL**: In Supabase **Table Editor → clients**, set `tally_form_url` for each client (e.g. `https://tally.so/r/yourform`). The client portal submit page uses this; if empty, it falls back to `NEXT_PUBLIC_TALLY_REQUEST_FORM_URL` env.

---

## Vercel deployment

1. Push the repo to GitHub and import the project in Vercel.
2. Add the same environment variables in **Vercel → Settings → Environment Variables** (add `SUPABASE_SERVICE_ROLE_KEY` for the webhook).
3. Deploy. Set **Root Directory** to the app folder if needed.
4. Point Tally webhook to `https://your-app.vercel.app/api/webhooks/tally`.

---

## Google Calendar (future)

See `lib/integrations/calendar/README.md` for steps to add OAuth and event creation. The app already has a placeholder service and stores `calendar_event_url` on requests.
