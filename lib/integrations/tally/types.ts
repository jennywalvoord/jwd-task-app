/**
 * Tally webhook payload types. Adjust field names to match your Tally form.
 * See: https://tally.so/help/webhooks
 */
export interface TallyFormField {
  key: string;
  label: string;
  type: string;
  value: string | string[] | Record<string, unknown>[] | null;
  options?: Array<{ id: string; text: string }>;
}

export interface TallyWebhookPayload {
  eventId: string;
  eventType: string;
  createdAt: string;
  data: {
    responseId: string;
    submissionId: string;
    respondentId?: string;
    formId: string;
    formName: string;
    createdAt: string;
    fields: TallyFormField[];
  };
}

/** Extract string value from a Tally field (handles null, array, MULTIPLE_CHOICE options). */
function toDisplayValue(f: TallyFormField): string | undefined {
  const v = f.value;
  if (v == null) return undefined;
  if (Array.isArray(v)) {
    if (f.options && v.length > 0) {
      const opt = f.options.find((o) => o.id === v[0]);
      return opt?.text?.trim();
    }
    return (v[0] as string)?.trim?.();
  }
  return String(v).trim() || undefined;
}

export function getFieldValue(fields: TallyFormField[], key: string): string | undefined {
  const f = fields.find((x) => x.key === key || x.label?.toLowerCase().replace(/\s+/g, "_") === key);
  if (!f) return undefined;
  return toDisplayValue(f);
}

/** Extract file URLs from FILE_UPLOAD fields. Tally sends authenticated URLs (10MB limit on free tier). */
export function getFileUploadUrls(fields: TallyFormField[]): string[] {
  const urls: string[] = [];
  for (const f of fields) {
    if (f.type !== "FILE_UPLOAD" && f.type !== "file_upload") continue;
    const v = f.value;
    if (v == null) continue;
    if (typeof v === "string" && v.startsWith("http")) {
      urls.push(v.trim());
      continue;
    }
    if (Array.isArray(v)) {
      for (const item of v) {
        if (typeof item === "string" && item.startsWith("http")) urls.push(item.trim());
        else if (item && typeof item === "object" && "url" in item && typeof (item as { url: unknown }).url === "string")
          urls.push((item as { url: string }).url.trim());
      }
    }
  }
  return urls.filter(Boolean);
}
