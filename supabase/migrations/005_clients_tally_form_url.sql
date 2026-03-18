-- Add per-client Tally form URL (optional; falls back to NEXT_PUBLIC_TALLY_REQUEST_FORM_URL env)
ALTER TABLE clients ADD COLUMN IF NOT EXISTS tally_form_url TEXT;
