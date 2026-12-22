-- Allow the same reviewed article workflow to publish Case Drops and Practice Lab resources.
ALTER TABLE public.articles
  DROP CONSTRAINT IF EXISTS articles_section_check;

ALTER TABLE public.articles
  ADD CONSTRAINT articles_section_check
  CHECK (
    section = ANY (
      ARRAY[
        'journal',
        'case-files',
        'world-affairs',
        'know-your-rights',
        'juris-guide',
        'case-drops',
        'practice-lab'
      ]::text[]
    )
  );
