# Supabase notes

Project: Clarion Project  
Project ref: `lggfmfgjkbetjvmyajke`

The live Supabase project has the initial Clarion schema and a starter fictional Moot Court problem. The corresponding SQL is versioned under `supabase/migrations/` using the migration versions returned by Supabase.

## Tables

- `profiles` — member profiles and trusted role
- `articles` — public journal, case, affairs, rights and guide content
- `submissions` — member work awaiting editorial review
- `publication_approvals` — founder approval records
- `forum_posts` — member discussion threads
- `moot_cases` — educational moot problems
- `moot_submissions` — member arguments and memorials
- `contact_messages` — public enquiries

## Roles and access

New accounts receive the `member` role. Promote the three founders only after their accounts are created and verified. Role assignment must be performed through a trusted administrative path, never through signup metadata or the browser.

Public visitors can read published articles, visible discussions and published moot problems. Authenticated members can submit work and participate. RLS is enabled on every application table.

The unanimous three-founder publication approval process is represented by the approvals table, but an automatic publish gate and founder review dashboard remain follow-up work.

## Environment

Use `.env.example` as the template. Only the project URL and publishable key are intended for the Vite client. Never expose a service-role or secret key.
