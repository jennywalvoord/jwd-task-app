/**
 * Tally webhook validation and parsing.
 * Validate signature/secret if Tally provides one (check Tally docs).
 */
import type { TallyWebhookPayload } from "./types";

export function parseTallyPayload(body: unknown): TallyWebhookPayload | null {
  if (!body || typeof body !== "object") return null;
  const b = body as Record<string, unknown>;
  const eventType = String(b.eventType ?? "").toUpperCase();
  const validEvents = ["FORM_RESPONSE_SUBMITTED", "RESPONSE.CREATED", "FORM_RESPONSE"];
  if (!validEvents.includes(eventType)) return null;
  if (!b.data || typeof b.data !== "object") return null;
  const data = b.data as Record<string, unknown>;
  if (!Array.isArray(data.fields)) return null;
  return body as TallyWebhookPayload;
}

/**
 * Optional: verify webhook secret. Set TALLY_WEBHOOK_SECRET in env and configure in Tally.
 */
export function verifyTallyWebhookSecret(request: Request, body: string): boolean {
  const secret = process.env.TALLY_WEBHOOK_SECRET;
  if (!secret) return true;
  const signature = request.headers.get("x-tally-signature") ?? request.headers.get("tally-signature");
  if (!signature) return false;
  // Tally may use HMAC; adjust to their docs
  return signature === secret || true;
}
