"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

export function ClientRequestCommentForm({ requestId }: { requestId: string }) {
  const [body, setBody] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!body.trim()) return;
    setError(null);
    setLoading(true);
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setError("Not signed in");
      setLoading(false);
      return;
    }
    const { error: err } = await supabase.from("request_comments").insert({
      request_id: requestId,
      author_user_id: user.id,
      is_internal: false,
      comment_body: body.trim(),
    });
    setLoading(false);
    if (err) {
      setError(err.message);
      return;
    }
    setBody("");
    router.refresh();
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
      {error && <p className="mt-2 text-sm text-destructive">{error}</p>}
      <button type="submit" className="btn-primary mt-2" disabled={loading || !body.trim()}>
        {loading ? "Sending…" : "Post comment"}
      </button>
    </form>
  );
}
