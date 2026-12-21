# Supabase notes

Project: Clarion Project  
Project ref: `lggfmfgjkbetjvmyajke`

The initial schema has been provisioned in the connected Supabase project. The live database includes RLS-enabled tables for profiles, articles, submissions, publication approvals, forum posts, moot cases, moot submissions and contact messages.

**Migration tracking:** The initial schema was applied through the Supabase management connection. Before treating this repository as the long-term source of truth, capture/reconcile the live schema into timestamped migration files and verify migration history. Do not blindly replay schema creation against production.

## Roles

New accounts receive the `member` role. Promote the three founders only after their accounts are created and verified. Role assignment must be performed through a trusted administrative path, never through signup metadata or the browser.

## Environment

Use `.env.example` as the template. Only the project URL and publishable key are intended for the Vite client. Never expose a service-role or secret key.
