"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { REQUEST_STATUSES } from "@/lib/constants/statuses";
import { REQUEST_PRIORITIES } from "@/lib/constants/priorities";
import { REQUEST_LINK_TYPES } from "@/lib/constants/link-types";

type Props = {
  requestId: string;
  currentStatus: string;
  currentPriority: string;
  currentInternalDue: string | null;
  currentInternalNotes: string | null;
  currentFinalDeliverableUrl: string | null;
};

export function AdminRequestDetailClient({
  requestId,
  currentStatus,
  currentPriority,
  currentInternalDue,
  currentInternalNotes,
  currentFinalDeliverableUrl,
}: Props) {
  const router = useRouter();
  const [status, setStatus] = useState(currentStatus);
  const [priority, setPriority] = useState(currentPriority);
  const [internalDue, setInternalDue] = useState(currentInternalDue ?? "");
  const [internalNotes, setInternalNotes] = useState(currentInternalNotes ?? "");
  const [finalUrl, setFinalUrl] = useState(currentFinalDeliverableUrl ?? "");
  const [saving, setSaving] = useState(false);

  async function saveField(field: string, value: string | null) {
    setSaving(true);
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const payload: Record<string, unknown> = { [field]: value };
    if (field === "status") {
      const { data: current } = await supabase.from("requests").select("status").eq("id", requestId).single();
      if (current?.status !== value) {
        await supabase.from("request_status_history").insert({
          request_id: requestId,
          old_status: current?.status ?? null,
          new_status: value,
          changed_by_user_id: user.id,
        });
      }
    }
    await supabase.from("requests").update(payload).eq("id", requestId);
    setSaving(false);
    router.refresh();
  }

  return (
    <div className="card p-6">
      <h2 className="text-sm font-medium text-muted-foreground mb-4">Quick edit</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className="label block text-xs">Status</label>
          <select
            value={status}
            onChange={(e) => {
              const v = e.target.value;
              setStatus(v);
              saveField("status", v);
            }}
            className="input mt-1"
            disabled={saving}
          >
            {REQUEST_STATUSES.map((s) => (
              <option key={s.code} value={s.code}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label block text-xs">Priority</label>
          <select
            value={priority}
            onChange={(e) => {
              const v = e.target.value;
              setPriority(v);
              saveField("priority", v);
            }}
            className="input mt-1"
            disabled={saving}
          >
            {REQUEST_PRIORITIES.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label block text-xs">Internal due date</label>
          <input
            type="date"
            value={internalDue}
            onChange={(e) => setInternalDue(e.target.value)}
            onBlur={() => saveField("internal_due_date", internalDue || null)}
            className="input mt-1"
            disabled={saving}
          />
        </div>
        <div>
          <label className="label block text-xs">Final deliverable URL</label>
          <input
            type="url"
            value={finalUrl}
            onChange={(e) => setFinalUrl(e.target.value)}
            onBlur={() => saveField("final_deliverable_url", finalUrl || null)}
            className="input mt-1"
            placeholder="https://..."
            disabled={saving}
          />
        </div>
      </div>
      <div className="mt-4">
        <label className="label block text-xs">Internal notes</label>
        <textarea
          value={internalNotes}
          onChange={(e) => setInternalNotes(e.target.value)}
          onBlur={() => saveField("admin_internal_notes", internalNotes || null)}
          className="input mt-1 min-h-[80px] resize-y"
          rows={3}
          disabled={saving}
        />
      </div>
      <p className="mt-4 text-xs text-muted-foreground">
        Calendar: use the Google Calendar integration (see docs) to create events. Event URL can be stored in Final deliverable or Links.
      </p>
    </div>
  );
}

export function AddLinkForm({ requestId }: { requestId: string }) {
  const router = useRouter();
  const [linkType, setLinkType] = useState<string>("google_drive_file");
  const [label, setLabel] = useState("");
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!url.trim()) return;
    setLoading(true);
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    const { error } = await supabase.from("request_links").insert({
      request_id: requestId,
      link_type: linkType,
      label: label.trim() || null,
      url: url.trim(),
      created_by_user_id: user?.id ?? null,
    });
    setLoading(false);
    if (!error) {
      setLabel("");
      setUrl("");
      router.refresh();
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-4 flex flex-wrap gap-2">
      <select
        value={linkType}
        onChange={(e) => setLinkType(e.target.value)}
        className="input w-auto"
      >
        {REQUEST_LINK_TYPES.map((t) => (
          <option key={t.value} value={t.value}>
            {t.label}
          </option>
        ))}
      </select>
      <input
        type="text"
        value={label}
        onChange={(e) => setLabel(e.target.value)}
        placeholder="Label (optional)"
        className="input w-32"
      />
      <input
        type="url"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        placeholder="URL"
        className="input min-w-[200px] flex-1"
        required
      />
      <button type="submit" className="btn-primary" disabled={loading}>
        Add link
      </button>
    </form>
  );
}

export function CommentForm({ requestId }: { requestId: string }) {
  const router = useRouter();
  const [body, setBody] = useState("");
  const [isInternal, setIsInternal] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!body.trim()) return;
    setLoading(true);
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { error } = await supabase.from("request_comments").insert({
      request_id: requestId,
      author_user_id: user.id,
      is_internal: isInternal,
      comment_body: body.trim(),
    });
    setLoading(false);
    if (!error) {
      setBody("");
      router.refresh();
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-4">
      <textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder="Add a comment…"
        className="input min-h-[80px] resize-y"
        rows={3}
        disabled={loading}
      />
      <label className="mt-2 flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={isInternal}
          onChange={(e) => setIsInternal(e.target.checked)}
        />
        Internal only (not visible to client)
      </label>
      <button type="submit" className="btn-primary mt-2" disabled={loading || !body.trim()}>
        Post comment
      </button>
    </form>
  );
}

