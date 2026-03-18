/**
 * Google Calendar integration – interface and placeholder.
 * For MVP: scaffold only. Implement with Google OAuth + Calendar API when ready.
 */

export interface CreateCalendarEventInput {
  requestId: string;
  title: string;
  description?: string;
  startAt: Date;
  endAt: Date;
  /** Optional: which calendar to use (e.g. shared client calendar) */
  calendarId?: string;
}

export interface CreateCalendarEventResult {
  success: boolean;
  eventId?: string;
  url?: string;
  error?: string;
}

/**
 * Create a Google Calendar event from a request.
 * Placeholder: returns a stub. Implement with Google Calendar API.
 */
export async function createCalendarEvent(
  _input: CreateCalendarEventInput
): Promise<CreateCalendarEventResult> {
  // TODO: Implement with Google OAuth and Calendar API.
  // 1. Get access token from integrations table or env (server-side OAuth flow).
  // 2. POST to calendar.events.insert.
  // 3. Return event.htmlLink or event.id.
  return { success: false, error: "Google Calendar integration not configured" };
}
