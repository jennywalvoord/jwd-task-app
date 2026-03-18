import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getStatusLabel } from "@/lib/constants/statuses";
import { format } from "date-fns";
import { AdminRequestFilters } from "@/components/admin/request-filters";

export default async function AdminRequestsPage({
  searchParams,
}: {
  searchParams: Promise<{
    client?: string;
    status?: string;
    type?: string;
    priority?: string;
    due?: string;
    q?: string;
  }>;
}) {
  const params = await searchParams;
  const supabase = await createClient();
  let query = supabase
    .from("requests")
    .select(`
      id,
      title,
      status,
      priority,
      internal_due_date,
      desired_due_date,
      created_at,
      client_id,
      clients(name),
      request_types(name, slug)
    `);
  if (params.client) query = query.eq("client_id", params.client);
  if (params.status) {
    if (params.status === "overdue") {
      const today = format(new Date(), "yyyy-MM-dd");
      query = query.lt("internal_due_date", today).not("status", "in", "('complete','delivered')");
    } else {
      query = query.eq("status", params.status);
    }
  }
  if (params.type) query = query.eq("request_type_id", params.type);
  if (params.priority) query = query.eq("priority", params.priority);
  if (params.due === "soon") {
    const today = format(new Date(), "yyyy-MM-dd");
    const nextWeek = format(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), "yyyy-MM-dd");
    query = query.gte("internal_due_date", today).lte("internal_due_date", nextWeek);
  }
  if (params.q) {
    query = query.or(`title.ilike.%${params.q}%,description.ilike.%${params.q}%`);
  }
  query = query.order("created_at", { ascending: false });
  const { data: requests } = await query;

  const { data: clients } = await supabase.from("clients").select("id, name").order("name");
  const { data: requestTypes } = await supabase.from("request_types").select("id, name").order("name");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Requests</h1>
        <p className="mt-1 text-muted-foreground">
          Filter, search, and manage all client requests.
        </p>
      </div>
      <AdminRequestFilters
        clients={clients ?? []}
        requestTypes={requestTypes ?? []}
        current={{ ...params }}
      />
      <div className="card overflow-hidden">
        {!requests?.length ? (
          <div className="p-8 text-center text-muted-foreground">No requests match your filters.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/30">
                  <th className="px-4 py-3 text-left font-medium">Title</th>
                  <th className="px-4 py-3 text-left font-medium">Client</th>
                  <th className="px-4 py-3 text-left font-medium">Type</th>
                  <th className="px-4 py-3 text-left font-medium">Status</th>
                  <th className="px-4 py-3 text-left font-medium">Priority</th>
                  <th className="px-4 py-3 text-left font-medium">Internal due</th>
                </tr>
              </thead>
              <tbody>
                {requests.map((r) => (
                  <tr key={r.id} className="border-b border-border last:border-0">
                    <td className="px-4 py-3">
                      <Link href={`/admin/requests/${r.id}`} className="font-medium text-primary hover:underline">
                        {r.title}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {(Array.isArray(r.clients) ? r.clients[0] : r.clients)?.name ?? "—"}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {(Array.isArray(r.request_types) ? r.request_types[0] : r.request_types)?.name ?? "—"}
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-full bg-muted px-2 py-0.5 text-muted-foreground">
                        {getStatusLabel(r.status)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{r.priority}</td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {r.internal_due_date
                        ? format(new Date(r.internal_due_date), "MMM d, yyyy")
                        : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
