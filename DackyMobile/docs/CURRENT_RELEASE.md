# Dacky — CURRENT RELEASE / single entry

Updated 2026-12-12. Active branch: `review/dacky-premium-visual-rebuild`. ONE GAME · Web Desktop / offline HTML · Save v4.

## Current verified runtime baseline — R10
- Runtime commit: [bdd72935](https://github.com/vuanhtuan161094-byte/Dacky/commit/bdd72935ed4e070e9b64f2af0060d89e9cbb79c0); [CI146 PASS](https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/48917140823), completed 2026-12-12 09:18 ICT.
- [Exact-head CI artifact](https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/48917140823/artifacts/16591184779) (ID 16591184779, includes dist/offline.html and QA evidence, expires 2027-03-12 UTC). CI log reports the **ZIP** SHA256 `f44fc35711ee76ccc03f5f2b8dbfe28797b7187c26bcc252f1e786c2dc0db485`; this is not the HTML hash. Official standalone deliverable `Dacky-R10-FINAL.html` was extracted unchanged from CI146 `dist/offline.html`: 70,102,736 bytes; HTML SHA256 `fb389ced0c5a8fcc0b3d7b51ba00ad42498e2e06223d6e35563869d66cee5179`; embedded revision `bdd72935ed4e` verified. Accepted for owner handoff; no automatic deployment. Runtime development is closed; only evidenced player-impacting defects or explicit owner requests justify reopening.
- CI146 exact-head logs: build PASS; clean new account through first battle/chapter II; economy ×5 / training ×10, quest navigation and reward receipts; R6 city contract 27 sprites and 3 terrain masters exact hashes; 151/151 isolated artifact pixel smoke; energy VFX 19 gallery clips including 15-frame energy contact and native overkill clip PASS; F01 Save v4 recovery, hero progression R2, operations/manual dispatch, 13-screen pointer/performance PASS. Prepared Boss/endgame fixtures are not an earned full campaign.
- R10 corrects first-visible-paint VFX timing and eligible Tiên Sơn quest routing without changing combat coefficients or NPC/reward data. R5 city generator already removed; R6 exact artwork retained. [R10 technical evidence](R10_RELEASE_REPOSITORY_CLOSURE.md).
- Latest source and build are R10. The earlier checksum-verified CI77 standalone HTML is only a historical fallback (see [pre-cleanup release record](https://github.com/vuanhtuan161094-byte/Dacky/blob/bdd72935ed4e070e9b64f2af0060d89e9cbb79c0/DackyMobile/docs/CURRENT_RELEASE.md)); do not call it current runtime or overwrite its historical checksum.

## Effective rules
Read [DECISIONS](../DECISIONS.md) and [production/rights policy](PRODUCTION_POLICY.md). Keep ONE GAME, Save v4, strong-v2/restore-v1, production ×5, training ×10, march ×20, R6 art, 151 effects and unsuperseded owner LOCKs. Do not merge main or use Codex Cloud. No fresh render, broad QA or new development by default. Follow latest explicit owner direction.

## Read only what is needed
1. Current owner request, this file and DECISIONS.
2. Actual runtime consumer, source/asset provenance and relevant tests by exact ID.
3. Relevant approved clauses in [design LOCK history](TOTAL_GAME_DESIGN_LOCK.md) and [refinement history](PRODUCT_REFINEMENT_MASTER.md); old proposals, pending statuses, rejected alternatives, CI checkpoints and workflow instructions are historical, not active backlog. Latest explicitly approved supersession takes precedence; never discard a still-effective LOCK.
4. [Gameplay overview](../GAME_DESIGN.md), [play guide](PLAY_GUIDE.md), [build guide](BUILD_GUIDE.md), [remaining verified limits](../BLOCKERS.md).

## Information hygiene
All other dated studies, branch reviews, old task instructions, QA reports, simulation receipts and research files are reference evidence only. Do not preload them or restart their work. The pre-cleanup baseline preserves original documentation at [bdd72935](https://github.com/vuanhtuan161094-byte/Dacky/tree/bdd72935ed4e070e9b64f2af0060d89e9cbb79c0). Prior generated-output cleanup remains recorded in [manifest](REPOSITORY_CLEANUP_20261209.json). Preserve original masters, intentional duplicates, provenance, runtime inputs, migrations and exact source IDs. No destructive deduplication, branch deletion or history rewrite.

No newly observed runtime blocker in CI146's tested scope. Full earned 30/90/180/365-day progression, universal balance/device performance and original-server parity are not proven; do not open additional QA absent a concrete owner request.
