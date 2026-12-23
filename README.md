# Clarion Legal Society

**Clarity in thought. Integrity in justice.**  
An independent, student-led legal research and awareness organisation.

Clarion is being built as a carefully governed educational platform for legal research, accessible explainers, student participation and responsible dialogue. It is not a law firm or legal consultancy and does not provide individual legal advice.

## Current project status

The Clarion Foundation 1.0 and launch-readiness release are integrated into `main`. The public GitHub Pages review site is live at [Clarion Legal Society](https://jyotshnabanerjee-arch.github.io/Clarion_Society/). The `develop` branch is currently divergent and must not be merged wholesale; use `main` as the baseline for new work. Three founder Auth accounts are registered and email-confirmed, and all three profiles have the founder role. Editorial content areas remain empty; no sample legal content is seeded.

Current feature work includes:
- Responsive React/Vite site with a single Sections menu and home navigation through the Clarion brand mark.
- Supabase Auth and member profile foundations.
- Member submissions, moderated discussions and Moot Court submission workflows.
- Founder dashboard with article editing and database-enforced unanimous three-founder publication gates for articles, Moot Court exercises and Library resources.
- Community hub, opt-in member directory, project proposals, announcements and admin workspace.
- Clarion Library with private document storage, server-side file-format checks and three-founder publication approval.
- Practice Lab structure with founder-reviewed resource publishing, Case Drops authoring through the article composer and private contributor portfolio drafts.
- A skippable courtroom/Lady Justice opening, animated mountain, waterfall and underwater scenes, layered homepage cards, page transitions and reduced-motion support.

Content areas intentionally remain empty until the founders upload or approve material. No sample judgments, case files, Moot Court problems, Case Drops or learning briefs are seeded in the current release path.

## Build and run locally

1. Install Node.js 22 or a current supported LTS release.
2. Clone the repository and use `main` as the stable baseline; create feature branches and submit pull requests for changes.
3. Install dependencies: `npm install`.
4. Copy `.env.example` to `.env.local`.
5. Add the Supabase project URL and publishable key to `.env.local`.
6. Start Vite: `npm run dev`.
7. Build: `npm run build`.

Never place a Supabase service-role or secret key in a Vite environment variable. Only the publishable key belongs in the browser.

## Stack

- Vite + React
- Supabase Auth, PostgreSQL, Row Level Security and Storage
- Lucide icons
- CSS motion system with `prefers-reduced-motion` support
- Four-colour illustrated visual identity and homepage motion experience

## Supabase project

Project: Clarion Project  
Ref: `lggfmfgjkbetjvmyajke`

Core tables include:

| Table | Purpose |
| --- | --- |
| `profiles` | Member identity and trusted role |
| `articles` | Editorial content and publication state |
| `submissions` | Member work awaiting review |
| `publication_approvals` | Founder approvals tied to an article version |
| `forum_posts` | Moderated discussions |
| `moot_cases` | Founder/editor-managed educational problems |
| `moot_case_approvals` | Three-founder approvals tied to Moot Court versions |
| `library_resource_approvals` | Three-founder approvals tied to Library resource versions |
| `moot_submissions` | Member arguments and memorials |
| `contact_messages` | Public enquiries stored for the founder inbox |
| `learning_progress` | Private Case Drops/portfolio progress |
| `member_cards` | Opt-in member profile cards |
| `community_projects` | Project proposals and open projects |
| `project_applications` | Member applications |
| `announcements` | Founder-managed updates |
| `forum_reports` | Member reports for moderator review |
| `library_resources` | Library resource metadata |

RLS is enabled on the public application tables. Public reading is limited to published content, visible discussions, opted-in profiles and public announcements. Member-created forum posts enter hidden moderation status. Moot Court arguments can only be submitted to published exercises and can be marked reviewed by editors/founders. Member project proposals remain private until a founder opens them.

### Applied database milestones

The live project has recorded migrations through:
- `20261221171427` — public API privilege hardening.
- `20261221171500` — community and administration workspace.
- `20261221171506` — three-founder publication gate.
- `20261221172053` — community creator foreign-key indexes.
- `20261221172407` — article source validation, jurisdiction and source-review dates.
- `20261221172603` — server-controlled article versions and publication timestamps.
- `20261221172736` — draft-first Moot Court policy.
- `20261221172815` — unanimous three-founder Moot Court gate.
- `20261221173001` — consolidated Moot Court RLS policies.
- `20261221173033` — source-review date and jurisdiction validation.
- `20261221175407` — least-privilege defaults, submission integrity, contact rate limiting and Library publication approvals.
- `20261221181015` — direct client Library writes disabled, server-only uploads, metadata integrity checks and column-level update permissions.
- `20261221181228` — expire keyed contact rate-limit digests after 30 days.
- `20261221181325` — index Library approval founders and define private rate-limit RLS access.
- `20261222181025` — per-founder manual review attestation for private Library files.
- `20261222181030` — Case Drops and Practice Lab article publishing sections.
- `20261222181035` — private article revision history.

Earlier applied migrations cover the initial schema, account bootstrap, forum moderation, Library storage and article/profile hardening. The migration files are versioned in `supabase/migrations/`.

The publication gates require exactly three founder profiles and approval from all three for the exact current version of each article, Moot Court exercise and Library resource. **Three Auth users are registered and email-confirmed, and all three profiles currently have the founder role.** Test each founder account in the browser before the first publication. Never assign roles from signup metadata or a client-side control.

The Library bucket is private. Uploads pass through an authenticated Edge Function that verifies the caller and editor/founder role, checks the actual PDF, DOC, DOCX or TXT file signature, enforces a 20 MB file limit and applies a streaming request-body limit. Direct browser uploads and file updates are blocked; the server-only function writes the private file and draft metadata. The live Library gate requires each of the three founders to open and manually review the exact current file version before recording approval. This is a quarantine and editorial-review process, not antivirus scanning; do not describe files as malware-free or upload files from untrusted sources. See [docs/LIBRARY_FILE_SAFETY.md](docs/LIBRARY_FILE_SAFETY.md). Founder setup steps are documented in [docs/FOUNDER_ONBOARDING.md](docs/FOUNDER_ONBOARDING.md).

The contact form uses a server-side Edge Function, a three-messages-per-hour IP rate limit, a keyed HMAC digest that expires after 30 days and a streaming request-body limit; raw IP addresses are not stored in the rate-limit table. Direct browser inserts into the contact table are blocked. Messages are available only to founders. The deployed contact-message and library-upload functions include the current request-body protections. Production email delivery is not configured.

## Live review deployment

GitHub Pages is enabled and the `main` branch deploys automatically to [the live review site](https://jyotshnabanerjee-arch.github.io/Clarion_Society/). The workflow includes the public Supabase URL and publishable key; no private key or repository secret is used.

The remaining Auth setup is in Supabase → Authentication → URL Configuration: set the Site URL to `https://jyotshnabanerjee-arch.github.io/Clarion_Society/` and allow that URL plus `http://localhost:5173/` for local development. Never add a service-role or secret key to repository variables or a Vite build.

## Branch workflow

- `main`: intended stable release branch.
- `develop`: intended integration branch, but currently divergent from `main`; do not merge it wholesale until reconciled. Base new feature branches on the latest `main`.
- `feature/*`: focused implementation branches.

The branch audit found two race-condition fixes that existed only in intermediate branches; both were carried into the reviewed release. Stale duplicate branches and the unapproved future-app proposal were not merged. The release adds password recovery, modal focus handling, Case Drops and Practice Lab publishing, article revision history, source-review reminders and the Library manual-review gate. CI and Pages deployment pass. Remaining launch work is verifying Auth redirect configuration, enabling `main` branch protection in GitHub settings, and completing real-account browser testing. Founder roles are provisioned.

## Priority roadmap

See [docs/BUILD_ROADMAP.md](docs/BUILD_ROADMAP.md) for the ordered build plan, remaining blockers and release gates.

## Important boundaries

Clarion is an educational initiative. It is not a law firm, legal consultancy or substitute for qualified professional advice. Moot Court and Practice Lab activities are educational simulations only.
