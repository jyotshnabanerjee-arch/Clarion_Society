# Remote branch cleanup recommendation

Audited against `main` at commit `034c972cda4ec8b75d3b7ccf98d89470e46a49d9` on 2026-12-24.

This file is a checklist for manual deletion in GitHub. It does not delete or merge any remote branch.

## Safe to delete

These branches are obsolete, superseded, or point to work already present in `main`:

- `design/new-clarion-palette` — superseded palette iteration; current six-colour palette is in main.
- `design/remove-antique-gold` — older palette cleanup, superseded by the current palette.
- `feature/clarion-new-palette-home-navigation` — older palette/navigation iteration; current implementation is in main.
- `feature/clarion-whispy-blue-sangria-palette` — retired palette.
- `fix/clarion-palette-global-styles` — retired palette styling changes.
- `fix/founder-submission-review` — superseded by the submission-review work merged into main.
- `hotfix/temporarily-pause-member-registration` — temporary registration pause; not part of the current production implementation.
- `launch/animations-navigation-review-tools` — launch work merged into main (PR #32).
- `launch/clarion-palette-v4` — merged into main (PR #34).
- `revert/accidental-main-validation-files` — fully behind main; no unique commits ahead.

## Keep — do not delete

- `main` — production branch.
- All five `dependabot/*` branches — open dependency-update PRs.
- `develop` — substantially divergent; needs a separate review, not a blind deletion.
- `docs/future-app-foundation` — contains distinct future-foundation documentation not confirmed in main.
- `feature/clarion-illustrated-motion-identity` — contains distinct motion/identity work and migration files; do not delete without a focused content audit.
- `feature/founder-dashboard-approvals` — separate founder-approval changes need confirmation against current implementation.
- `feature/phase-2-foundation`, `feature/phase-7-integration`, `feature/community-admin-suite`, `feature/launch-ready-core-motion`, `feature/offline-learning-hub`, `feature/practice-lab`, `feature/simulation-suite`, `feature/request-boundary-hardening` — large, divergent integration snapshots. Their commit histories are not comparable to main due to squash/integration history; do not delete solely from ahead/behind counts.
- `feature/clarion-library`, `feature/admin-request-race-guards`, `feature/auth-session-race-guard` — shared integration snapshots; verify exact content before deletion.
- `fix/clarion-pages-node24-actions` — not included in the deletion list pending confirmation of its exact merged PR/source.
- `fix/founder-submission-review` — listed above as safe to delete because its changes were superseded in main.

## Manual deletion

In GitHub, open **Branches** for this repository and delete only the exact names under **Safe to delete**. Do not delete anything under **Keep**. Recheck that each branch name still exists before deleting it.
