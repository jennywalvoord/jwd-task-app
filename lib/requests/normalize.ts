/**
 * Transforms external intake (e.g. Tally) into internal request shape.
 * Keeps the core request model independent of Tally field names.
 */
import type { RequestPriority } from "@/lib/db/types";
import type { TallyFormField } from "@/lib/integrations/tally/types";
import { getFieldValue, getFileUploadUrls } from "@/lib/integrations/tally/types";

export interface NormalizedRequestInput {
  title: string;
  description: string | null;
  request_type_slug: string | null;
  desired_due_date: string | null;
  priority: RequestPriority;
  client_id: string;
  created_by_user_id?: string | null;
  source: "tally" | "native";
  /** Optional: first Google Drive link from form */
  google_drive_url?: string | null;
  /** Optional: file upload URLs from Tally (10MB limit per file on free tier) */
  file_upload_urls?: string[];
  /** Optional: reference URLs / notes from form */
  reference_notes?: string | null;
}

const PRIORITY_MAP: Record<string, RequestPriority> = {
  low: "low",
  medium: "medium",
  high: "high",
  urgent: "urgent",
};

/**
 * Map Tally form fields to normalized input.
 * Customize keys to match your Tally form field keys/labels.
 */
export function mapTallyToNormalized(
  fields: TallyFormField[],
  clientId: string,
  formId?: string
): NormalizedRequestInput {
  const title =
    getFieldValue(fields, "title") ??
    getFieldValue(fields, "task_name") ??
    getFieldValue(fields, "request_title") ??
    "Untitled request";
  const description =
    getFieldValue(fields, "description") ??
    getFieldValue(fields, "task_description") ??
    getFieldValue(fields, "details") ??
    null;
  const requestTypeSlug =
    getFieldValue(fields, "request_type") ??
    getFieldValue(fields, "task_type") ??
    getFieldValue(fields, "type") ??
    null;
  const desiredDue = getFieldValue(fields, "desired_due_date") ?? getFieldValue(fields, "due_date") ?? null;
  const rawPriority = (getFieldValue(fields, "priority") ?? "medium").toLowerCase();
  const priority = PRIORITY_MAP[rawPriority] ?? "medium";
  const googleDriveUrl =
    getFieldValue(fields, "link_to_files") ??
    getFieldValue(fields, "google_drive_link") ??
    getFieldValue(fields, "google_drive_url") ??
    getFieldValue(fields, "drive_link") ??
    null;
  const referenceNotes = getFieldValue(fields, "notes") ?? getFieldValue(fields, "reference_urls") ?? null;
  const fileUploadUrls = getFileUploadUrls(fields);

  return {
    title,
    description,
    request_type_slug: requestTypeSlug ? slugify(requestTypeSlug) : null,
    desired_due_date: desiredDue ? parseDate(desiredDue) : null,
    priority,
    client_id: clientId,
    source: "tally",
    google_drive_url: googleDriveUrl || null,
    file_upload_urls: fileUploadUrls.length > 0 ? fileUploadUrls : undefined,
    reference_notes: referenceNotes || null,
  };
}

function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/[/\s]+/g, "-")
    .replace(/[^a-z0-9-]/g, "");
}

function parseDate(s: string): string | null {
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) return null;
  return d.toISOString().slice(0, 10);
}
