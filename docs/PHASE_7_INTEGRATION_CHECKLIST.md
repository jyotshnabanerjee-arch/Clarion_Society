# Phase 7: Integration checklist

This phase starts by reconnecting the existing database-backed pages to their intended routes.

## Completed in this branch

- Moot Court now reaches the database-backed page in `src/App.jsx`, where published case problems can be loaded and signed-in members can submit memorials.
- Discussion Forum now reaches the database-backed page, where visible posts can be read and signed-in members can submit posts.
- Case Drops notes and Contributor Portfolio drafts now sync to `public.learning_progress` for signed-in members; signed-out drafts remain local to the browser.
- Supabase creates a `member` profile after signup and backfills existing Auth users without granting elevated roles.
- New forum posts are forced into `hidden` status by RLS until an editor or founder moderates them.
- The live Supabase project has the three-founder publication gates applied for articles, Moot Court and Library resources.
- Case Drops and Practice Lab content now use the article composer and the same three-founder gate; the section-constraint migration must be applied before release.
- The release candidate adds a manual per-founder file-review attestation for the exact Library version; its migration must be applied before that UI is deployed.

## Required verification before release

1. Run `npm install` and `npm run build`.
2. Configure the Supabase Auth site URL and redirect allow-list for the Pages URL, then test sign-up, email confirmation, sign-in, password reset and sign-out.
3. Confirm a signed-out visitor can read published Moot Court cases and visible forum posts.
4. Confirm a signed-out visitor is prompted to sign in before submitting.
5. Confirm a member can submit a Moot Court memorial, a forum post enters `hidden`, and an editor/founder can approve it by changing its status to `visible`.
6. Sign in, save Case Drops notes and a portfolio draft, then sign out/in and verify they load from `learning_progress`.
7. Confirm a member cannot read another member's private progress or submissions.
9. Test the mobile navigation, empty states, loading states and database error states.

## Important blockers

- The live project currently has no Auth users, so founder/member runtime tests are still outstanding.
- Founder accounts must be promoted through a trusted administrative process. Signup metadata and GitHub collaborator status must never grant founder privileges.
- The Forum moderation queue, reports and submission review are available in the Administration workspace; project applications, announcements and the contact inbox are founder-only.
- Case Drops and Contributor Portfolios sync only when a member is signed in and explicitly saves. Unsigned drafts remain local; this is not yet a full automatic offline-sync queue.
- The current preview should not be described as production-ready until build, RLS and end-to-end checks pass.
- GitHub Pages must be enabled manually with Source set to GitHub Actions. The workflow cannot create the Pages site using the default `GITHUB_TOKEN`.
- Add the Supabase URL and publishable key as GitHub Actions repository variables before the preview build; only the publishable key belongs in browser configuration.
- Library uploads remain private until the current file version has three founder approvals and three manual file-review attestations. This does not replace antivirus scanning; do not upload untrusted files.

## Security boundaries

- Keep only the publishable Supabase key in browser configuration.
- Never expose a service-role or secret key in frontend code.
- Keep RLS enabled for all exposed tables and verify each policy against the intended ownership and founder permissions.
- Do not publish personal legal questions or confidential information in student activities.
