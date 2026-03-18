import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { LogoutButton } from "@/components/shared/logout-button";

export default async function UnassignedPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, client_id")
    .eq("id", user.id)
    .single();

  // Admins or users with client_id shouldn't land here
  if (profile?.role === "admin") redirect("/admin/dashboard");
  if (profile?.client_id) redirect("/dashboard");

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-muted/30 px-4">
      <div className="card w-full max-w-md p-8 text-center">
        <h1 className="text-xl font-semibold text-foreground">Account not yet assigned</h1>
        <p className="mt-3 text-muted-foreground">
          Your account has not been assigned to a client yet. Please contact your administrator to complete your setup.
        </p>
        <div className="mt-6">
          <LogoutButton />
        </div>
      </div>
    </div>
  );
}
