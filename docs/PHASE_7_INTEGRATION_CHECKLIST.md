# Phase 7: Integration checklist

This phase starts by reconnecting the existing database-backed pages to their intended routes.

## Completed in this branch

- Moot Court now reaches the database-backed page in `src/App.jsx`, where published case problems can be loaded and signed-in members can submit memorials.
- Discussion Forum now reaches the database-backed page, where visible posts can be read and signed-in members can submit posts.
- The offline-first modules remain available for Case Drops, The Juris Guide, Know Your Rights and private Contributor Portfolio drafts.

## Required verification before release

1. Run `npm install` and `npm run build`.
2. With Supabase configured, test sign-up, email confirmation, sign-in and sign-out.
3. Confirm a signed-out visitor can read published Moot Court cases and visible forum posts.
4. Confirm a signed-out visitor is prompted to sign in before submitting.
5. Confirm a member can submit a Moot Court memorial and a forum post, then verify the records and moderation status in Supabase.
6. Confirm a member cannot read another member's private submissions unless the intended RLS policy allows it.
7. Test the mobile navigation, empty states, loading states and database error states.

## Important blockers

- The three-founder publication-gate migration is not confirmed as applied to the live Supabase project. Do not enable publication until the migration and its security assumptions have been reviewed and tested.
- Founder accounts must be promoted through a trusted administrative process. Signup metadata and GitHub collaborator status must never grant founder privileges.
- The Forum currently needs a moderation workflow before it is opened as a shared community space.
- Case Drops and Contributor Portfolios remain local-browser previews. They are not shared or synchronised.
- The current preview should not be described as production-ready until build, RLS and end-to-end checks pass.

## Security boundaries

- Keep only the publishable Supabase key in browser configuration.
- Never expose a service-role or secret key in frontend code.
- Keep RLS enabled for all exposed tables and verify each policy against the intended ownership and founder permissions.
- Do not publish personal legal questions or confidential information in student activities.
