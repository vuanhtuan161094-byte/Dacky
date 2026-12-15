# PFE212 — Premium Farm Experience
Baseline CI211 at 775357a669f43ba12e5d751ae1df96b18098b4a2; completed success. Compact artifact digest verified; all interactionRoundtrip checks, including import cancellation, PASS. No additional gameplay authorization.

## Scope
- Tower: actual selected/ready hero portraits and canonical HP/MP, quick previous/next/highest cleared floor, live source quote and invalid-floor guard, session-local actual delivered resources/win-loss totals (including manual and automatic duels), recent real reports, pending first-clear reward action, explicit auto stop. Preserve frozen scheduler, 3-second interval, rotation and 50% HP rest policy. Configuration locked during running auto to avoid accidental change; stop first.
- Mountain: default to an unlocked non-conflicting location only when no explicit selection exists; preserve exact map-shrine selection, provide find-unlocked shortcut, available/loot/repeat/new-floor filters, daily G01 remaining display, compact floor cards, actual active-order and recent battle route. G01 eligibility is a remaining-roll indication, not guaranteed loot or victory. No new automated mountain dispatch or reward rules. Existing commander-first confirmation still required.
- Use original portrait and shared raster assets; no generation, no SVG replacement of unrelated assets, no other screen redesign.
- Session stats are UI-only, reset on new/import/reload. Tower quote displays source XP and maximum pre-storage win reward; actual receipts show received amounts. First-clear reward escrow and all G01 receipts remain engine-owned.

## Acceptance
Keep all existing CI gates. Add pure view-model tests, exact frozen gameplay diff, actual Chromium floor validation and quote-to-receipt comparison, selected hero HP/MP, session totals after manual and auto battle, mountain filter non-mutation and unchanged G01 budget, screenshots in WORLD COMMAND. Preserve original map, hero, inventory, city, pointer and save gates. Candidate is not release until runtime acceptance. No merge main.
