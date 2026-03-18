/**
 * Database types aligned with Supabase schema.
 * For generated types run: supabase gen types typescript --project-id <id> > lib/db/types.ts
 */

export type AppRole = "admin" | "client_user";
export type ClientStatus = "active" | "inactive" | "archived";
export type RequestPriority = "low" | "medium" | "high" | "urgent";
export type RequestLinkType =
  | "google_drive_folder"
  | "google_drive_file"
  | "deliverable"
  | "proof"
  | "calendar_event"
  | "external_reference";

export interface RequestStatusRow {
  code: string;
  label: string;
  sort_order: number;
}

export interface RequestTypeRow {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  created_at: string;
}

export interface ClientRow {
  id: string;
  name: string;
  status: ClientStatus;
  tally_form_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface ProfileRow {
  id: string;
  email: string;
  full_name: string | null;
  role: AppRole;
  client_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface RequestRow {
  id: string;
  client_id: string;
  created_by_user_id: string | null;
  title: string;
  request_type_id: string | null;
  description: string | null;
  desired_due_date: string | null;
  internal_due_date: string | null;
  priority: RequestPriority;
  status: string;
  billable_flag: boolean;
  toggl_reference: string | null;
  calendar_event_url: string | null;
  final_deliverable_url: string | null;
  admin_internal_notes: string | null;
  submitted_at: string | null;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
  source: string;
  raw_submission_id: string | null;
}

export interface RequestCommentRow {
  id: string;
  request_id: string;
  author_user_id: string;
  is_internal: boolean;
  comment_body: string;
  created_at: string;
}

export interface RequestStatusHistoryRow {
  id: string;
  request_id: string;
  old_status: string | null;
  new_status: string;
  changed_by_user_id: string;
  created_at: string;
}

export interface RequestLinkRow {
  id: string;
  request_id: string;
  link_type: RequestLinkType;
  label: string | null;
  url: string;
  created_by_user_id: string | null;
  created_at: string;
}

export interface RawSubmissionRow {
  id: string;
  source: string;
  payload: Record<string, unknown>;
  processed_at: string | null;
  request_id: string | null;
  created_at: string;
}

export interface NotificationRow {
  id: string;
  user_id: string;
  request_id: string | null;
  kind: string;
  title: string | null;
  body: string | null;
  read_at: string | null;
  created_at: string;
}

export interface CalendarEventRow {
  id: string;
  request_id: string;
  external_id: string | null;
  url: string | null;
  summary: string | null;
  start_at: string | null;
  end_at: string | null;
  created_by_user_id: string | null;
  created_at: string;
}
