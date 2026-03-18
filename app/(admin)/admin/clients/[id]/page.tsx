import { notFound } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getStatusLabel } from "@/lib/constants/statuses";
import { format } from "date-fns";

export default async function AdminClientDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: client } = await supabase
    .from("clients")
    .select("*")
    .eq("id", id)
    .single();
  if (!client) notFound();

  const { data: users } = await supabase
    .from("profiles")
    .select("id, email, full_name, role")
    .eq("client_id", id);
  const { data: requests } = await supabase
    .from("requests")
    .select("id, title, status, created_at")
    .eq("client_id", id)
    .order("created_at", { ascending: false })
    .limit(20);

  return (
    <div className="space-y-8">
      <div>
        <Link href="/admin/clients" className="text-sm text-primary hover:underline">
          ← Back to clients
        </Link>
        <h1 className="mt-2 text-2xl font-semibold text-foreground">{client.name}</h1>
        <p className="mt-1 text-muted-foreground">Status: {client.status}</p>
      </div>

      <div className="card p-6">
        <h2 className="text-sm font-medium text-muted-foreground">Users</h2>
        {!users?.length ? (
          <p className="mt-2 text-sm text-muted-foreground">No users assigned to this client.</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {users.map((u) => (
              <li key={u.id} className="text-sm">
                {u.full_name || u.email} · {u.email}
              </li>
            ))}
          </ul>
        )}
        <p className="mt-4 text-xs text-muted-foreground">
          Assign users to this client by updating their profile in Supabase Dashboard (Auth → Users) or via a future admin UI.
        </p>
      </div>

      <div>
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-medium">Recent requests</h2>
          <Link href={`/admin/requests?client=${id}`} className="text-sm text-primary hover:underline">
            View all
          </Link>
        </div>
        <div className="card mt-3 overflow-hidden">
          {!requests?.length ? (
            <div className="p-8 text-center text-muted-foreground">No requests.</div>
          ) : (
            <ul className="divide-y divide-border">
              {requests.map((r) => (
                <li key={r.id}>
                  <Link
                    href={`/admin/requests/${r.id}`}
                    className="block px-4 py-3 hover:bg-muted/50"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <span className="font-medium text-foreground">{r.title}</span>
                      <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">
                        {getStatusLabel(r.status)}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {format(new Date(r.created_at), "MMM d, yyyy")}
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
