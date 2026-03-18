/**
 * Seed script for local/demo data.
 * Run: npx tsx supabase/seed.ts
 * Loads .env.local automatically. Requires NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.
 */
import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";

config({ path: ".env.local" });

const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !serviceKey) {
  console.error("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY");
  process.exit(1);
}

const supabase = createClient(url, serviceKey, { auth: { persistSession: false } });

async function seed() {
  console.log("Seeding clients...");
  const { data: existingClients } = await supabase.from("clients").select("id, name");
  const clientList = existingClients ?? [];
  if (clientList.length < 3) {
    for (const name of ["Acme Corp", "Beta Agency", "Gamma Studio"]) {
      if (clientList.some((c) => c.name === name)) continue;
      const { data: inserted } = await supabase.from("clients").insert({ name, status: "active" }).select("id, name").single();
      if (inserted) clientList.push(inserted);
    }
  }
  console.log("Clients:", clientList.map((c) => c.name).join(", "));

  const adminEmail = process.env.SEED_ADMIN_EMAIL || "admin@example.com";
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || "admin-secure-change-me";

  console.log("Creating admin user (if not exists)...");
  const { data: adminUser, error: eu } = await supabase.auth.admin.createUser({
    email: adminEmail,
    password: adminPassword,
    email_confirm: true,
  });
  if (eu) {
    if (eu.message?.includes("already been registered")) {
      console.log("Admin user already exists.");
    } else {
      console.error("Admin user error:", eu);
    }
  } else if (adminUser?.user) {
    console.log("Admin user created:", adminUser.user.email);
  }

  const { data: allProfiles } = await supabase.from("profiles").select("id, email, role");
  const adminProfile = allProfiles?.find((p) => p.email === adminEmail);
  if (adminProfile) {
    await supabase.from("profiles").update({ role: "admin", client_id: null }).eq("id", adminProfile.id);
    console.log("Admin profile updated.");
  }

  const client1Id = clientList.find((c) => c.name === "Acme Corp")?.id ?? clientList[0]?.id;
  const client2Id = clientList.find((c) => c.name === "Beta Agency")?.id ?? clientList[1]?.id;
  if (!client1Id) {
    console.error("No client id for requests");
    return;
  }

  const { data: types } = await supabase.from("request_types").select("id, slug").limit(5);
  const designTypeId = types?.find((t) => t.slug === "design-request")?.id ?? types?.[0]?.id;

  console.log("Seeding requests...");
  const { data: req1 } = await supabase
    .from("requests")
    .insert({
      client_id: client1Id,
      title: "Logo refresh for Q2 campaign",
      request_type_id: designTypeId,
      description: "Need updated logo for the new campaign. Prefer vector.",
      desired_due_date: "2025-04-01",
      internal_due_date: "2025-03-28",
      priority: "high",
      status: "in_progress",
      submitted_at: new Date().toISOString(),
    })
    .select("id")
    .single();
  const { data: req2 } = await supabase
    .from("requests")
    .insert({
      client_id: client1Id,
      title: "Social media graphics set",
      request_type_id: designTypeId,
      description: "5 social tiles for Instagram and LinkedIn.",
      desired_due_date: "2025-04-15",
      priority: "medium",
      status: "new",
      submitted_at: new Date().toISOString(),
    })
    .select("id")
    .single();
  const { data: req3 } = await supabase
    .from("requests")
    .insert({
      client_id: client2Id ?? client1Id,
      title: "Website hero section update",
      request_type_id: types?.find((t) => t.slug === "website-update")?.id ?? designTypeId,
      description: "New hero image and headline for homepage.",
      desired_due_date: "2025-03-20",
      internal_due_date: "2025-03-18",
      priority: "urgent",
      status: "waiting_on_client",
      submitted_at: new Date().toISOString(),
    })
    .select("id")
    .single();

  const requestIds = [req1?.id, req2?.id, req3?.id].filter(Boolean) as string[];
  if (adminProfile && requestIds[0]) {
    await supabase.from("request_status_history").insert({
      request_id: requestIds[0],
      old_status: "new",
      new_status: "in_progress",
      changed_by_user_id: adminProfile.id,
    });
    await supabase.from("request_comments").insert({
      request_id: requestIds[0],
      author_user_id: adminProfile.id,
      is_internal: false,
      comment_body: "Started on this — will send first draft by end of week.",
    });
    await supabase.from("request_comments").insert({
      request_id: requestIds[0],
      author_user_id: adminProfile.id,
      is_internal: true,
      comment_body: "Check Drive folder for assets.",
    });
    await supabase.from("request_links").insert({
      request_id: requestIds[0],
      link_type: "google_drive_folder",
      label: "Project assets",
      url: "https://drive.google.com/drive/",
      created_by_user_id: adminProfile.id,
    });
  }
  console.log("Seed done. Request count:", requestIds.length);
  console.log("Admin login:", adminEmail, "/", adminPassword);
}

seed().catch(console.error);
