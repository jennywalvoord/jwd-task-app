# Future Enhancements

The MVP is designed so these can be added without changing the core request model.

## Planned (architecture in place)

- **Native in-app request forms** – Same `requests` table; add a form in client portal and an API/action that inserts with `source: 'native'`. Tally webhook and native form can coexist.
- **Email notifications** – `lib/integrations/email/notifications.ts` is stubbed. Plug in Resend (or similar); call `notifyNewRequest`, `notifyStatusChange`, `notifyNewComment` from webhook and from status/comment updates.
- **Google Calendar** – See `docs/GOOGLE_CALENDAR.md` and `lib/integrations/calendar/README.md`. Service interface exists; add OAuth and `events.insert` implementation.

## Later

- **Email-to-request intake** – Parse inbound email, create request, optionally attach thread. Store in `raw_submissions` with `source: 'email'` and re-use normalization pattern.
- **Recurring requests** – New table or flags (e.g. `recurrence_rule`) and a job to create child requests.
- **Approvals/review workflows** – Status values and optional `approvals` table; client-facing “Approve” action that updates status.
- **Reporting / invoice-prep exports** – Query requests by date/client, export CSV or PDF; use existing `billable_flag`, `toggl_reference`.
- **Multi-calendar / deeper Drive** – Calendar: multiple calendars in config; Drive: optional metadata or webhook for folder changes (out of MVP scope).
- **Client-specific intake templates** – Map client_id to form or template (e.g. different Tally forms per client).
- **Saved views / dashboards** – Store filter presets in a `saved_views` table and reuse existing admin filters.
