/**
 * Request status codes and labels. Must match request_status table.
 */
export const REQUEST_STATUSES = [
  { code: "new", label: "New" },
  { code: "needs_review", label: "Needs Review" },
  { code: "scheduled", label: "Scheduled" },
  { code: "in_progress", label: "In Progress" },
  { code: "waiting_on_client", label: "Waiting on Client" },
  { code: "delivered", label: "Delivered" },
  { code: "complete", label: "Complete" },
  { code: "on_hold", label: "On Hold" },
] as const;

export type RequestStatusCode = (typeof REQUEST_STATUSES)[number]["code"];

export function getStatusLabel(code: string): string {
  return REQUEST_STATUSES.find((s) => s.code === code)?.label ?? code;
}
