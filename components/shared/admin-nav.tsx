import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { LogoutButton } from "./logout-button";

export async function AdminNav() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name")
    .eq("id", user.id)
    .single();

  return (
    <header className="border-b border-border bg-background">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <nav className="flex items-center gap-6">
          <Link href="/admin/dashboard" className="font-medium text-foreground hover:text-primary">
            Dashboard
          </Link>
          <Link href="/admin/requests" className="text-muted-foreground hover:text-foreground">
            Requests
          </Link>
          <Link href="/admin/clients" className="text-muted-foreground hover:text-foreground">
            Clients
          </Link>
          <Link href="/admin/request-types" className="text-muted-foreground hover:text-foreground">
            Request types
          </Link>
        </nav>
        <div className="flex items-center gap-4">
          <span className="text-sm text-muted-foreground">Admin · {profile?.full_name || user.email}</span>
          <LogoutButton />
        </div>
      </div>
    </header>
  );
}
