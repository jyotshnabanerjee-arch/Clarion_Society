# Codex instructions — Clarion Legal Society

## Project intent
Build a polished, accessible and trustworthy student-led legal education and research website. The brand uses six approved colours: Perfect Pear #F3EEB6, Avocado Cream #D4DB74, Green Jujube #9ABF17, Delltone #84BF93, Peppermint #AED9C5 and Sparkling Frost #DDECF1. Use a derived dark ink only for accessible text contrast. Use elegant serif display headings and clear sans-serif body text. Do not introduce additional colour families.

## Visual and motion direction
- Use the six approved brand colours: #F3EEB6, #D4DB74, #9ABF17, #84BF93, #AED9C5 and #DDECF1. Previous palettes are retired.
- The homepage introduction plays on homepage entry: illustrated courtroom, animated illustrated Lady Justice, then Clarion identity. Include an immediate skip control and respect reduced-motion preferences.
- The Mission/Vision/Identity/Values dashboard is the only area with elaborate layered 3D cards. Other interfaces use restrained transitions and micro-interactions.
- Keep the design readable, responsive and performant. Use a single Sections navigation menu; the Clarion brand mark returns to Home. Avoid duplicate footer navigation. Maintain a minimum readable text size and prevent long content from overflowing or overlapping. Do not use unrelated purple, navy, gold or other accent palettes.

## Stack
- Vite + React (JavaScript)
- Supabase Auth and PostgreSQL
- Lucide React icons
- Plain CSS in `src/styles.css`, `src/clarion-theme.css` and focused component stylesheets

## Working rules
1. Read this file and the relevant existing components before editing.
2. Work on a focused branch created from the latest `main`. Do not stack new work on stale or diverged branches without first reconciling them. Always pass the explicit branch to every file operation. Never commit directly to `main`. Only `main` may deploy the production GitHub Pages site.
3. Keep public reading open. Require authentication for member submissions, forum participation and Moot Court participation.
4. Enforce permissions with Supabase Row Level Security. Frontend checks are UX only, never security controls.
5. Never put service-role keys, secret keys or passwords in browser code, commits, issues or logs. Use only the Supabase publishable key in `VITE_*` variables.
6. Never trust `user_metadata` for roles or authorization. Role assignment is an administrator action.
7. Keep legal content educational, jurisdiction-aware and source-linked. Do not present Clarion as a law firm or provide individualized legal advice.
8. Moot Court is a simulation, not a real proceeding.
9. Keep forms labelled, keyboard-accessible, responsive and clear about errors/success.
10. Do not introduce fake current-affairs updates, fabricated case citations or invented sources. Do not seed sample legal articles, judgments, Moot Court problems or Library documents; keep publication areas empty until source-verified content is approved.
11. Database changes must be represented by timestamped SQL migrations under `supabase/migrations/` and reviewed for RLS.
12. Prefer small components and focused changes. Avoid adding dependencies without a clear need.
13. The current GitHub Pages project base is `/Clarion_Society/`; keep Vite and Auth redirect URLs aligned unless the deployment target is intentionally changed.

## Before finishing
- Run `npm run build`.
- Check mobile and desktop layouts.
- Review the final diff for accidental secrets, broken navigation and accessibility regressions.
- Summarise files changed, tests run and any manual setup still required.
