# Google Calendar Integration

## MVP status

This is a **placeholder**. The app stores `calendar_event_url` on requests and has a service interface in `service.ts`. Full implementation can be added later.

## Future implementation steps

1. **Google Cloud**: Create a project, enable Google Calendar API, create OAuth 2.0 credentials (Web application).
2. **OAuth flow**: Implement server-side OAuth (or use a library) to obtain and refresh tokens. Store tokens in `integrations` table or use env for a single service account.
3. **Calendar choice**: Support multiple calendars (admin’s default, client-shared). Store `calendar_id` in config or per-request.
4. **Create event**: Call `calendar.events.insert` with summary (request title), description (link back to app), start/end. Save `event.htmlLink` to `requests.calendar_event_url` and optionally in `calendar_events` table.
5. **Env**: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, optional `GOOGLE_CALENDAR_ID` for default calendar.

## Links

- [Google Calendar API](https://developers.google.com/calendar/api)
- [OAuth 2.0 for Web Server Applications](https://developers.google.com/identity/protocols/oauth2/web-server)
