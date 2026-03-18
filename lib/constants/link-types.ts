/**
 * Request link types. Must match request_link_type enum.
 */
export const REQUEST_LINK_TYPES = [
  { value: "google_drive_folder", label: "Google Drive folder" },
  { value: "google_drive_file", label: "Google Drive file" },
  { value: "deliverable", label: "Deliverable" },
  { value: "proof", label: "Proof" },
  { value: "calendar_event", label: "Calendar event" },
  { value: "external_reference", label: "External reference" },
] as const;

export type RequestLinkTypeValue = (typeof REQUEST_LINK_TYPES)[number]["value"];

export function getLinkTypeLabel(value: string): string {
  return REQUEST_LINK_TYPES.find((t) => t.value === value)?.label ?? value;
}
