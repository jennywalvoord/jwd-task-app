# JWD Task App – Architecture & Folder Structure

## Overview

A client request portal and admin dashboard for a freelance design/marketing business. Acts as a workflow and visibility layer on top of existing tools (Google Drive, Calendar, Toggl, Tally).

## Tech Stack

- **Framework**: Next.js (App Router), TypeScript
- **Styling**: Tailwind CSS
- **Backend**: Supabase (PostgreSQL, Auth, RLS)
- **Deploy**: Vercel

## Folder Structure

```
jwd-task-app/
├── app/
│   ├── (auth)/                    # Auth group: login, callback
│   │   ├── login/
│   │   └── auth/callback/
│   ├── (client)/                  # Client portal (client_user only)
│   │   ├── layout.tsx
│   │   ├── dashboard/
│   │   ├── requests/
│   │   ├── requests/[id]/
│   │   └── submit/
│   ├── (admin)/                   # Admin portal (admin only)
│   │   ├── layout.tsx
│   │   ├── admin/
│   │   │   ├── dashboard/
│   │   │   ├── requests/
│   │   │   ├── requests/[id]/
│   │   │   ├── clients/
│   │   │   ├── clients/[id]/
│   │   │   └── request-types/
│   │   └── api/                   # Admin-only API if needed
│   ├── api/
│   │   ├── webhooks/
│   │   │   └── tally/             # Tally form webhook ingestion
│   │   └── ...
│   ├── layout.tsx                 # Root layout
│   ├── page.tsx                   # Landing / redirect
│   └── globals.css
├── components/
│   ├── ui/                        # Reusable primitives
│   ├── client-portal/             # Client-facing components
│   ├── admin/                     # Admin dashboard components
│   └── shared/                    # Shared (layout, nav, etc.)
├── lib/
│   ├── supabase/
│   │   ├── client.ts              # Browser client
│   │   ├── server.ts              # Server client
│   │   └── middleware.ts          # Auth middleware
│   ├── auth/
│   │   ├── guards.ts              # Role checks, redirects
│   │   └── utils.ts
│   ├── requests/
│   │   ├── normalize.ts           # Tally → internal request transform
│   │   └── types.ts
│   ├── integrations/
│   │   ├── tally/
│   │   │   ├── webhook.ts         # Webhook validation + parse
│   │   │   └── types.ts
│   │   ├── calendar/              # Google Calendar (scaffold)
│   │   │   ├── service.ts         # Interface + placeholder
│   │   │   └── README.md
│   │   └── email/                 # Notifications (Resend or stub)
│   │       └── notifications.ts
│   ├── constants/
│   │   ├── statuses.ts
│   │   └── priorities.ts
│   └── db/
│       └── types.ts               # Generated/typed DB types
├── supabase/
│   ├── migrations/
│   │   ├── 001_schema.sql
│   │   ├── 002_rls.sql
│   │   └── 003_seed_request_types.sql
│   └── seed.ts                    # Full seed script (run locally)
├── docs/
│   ├── ARCHITECTURE.md            # This file
│   ├── SETUP.md                   # Local + deploy setup
│   └── GOOGLE_CALENDAR.md         # Future OAuth/calendar steps
├── .env.local.example
├── next.config.js
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

## Data Flow

1. **Request intake**: Tally webhook → API route → validate → normalize → insert request (+ raw_submission) → notify admin.
2. **Admin**: Dashboard/list/detail; update status, notes, links, comments; optional “Create calendar event” (scaffold).
3. **Client**: Login → see only own client’s requests; view status, links, visible comments; no internal notes.

## Security Model

- **Supabase Auth**: Email/password (or magic link). No social logins required for MVP.
- **Profiles**: `profiles` table extends auth.users; `role` and `client_id` drive RLS.
- **RLS**: Admin sees all; client_user sees only `client_id`-scoped rows; internal comments/notes hidden from client.

## Integration Boundaries

- **Tally**: Webhook in, transformation layer, internal request model independent of Tally field names.
- **Google Drive**: Links only in `request_links`; no sync or storage.
- **Google Calendar**: Service interface + placeholder; event URL stored on request when implemented.
- **Email**: Abstract notification service; Resend (or stub) for admin + client notifications.

## Future-Proofing

- Request schema supports native forms later (same tables).
- Calendar and email behind interfaces for easy swap/upgrade.
- Request types and statuses in DB/constants for easy change.
