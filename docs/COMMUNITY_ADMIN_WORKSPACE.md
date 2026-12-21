# Community and Administration Workspace

This branch adds a member-facing Community hub and a role-gated administration workspace.

## Member-facing features
- Opt-in member cards and selected-work portfolios. Profiles are private by default; only a display name, short introduction, interests and up to ten selected work summaries are published when a member explicitly chooses public visibility.
- Community project proposals. New proposals start as proposed and remain private to their author and founders until approved.
- Project applications. Members can apply to open projects once, with a short note.
- Announcements. Founders can publish public or member-only updates.
- Forum reports. Members can flag a discussion for review; editors and founders can process reports.

## Administration
- Forum moderation: hidden posts can be approved or removed.
- Submission triage: submissions can be marked under review, accepted or rejected.
- Project proposal review and application decisions.
- Announcement publishing and archiving.
- Forum report queue.
- Founder-only contact inbox.

Accepting a submission is not the same as publishing an article. The separate Journal editorial workflow and three-founder publication gate remain in force.

## Security model
- The client reads the signed-in profile role but never writes it.
- Founder/editor permissions are checked by database RLS, not only by hiding interface controls.
- Members cannot publish their own project proposals or announcements.
- Profiles are private by default and expose no email address or account metadata.
- No service-role or secret key is used in the browser.

## Setup still required
1. Review the SQL migration in supabase/migrations.
2. Apply the migration to the intended Supabase project after founder review.
3. Create founder/editor accounts and assign trusted roles through the existing secure admin process. Do not use user-editable metadata or a client-side role picker.
4. Configure the Vite Supabase URL and publishable key in the hosting environment.
5. Test as signed-out visitor, ordinary member, editor and founder.

The migration is included in this branch only and has not been applied to the live Supabase project.
