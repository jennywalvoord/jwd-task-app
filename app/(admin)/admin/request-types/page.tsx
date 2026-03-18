import { createClient } from "@/lib/supabase/server";

export default async function AdminRequestTypesPage() {
  const supabase = await createClient();
  const { data: types } = await supabase
    .from("request_types")
    .select("id, name, slug, description")
    .order("name");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Request types</h1>
        <p className="mt-1 text-muted-foreground">
          Request types are seeded in the database. Edit via Supabase or add CRUD later.
        </p>
      </div>
      <div className="card overflow-hidden">
        {!types?.length ? (
          <div className="p-8 text-center text-muted-foreground">No request types. Run seed.</div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="px-4 py-3 text-left font-medium">Name</th>
                <th className="px-4 py-3 text-left font-medium">Slug</th>
                <th className="px-4 py-3 text-left font-medium">Description</th>
              </tr>
            </thead>
            <tbody>
              {types.map((t) => (
                <tr key={t.id} className="border-b border-border last:border-0">
                  <td className="px-4 py-3 font-medium">{t.name}</td>
                  <td className="px-4 py-3 text-muted-foreground">{t.slug}</td>
                  <td className="px-4 py-3 text-muted-foreground">{t.description ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
