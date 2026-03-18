-- ============================================================
-- JWD Task App – Row Level Security
-- ============================================================

CREATE OR REPLACE FUNCTION public.user_profile()
RETURNS TABLE (user_id UUID, user_role app_role, user_client_id UUID) AS $$
  SELECT p.id, p.role, p.client_id
  FROM profiles p
  WHERE p.id = auth.uid();
$$ LANGUAGE sql STABLE SECURITY DEFINER;

-- Enable RLS on all relevant tables
ALTER TABLE request_status ENABLE ROW LEVEL SECURITY;
ALTER TABLE request_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE request_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE request_status_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE request_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE raw_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE integrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE calendar_events ENABLE ROW LEVEL SECURITY;

-- request_status: read-only for all authenticated
CREATE POLICY "request_status_select" ON request_status
  FOR SELECT TO authenticated USING (true);

-- request_types: read-only for all authenticated
CREATE POLICY "request_types_select" ON request_types
  FOR SELECT TO authenticated USING (true);

-- Admin can manage request types
CREATE POLICY "request_types_admin_all" ON request_types
  FOR ALL TO authenticated
  USING ((SELECT user_role FROM public.user_profile() WHERE user_id = auth.uid()) = 'admin')
  WITH CHECK ((SELECT user_role FROM public.user_profile() WHERE user_id = auth.uid()) = 'admin');

-- clients: admin sees all; client_user sees only their client
CREATE POLICY "clients_admin_all" ON clients
  FOR ALL TO authenticated
  USING ((SELECT user_role FROM public.user_profile() WHERE user_id = auth.uid()) = 'admin')
  WITH CHECK ((SELECT user_role FROM public.user_profile() WHERE user_id = auth.uid()) = 'admin');

CREATE POLICY "clients_client_select_own" ON clients
  FOR SELECT TO authenticated
  USING (
    id = (SELECT user_client_id FROM public.user_profile() WHERE user_id = auth.uid())
  );

-- profiles: users can read own profile; admin can read/update all
CREATE POLICY "profiles_select_own" ON profiles
  FOR SELECT TO authenticated
  USING (id = auth.uid());

CREATE POLICY "profiles_admin_all" ON profiles
  FOR ALL TO authenticated
  USING ((SELECT user_role FROM public.user_profile() WHERE user_id = auth.uid()) = 'admin')
  WITH CHECK ((SELECT user_role FROM public.user_profile() WHERE user_id = auth.uid()) = 'admin');

-- requests: admin all; client_user only own client's requests, and no internal notes in select
-- We expose admin_internal_notes only to admin via a view or app-level: RLS prevents client from reading row if we don't expose that column.
-- Supabase returns full row on select, so we need client to only see rows where client_id = their client, and app must not display admin_internal_notes to client.
-- So: client_user can SELECT requests where client_id = their client_id. Admin can do everything.
CREATE POLICY "requests_admin_all" ON requests
  FOR ALL TO authenticated
  USING ((SELECT user_role FROM public.user_profile() WHERE user_id = auth.uid()) = 'admin')
  WITH CHECK ((SELECT user_role FROM public.user_profile() WHERE user_id = auth.uid()) = 'admin');

CREATE POLICY "requests_client_select" ON requests
  FOR SELECT TO authenticated
  USING (
    client_id = (SELECT user_client_id FROM public.user_profile() WHERE user_id = auth.uid())
  );

-- Client users have no INSERT/UPDATE/DELETE policies, so they cannot modify requests.
-- Webhook uses service_role (RLS bypass) to create requests.

-- request_comments: admin sees all; client sees only non-internal comments on their client's requests
CREATE POLICY "request_comments_admin_all" ON request_comments
  FOR ALL TO authenticated
  USING ((SELECT user_role FROM public.user_profile() WHERE user_id = auth.uid()) = 'admin')
  WITH CHECK ((SELECT user_role FROM public.user_profile() WHERE user_id = auth.uid()) = 'admin');

CREATE POLICY "request_comments_client_select_visible" ON request_comments
  FOR SELECT TO authenticated
  USING (
    is_internal = false
    AND EXISTS (
      SELECT 1 FROM requests r
      WHERE r.id = request_comments.request_id
        AND r.client_id = (SELECT user_client_id FROM public.user_profile() WHERE user_id = auth.uid())
    )
  );

-- Client can insert only non-internal comments on their client's requests
CREATE POLICY "request_comments_client_insert" ON request_comments
  FOR INSERT TO authenticated
  WITH CHECK (
    is_internal = false
    AND author_user_id = auth.uid()
    AND EXISTS (
      SELECT 1 FROM requests r
      WHERE r.id = request_comments.request_id
        AND r.client_id = (SELECT user_client_id FROM public.user_profile() WHERE user_id = auth.uid())
    )
  );

-- request_status_history: admin all; client sees only for their client's requests
CREATE POLICY "request_status_history_admin_all" ON request_status_history
  FOR ALL TO authenticated
  USING ((SELECT user_role FROM public.user_profile() WHERE user_id = auth.uid()) = 'admin')
  WITH CHECK ((SELECT user_role FROM public.user_profile() WHERE user_id = auth.uid()) = 'admin');

CREATE POLICY "request_status_history_client_select" ON request_status_history
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM requests r
      WHERE r.id = request_status_history.request_id
        AND r.client_id = (SELECT user_client_id FROM public.user_profile() WHERE user_id = auth.uid())
    )
  );

-- request_links: admin all; client select only for their client's requests
CREATE POLICY "request_links_admin_all" ON request_links
  FOR ALL TO authenticated
  USING ((SELECT user_role FROM public.user_profile() WHERE user_id = auth.uid()) = 'admin')
  WITH CHECK ((SELECT user_role FROM public.user_profile() WHERE user_id = auth.uid()) = 'admin');

CREATE POLICY "request_links_client_select" ON request_links
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM requests r
      WHERE r.id = request_links.request_id
        AND r.client_id = (SELECT user_client_id FROM public.user_profile() WHERE user_id = auth.uid())
    )
  );

-- raw_submissions: admin only (for debugging)
CREATE POLICY "raw_submissions_admin_all" ON raw_submissions
  FOR ALL TO authenticated
  USING ((SELECT user_role FROM public.user_profile() WHERE user_id = auth.uid()) = 'admin')
  WITH CHECK ((SELECT user_role FROM public.user_profile() WHERE user_id = auth.uid()) = 'admin');

-- notifications: user sees own only
CREATE POLICY "notifications_own" ON notifications
  FOR ALL TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- integrations: admin only
CREATE POLICY "integrations_admin_all" ON integrations
  FOR ALL TO authenticated
  USING ((SELECT user_role FROM public.user_profile() WHERE user_id = auth.uid()) = 'admin')
  WITH CHECK ((SELECT user_role FROM public.user_profile() WHERE user_id = auth.uid()) = 'admin');

-- calendar_events: admin all; client select for their requests
CREATE POLICY "calendar_events_admin_all" ON calendar_events
  FOR ALL TO authenticated
  USING ((SELECT user_role FROM public.user_profile() WHERE user_id = auth.uid()) = 'admin')
  WITH CHECK ((SELECT user_role FROM public.user_profile() WHERE user_id = auth.uid()) = 'admin');

CREATE POLICY "calendar_events_client_select" ON calendar_events
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM requests r
      WHERE r.id = calendar_events.request_id
        AND r.client_id = (SELECT user_client_id FROM public.user_profile() WHERE user_id = auth.uid())
    )
  );
