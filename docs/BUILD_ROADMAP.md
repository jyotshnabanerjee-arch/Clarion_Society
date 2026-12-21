# Clarion Build Roadmap

This roadmap prioritises a safe, coherent first release. It separates infrastructure, governance, public content and optional future enhancements.

## Priority 0 — Establish a reliable release baseline

**Status: in progress**

- Complete the current stacked feature branch chain and review the combined diff.
- Keep `main` stable; do not merge feature PRs until the dependency chain is understood.
- Run CI and browser-level checks at desktop and mobile widths.
- Configure the eventual GitHub Pages or other no-cost hosting target only after the release candidate is approved.
- Confirm the Supabase Auth site URL and redirect allow-list once the final hosting URL is known.

**Release gate:** a clean build, navigation check, responsive review, no exposed secrets and no unresolved high-severity database issues.

## Priority 1 — Founder onboarding and governance

**Status: database gate applied; account onboarding pending**

- Three founders create Auth accounts.
- A trusted administrator verifies each account and assigns the founder role; no client-side role promotion.
- Test founder dashboard access with three separate accounts.
- Test approval, request-changes, article-version invalidation and publish-blocking behaviour.
- Confirm that exactly three founder profiles exist before any article can be published.

**Release gate:** all three founders can review and approve the same article version; any content edit resets the approval requirement.

## Priority 2 — Member and community workflows

**Status: schema and UI implemented; runtime tests pending**

- Test private-by-default member cards and opt-in public visibility.
- Test project proposal review and applications.
- Test forum hidden-on-submit, moderation, reporting and report handling.
- Test announcement audience visibility.
- Confirm editors see moderation tools while founder-only controls remain restricted.

**Release gate:** signed-out, member, editor and founder access checks all pass.

## Priority 3 — Editorial publishing and Library

**Status: base workflows implemented; upload security work remains**

- Test article submission, required source links, jurisdiction/source-check metadata, immutable version increments and the three-founder gate.
- Test Moot Court draft creation, source verification, three-founder approval and version invalidation.
- Test Library upload, draft/publish, signed access, unpublish and deletion across different editor accounts.
- Add server-side file-byte signature checks before upload acceptance.
- Add malware scanning or a documented manual quarantine/review process before files become public.
- Add orphaned-file reconciliation for database/storage deletion failures.

**Release gate:** file type is validated from bytes, not only browser-supplied MIME metadata; only reviewed files can be published.

## Priority 4 — Content authoring and editorial operations

**Status: planned**

- Keep Journal, Case Files, World Affairs, Juris Guide, Know Your Rights, Case Drops and Moot Court empty until content is prepared.
- Build an editor-friendly content composer with source metadata, jurisdiction, last-checked date, author/reviewer and revision history.
- Add AI-assisted drafting as a private drafting aid, never as automatic publication.
- Require human source verification and the founder publication gate for public articles.
- Add content review/expiry reminders for time-sensitive guidance.

**Release gate:** no AI-generated material is published without human review, source verification and required approvals.

## Priority 5 — Contact and abuse controls

**Status: planned**

- Add name and subject fields to the contact form.
- Add server-side rate limiting and abuse controls for public contact submissions.
- Keep contact messages in the founder inbox.
- Enable branded email notifications only after a verified sender domain is available; no domain purchase is required for the current phase.

**Release gate:** public form cannot be trivially spammed; no secret keys are exposed in the browser.

## Priority 6 — Visual polish and accessibility

**Status: first motion system added; iterative polish pending**

- Tune page transitions and scroll reveals for a calm, editorial pace.
- Keep hover motion subtle and consistent across cards, menus and controls.
- Test keyboard focus, reduced motion, touch interactions and low-powered devices.
- Check layout shifts and avoid animating large blocks in ways that distract from reading.
- Ensure every animation has a reduced-motion fallback.

**Release gate:** the interface remains usable with reduced motion, keyboard-only navigation and mobile touch.

## Explicitly deferred

- A companion mobile app.
- Paid hosting, custom domain or paid third-party services.
- Automated email delivery before sender-domain verification.
- Public contributor verification or professional credential claims.
- Public legal content until the founders approve the editorial standards and source process.

## Current live project facts

- Supabase has the initial schema, Library, learning progress, community workspace, three-founder article and Moot Court gates, creator foreign-key indexes, article source-review validation and server-controlled versions applied.
- Browser-facing database roles have had dangerous broad table privileges removed.
- The connected Auth project currently has no registered users, so role-based runtime testing is pending.
- No code has been merged to `main` and no public deployment has been made.
