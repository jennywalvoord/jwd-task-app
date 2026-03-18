# Google Calendar – Next Steps

The app is built so calendar integration can be added without changing the core request model.

## Current state

- **Request fields**: `requests.calendar_event_url` and optional `calendar_events` table.
- **Admin UI**: Request detail has a “Quick edit” section; you can paste a calendar event URL into **Final deliverable URL** or add a link of type **Calendar event**.
- **Code**: `lib/integrations/calendar/service.ts` exposes `createCalendarEvent()` with a placeholder that returns “not configured”.

## How to add real event creation

1. **Google Cloud**
   - Create a project (or use existing).
   - Enable **Google Calendar API**.
   - Create **OAuth 2.0 Client ID** (Web application), set redirect URI (e.g. `/api/auth/callback/google` or your OAuth callback).

2. **OAuth and tokens**
   - Implement a server-side OAuth flow so the admin (you) signs in once with Google and the app stores access + refresh tokens (e.g. in `integrations` table with `kind = 'google_calendar'`).
   - Use a library (e.g. `googleapis`) and refresh the token when needed.

3. **Create event**
   - In `createCalendarEvent()` in `lib/integrations/calendar/service.ts`:
     - Load tokens for the integration.
     - Call Calendar API `events.insert` with calendar id (default or chosen), summary (request title), description (link to request in app), start/end.
     - Return `event.htmlLink` (and optionally `event.id`).

4. **Wire into the app**
   - Add a “Create calendar event” button on the admin request detail page.
   - Call an API route or Server Action that uses `createCalendarEvent()`, then updates `requests.calendar_event_url` (and optionally inserts into `calendar_events`).

5. **Multi-calendar (later)**
   - Let admin pick which calendar (e.g. “My calendar” vs “Acme Corp shared”) when creating the event. Store `calendar_id` in config or per request.

No schema changes are required for the MVP; the existing fields are enough.
