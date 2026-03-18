import { createClient } from "@/lib/supabase/server";
import { requireClientUser } from "@/lib/auth/guards";

export default async function SubmitRequestPage() {
  const { profile } = await requireClientUser();
  const supabase = await createClient();

  // Per-client form URL from Supabase, fallback to env, then Tally homepage
  let tallyFormUrl = process.env.NEXT_PUBLIC_TALLY_REQUEST_FORM_URL || "https://tally.so";
  if (profile.client_id) {
    const { data: client } = await supabase
      .from("clients")
      .select("tally_form_url")
      .eq("id", profile.client_id)
      .single();
    if (client?.tally_form_url) tallyFormUrl = client.tally_form_url;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Submit a request</h1>
        <p className="mt-1 text-muted-foreground">
          Use the form below to submit a new request. You’ll be able to track it from your dashboard.
        </p>
      </div>
      <div className="card p-8 text-center">
        <p className="text-muted-foreground">
          Request intake is handled through our form. Click the button below to open the form.
        </p>
        <a
          href={tallyFormUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-primary mt-6 inline-block"
        >
          Open request form
        </a>
      </div>
    </div>
  );
}
