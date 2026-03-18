import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import type { ProfileRow } from "@/lib/db/types";

export async function getProfile(): Promise<ProfileRow | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();
  return profile as ProfileRow | null;
}

export async function requireAuth(): Promise<{ user: { id: string }; profile: ProfileRow }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();
  if (!profile) redirect("/login");
  return { user: { id: user.id }, profile: profile as ProfileRow };
}

export async function requireAdmin() {
  const { profile } = await requireAuth();
  if (profile.role !== "admin") redirect("/");
  return { profile };
}

export async function requireClientUser() {
  const { profile } = await requireAuth();
  if (profile.role !== "client_user") redirect("/");
  if (!profile.client_id) redirect("/unassigned"); // unassigned client user — avoids redirect loop
  return { profile };
}
