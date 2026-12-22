# Clarion Visual Identity & Motion Implementation

## Approved identity
Use only these five colours:
- Dark green: `#0A3323`
- Moss green: `#839958`
- Beige: `#F7F4D5`
- Rosy brown: `#D3968C`
- Midnight green: `#105666`

Typography remains Playfair Display for expressive headings and DM Sans for interface/body text.

## Homepage introduction
On every homepage entry, play a skippable illustrated sequence:
1. Classical courtroom environment.
2. Animated illustrated Lady Justice holding balanced scales.
3. Clarion Legal Society name and tagline.
4. Reveal the homepage dashboard.

The sequence does not replay during internal-page navigation. The skip control is always available. Respect reduced-motion preferences and do not block access to the site.

## Dashboard
The Mission, Vision, Identity and Values cards are layered and interactive. They use staggered entrance, restrained perspective, click-to-reveal/flip behaviour and accessible keyboard focus. On narrow screens they become a single-column set without hover dependence.

## Other interfaces
All other pages use the shared five-colour theme and restrained animation: short transitions, subtle hover feedback, scroll reveals and expandable panels. Avoid immersive 3D motion outside the homepage dashboard.

## Existing systems preserved
This visual feature must not change Supabase schemas, RLS, authentication, founder permissions, approval workflows, content publication, or private Library upload boundaries. It must not seed sample legal content or modify Founder 2's editorial content.

## Implementation checklist
- [x] Add reusable homepage intro and dashboard components.
- [x] Add courtroom and Lady Justice vector artwork.
- [x] Add five-colour global theme layer.
- [x] Migrate existing shared/component styling to the approved palette.
- [x] Update project instructions and theme metadata.
- [ ] Run lint, tests and production build.
- [ ] Review desktop/mobile visual behaviour and reduced-motion mode.
- [ ] Review the pull request before merging.
