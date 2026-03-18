import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { LogoutButton } from "./logout-button";

export async function ClientNav() {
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
      <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-4">
        <nav className="flex items-center gap-6">
          <Link href="/dashboard" className="font-medium text-foreground hover:text-primary">
            Dashboard
          </Link>
          <Link href="/requests" className="text-muted-foreground hover:text-foreground">
            My requests
          </Link>
          <Link href="/submit" className="text-muted-foreground hover:text-foreground">
            Submit request
          </Link>
        </nav>
        <div className="flex items-center gap-4">
          <span className="text-sm text-muted-foreground">
            {profile?.full_name || user.email}
          </span>
          <LogoutButton />
        </div>
      </div>
    </header>
  );
}
