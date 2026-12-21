# Clarion Future App Foundation
## Status: optional proposal — not approved for development

**Decision status:** Exploratory only  
**Current priority:** Complete and stabilise the Clarion website  
**Reversibility:** This document can be retained, revised or deleted without affecting the website.

This document records a possible future direction for Clarion. It does not authorise app development, new infrastructure, database changes, spending, app-store publication or a launch commitment. The founders may cancel the idea at any time.

## 1. Product concept

If approved later, the Clarion app would be a companion interface to the Clarion website, not a separate organisation or a second independent platform.

- **Website:** public identity, information, publications, research, legal awareness and discovery.
- **App:** a more focused experience for interactive learning, simulations, Moot Court participation, personal progress and member activities.
- **Shared identity:** one Clarion account, subject to the same account and access rules.
- **Shared records:** the website and app would read and update the same approved user records where appropriate.

The app is optional. The website must remain complete and useful if no app is ever built.

## 2. Proposed high-level architecture

```text
                  CLARION PLATFORM
                         |
             +-----------+-----------+
             |                       |
       Clarion Website         Future Clarion App
       (current project)       (not being built)
             |                       |
             +-----------+-----------+
                         |
               Shared Supabase project
              Auth + PostgreSQL + RLS
                         |
          Shared profiles and approved content
          + app-specific records only if needed
```

The website and a future app would be separate user interfaces connected to the same Supabase project. They should not maintain separate member lists or duplicate copies of the same progress data.

This is a logical design, not a deployment diagram. No app client, API, endpoint, database object or new hosting service is being created now.

## 3. Accounts and sign-in

If the app proceeds:

1. A person signs in through the same Clarion Supabase Auth project used by the website.
2. Supabase provides the authenticated user identity.
3. Both clients use that identity to access only the records permitted by database policies.
4. Signing out should end the session in that client; session behaviour across devices and clients must be deliberately designed and tested.
5. Account recovery, email verification, consent and account deletion should be designed once and documented consistently.

**Security requirements**
- Never put a Supabase service-role or secret key in a website or mobile client.
- Use only the appropriate public/publishable client key.
- Treat the authenticated user ID as the identity reference; do not trust a display name or user-editable metadata for permissions.
- Keep founder/editor role assignment on a trusted administrative path.
- Enforce access in Row Level Security (RLS), not by hiding buttons or screens.
- Review every new table, view, function and storage bucket before exposing it to clients.
- Do not assume that a shared login means every user can read every record.

## 4. Shared data principles

The current website schema already contains the initial Clarion tables:

- `profiles`
- `articles`
- `submissions`
- `publication_approvals`
- `forum_posts`
- `moot_cases`
- `moot_submissions`
- `contact_messages`

A future app should reuse these existing records where their purpose and access rules fit. It should not create a second profile, article or submission system just because it is a separate client.

Potential future app data may include:
- learning activity and completion records;
- simulation attempts and results;
- saved learning progress;
- user-controlled app preferences;
- notification preferences, if notifications are ever approved.

These are **ideas only**, not proposed migrations. Before any schema work, inspect the actual current schema and policies, define retention and visibility, and create reviewed migrations. Do not add columns or tables simply to reserve space for a hypothetical app.

## 5. Feature boundaries

Possible app-first experiences:
- interactive Practice Lab simulations;
- structured Case Drops and learning exercises;
- Moot Court preparation and drafts;
- personal learning progress;
- private contributor portfolio drafts.

Possible shared website/app experiences:
- published Clarion Journal articles;
- approved Case Files and World Affairs content;
- Know Your Rights resources;
- Juris Guide information;
- a member profile, where appropriate.

The website remains the canonical public source for Clarion's identity and published material. Any future app must display publication status and attribution consistently with the website.

## 6. Sync, offline use and privacy

- The database is the source of truth for shared, submitted or published records.
- Local device storage may be used for clearly labelled private drafts or temporary offline work.
- Local-only data must not be presented as submitted, approved, synchronised or visible to other members.
- When connectivity returns, any future sync process must handle conflicts, duplicate submissions, sign-out and account changes safely.
- Do not cache sensitive member content on shared devices without an explicit privacy design.
- Provide a clear way to sign out and explain what data remains on the device.
- Collect only the information required for the feature; define deletion and retention rules before launch.

## 7. App format: decision deferred

No technology choice is being made now. If the founders later approve the app, compare these options against the actual feature needs:

1. **Installable web app (PWA):** potentially reuses much of the current React/Vite work and can be installed from a browser where supported.
2. **Cross-platform mobile app:** a separate mobile client that connects to the same backend.
3. **Native apps:** separate platform-specific development, only if there is a clear need.

The decision should consider accessibility, device support, offline requirements, maintenance capacity, security, cost and the team's skills. Do not choose a framework merely because it is fashionable.

## 8. Phased decision gates

| Gate | Work | Approval required |
| --- | --- | --- |
| 0 — Preserve the option | Keep this proposal only; continue website work | No app commitment |
| 1 — Reconsider | Review website stability, user needs and team capacity | All three founders agree to explore |
| 2 — Define scope | Agree audience, essential features, privacy and moderation requirements | All three founders approve a written scope |
| 3 — Technical proof | Build a small non-production prototype and test shared sign-in/RLS | All three founders approve moving forward |
| 4 — Pilot | Limited, supervised pilot with clear feedback and support process | Explicit launch approval |
| 5 — Release | Accessibility, security, privacy, content and operational checks | Unanimous release approval |

Passing a gate does not automatically authorise the next one.

## 9. Cancellation and separation plan

The app proposal must remain removable without damaging the website.

If the idea is cancelled:
- close or delete this proposal branch/PR;
- do not merge app-specific code into the website;
- do not create or retain unused app infrastructure;
- do not run app-only database migrations;
- keep the website's existing routes, accounts and features working;
- review and remove any app-specific test data or credentials if they were ever created.

Because this phase creates documentation only, cancellation now requires no database rollback, hosting change or user-data migration.

## 10. Explicit non-goals for this phase

This phase does **not**:
- build an app or app interface;
- create a mobile app repository;
- install PWA or mobile dependencies;
- add app navigation or app download buttons to the website;
- change Supabase Auth settings, tables, RLS policies, functions or storage;
- change hosting, domains, deployment or billing;
- publish anything to an app store;
- create user accounts or collect app-specific data.

## 11. Future approval checklist

Before any implementation begins, confirm all of the following:

- [ ] All three founders want to proceed.
- [ ] The website is stable enough to support another product.
- [ ] The app solves a defined user need that the website alone does not solve well.
- [ ] The first-release scope is small and realistic.
- [ ] Account, role, RLS and data-sharing rules have been reviewed.
- [ ] Privacy, moderation, safeguarding, accessibility and retention requirements are documented.
- [ ] The team has a maintenance and support plan.
- [ ] Hosting, service and possible store costs have been checked.
- [ ] The founders have agreed on a cancellation route.

**Current conclusion:** Keep the option open. Build the Clarion website first. No app development is authorised by this document.
