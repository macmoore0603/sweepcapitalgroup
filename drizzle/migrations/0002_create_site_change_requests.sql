CREATE TABLE public.site_change_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  page text NOT NULL,
  section text,
  current_text text,
  proposed_text text NOT NULL,
  reason text,
  source text NOT NULL DEFAULT 'mcp',
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  requested_by uuid,
  reviewed_by uuid,
  reviewed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.site_change_requests TO authenticated;
GRANT ALL ON public.site_change_requests TO service_role;

ALTER TABLE public.site_change_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can select site change requests"
ON public.site_change_requests FOR SELECT TO authenticated
USING ((SELECT public.has_role((SELECT auth.uid()), 'admin')));

CREATE POLICY "Admins can insert site change requests"
ON public.site_change_requests FOR INSERT TO authenticated
WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin')));

CREATE POLICY "Admins can update site change requests"
ON public.site_change_requests FOR UPDATE TO authenticated
USING ((SELECT public.has_role((SELECT auth.uid()), 'admin')))
WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin')));

CREATE POLICY "Admins can delete site change requests"
ON public.site_change_requests FOR DELETE TO authenticated
USING ((SELECT public.has_role((SELECT auth.uid()), 'admin')));

CREATE INDEX site_change_requests_status_idx ON public.site_change_requests (status, created_at);