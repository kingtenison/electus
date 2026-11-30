# Homepage Refactor — Design Spec

**Date:** 2026-11-30  
**Scope:** `src/views/PublicWebsiteView.tsx` and supporting CSS in `src/index.css`. No new creation flow, no changes to the election store or the 9-step wizard.

## Goal
Make the two primary actions obvious to a first-time visitor: casting a vote and creating a contest/election using the existing system.

## Decisions
- Reuse the existing voter portal and 9-step election wizard. Do not build a separate quick-contest builder.
- Replace the generic hero button row with two clear bento action cards:
  - **Cast a vote** → voter portal (the portal's existing one-click demo ballot remains the fastest path).
  - **Create a contest** → existing election wizard, with a short explanation of the guided steps.
- Replace abstract hero statistics with a three-step path: *Set up your contest → Invite voters → Results published*.
- Keep **View results** as a small secondary hero link. Move **Book a demo** out of the hero; it remains in the final CTA.
- Update final CTA copy to "Create a contest" while still launching the existing wizard.
- Maintain the existing visual system (Urbanist/Anek Latin, royal/flame palette, full-width architecture) and all responsive behaviour.

## Non-goals
- No new election creation logic or state.
- No changes to the wizard steps, voter authentication, or results publication.
- No new navigation items in the header.

## Verification
- `npm run build`, `npm run lint`, `npm test` (18 acceptance steps).
- Visual check at desktop and phone widths; no horizontal overflow.
