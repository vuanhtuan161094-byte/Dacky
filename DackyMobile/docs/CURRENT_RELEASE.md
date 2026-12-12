# Dacky — CURRENT RELEASE / one entry

Updated 2026-12-09. Active development branch: `review/dacky-premium-visual-rebuild`. ONE GAME · Web Desktop / offline HTML · Save v4. No automatic merge, history rewriting, new game or unrequested agent handoff.

## Active R10 closure candidate (2026-12-12)

- See [R10 scope and evidence](R10_RELEASE_REPOSITORY_CLOSURE.md). R9/CI145 built and passed the core gameplay, asset and Save gates, but VFX capture remained red. R10 is pending exact-head acceptance; the historical accepted release below remains unchanged until a verified final HTML hash is recorded.
- R6 city artwork and existing gameplay LOCKs retained; do not run the superseded R5 painter.

## Current accepted release

- Release commit: [`fc350fcd`](https://github.com/vuanhtuan161094-byte/Dacky/commit/fc350fcd2b5cbbdbb86f017496661a9b276abce5), [CI77 PASS](https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/48223404250), artifact 16247365338.
- Official HTML: 51,774,741 bytes; SHA256 `8b004f76c90f642e939081e070edf605d0757f4627cd4965d00c93675e16b4d4`. Build revision is fc350fcd. The housekeeping commit does not replace this artifact.
- CI77: 427/427 browser actions; no recorded JavaScript/image load errors; startup 2.75–2.80 s on its test runner. These are observed fixtures, not universal long-term balance or device-performance guarantees.
- Combat: strong-v2 + profession restore-v1, D02 per-hero command points cap 300,000, actual troop weights, Thiên Quân 50% paid artifact MP reduction. Source artifact percentages unchanged.
- Art: 482 hero records, 4,333 item records; 36 new internal sprites; 1,959 source item image bindings + 77 preexisting authored bindings + 2,047 local variants/originals. 250 legacy unknown-image records stay explicitly unknown. Existing intentional duplicates and original masters preserved.
- Outstanding scope: [BLOCKERS.md](../BLOCKERS.md). Do not declare perfect source parity or long-term endgame completion based on CI77.

## Read only what is needed

1. Current owner request and [production/rights policy](PRODUCTION_POLICY.md).
2. [Design LOCK](TOTAL_GAME_DESIGN_LOCK.md) and latest relevant section of [product master](PRODUCT_REFINEMENT_MASTER.md). Later explicit owner-approved supersessions take precedence over older design notes; use actual runtime consumer evidence for implementation.
3. Actual files under `src/`, `assets/`, `tests/`, `qa/` scoped to the task. Use exact IDs and bounded snippets instead of loading huge catalogs or all historical documents.
4. [Gameplay overview](../GAME_DESIGN.md), [play guide](PLAY_GUIDE.md), [build guide](BUILD_GUIDE.md). Older roadmaps, simulation studies, studio manifests and audit reports are historical/source evidence, not current task instructions.

## Repository hygiene

- [Cleanup manifest](REPOSITORY_CLEANUP_20261209.json): 332 archived generated files, 302,069,830 raw bytes removed from the checkout. Historical screenshots, videos, superseded exports and their older narrative references remain recoverable at [pre-cleanup commit](https://github.com/vuanhtuan161094-byte/Dacky/tree/fc350fcd2b5cbbdbb86f017496661a9b276abce5). Old local media links in historical docs refer to that snapshot.
- Keep original source art, provenance, exact ID registries, every LOCK, production sprites, working runtime, and Save migrations. Do not remove assets based only on duplicate hashes or unused-looking filenames; some are intentional source identities, alternate portraits or build inputs.
- New QA screenshots, videos, HTML builds and generated DB exports belong to CI artifacts or ignored local output, not tracked source. Existing 28 workflows remain unchanged; ordinary development uses the branch-scoped premium runtime sync workflow. Other branch-specific workflow history is not a request to launch it.
- Use `npm run data:export` only when a fresh compact v2 JSON + gzip export is needed. The old 54 MB v1 export is historical, not runtime input.
- To recover an archived file: `git restore --source=fc350fcd2b5cbbdbb86f017496661a9b276abce5 -- DackyMobile/<path>`. Never use this to roll back a player's Save. Git history and remote object storage have not been rewritten.
