import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { requireClientUser } from "@/lib/auth/guards";
import { getStatusLabel } from "@/lib/constants/statuses";
import { format } from "date-fns";

export default async function ClientDashboardPage() {
  const { profile } = await requireClientUser();
  const supabase = await createClient();
  const clientId = profile.client_id!;

  const { data: requests } = await supabase
    .from("requests")
    .select("id, title, status, desired_due_date, created_at")
    .eq("client_id", clientId)
    .order("created_at", { ascending: false })
    .limit(20);

  const { data: countByStatus } = await supabase
    .from("requests")
    .select("status")
    .eq("client_id", clientId);

  const counts = (countByStatus ?? []).reduce<Record<string, number>>((acc, r) => {
    acc[r.status] = (acc[r.status] ?? 0) + 1;
    return acc;
  }, {});

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Dashboard</h1>
        <p className="mt-1 text-muted-foreground">
          View and track your requests.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="card p-4">
          <p className="text-sm text-muted-foreground">New</p>
          <p className="text-2xl font-semibold">{counts["new"] ?? 0}</p>
        </div>
        <div className="card p-4">
          <p className="text-sm text-muted-foreground">In progress</p>
          <p className="text-2xl font-semibold">
            {(counts["in_progress"] ?? 0) + (counts["needs_review"] ?? 0) + (counts["scheduled"] ?? 0)}
          </p>
        </div>
        <div className="card p-4">
          <p className="text-sm text-muted-foreground">Waiting on you</p>
          <p className="text-2xl font-semibold">{counts["waiting_on_client"] ?? 0}</p>
        </div>
        <div className="card p-4">
          <p className="text-sm text-muted-foreground">Complete</p>
          <p className="text-2xl font-semibold">
            {(counts["delivered"] ?? 0) + (counts["complete"] ?? 0)}
          </p>
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-medium">Recent requests</h2>
          <Link href="/requests" className="text-sm text-primary hover:underline">
            View all
          </Link>
        </div>
        <div className="card mt-3 overflow-hidden">
          {!requests?.length ? (
            <div className="p-8 text-center text-muted-foreground">
              No requests yet. Submit a request via the form link.
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {requests.map((r) => (
                <li key={r.id}>
                  <Link
                    href={`/requests/${r.id}`}
                    className="block px-4 py-3 hover:bg-muted/50"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <span className="font-medium text-foreground">{r.title}</span>
                      <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">
                        {getStatusLabel(r.status)}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {r.desired_due_date
                        ? `Due ${format(new Date(r.desired_due_date), "MMM d, yyyy")}`
                        : `Submitted ${format(new Date(r.created_at), "MMM d, yyyy")}`}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
