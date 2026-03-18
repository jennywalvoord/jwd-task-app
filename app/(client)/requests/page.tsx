import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { requireClientUser } from "@/lib/auth/guards";
import { getStatusLabel } from "@/lib/constants/statuses";
import { format } from "date-fns";
import { ClientRequestFilters } from "@/components/client-portal/request-filters";

export default async function ClientRequestsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; sort?: string }>;
}) {
  const { profile } = await requireClientUser();
  const params = await searchParams;
  const statusFilter = params.status ?? "";
  const sort = params.sort ?? "newest";
  const supabase = await createClient();
  let query = supabase
    .from("requests")
    .select("id, title, status, desired_due_date, created_at")
    .eq("client_id", profile.client_id!);
  if (statusFilter) {
    query = query.eq("status", statusFilter);
  }
  if (sort === "due") {
    query = query.order("desired_due_date", { ascending: true, nullsFirst: false });
  } else {
    query = query.order("created_at", { ascending: false });
  }
  const { data: requests } = await query;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">My requests</h1>
        <p className="mt-1 text-muted-foreground">
          View and track the status of your requests.
        </p>
      </div>
      <ClientRequestFilters currentStatus={statusFilter} currentSort={sort} />
      <div className="card overflow-hidden">
        {!requests?.length ? (
          <div className="p-8 text-center text-muted-foreground">
            No requests match your filters.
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
  );
}
