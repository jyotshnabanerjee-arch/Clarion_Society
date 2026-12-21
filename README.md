# Clarion Legal Society

**Clarity in thought. Integrity in justice.**  
An independent, student-led legal research and awareness organisation.

This repository contains the Clarion website foundation, built with **Vite + React** and **Supabase**.

## Project status

Phase 2 foundation:
- Responsive public-facing website and navigation.
- Member sign-in/sign-up UI using Supabase Auth.
- Public content and member contribution data model.
- Submission, forum, Moot Court, contact, private learning-progress and publication-approval tables.
- Account-owned Case Drops and Contributor Portfolio drafts sync through Supabase when a member is signed in.
- New forum posts enter a moderator review queue; member profiles are created with the default `member` role.
- Row Level Security (RLS) enabled on all application tables.
- Branch workflow and Codex project instructions.

## Stack

- Vite
- React
- Supabase Auth + PostgreSQL + Row Level Security
- Lucide icons

## Run locally

1. Install Node.js (current LTS).
2. Clone this repository and check out `develop` or the active feature branch.
3. Install packages: `npm install`
4. Copy `.env.example` to `.env.local`.
5. Add the Supabase project URL and publishable key to `.env.local`.
6. Start the dev server: `npm run dev`
7. Create a production build: `npm run build`

Never place a Supabase service-role/secret key in a Vite environment variable. Only the publishable key belongs in the browser.

## Supabase project

The Clarion Supabase project has the following foundation tables:

| Table | Purpose |
| --- | --- |
| `profiles` | Member profile and trusted role |
| `articles` | Published journal, case, affairs, rights and guide content |
| `submissions` | Member work awaiting editorial review |
| `publication_approvals` | Founder approval records |
| `forum_posts` | Member discussion threads |
| `moot_cases` | Educational moot problems |
| `moot_submissions` | Member arguments and memorials |
| `contact_messages` | Public enquiries |
| `learning_progress` | Private, account-owned Case Drops notes and portfolio drafts |

All public-facing tables have RLS. Public visitors can read published content and visible forum discussions. Authenticated members can submit work and participate. Case Drops and Contributor Portfolio progress is private to the signed-in account. New forum posts remain hidden until an editor or founder moderates them. Founder/editor permissions must be assigned deliberately by an administrator; never trust a role supplied through user-editable signup metadata.

### First-time Supabase setup

- Configure Auth email confirmation and allowed redirect URLs for the eventual website domain.
- Set the publishable key and project URL in the deployment environment.
- After the three founders create accounts, use the Supabase SQL editor to promote only the verified founder accounts to `founder`. Match by exact auth user UUID; do not expose privileged keys in the client.
- Review the unanimous publication approval process before enabling public publishing. The approvals table is the data foundation; the final publish gate and founder onboarding are follow-up work.
- Add content only after editorial review and source verification.

## Branch workflow

- `main`: stable release branch.
- `develop`: integration branch for completed work.
- `feature/*`: one focused change at a time.

Create feature branches from `develop`, open a pull request into `develop`, review and test, then merge `develop` into `main` only for a release. Do not develop directly on `main`.

## Codex workflow

Read `AGENTS.md` before changing code. Ask Codex to work on one issue at a time, run `npm run build`, inspect the diff, and commit to a feature branch. Keep database changes in timestamped SQL migrations under `supabase/migrations/`; do not make untracked dashboard-only schema changes.

## Important boundaries

Clarion is an educational initiative, not a law firm or legal consultancy. Its content is general legal education and is not a substitute for professional legal advice. Moot Court activities are simulations only.
