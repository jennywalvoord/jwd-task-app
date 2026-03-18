-- ============================================================
-- JWD Task App – Core Schema
-- ============================================================

-- Custom types for clarity and constraint
CREATE TYPE app_role AS ENUM ('admin', 'client_user');
CREATE TYPE client_status AS ENUM ('active', 'inactive', 'archived');
CREATE TYPE request_priority AS ENUM ('low', 'medium', 'high', 'urgent');
CREATE TYPE request_link_type AS ENUM (
  'google_drive_folder',
  'google_drive_file',
  'deliverable',
  'proof',
  'calendar_event',
  'external_reference'
);

-- Request status: centralized for easy change
CREATE TABLE request_status (
  code TEXT PRIMARY KEY,
  label TEXT NOT NULL,
  sort_order INT NOT NULL DEFAULT 0
);

INSERT INTO request_status (code, label, sort_order) VALUES
  ('new', 'New', 1),
  ('needs_review', 'Needs Review', 2),
  ('scheduled', 'Scheduled', 3),
  ('in_progress', 'In Progress', 4),
  ('waiting_on_client', 'Waiting on Client', 5),
  ('delivered', 'Delivered', 6),
  ('complete', 'Complete', 7),
  ('on_hold', 'On Hold', 8);

-- Request types (e.g. design request, flyer edit)
CREATE TABLE request_types (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Clients
CREATE TABLE clients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  status client_status NOT NULL DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Profiles: extends Supabase auth.users (id = auth.uid())
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT,
  role app_role NOT NULL,
  client_id UUID REFERENCES clients(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT admin_has_no_client CHECK (
    (role = 'admin' AND client_id IS NULL) OR
    (role = 'client_user')  -- client_id may be NULL until admin assigns
  )
);

-- Raw Tally submissions (created before requests so requests can reference it)
CREATE TABLE raw_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source TEXT NOT NULL DEFAULT 'tally',
  payload JSONB NOT NULL,
  processed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Requests
CREATE TABLE requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  created_by_user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  request_type_id UUID REFERENCES request_types(id) ON DELETE SET NULL,
  description TEXT,
  desired_due_date DATE,
  internal_due_date DATE,
  priority request_priority NOT NULL DEFAULT 'medium',
  status TEXT NOT NULL DEFAULT 'new' REFERENCES request_status(code),
  billable_flag BOOLEAN NOT NULL DEFAULT true,
  toggl_reference TEXT,
  calendar_event_url TEXT,
  final_deliverable_url TEXT,
  admin_internal_notes TEXT,
  submitted_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  source TEXT DEFAULT 'tally',  -- 'tally' | 'native' for future
  raw_submission_id UUID REFERENCES raw_submissions(id) ON DELETE SET NULL
);

CREATE INDEX idx_requests_client_id ON requests(client_id);
CREATE INDEX idx_requests_status ON requests(status);
CREATE INDEX idx_requests_created_at ON requests(created_at DESC);
CREATE INDEX idx_requests_internal_due_date ON requests(internal_due_date);

-- Request comments (client-visible vs internal)
CREATE TABLE request_comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id UUID NOT NULL REFERENCES requests(id) ON DELETE CASCADE,
  author_user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  is_internal BOOLEAN NOT NULL DEFAULT false,
  comment_body TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_request_comments_request_id ON request_comments(request_id);

-- Request status history
CREATE TABLE request_status_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id UUID NOT NULL REFERENCES requests(id) ON DELETE CASCADE,
  old_status TEXT REFERENCES request_status(code),
  new_status TEXT NOT NULL REFERENCES request_status(code),
  changed_by_user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_request_status_history_request_id ON request_status_history(request_id);

-- Request links (Drive, deliverable, calendar, etc.)
CREATE TABLE request_links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id UUID NOT NULL REFERENCES requests(id) ON DELETE CASCADE,
  link_type request_link_type NOT NULL,
  label TEXT,
  url TEXT NOT NULL,
  created_by_user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_request_links_request_id ON request_links(request_id);

-- Add request_id to raw_submissions (after requests exists)
ALTER TABLE raw_submissions
  ADD COLUMN request_id UUID REFERENCES requests(id) ON DELETE SET NULL;

-- Notifications (for future email/UI)
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  request_id UUID REFERENCES requests(id) ON DELETE SET NULL,
  kind TEXT NOT NULL,
  title TEXT,
  body TEXT,
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_notifications_user_id ON notifications(user_id);

-- Integrations (optional: store OAuth tokens etc. later)
CREATE TABLE integrations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  kind TEXT NOT NULL,
  config JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Calendar events reference (optional: store event id/url per request is on requests.calendar_event_url)
-- This table can store multiple events per request if needed later
CREATE TABLE calendar_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id UUID NOT NULL REFERENCES requests(id) ON DELETE CASCADE,
  external_id TEXT,
  url TEXT,
  summary TEXT,
  start_at TIMESTAMPTZ,
  end_at TIMESTAMPTZ,
  created_by_user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_calendar_events_request_id ON calendar_events(request_id);

-- Updated_at trigger helper
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER clients_updated_at
  BEFORE UPDATE ON clients FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER profiles_updated_at
  BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER requests_updated_at
  BEFORE UPDATE ON requests FOR EACH ROW EXECUTE FUNCTION set_updated_at();
