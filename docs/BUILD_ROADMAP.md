# Clarion Build Roadmap

This roadmap prioritises a safe, coherent first release. It separates infrastructure, governance, public content and optional future enhancements.

## Priority 0 — Establish a reliable release baseline

**Status: public review deployment live; founder roles provisioned; Auth redirect verification and browser acceptance tests remain**

- The illustrated homepage and launch-hardening release is on `main`; `develop` is currently divergent and must be reconciled before future integration. Use the latest `main` as the baseline for new work.
- Several older stacked branches contain duplicate or incomplete histories; integrate only verified missing changes, not entire stale branches.
- Run unit tests, lint, production build and browser-level checks at desktop and mobile widths.
- Use `npm ci` and the committed lockfile for deterministic installs.
- GitHub Pages is enabled; the `main` branch deployment has succeeded and is live at `https://jyotshnabanerjee-arch.github.io/Clarion_Society/`.
- Add the final Pages URL and local development URL to the Supabase Auth redirect allow-list.

**Release gate:** a clean build, navigation check, responsive review, no exposed secrets and no unresolved high-severity database issues.

## Priority 1 — Founder onboarding and governance

**Status: database gate applied and transaction-tested; three founder accounts registered and confirmed; browser role tests pending**

- Three Auth accounts are registered and email-confirmed, and all three profiles currently have the founder role.
- Verify that each founder can sign in and reach the correct Founder Dashboard; never use client-side role promotion.
- Test founder dashboard access with three separate accounts.
- Database transaction tests for article, Moot Court and Library approval, request-changes, approval-transfer protection, version invalidation and publish-blocking have passed.
- Complete browser-level tests with all three existing founder accounts.
- Confirm that exactly three founder profiles exist before any article can be published.

**Release gate:** all three founders can review and approve the same article, Moot Court or Library resource version; any content edit resets the approval requirement.

## Priority 2 — Member and community workflows

**Status: schema and UI implemented; browser-level runtime tests pending**

- Test private-by-default member cards and opt-in public visibility.
- Test project proposal review and applications.
- Test forum hidden-on-submit, moderation, reporting and report handling.
- Test Moot Court argument submissions against published cases and editor/founder review status changes.
- Test announcement audience visibility.
- Confirm editors see moderation tools while founder-only controls remain restricted.

**Release gate:** signed-out, member, editor and founder access checks all pass.

## Priority 3 — Editorial publishing and Library

**Status: publication gates, server-side format validation, request-body limits and manual file-review gate implemented and applied; antivirus scanning remains unavailable**

- Test article submission, required source links, jurisdiction/source-check metadata, immutable version increments and the three-founder gate.
- Test Moot Court draft creation, source verification, three-founder approval and version invalidation.
- Test Library upload, private draft access, three-founder approval, signed access, unpublish and deletion across different editor accounts.
- The Library bucket is private and uploads start as drafts. Each founder must open and attest to manual review of the exact current file version before approval; this is a quarantine process, not antivirus scanning.
- Direct client file writes are blocked; the authenticated server function owns file creation and catalogue insertion.
- Contact and Library Edge Functions now enforce streaming request-size limits.
- Add automated tests for the file-upload function and three-founder approval transitions.
- Add orphaned-file reconciliation for database/storage deletion failures.

**Release gate:** file type is validated from bytes, not only browser-supplied MIME metadata; only reviewed files can be published. Antivirus scanning remains an explicit limitation.

## Priority 4 — Content authoring and editorial operations

**Status: partially implemented; remaining authoring workflows are planned**

- Keep Journal, Case Files, World Affairs, Juris Guide, Know Your Rights, Case Drops and Moot Court empty until content is prepared.
- Existing article and Moot Court composers capture source metadata, jurisdiction and source-check dates; the Library has a direct upload workflow.
- Case Drops and Practice Lab resources use the same source-aware article composer and three-founder publication gate; the database section-constraint migration is applied.
- The release adds private article revision snapshots with restore-as-new-version controls and a 90-day source-review reminder for published articles and Moot Court exercises. Equivalent snapshots for Moot Court and Library files remain a future improvement; the three new migrations are applied and their local filenames match the remote migration history.
- AI-assisted drafting is deferred until a safe, no-cost and private implementation is available; it must never publish automatically.
- Require human source verification and the founder publication gate for public articles.

**Release gate:** no AI-generated material is published without human review, source verification and required approvals.

## Priority 5 — Contact and abuse controls

**Status: server-side contact controls implemented and deployed; notification delivery pending**

- Name and subject fields are present.
- A server-side Edge Function validates submissions, uses a honeypot and limits each IP digest to three messages per hour.
- Contact messages are stored in the founder inbox; raw IP addresses are not stored.
- Keep email notifications disabled until a verified sender domain is available.
- Enable branded email notifications only after a verified sender domain is available; no domain purchase is required for the current phase.

**Release gate:** test rate limiting and origin restrictions in the deployed site; no secret keys are exposed in the browser.

## Priority 6 — Visual polish and accessibility

**Status: motion system and key accessibility improvements added; final browser audit pending**

- Tune page transitions and scroll reveals for a calm, editorial pace.
- Keep hover motion subtle and consistent across cards, menus and controls.
- The release adds reduced-motion handling, focus management for the member and article dialogs, and keyboard-accessible navigation state.
- Test keyboard focus, reduced motion, touch interactions and low-powered devices.
- Check layout shifts and avoid animating large blocks in ways that distract from reading.
- Ensure every animation has a reduced-motion fallback.

**Release gate:** the interface remains usable with reduced motion, keyboard-only navigation and mobile touch.

## Explicitly deferred

- A companion mobile app.
- A full structured authoring and execution engine for interactive Practice Lab simulations; the current Practice Lab publishes reviewed written resources while interactive modules remain content-driven placeholders.
- Paid hosting, custom domain or paid third-party services.
- Automated email delivery before sender-domain verification.
- Public contributor verification or professional credential claims.
- Public legal content until the founders approve the editorial standards and source process.

## Current live project facts

- Supabase has 25 recorded migrations, including the Library manual-review gate, Case Drops/Practice Lab publishing sections and private article revision history. All exposed application tables retain RLS.
- Browser-facing database roles have had dangerous broad table privileges removed.
- The connected Auth project currently has three email-confirmed users, and all three profiles have the founder role; role-based browser testing is still pending.
- The reviewed four-colour visual identity and launch-hardening release is on `main`; `develop` is divergent and must be reconciled before use.
- GitHub Pages deployment from `main` succeeded. The public review site is live; production readiness still depends on Auth onboarding and end-to-end checks.
- The Supabase Auth redirect allow-list still requires configuration. Main branch protection is not enabled and should be configured by the repository owner.
