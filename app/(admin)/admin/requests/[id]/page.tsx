import { notFound } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getStatusLabel } from "@/lib/constants/statuses";
import { getPriorityLabel } from "@/lib/constants/priorities";
import { getLinkTypeLabel } from "@/lib/constants/link-types";
import { format } from "date-fns";
import {
  AdminRequestDetailClient,
  AddLinkForm,
  CommentForm,
} from "@/components/admin/request-detail-client";

export default async function AdminRequestDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: request } = await supabase
    .from("requests")
    .select(`
      id,
      title,
      description,
      status,
      priority,
      desired_due_date,
      internal_due_date,
      admin_internal_notes,
      final_deliverable_url,
      calendar_event_url,
      billable_flag,
      toggl_reference,
      created_at,
      submitted_at,
      completed_at,
      client_id,
      request_type_id,
      clients(name),
      request_types(id, name, slug)
    `)
    .eq("id", id)
    .single();
  if (!request) notFound();

  const { data: links } = await supabase
    .from("request_links")
    .select("id, link_type, label, url, created_at")
    .eq("request_id", id)
    .order("created_at");
  const { data: comments } = await supabase
    .from("request_comments")
    .select("id, is_internal, comment_body, created_at, profiles(full_name, email)")
    .eq("request_id", id)
    .order("created_at");
  const { data: history } = await supabase
    .from("request_status_history")
    .select("id, old_status, new_status, created_at, profiles(full_name)")
    .eq("request_id", id)
    .order("created_at");

  const clientName = (Array.isArray(request.clients) ? request.clients[0] : request.clients)?.name ?? "—";
  const requestType = Array.isArray(request.request_types) ? request.request_types[0] : request.request_types;

  return (
    <div className="space-y-8">
      <div>
        <Link href="/admin/requests" className="text-sm text-primary hover:underline">
          ← Back to requests
        </Link>
        <h1 className="mt-2 text-2xl font-semibold text-foreground">{request.title}</h1>
        <p className="mt-1 text-muted-foreground">{clientName}</p>
        <div className="mt-2 flex flex-wrap gap-2">
          <span className="rounded-full bg-muted px-2 py-0.5 text-sm text-muted-foreground">
            {getStatusLabel(request.status)}
          </span>
          <span className="text-sm text-muted-foreground">
            {requestType?.name ?? "—"} · {getPriorityLabel(request.priority)}
          </span>
        </div>
      </div>

      <AdminRequestDetailClient
        requestId={id}
        currentStatus={request.status}
        currentPriority={request.priority}
        currentInternalDue={request.internal_due_date}
        currentInternalNotes={request.admin_internal_notes}
        currentFinalDeliverableUrl={request.final_deliverable_url}
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card p-6 space-y-4">
          <h2 className="text-sm font-medium text-muted-foreground">Description</h2>
          <p className="text-foreground whitespace-pre-wrap">{request.description || "—"}</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-xs text-muted-foreground">Desired due date</p>
              <p className="text-sm">
                {request.desired_due_date
                  ? format(new Date(request.desired_due_date), "MMM d, yyyy")
                  : "—"}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Submitted</p>
              <p className="text-sm">
                {request.submitted_at
                  ? format(new Date(request.submitted_at), "MMM d, yyyy")
                  : format(new Date(request.created_at), "MMM d, yyyy")}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Completed</p>
              <p className="text-sm">
                {request.completed_at
                  ? format(new Date(request.completed_at), "MMM d, yyyy")
                  : "—"}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Billable</p>
              <p className="text-sm">{request.billable_flag ? "Yes" : "No"}</p>
            </div>
          </div>
          {request.toggl_reference && (
            <p className="text-sm text-muted-foreground">Toggl: {request.toggl_reference}</p>
          )}
        </div>

        <div className="card p-6">
          <h2 className="text-sm font-medium text-muted-foreground">Internal notes</h2>
          <p className="mt-2 text-sm text-foreground whitespace-pre-wrap">
            {request.admin_internal_notes || "—"}
          </p>
        </div>
      </div>

      <div className="card p-6">
        <h2 className="text-sm font-medium text-muted-foreground">Links & deliverables</h2>
        {request.calendar_event_url && (
          <p className="mt-2">
            <a
              href={request.calendar_event_url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              Calendar event →
            </a>
          </p>
        )}
        {request.final_deliverable_url && (
          <p className="mt-2">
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
        {links?.length ? (
          <ul className="mt-3 space-y-2">
            {links.map((link) => (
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
        ) : (
          <p className="mt-2 text-sm text-muted-foreground">No links added.</p>
        )}
        <AddLinkForm requestId={id} />
      </div>

      <div className="card p-6">
        <h2 className="text-sm font-medium text-muted-foreground">Activity</h2>
        {history?.length ? (
          <ul className="mt-3 space-y-2 text-sm">
            {history.map((h) => (
              <li key={h.id} className="flex gap-2">
                <span className="text-muted-foreground shrink-0">
                  {format(new Date(h.created_at), "MMM d, yyyy 'at' h:mm a")}
                </span>
                <span>
                  {(Array.isArray(h.profiles) ? h.profiles[0] : h.profiles)?.full_name ?? "—"}:{" "}
                  {h.old_status ? getStatusLabel(h.old_status) : "—"} → {getStatusLabel(h.new_status)}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-muted-foreground">No activity yet.</p>
        )}
      </div>

      <div className="card p-6">
        <h2 className="text-sm font-medium text-muted-foreground">Comments</h2>
        {comments?.length ? (
          <ul className="mt-3 space-y-3">
            {comments.map((c) => {
              const author =
                (Array.isArray(c.profiles) ? c.profiles[0] : c.profiles)?.full_name ??
                (Array.isArray(c.profiles) ? c.profiles[0] : c.profiles)?.email ??
                "—";
              return (
                <li
                  key={c.id}
                  className={`rounded-lg p-3 ${c.is_internal ? "bg-destructive/10" : "bg-muted/50"}`}
                >
                  <p className="text-xs font-medium text-muted-foreground">
                    {author}
                    {c.is_internal ? " (internal)" : ""} · {format(new Date(c.created_at), "MMM d, yyyy")}
                  </p>
                  <p className="mt-1 text-sm text-foreground">{c.comment_body}</p>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-muted-foreground">No comments yet.</p>
        )}
        <CommentForm requestId={id} />
      </div>
    </div>
  );
}
