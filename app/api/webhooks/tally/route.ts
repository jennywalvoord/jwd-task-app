import { NextResponse } from "next/server";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { parseTallyPayload, verifyTallyWebhookSecret } from "@/lib/integrations/tally/webhook";
import { getFieldValue } from "@/lib/integrations/tally/types";
import { mapTallyToNormalized } from "@/lib/requests/normalize";
import { notifyNewRequest } from "@/lib/integrations/email/notifications";

/**
 * Tally form submission webhook.
 * Configure in Tally: Form → Integrations → Webhooks → POST this URL.
 * Optional: add hidden field "client_id" with UUID of the client for this form.
 */
export async function POST(request: Request) {
  const rawBody = await request.text();
  console.log("🔥 WEBHOOK HIT");
  console.log("Headers:", Object.fromEntries(request.headers.entries()));
  console.log("Raw body:", rawBody);
  // if (!verifyTallyWebhookSecret(request, rawBody)) {
  //   return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  // }
  let payload: unknown;
  try {
    payload = rawBody ? JSON.parse(rawBody) : null;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const parsed = parseTallyPayload(payload);
  if (!parsed) {
    return NextResponse.json({ error: "Invalid or unsupported payload" }, { status: 400 });
  }

  const supabase = createServiceRoleClient();
  const { data: rawRow } = await supabase
    .from("raw_submissions")
    .insert({
      source: "tally",
      payload: parsed as unknown as Record<string, unknown>,
    })
    .select("id")
    .single();
  if (!rawRow) {
    return NextResponse.json({ error: "Failed to store raw submission" }, { status: 500 });
  }

  const fields = parsed.data.fields;
  const clientIdFromForm = getFieldValue(fields, "client_id");
  const clientId = clientIdFromForm || process.env.TALLY_DEFAULT_CLIENT_ID;
  if (!clientId) {
    return NextResponse.json(
      {
        error:
          "Missing client_id: add hidden field 'client_id' to Tally and set its default value to the client UUID, or set TALLY_DEFAULT_CLIENT_ID in env",
      },
      { status: 400 }
    );
  }

  const normalized = mapTallyToNormalized(fields, clientId, parsed.data.formId);

  const { data: client } = await supabase.from("clients").select("id").eq("id", clientId).single();
  if (!client) {
    return NextResponse.json(
      {
        error: `Client not found: ${clientId}. Add this client in Supabase (Table Editor → clients) before submitting requests.`,
      },
      { status: 400 }
    );
  }

  const requestTypeId = normalized.request_type_slug
    ? (await supabase.from("request_types").select("id").eq("slug", normalized.request_type_slug).limit(1).maybeSingle()).data?.id ?? null
    : null;

  const { data: requestRow, error: reqError } = await supabase
    .from("requests")
    .insert({
      client_id: normalized.client_id,
      created_by_user_id: null,
      title: normalized.title,
      request_type_id: requestTypeId,
      description: normalized.description,
      desired_due_date: normalized.desired_due_date,
      internal_due_date: normalized.desired_due_date,
      priority: normalized.priority,
      status: "new",
      billable_flag: true,
      submitted_at: new Date().toISOString(),
      source: "tally",
      raw_submission_id: rawRow.id,
    })
    .select("id")
    .single();

  if (reqError || !requestRow) {
    return NextResponse.json({ error: "Failed to create request", details: reqError }, { status: 500 });
  }

  await supabase
    .from("raw_submissions")
    .update({ processed_at: new Date().toISOString(), request_id: requestRow.id })
    .eq("id", rawRow.id);

  if (normalized.google_drive_url) {
    await supabase.from("request_links").insert({
      request_id: requestRow.id,
      link_type: "google_drive_file",
      label: "From submission",
      url: normalized.google_drive_url,
    });
  }

  for (const url of normalized.file_upload_urls ?? []) {
    await supabase.from("request_links").insert({
      request_id: requestRow.id,
      link_type: "external_reference",
      label: "File from submission",
      url,
    });
  }

  await notifyNewRequest(requestRow.id, normalized.title, normalized.client_id).catch(() => {});

  return NextResponse.json({ ok: true, requestId: requestRow.id });
}
