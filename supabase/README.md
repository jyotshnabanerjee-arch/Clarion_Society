# Supabase notes

Project: Clarion Project  
Project ref: `lggfmfgjkbetjvmyajke`

The live Supabase project contains the Clarion schema, private Library bucket, account-owned learning progress, community workspace and the three-founder publication gate. No sample Moot Court problem remains in the live database. The original seed migration is preserved as an immutable historical migration; a later cleanup migration removes its temporary record, so a complete fresh-install migration sequence also ends with an empty Moot Court catalogue.

## Visual identity

The current Clarion interface palette is Perfect Pear `#F3EEB6`, Avocado Cream `#D4DB74`, Green Jujube `#9ABF17`, Delltone `#84BF93`, Peppermint `#AED9C5` and Sparkling Frost `#DDECF1`. This is frontend-only and does not change database behaviour.

## Tables

- `profiles` — member profiles and trusted roles
- `articles` — Journal, Case Files, World Affairs, rights and guide content
- `submissions` — member work awaiting editorial review
- `publication_approvals` — founder approvals tied to article versions
- `forum_posts` — member discussions
- `moot_cases` — founder/editor-managed educational problems; currently empty
- `moot_case_approvals` — unanimous three-founder approvals tied to Moot Court versions
- `library_resource_approvals` — unanimous three-founder approvals tied to Library resource versions
- `moot_submissions` — member arguments and memorials; only published exercises accept submissions, and editors/founders can mark them reviewed
- `contact_messages` — public enquiries
- `learning_progress` — private account-owned learning drafts
- `member_cards` — opt-in member profile cards
- `community_projects` — project proposals and approved projects
- `project_applications` — member applications
- `announcements` — founder-managed updates
- `forum_reports` — moderation reports
- `library_resources` — Library metadata

## Roles and access

New accounts receive the `member` role. Promote the three founders only after their accounts are created and verified, using a trusted administrative path. Never use user-editable signup metadata or a browser role picker.

Public visitors can read published articles, visible discussions, opted-in public profiles, public announcements and published Library entries. Authenticated members can submit work and participate. New forum posts enter hidden moderation status. Community project proposals remain private until founders approve them.

Article records in review or published must include at least one validated HTTP/HTTPS source, a jurisdiction and a source-check date. The publication trigger blocks publishing unless exactly three founder profiles exist and all three have approved the exact current article version. Moot Court exercises and Library resources have equivalent three-founder gates. Editing content or source metadata increments the relevant version and invalidates earlier approvals. Article author IDs, file ownership, storage paths, file metadata, version numbers and publication timestamps are server-controlled. The database owns the version number and publication timestamp; clients cannot reset them to reuse old approvals. Three Auth users are currently registered and email-confirmed; all three have founder-role profiles. The gate still requires all three founders to approve the exact current version before publication.

## Security and storage

- RLS is enabled on all public application tables.
- Browser-facing roles do not have TRUNCATE, TRIGGER or REFERENCES privileges on public tables.
- The Library bucket is private; access uses short-lived signed URLs.
- Library uploads use an authenticated Edge Function to verify the caller, validate PDF/DOC/DOCX/TXT container signatures and enforce the 20 MB limit before private Storage upload. DOCX validation checks the ZIP central directory and required Office entries; it is not malware scanning. Antivirus/malware scanning is not implemented; keep the manual review boundary and do not claim files are malware-free.
- Never expose the service-role or secret key in the Vite client.

## Edge Functions

- `contact-message` — public contact form endpoint, three submissions per keyed IP HMAC digest per hour, origin checks, honeypot and server-side length/email validation. Raw IP addresses are not stored; old digests expire after 30 days.
- `library-upload` — requires a valid signed-in editor/founder, checks actual PDF/DOC/DOCX/TXT signatures and uploads only private drafts.

The contact function intentionally has JWT verification disabled because it is a public form; it performs its own validation and uses the server-only service-role key. The Library upload function requires JWT verification, explicitly validates the caller's access token and checks the caller's editor/founder role. It then uses the server-only service-role key to write the file and draft metadata. Direct authenticated INSERT/UPDATE policies for the Library bucket and direct Library metadata INSERT are removed; the browser never receives the service-role key. Never place service-role keys in the frontend.

## Applied migration history

See `supabase/migrations/` for the versioned SQL files. The latest live versions include `20261221171427`, `20261221171500`, `20261221171506`, `20261221172053`, `20261221172407`, `20261221172603`, `20261221172736`, `20261221172815`, `20261221173001`, `20261221173033`, `20261221175407`, `20261221181015`, `20261221181228`, `20261221181325`, `20261222181025`, `20261222181030` and `20261222181035`.

## Environment

Use `.env.example` as the template. Only the project URL and publishable key are intended for the Vite client. The Vite build is configured for the GitHub Pages project path `/Clarion_Society/`. Verify the Supabase Auth Site URL is set to `https://jyotshnabanerjee-arch.github.io/Clarion_Society/` and confirm that exact URL plus `http://localhost:5173/**` are in the allowed redirect URLs. Sign-up and password recovery are already available in the website; the connector used for this audit cannot read or change the Auth URL-configuration settings, so this dashboard check remains manual. The organisation is on Supabase Free; leaked-password protection is reported disabled and requires a paid plan to enable. No upgrade is authorised or required for the current review build.


## Current database advisor notes

- All 18 public application tables currently have Row Level Security enabled.
- Supabase reports two unindexed foreign keys on `public.article_revisions` (`author_id` and `edited_by`). This is a performance advisory, not a current correctness blocker; add covering indexes through a tracked migration before the revision table grows.
- Unused-index advisories are expected on a new project with little production traffic. Do not remove those indexes solely because they are currently unused.
