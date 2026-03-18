import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getStatusLabel } from "@/lib/constants/statuses";
import { format } from "date-fns";

export default async function AdminDashboardPage() {
  const supabase = await createClient();
  const today = format(new Date(), "yyyy-MM-dd");

  const { data: allRequests } = await supabase
    .from("requests")
    .select("id, status, internal_due_date, client_id, clients(name)");

  const overdue = (allRequests ?? []).filter(
    (r) => r.internal_due_date && r.internal_due_date < today && !["complete", "delivered"].includes(r.status)
  );
  const dueSoon = (allRequests ?? []).filter(
    (r) =>
      r.internal_due_date &&
      r.internal_due_date >= today &&
      r.internal_due_date <= format(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), "yyyy-MM-dd") &&
      !["complete", "delivered"].includes(r.status)
  );
  const waitingOnClient = (allRequests ?? []).filter((r) => r.status === "waiting_on_client");
  const inProgress = (allRequests ?? []).filter((r) =>
    ["in_progress", "needs_review", "scheduled"].includes(r.status)
  );

  const { data: recentRequests } = await supabase
    .from("requests")
    .select(`
      id,
      title,
      status,
      internal_due_date,
      created_at,
      clients(name)
    `)
    .order("created_at", { ascending: false })
    .limit(15);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Admin dashboard</h1>
        <p className="mt-1 text-muted-foreground">
          Overview of all client requests.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Link href="/admin/requests?status=overdue" className="card p-4 hover:border-primary/50">
          <p className="text-sm text-muted-foreground">Overdue</p>
          <p className="text-2xl font-semibold text-destructive">{overdue.length}</p>
        </Link>
        <Link href="/admin/requests?due=soon" className="card p-4 hover:border-primary/50">
          <p className="text-sm text-muted-foreground">Due soon (7 days)</p>
          <p className="text-2xl font-semibold">{dueSoon.length}</p>
        </Link>
        <Link href="/admin/requests?status=waiting_on_client" className="card p-4 hover:border-primary/50">
          <p className="text-sm text-muted-foreground">Waiting on client</p>
          <p className="text-2xl font-semibold">{waitingOnClient.length}</p>
        </Link>
        <Link href="/admin/requests?status=in_progress" className="card p-4 hover:border-primary/50">
          <p className="text-sm text-muted-foreground">In progress</p>
          <p className="text-2xl font-semibold">{inProgress.length}</p>
        </Link>
      </div>

      <div>
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-medium">Recent requests</h2>
          <Link href="/admin/requests" className="text-sm text-primary hover:underline">
            View all
          </Link>
        </div>
        <div className="card mt-3 overflow-hidden">
          {!recentRequests?.length ? (
            <div className="p-8 text-center text-muted-foreground">No requests yet.</div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/30">
                  <th className="px-4 py-3 text-left font-medium">Title</th>
                  <th className="px-4 py-3 text-left font-medium">Client</th>
                  <th className="px-4 py-3 text-left font-medium">Status</th>
                  <th className="px-4 py-3 text-left font-medium">Due</th>
                </tr>
              </thead>
              <tbody>
                {recentRequests.map((r) => (
                  <tr key={r.id} className="border-b border-border last:border-0">
                    <td className="px-4 py-3">
                      <Link href={`/admin/requests/${r.id}`} className="font-medium text-primary hover:underline">
                        {r.title}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {(Array.isArray(r.clients) ? r.clients[0] : r.clients)?.name ?? "—"}
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-full bg-muted px-2 py-0.5 text-muted-foreground">
                        {getStatusLabel(r.status)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {r.internal_due_date
                        ? format(new Date(r.internal_due_date), "MMM d, yyyy")
                        : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
