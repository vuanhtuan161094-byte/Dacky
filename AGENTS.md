# Dacky — canonical repository (2026-12-09)

Repository: `vuanhtuan161094-byte/Dacky`. All game code lives in `DackyMobile/`. Current development branch: `review/dacky-premium-visual-rebuild`; accepted release baseline `fc350fcd2b5cbbdbb86f017496661a9b276abce5` (CI77). The owner may explicitly select a different branch. Never force-push, merge main automatically, delete other branches, launch agents automatically or create a second game.

## Start here
Read [CURRENT_RELEASE](DackyMobile/docs/CURRENT_RELEASE.md) first. Read only the relevant sections of [TOTAL_GAME_DESIGN_LOCK](DackyMobile/docs/TOTAL_GAME_DESIGN_LOCK.md) and [PRODUCT_REFINEMENT_MASTER](DackyMobile/docs/PRODUCT_REFINEMENT_MASTER.md), then inspect actual consumers by exact ID. Older branch/task/Android instructions in historical docs do not override this checkpoint or the latest owner request.

ONE GAME · Web Desktop/offline HTML · Save v4 · strong-v2 + restore-v1. Preserve frozen gameplay, source percentages, NPC counts, player saves and approved artwork unless the owner explicitly authorizes a change. No broad QA or repeated regeneration; run proportionate checks and report exact SHA, CI and observed blockers.

## Source and rights
Follow [PRODUCTION_POLICY](DackyMobile/docs/PRODUCTION_POLICY.md). Owner-attested permission covers referenced data/art within the recorded scope, not an independently verified license; retain provenance and known restrictions. Use authorized public sources only, no authentication bypass, private endpoints, credentials, player data or executable legacy server binaries. Keep private/raw restricted inputs outside Git and builds. Do not claim original server parity or CI success without evidence.

## Tooling and hygiene
Use existing game-production tools and relevant repository tooling docs when needed; no automatic installations or extra paid work. Preserve original art, source masters, data authority and intentional duplicates. QA output belongs in CI artifacts or ignored local directories. Historical removed files are recorded in [cleanup manifest](DackyMobile/docs/REPOSITORY_CLEANUP_20261209.json) and remain in Git history. Older onboarding/Codex instructions are recoverable from [pre-cleanup snapshot](https://github.com/vuanhtuan161094-byte/Dacky/tree/fc350fcd2b5cbbdbb86f017496661a9b276abce5).
