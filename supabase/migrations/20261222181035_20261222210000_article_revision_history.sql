-- Preserve immutable snapshots whenever the editorial content version changes.
CREATE TABLE IF NOT EXISTS public.article_revisions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  article_id uuid NOT NULL REFERENCES public.articles(id) ON DELETE CASCADE,
  content_version integer NOT NULL CHECK (content_version > 0),
  title text NOT NULL,
  slug text NOT NULL,
  summary text,
  body text NOT NULL,
  sources jsonb NOT NULL DEFAULT '[]'::jsonb,
  jurisdiction text NOT NULL,
  last_checked_at date,
  section text NOT NULL,
  status text NOT NULL,
  published_at timestamptz,
  author_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  edited_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (article_id, content_version)
);

COMMENT ON TABLE public.article_revisions IS
  'Private immutable snapshots of previous article versions. Accessible only to Clarion editors and founders.';
CREATE INDEX IF NOT EXISTS article_revisions_article_created_idx
  ON public.article_revisions (article_id, created_at DESC);

ALTER TABLE public.article_revisions ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.article_revisions FROM anon, authenticated;
GRANT SELECT ON TABLE public.article_revisions TO authenticated;

DROP POLICY IF EXISTS "Editors and founders read article revisions" ON public.article_revisions;
CREATE POLICY "Editors and founders read article revisions"
  ON public.article_revisions
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = (SELECT auth.uid())
        AND p.role IN ('founder', 'editor')
    )
  );

CREATE OR REPLACE FUNCTION public.capture_article_revision()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
BEGIN
  IF new.content_version IS DISTINCT FROM old.content_version THEN
    INSERT INTO public.article_revisions (
      article_id,
      content_version,
      title,
      slug,
      summary,
      body,
      sources,
      jurisdiction,
      last_checked_at,
      section,
      status,
      published_at,
      author_id,
      edited_by
    )
    VALUES (
      old.id,
      old.content_version,
      old.title,
      old.slug,
      old.summary,
      old.body,
      old.sources,
      old.jurisdiction,
      old.last_checked_at,
      old.section,
      old.status,
      old.published_at,
      old.author_id,
      (SELECT auth.uid())
    )
    ON CONFLICT (article_id, content_version) DO NOTHING;
  END IF;

  RETURN new;
END;
$function$;

REVOKE ALL ON FUNCTION public.capture_article_revision() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_capture_article_revision ON public.articles;
CREATE TRIGGER trg_capture_article_revision
  AFTER UPDATE ON public.articles
  FOR EACH ROW
  EXECUTE FUNCTION public.capture_article_revision();
