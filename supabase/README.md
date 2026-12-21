# Supabase notes

Project: Clarion Project  
Project ref: `lggfmfgjkbetjvmyajke`

The live Supabase project contains the Clarion schema, private Library bucket, account-owned learning progress, community workspace and the three-founder publication gate. No sample Moot Court problem remains in the live database, and the initial seed migration has been updated so fresh installations do not insert a sample case.

## Tables

- `profiles` — member profiles and trusted roles
- `articles` — Journal, Case Files, World Affairs, rights and guide content
- `submissions` — member work awaiting editorial review
- `publication_approvals` — founder approvals tied to article versions
- `forum_posts` — member discussions
- `moot_cases` — founder/editor-managed educational problems; currently empty
- `moot_case_approvals` — unanimous three-founder approvals tied to Moot Court versions
- `moot_submissions` — member arguments and memorials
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

Article records in review or published must include at least one validated HTTP/HTTPS source, a jurisdiction and a source-check date. The publication trigger blocks publishing unless exactly three founder profiles exist and all three have approved the exact current article version. Editing the article content, author, jurisdiction, source links or source-check date increments its version and invalidates earlier approvals. The database owns the version number and publication timestamp; clients cannot reset them to reuse old approvals. No Auth users are registered yet, so this gate intentionally prevents publication until founder onboarding is complete.

## Security and storage

- RLS is enabled on all public application tables.
- Browser-facing roles do not have TRUNCATE, TRIGGER or REFERENCES privileges on public tables.
- The Library bucket is private; access uses short-lived signed URLs.
- File extension, MIME metadata and size checks are present, but actual file-byte validation and malware scanning are not. Treat uploads as untrusted until server-side scanning is added.
- Never expose the service-role or secret key in the Vite client.

## Applied migration history

See `supabase/migrations/` for the versioned SQL files. The latest live versions are `20261221171427`, `20261221171500`, `20261221171506` `20261221172053` `20261221172407` and `20261221172603`.

## Environment

Use `.env.example` as the template. Only the project URL and publishable key are intended for the Vite client.
