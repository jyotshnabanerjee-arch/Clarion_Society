# Clarion Offline Preview Guide

## What this branch adds

This branch adds a set of local-first learning modules:

- **Case Drops** — three fictional case briefs with facts, research questions, tasks and private notes.
- **Moot Court Room** — two fictional problem packs and a memorial-writing workspace.
- **The Juris Guide** — introductory legal-career and education-pathway orientation, with official starting links.
- **Know Your Rights** — plain-language introductions to legal-awareness topics and source-checking.
- **Discussion Forum preview** — create and remove sample threads locally to test the future forum experience.
- **Contributor Portfolios** — create a private draft profile and add project entries.

## Run it without hosting

1. Clone the repository and switch to `feature/offline-learning-hub`.
2. Install dependencies with `npm install`.
3. Start the local development server with `npm run dev`.
4. Open the local URL printed by Vite.

No hosting account, domain, production deployment or Supabase connection is required to preview these modules. The existing app may still show its normal Supabase configuration notice for account-dependent features.

## Local-only data

The new preview modules use browser `localStorage` for drafts. Data stays in the browser profile on that device; it is not uploaded or shared.

Storage keys currently used:
- `clarion_case_notes`
- `clarion_moot_side`
- `clarion_moot_issues`
- `clarion_moot_arguments`
- `clarion_moot_sources`
- `clarion_local_posts`
- `clarion_portfolio`

Clearing browser site data will remove these drafts. They do not sync between devices or browsers.

## Important boundaries

- The forum is a visual/interaction preview, not a live community. There is no shared posting, moderation queue, reporting workflow or account linkage.
- Case Drop and Moot Court workspaces save drafts locally; they do not submit work to Clarion.
- Contributor profiles are private drafts, not public or verified profiles.
- The case problems are fictional educational exercises. Nothing here is legal advice, professional training or an actual court process.
- The Juris Guide is an orientation resource. Admission criteria, deadlines, fees and professional qualification rules change; users must verify them with the relevant university or regulator.
- Do not enter real client information, private school records, contact details or other sensitive information.

## Suggested manual checks

- Open each new route from the navigation and homepage cards.
- Create a Case Drop note, refresh the page and confirm it remains.
- Write a Moot Court memorial, refresh and confirm the selected side and text remain.
- Create a local forum post, refresh and remove it.
- Add a portfolio project, refresh and remove it.
- Check the layouts at desktop and mobile widths.
- Confirm that no new feature claims to publish, share or verify content.

## Not included

This branch does not change Supabase tables or policies, enable production hosting, create live member workflows, or modify The Clarion Journal or Founder 2's editorial work.
