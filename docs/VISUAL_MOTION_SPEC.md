# Clarion Visual Identity & Motion Implementation

## Approved identity

Use the six approved colours:
- Perfect Pear: `#F3EEB6`
- Avocado Cream: `#D4DB74`
- Green Jujube: `#9ABF17`
- Delltone: `#84BF93`
- Peppermint: `#AED9C5`
- Sparkling Frost: `#DDECF1`

A derived dark ink is reserved for accessible text contrast; it is not a seventh brand accent. Use Playfair Display for expressive headings and DM Sans for interface and body text.

## Homepage opening

On every homepage entry, play a skippable illustrated sequence:
1. A classical courtroom environment with slow cinematic movement.
2. Animated Lady Justice, with subtle movement in the scales, cloak and posture.
3. Clarion Legal Society identity and tagline.
4. Reveal the homepage environment carousel and layered Mission/Vision/Identity/Values cards.

The skip control is always available and keyboard accessible. The sequence does not block access to the site. Respect `prefers-reduced-motion`; reduced-motion users bypass the cinematic sequence and retain full access to all content.

## Homepage environments

- Mountain landscape: perspective and a wider horizon.
- Waterfall scene: titled **Tranquility**, with flowing-water movement.
- Underwater biodiversity: fish, coral, kelp and rising bubbles with restrained current movement.

The environments use the six-colour palette and remain readable behind all text and controls.

## Dashboard

The Mission, Vision, Identity and Values cards are layered and interactive. They use staggered entrance, restrained perspective, click-to-reveal/flip behaviour and accessible keyboard focus. On narrow screens they become a single-column set without hover dependence.

## Other interfaces

All other pages use restrained transitions, subtle hover feedback, scroll reveals and expandable panels. Avoid immersive 3D motion outside the homepage dashboard. Keep text readable at desktop and mobile sizes, allow long titles and submissions to wrap, and make long written submissions scrollable rather than allowing them to overlap adjacent controls.

## Existing systems preserved

This visual feature must not change Supabase schemas, RLS, authentication, founder permissions, approval workflows, content publication or private Library upload boundaries. It must not seed sample legal content or modify founder editorial content.

## Implementation checklist

- [x] Add reusable homepage intro and dashboard components.
- [x] Add courtroom and Lady Justice vector artwork.
- [x] Add animated mountain, waterfall and underwater scenes.
- [x] Add six-colour global theme layer and remove retired palette tokens.
- [x] Simplify duplicate navigation and keep Home available through the Clarion brand mark.
- [x] Add submission search, full-text review, private notes and copy tools.
- [x] Add reduced-motion and responsive text-overflow safeguards.
- [x] Restrict production Pages deployment to `main`.
- [x] Run CI tests, lint, dependency audit, Vite build and Supabase Edge Function checks.
- [ ] Complete browser review on desktop and mobile with all three founder accounts.
