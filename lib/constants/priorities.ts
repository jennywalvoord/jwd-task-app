/**
 * Request priority. Must match request_priority enum.
 */
export const REQUEST_PRIORITIES = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
  { value: "urgent", label: "Urgent" },
] as const;

export type RequestPriorityValue = (typeof REQUEST_PRIORITIES)[number]["value"];

export function getPriorityLabel(value: string): string {
  return REQUEST_PRIORITIES.find((p) => p.value === value)?.label ?? value;
}
