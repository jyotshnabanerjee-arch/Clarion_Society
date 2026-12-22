-- Keep uploaded Library files private until each founder has manually reviewed the exact version.
ALTER TABLE public.library_resource_approvals
  ADD COLUMN IF NOT EXISTS file_reviewed boolean NOT NULL DEFAULT false;

COMMENT ON COLUMN public.library_resource_approvals.file_reviewed IS
  'Founder attestation that the exact private file version was opened and manually reviewed. This is not an antivirus scan.';

GRANT SELECT (file_reviewed), INSERT (file_reviewed), UPDATE (file_reviewed)
  ON TABLE public.library_resource_approvals TO authenticated;

CREATE OR REPLACE FUNCTION public.validate_library_resource_approval()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
  current_version integer;
BEGIN
  IF new.founder_id IS DISTINCT FROM (SELECT auth.uid()) THEN
    RAISE EXCEPTION 'Founders can only record their own Library decision.';
  END IF;

  IF TG_OP = 'UPDATE' AND (
    new.resource_id IS DISTINCT FROM old.resource_id
    OR new.founder_id IS DISTINCT FROM old.founder_id
    OR new.resource_version IS DISTINCT FROM old.resource_version
  ) THEN
    RAISE EXCEPTION 'An approval cannot be transferred to another Library resource or version.';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = new.founder_id AND p.role = 'founder'
  ) THEN
    RAISE EXCEPTION 'Founder access is required to approve a Library resource.';
  END IF;

  SELECT r.content_version INTO current_version
  FROM public.library_resources r
  WHERE r.id = new.resource_id;

  IF current_version IS NULL OR new.resource_version <> current_version THEN
    RAISE EXCEPTION 'This Library resource has changed. Refresh before recording a decision.';
  END IF;

  IF new.decision = 'request_changes' THEN
    new.file_reviewed := false;
  ELSIF new.decision = 'approve' AND new.file_reviewed IS NOT TRUE THEN
    RAISE EXCEPTION 'Open and manually review the current Library file before approving it.';
  END IF;

  RETURN new;
END;
$function$;

CREATE OR REPLACE FUNCTION public.enforce_three_founder_library_gate()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
  founder_total integer;
  approval_total integer;
BEGIN
  IF TG_OP = 'INSERT' THEN
    new.content_version := 1;
    new.published_at := NULL;
    new.status := 'draft';
  ELSE
    new.content_version := old.content_version;
    new.published_at := old.published_at;

    IF new.title IS DISTINCT FROM old.title
      OR new.description IS DISTINCT FROM old.description
      OR new.category IS DISTINCT FROM old.category
      OR new.resource_type IS DISTINCT FROM old.resource_type
      OR new.jurisdiction IS DISTINCT FROM old.jurisdiction
      OR new.source_url IS DISTINCT FROM old.source_url
      OR new.file_name IS DISTINCT FROM old.file_name
      OR new.mime_type IS DISTINCT FROM old.mime_type
      OR new.file_size IS DISTINCT FROM old.file_size
      OR new.storage_path IS DISTINCT FROM old.storage_path
      OR new.created_by IS DISTINCT FROM old.created_by THEN
      new.content_version := old.content_version + 1;
      IF old.status = 'published' THEN
        new.status := 'draft';
      END IF;
      new.published_at := NULL;
    END IF;
  END IF;

  IF new.status <> 'published' THEN
    new.published_at := NULL;
  END IF;

  IF new.status = 'published' THEN
    IF (SELECT auth.uid()) IS NULL OR NOT EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = (SELECT auth.uid()) AND p.role = 'founder'
    ) THEN
      RAISE EXCEPTION 'Only a founder can publish a Library resource.';
    END IF;

    SELECT count(*) INTO founder_total
    FROM public.profiles p
    WHERE p.role = 'founder';

    SELECT count(DISTINCT a.founder_id) INTO approval_total
    FROM public.library_resource_approvals a
    JOIN public.profiles p ON p.id = a.founder_id
    WHERE a.resource_id = new.id
      AND a.resource_version = new.content_version
      AND a.decision = 'approve'
      AND a.file_reviewed IS TRUE
      AND p.role = 'founder';

    IF founder_total <> 3 OR approval_total <> 3 THEN
      RAISE EXCEPTION 'Library publication requires all three founders to approve and manually review the current file version. Founders: %, approvals: %.',
        founder_total, approval_total;
    END IF;

    IF new.published_at IS NULL THEN
      new.published_at := now();
    END IF;
  END IF;

  RETURN new;
END;
$function$;
