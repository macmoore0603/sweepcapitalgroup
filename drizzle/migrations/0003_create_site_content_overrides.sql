CREATE TABLE public.site_content_overrides (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  page text NOT NULL,
  section_id text NOT NULL,
  text text NOT NULL,
  updated_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  unique (page, section_id)
);

GRANT SELECT ON public.site_content_overrides TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.site_content_overrides TO authenticated;
GRANT ALL ON public.site_content_overrides TO service_role;

ALTER TABLE public.site_content_overrides ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read site content overrides"
ON public.site_content_overrides FOR SELECT TO anon, authenticated
USING (true);

CREATE POLICY "Admins can insert site content overrides"
ON public.site_content_overrides FOR INSERT TO authenticated
WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin')));

CREATE POLICY "Admins can update site content overrides"
ON public.site_content_overrides FOR UPDATE TO authenticated
USING ((SELECT public.has_role((SELECT auth.uid()), 'admin')))
WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin')));

CREATE POLICY "Admins can delete site content overrides"
ON public.site_content_overrides FOR DELETE TO authenticated
USING ((SELECT public.has_role((SELECT auth.uid()), 'admin')));