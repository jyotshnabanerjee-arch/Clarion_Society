# Community and Administration Workspace

This feature is part of the Clarion website branch stack. Its schema migration is applied to the connected Clarion Supabase project.

## Member-facing features
- Opt-in member cards and selected-work portfolios. Profiles are private by default; only a display name, short introduction, interests and selected work summaries are shown when a member explicitly chooses public visibility.
- Community project proposals. New proposals start as proposed and remain private to their author and founders until approved.
- Project applications. Members can apply to open projects once; applications enter as submitted and only founders can review them.
- Announcements. Founders can publish public or member-only updates.
- Forum reports. Members can report visible discussions; editors and founders can process reports.

## Administration
- Forum moderation: hidden posts can be approved or removed.
- Submission triage: submissions can be marked under review, accepted or rejected.
- Project proposal review and application decisions.
- Announcement publishing and archiving.
- Forum report queue.
- Founder-only contact inbox.

Accepting a submission is not the same as publishing an article. Journal publication is independently enforced by the three-founder gate.

## Security model
- The client reads the signed-in profile role but never writes it.
- Founder/editor permissions are checked by database RLS, not only by hiding interface controls.
- Member applications must be submitted, not pre-accepted.
- Member reports must enter the open queue, not pre-resolved.
- Profiles are private by default and expose no email address or account metadata.
- Browser-facing roles have no TRUNCATE, TRIGGER or REFERENCES privileges on public tables.
- No service-role or secret key is used in the browser.

## Live setup and remaining validation
1. The community migration is recorded in Supabase as `20261221171500`.
2. The three-founder gate is recorded as `20261221171506`.
3. Create founder/editor accounts and assign trusted roles through the secure admin process. Do not use user-editable metadata or a client-side role picker.
4. Test signed-out visitor, ordinary member, editor and founder access with separate test accounts.

The connected Auth project currently has no registered users, so end-to-end role tests remain outstanding.
