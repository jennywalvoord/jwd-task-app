"use client";

import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

export function LogoutButton() {
  const router = useRouter();
  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.refresh();
    router.push("/login");
  }
  return (
    <button type="button" onClick={handleLogout} className="btn-ghost text-sm">
      Sign out
    </button>
  );
}
