import { notFound } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { requireClientUser } from "@/lib/auth/guards";
import { getStatusLabel } from "@/lib/constants/statuses";
import { getPriorityLabel } from "@/lib/constants/priorities";
import { getLinkTypeLabel } from "@/lib/constants/link-types";
import { format } from "date-fns";
import { ClientRequestCommentForm } from "@/components/client-portal/request-comment-form";

export default async function ClientRequestDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { profile } = await requireClientUser();
  const supabase = await createClient();
  const { data: request } = await supabase
    .from("requests")
    .select(`
      id,
      title,
      description,
      status,
      desired_due_date,
      priority,
      final_deliverable_url,
      created_at,
      request_types(name)
    `)
    .eq("id", id)
    .eq("client_id", profile.client_id!)
    .single();
  if (!request) notFound();

  const { data: links } = await supabase
    .from("request_links")
    .select("id, link_type, label, url")
    .eq("request_id", id)
    .order("created_at");
  const { data: comments } = await supabase
    .from("request_comments")
    .select("id, comment_body, created_at, profiles(full_name)")
    .eq("request_id", id)
    .eq("is_internal", false)
    .order("created_at");
  const { data: history } = await supabase
    .from("request_status_history")
    .select("old_status, new_status, created_at")
    .eq("request_id", id)
    .order("created_at");

  const requestTypeName = (Array.isArray(request.request_types) ? request.request_types[0] : request.request_types)?.name ?? "—";

  return (
    <div className="space-y-8">
      <div>
        <Link href="/requests" className="text-sm text-primary hover:underline">
          ← Back to requests
        </Link>
        <h1 className="mt-2 text-2xl font-semibold text-foreground">{request.title}</h1>
        <div className="mt-2 flex flex-wrap gap-2">
          <span className="rounded-full bg-muted px-2 py-0.5 text-sm text-muted-foreground">
            {getStatusLabel(request.status)}
          </span>
          <span className="text-sm text-muted-foreground">
            {requestTypeName} · {getPriorityLabel(request.priority)}
          </span>
        </div>
      </div>

      <div className="card p-6 space-y-4">
        {request.description && (
          <div>
            <h2 className="text-sm font-medium text-muted-foreground">Description</h2>
            <p className="mt-1 text-foreground whitespace-pre-wrap">{request.description}</p>
          </div>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <h2 className="text-sm font-medium text-muted-foreground">Desired due date</h2>
            <p className="mt-1 text-foreground">
              {request.desired_due_date
                ? format(new Date(request.desired_due_date), "MMMM d, yyyy")
                : "—"}
            </p>
          </div>
          <div>
            <h2 className="text-sm font-medium text-muted-foreground">Submitted</h2>
            <p className="mt-1 text-foreground">
              {format(new Date(request.created_at), "MMMM d, yyyy")}
            </p>
          </div>
        </div>
      </div>

      {(links?.length ?? 0) > 0 && (
        <div className="card p-6">
          <h2 className="text-sm font-medium text-muted-foreground">Links & deliverables</h2>
          <ul className="mt-3 space-y-2">
            {links!.map((link) => (
              <li key={link.id}>
                <a
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline"
                >
                  {link.label || link.url}
                </a>
                <span className="ml-2 text-xs text-muted-foreground">
                  ({getLinkTypeLabel(link.link_type)})
                </span>
              </li>
            ))}
          </ul>
          {request.final_deliverable_url && (
            <p className="mt-3">
              <a
                href={request.final_deliverable_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                Final deliverable →
              </a>
            </p>
          )}
        </div>
      )}

      {request.final_deliverable_url && !links?.length && (
        <div className="card p-6">
          <h2 className="text-sm font-medium text-muted-foreground">Final deliverable</h2>
          <a
            href={request.final_deliverable_url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-block text-primary hover:underline"
          >
            View deliverable →
          </a>
        </div>
      )}

      {history && history.length > 0 && (
        <div className="card p-6">
          <h2 className="text-sm font-medium text-muted-foreground">Activity</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {history.map((h, i) => (
              <li key={i} className="flex gap-2">
                <span className="text-muted-foreground">
                  {format(new Date(h.created_at), "MMM d, yyyy 'at' h:mm a")}
                </span>
                <span>
                  Status: {h.old_status ? getStatusLabel(h.old_status) : "—"} → {getStatusLabel(h.new_status)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="card p-6">
        <h2 className="text-sm font-medium text-muted-foreground">Comments</h2>
        {comments?.length ? (
          <ul className="mt-3 space-y-3">
            {comments.map((c) => {
              const author = (Array.isArray(c.profiles) ? c.profiles[0] : c.profiles)?.full_name ?? "—";
              return (
                <li key={c.id} className="rounded-lg bg-muted/50 p-3">
                  <p className="text-xs font-medium text-muted-foreground">
                    {author} · {format(new Date(c.created_at), "MMM d, yyyy")}
                  </p>
                  <p className="mt-1 text-sm text-foreground">{c.comment_body}</p>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-muted-foreground">No comments yet.</p>
        )}
        <ClientRequestCommentForm requestId={id} />
      </div>
    </div>
  );
}
