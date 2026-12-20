# DACKY — CODEX HANDOFF: TOTAL COMBAT EXPERIENCE REBUILD
Date: 2026-12-20 (+07). Owner-requested handoff. This is a task brief, not a second authoritative backlog or runtime acceptance receipt.
Repository: vuanhtuan161094-byte/Dacky
Canonical branch: review/dacky-premium-visual-rebuild
Inspected baseline: 53b05b5fec246e5b3f424c6c49a3c785764678f3
CI at that baseline: https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/50522266766 completed/success (metadata only; individual jobs/video not reviewed). Always recover actual latest HEAD; this handoff is a docs-only subsequent change.

## 1. Owner requirements
- Combat replay is visibly broken: two armies must actually interact, approach, attack, make contact, react, take losses and counterattack in recorded order, not appear as static pictures or end-of-round formations.
- Prioritize replay and live combat shared presentation; then march/map/arrival/battle report/return and full-game acceptance. Temporarily retain the group 08 checkpoint; do not mark unfinished rows accepted. Resume afterwards.
- Map: small collapsible per-army marching panel, ETA/count/progress/route and phase on map, locate the correct army, arrival cue and entry button for manual battles, bottom-corner battle notice and unread badge, exact report/replay routing, multiple armies and reload handling. Auto battles follow existing settlement policy, not fake manual battles.
- **Keep the existing shared portrait mappings for all 482 divine heroes. No new individual portraits, no mass remap, no portrait uniqueness requirement or blocker.** Existing adult feminine fantasy art direction is approved. CI340 records 31 named/direct, 5 substitute, 446 shared class bindings; preserve truthful labels. Defer portrait enhancement until owner explicitly requests it.
- Beauty First: actual game interaction, sprites, VFX, coherent UI and video evidence. Use existing Intelligent Harness, Studio, assets and CI; no new parallel renderer/Studio/game/workflow, no unnecessary QA or external skill installation.
- ONE GAME, Web Desktop, ONE HTML offline, Save v4, strong-v2/restore-v1; preserve source IDs, player property, economy x5, training x10, march x20, formulas, reward and settlement rules, locked art and other unsuperseded owner decisions. No main merge, force push, destructive reset, deployment or Codex Cloud. Codex local/IDE execution is the requested handoff.

## 2. Canonical authority and recovery
Read root AGENTS.md; .agents/skills/dacky-project-router/SKILL.md; .agents/harness/README.md and catalog.json; DackyMobile/docs/CURRENT_RELEASE.md; DackyMobile/DECISIONS.md; DackyMobile/PROGRESS.md; DackyMobile/docs/CURRENT_PRODUCT_REGISTER.md; relevant rows of DackyMobile/docs/PLAYER_ACCEPTANCE_CHECKLIST.md; .github/workflows/dacky-premium-runtime-sync.yml. These are authoritative, not this task brief. No parallel status ledger.
At inspection: 45/138 functional items accepted, groups 00–07 closed in scoped evidence, 08.01 active candidate. Verify new receipts before changing count; this is not percentage of implementation.
Evidence:
- CI341 at cc80507316401a7cf1829139c657fe647215a90b: https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/50520891706 — group07 accepted.
- CI277: https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/49975924234 — existing WORLD COMMAND/G03/OPS/COMPACT06, actual arrival/entry/settlement; not current commercial combat visual acceptance.
- CI283: https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/50028669459 — global recall, two armies, no instant reserve credit.
- CURRENT_PRODUCT_REGISTER documents owner rejection after CI237: distant ranks, oversized commander portraits, unused battlefield and replay with missing soldiers.
- CI340: https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/50517921286 — shared portrait policy, keep intact.

## 3. Harness and skill audit
Existing 9 specialist skills + 1 project router, offline SkillRadar registry of 415 candidate records (not installed skills). SkillRadar pinned c36ac5126c612bcf5726bde76ee02e3a4eef8b5f; GameDev Agent Skills pinned 70affc740b0922045f13f673e582c9605b3e7069. CI288 historically 8/8 at 252fcbe5694c6c297596078b3f6a8724ab4cd712: https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/50193040385. No benchmark of context/token/FPS improvements. GitHub source and three skill documents were inspected at handoff, local harness not rerun.
From repo root, preserve dirty user changes:
```sh
git status --short
git branch --show-current
git rev-parse HEAD
git fetch origin review/dacky-premium-visual-rebuild
git rev-parse origin/review/dacky-premium-visual-rebuild
node .agents/harness/route.mjs --recover
node .agents/harness/route.mjs --auto "combat replay event timeline hit impact animation HUD march battle notice offline runtime video"
node .agents/harness/selftest.mjs
node .agents/harness/route.mjs --context DackyMobile/DECISIONS.md DackyMobile/src/battle-presentation.js DackyMobile/src/battle-canvas.js DackyMobile/src/ui.js
node .agents/harness/route.mjs --read-range DackyMobile/src/ui.js 2732 2756
```
If recover flags dirty/branch/stale checkpoint, resolve with authority and actual Git state, not bypass/reset. Bounded reads 32 KiB/file, 48 KiB total; range <=200 lines/16 KiB. Line references below are baseline hints, verify after changes.
Three manually selected and read local references:
- .agents/skills/game-feel/SKILL.md — real event-driven anticipation/contact/reaction/recovery; respect reduced motion; do not modify simulation time.
- .agents/skills/game-ui-ux/SKILL.md — HUD, timer, anchored collapsible overlays, focus, event-driven state, legibility.
- .agents/skills/web-game-playtest/SKILL.md — isolated offline build, actual input/before/after, screenshot/video and state/network evidence.
Maximum three active specialist references at once. Replace as needed with game-visuals/create-game-assets (only approved asset gap), performance-optimization (measured issue), save-systems. Discover is read-only metadata, evaluate is evidence admission, no auto-install. No new package or engine.

## 4. Source audit (observations, not runtime verdicts)
- DackyMobile/src/combat/army-battle.js:350–370 — round events have seq, side/squad metadata, round.sides are END snapshots with stacks/mana/vitality/wall. Inspect actual event schema, initial snapshot/report producer, previous round, switch and loss/recovery receipts; do not infer unsupported state or rerun resolver for a replay.
- DackyMobile/src/ui.js:2732–2756 — showBattleReplay passes round.sides + round.events to fidelityBattlefield; separate setTimeout schedules next round; pause clears only timer, speed and navigation rebuild DOM; final result visible on entering last round. Rebuild around authoritative playhead, accurate start state, outcome after final event.
- ui.js:2537–2575 — manualBattlePanel uses lastRound.sides/latestEvents or initialSides. Share projection and playback; preserve manual actions and settle exactly once.
- DackyMobile/src/battle-presentation.js:79–94 — existing timeline filters types and assigns durations; retain actual seq and apply all state-changing receipts even if no individual VFX. Do not create redundant timeline implementation.
- DackyMobile/src/battle-canvas.js:150–232 — cached layout, fixed small travel, hit subset, existing casualty-only suppression and wall/VFX. Dynamic projection with stable identities, target-specific contact and casualty timing. Do not double animate/charge hpDamage + strikeLoss.
- battle-canvas.js:233–279 — separate requestAnimationFrame and asset loader; inspect clock readiness, cancellation, cleanup, paused idle/animation and resize.
- DackyMobile/src/operations-ui.js:19–83 — F3 center, arrival notice, UI-local unread receipt cache, first ready/report only; preserve exact IDs, handle several notices, persistent unread affordance, legacy/other report types only where recorded.
- ui.js:338–345,1461–1560,2292–2327 — map route and army marker includes name/count but no ETA on marker; existing cards have ETA. Add collapsible per-army monitor and per-marker ETA/target, not duplicate ledger/timer.
- DackyMobile/src/main.js:1058–1067,1232–1242,1626–1638 — versioned opsBattle routing, notice read, engine advance, map updates; querySelector for per-army ETA/food/shortage risks leaving other instances stale. Update all relevant instances.
- DackyMobile/native-ui.css:6004–6013 — notice already fixed bottom-right (96px), hidden during startup/battle/modal/ops/replay; preserve pending/read state and safe layout. Existing code != visual acceptance.
- CURRENT_PRODUCT_REGISTER: six role masters are not 25 unique troop assets; DIVINE LEGION V3 recovery unverified. Audit actual master/atlas mappings, not hero portraits.

## 5. Presentation architecture / invariants
One shared presentation pipeline for live + replay: immutable recorded receipt -> initial/pre-round state -> pure ordered projection/reducer -> one playback clock -> canvas + DOM HUD + VFX/audio. Never use end-of-round sides as start. Prefer authoritative initial state, prior round and precise receipt deltas; if older report lacks necessary data, use honest partial/summary fallback without invented actions. Only consider additional read-only receipt fields if proven needed, backward compatible, gameplay unchanged and owner/guard scope permits.
Maintain stable side/commander/squad/troop identity and target. Actor approaches in melee, weapon reach intersects defender, cavalry charge, ranged projectile contacts defender. Use correct existing art, grounded shadows/anchors. Start with anticipation, contact, impact, reaction, recovery; reflect actual loss, HP/MP, switch, wall, retreat, recovery and commander changes at appropriate receipt boundaries. Only remove casualties after recorded loss; final projection must reconcile with canonical snapshot. Simultaneous or non-attack events remain semantically correct; no fake counterattacks.
One monotonic presentation playhead, asset-ready start, pause/resume/1x2x4x/seek/round navigation, no restart on UI tick, release frame/audio listeners on close. Reduced effects still communicate outcomes. Replay read-only, no mutation/reward/second settlement.
Use true G03 data/clock, army ID+version, exact report ID/combatBattleId, not text parsing. Preserve selected army, map camera, manual/auto conditions, returning/stranded/occupation states; unread is UI-local, no duplicate or lost notices. Only display enemy/garrison/combat marker if state exists.

## 6. Work packages (CB01–CB12)
CB01 P0 baseline: actual offline latest HEAD, isolated Save, reproduce report via real click, video BEFORE and exact report/seq.
CB02 P0 state projection: pre-round + ordered event state; reconcile final snapshots, legacy compatibility.
CB03 P0 shared playback: clock/asset readiness/pause/resume/speed/seek/close; live and replay same presentation.
CB04 P0 army interaction: melee contact, ranged flight, cavalry approach, target reaction, recovery.
CB05 P0 casualty/HUD: true troop/HP/MP/commander/squad/wall state, no double loss, timeline highlight, outcome after final event.
CB06 P1 25 troop IDs: audit sprite/atlas mapping and role-specific actions/alpha/anchor, reuse existing, report missing unique asset; no new portraits.
CB07 P1 visual/VFX: battlefield 3x3, legible sizes, commander art proportion, ground, strike/impact, skills/artifacts, SFX, existing Studio first.
CB08 P1 variants: field/archer/cavalry, duel/artifact, manual/auto, siege/wall/breach, PvE/Boss, retreat/reserve switches; real fixtures and receipts.
CB09 P0 map HUD: compact per-army cards + ETA and progress on map, focus, recall/supply, multiple orders/reload.
CB10 P0 bulletin: arrival/entry, return/garrison where applicable, bottom-corner notice, unread, exact report links, no duplicated settlement.
CB11 P0 acceptance: before/after live/replay and map videos, event/settlement/Save proof, existing CI scoped tests and actual visual review.
CB12 P0 closure: canonical checklist/decisions/current release/checkpoint; ONE HTML offline; resume other groups by dependency.

## 7. Acceptance gates
G01 Actual report opens in exact-SHA offline game via real click; video BEFORE or honest reproduction limitation.
G02 Ordered seq exactly once per state event, start state correct, legacy missing-data fallback.
G03 Two opposing armies interact visibly, appropriate weapon/contact range and target; no imaginary second strike.
G04 Troops, HP, MP, commander, squads, wall final state equals canonical receipts; casualties not removed in advance.
G05 Actual animation and progression pause; resume same playhead; speed change no reset; seek correct; close cleanup.
G06 Shared live/replay pipeline, real commands, single settlement and no altered manual/auto policy.
G07 Replay read-only on repeated views; compare gameplay assets/XP/troops/rewards/reports before-after.
G08 At least two simultaneous independent armies; accurate ETA/focus/arrival/manual-auto/return.
G09 Bottom notice and persistent unread, exact report navigation/read/dismiss; no lost/duplicate notice.
G10 Actual video, 1280x720 and 1920x1080, readable troops and HUD, no clipped controls.
G11 Reduced effects/motion still understandable; keyboard and modal focus retained.
G12 Single offline HTML file://, SHA256, no companion/network requests, no blocking browser errors, preserve Save v4 and frozen rules.
Evidence: exact SHA, before/after PNGs, actual WebM/MP4 (melee, ranged, siege if relevant, live/replay, map-to-return), JSON with reportId/seq/state deltas/final snapshot, browser errors/requests, artifact and HTML SHA256, changed files, remaining HOLD. Distinguish prepared isolated fixture from earned fresh-account play. CI success alone is not acceptance.

## 8. Critical frozen guard and test instructions
Workflow .github/workflows/dacky-premium-runtime-sync.yml pins battle-canvas.js blob 1d814897f0861bf131f9d0f4c1337dd6dc6aa86f and many combat/save/asset blobs. Owner reopens presentation, NOT gameplay. If needed, amend only exact reviewed presentation path/blob and record authorization/equivalence, never disable frozen guard or broadly exclude src/combat/assets. If a core behavior change appears necessary, stop that change and report precise authorization gap. Do not weaken tests or change expected outcomes to green.
Reuse Node 24 and Python requirements per existing workflow. No npm ci if canonical build does not need it.
```sh
cd DackyMobile
node --test tests/battle-presentation-f02.test.js tests/licensed-battle-vfx.test.js tests/combat-overkill.test.js tests/duel-reaction-r8.test.js
node --test tests/world-command.test.js
node qa/g03-multi-army.mjs
node qa/g03-final.mjs
npm run build
```
Existing qa/combat-experience-fixture.mjs, qa/premium-vfx-chromium.py, qa/artifact-151-pixel-smoke.py, qa/g03-chromium.py, qa/world-command-fixture.mjs + qa/world-command-chromium.py. Find exact existing replay/live runner and extend only missing scope. Use existing CI, not a new workflow. No [harness-only] tag for game changes. Verify receipts from root using node .agents/harness/route.mjs --verify-receipt <actual-receipt.json> <full-tested-SHA> <actual-scope>; inspect assertions and pixels too.

## 9. Resume full game after combat
Preserve 00–07 scoped locks; 08 hero growth (shared portraits retained), 09 inventory/forge, 10 barracks/clinic, 11 world, 12 dispatch, 13 march, 14 combat, 15 results/rules, 16 territory/logistics, 17 PvE/endgame, 18 tech, 19 market, 20 events/achievements, 21 report/replay, 22 library, 23 settings/save, 24 final balance/player journey/offline. Final earned account: city -> recruit -> train -> equip -> march -> combat -> reward/return -> growth -> save/reload. Do not claim whole game FINAL until evidence exists.
Update existing DECISIONS (real owner decisions only), CURRENT_RELEASE, PLAYER_ACCEPTANCE_CHECKLIST, PROGRESS through --checkpoint with actual baseHead/scope/nextAction/evidence/blockers/watch. Do not create parallel ledger. Distinguish DONE/FIXED/ACCEPTED/PENDING/BLOCKED. Commit scoped on current review branch; no main merge. Report real blockers, not just CI PASS.

## 10. Codex execution instruction
Read this handoff in repo, recover latest HEAD and CI, activate the three local skills, then actually implement CB01–CB12 and verify G01–G12. Prioritize CB01–CB05, then map/notice and visual completion. Do not just return another plan. Preserve the approved shared portrait mappings, gameplay, Save v4, ONE HTML. Capture actual videos and checkpoint between sessions.
Handoff limitation: source/CI metadata verified, not local CLI rerun or runtime video acceptance. This repository copy is a consolidated version of the exported Markdown dossier; no gameplay changes are made by publishing it.


## 11. Owner extension — TOTAL VISUAL PRODUCTION, HUD, UI/UX AND ATLAS-FIRST (2026-12-20)
This extension is part of the SAME Codex assignment; not a second backlog or a claim of completed implementation. Owner requests comprehensive VFX/HUD/UI/UX, grouped large-batch image production using atlases rather than one-off images, and inclusion of all critical product-quality work. Apply to CB01–CB12 and canonical player checklist 00–24. Prioritize actual combat correctness first, then coordinated presentation batches; preserve previously accepted functionality and art unless a real defect is observed. Shared divine hero portraits are expressly frozen for this phase, including their approved shared mappings; no portrait generation. New art ONLY for demonstrated visual/asset gaps; no mass regeneration of existing accepted assets. Respect existing guard/provenance policy.

### 11.1 Verified existing production foundations (at fd9b1e88)
- src/visual-studio.js imports bundled vendor/anime-v3.2.2.js, GVS sources; existing cityStudioCue, hudStudioReceipt, gs01Snapshot/Delivered/Publish/Clear, studioAccent, studioNavigation, studioResourceFlight, studioZoneAtmosphere, studioPanelOpen, studioHeroProgress, studioMapReveal, studioSummonReveal. Reuse these, not a second animation library or Studio.
- CURRENT_RELEASE CI320–327: GS01–GS12 and seven grouped visual batches, 75 mapped / 12 partial / 13 conditional/static. This is historical coverage, not visual acceptance. CI327 (https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/50465185248) has 15 desktop PNGs and Common/Rare/Batch MP4 evidence; legendary/hero XP/crafting/replay outcome not all exercised. Reuse receipts; validate actual gaps, not 100 repetitive isolated runs.
- Existing Dark Ink H01B–H16B kit at docs/art-production/dark-ink-ui-kit/output/ and DIPLOMACY_RUNTIME_MANIFEST.json, 27 exact source PNG entries consumed by scripts/build.mjs; frame corners/edges, material, primary/secondary four-state buttons, progress/status badges. Use original art and semantic component tokens; no duplicate copied aliases.
- assets/hero-raster-r1/manifest.json: 66 assets / 23 profiles, 36 replacement icons + 7 stages + 23 VFX atlases. assets/hero-raster-r2/manifest.json: six RGBA WebP atlases, 176 frames, 256x192 cells, 4x4 or 6x6 grid (allocatePotential, ascendHero, deifyHero, rebirthHero, refineHero, dissipate). Existing source masters, approved alpha/frame counts and checksums preserved.
- assets/ui-raster-r1/manifest.json: 24 asset entries, 39 semantic roles; assets/item-raster-r1/manifest.json: 69 entries, 8 HOLD. Consumers ui-raster.js, item-raster.js, ui.js, hero-components.js. Do not claim missing unique art for intentionally shared mappings.
- src/artifact-energy-profiles.js, artifact-energy-material.js, battle-energy.js, battle-canvas.js, battle-presentation.js, battle-command-ui.js: existing artifact and combat presentation ecosystem. 151 artifact IDs are not proof of 151 individually approved effects. Existing renderer and materials may be reused, but art and actual recorded timing must be verified.
- qa/visual_audit_studio.py (VAS) and canonical CI existing Chromium/video paths; build.mjs verifies source manifest counts, size/hash and embeds assets. Preserve these checks and ONE HTML.
- Skill routing per phase, maximum three active local specialists: combat core = game-feel/game-ui-ux/web-game-playtest; batch art = create-game-assets/game-visuals/game-feel; integration/acceptance = game-ui-ux/web-game-playtest/performance-optimization. Use save-systems for actual persistence work, game-docs for handoff only. Read the returned local skill and needed references; no new Studio, engine, external package or skill install by default.

### 11.2 Art direction and common design system
Keep Dacky xianxia / Phong Thần visual identity, approved R6 city, adult feminine shared portraits, Dark Ink materials, raster-first authored game art and readable Vietnamese. Premium MMORPG-like finish, restrained ornament, silhouette and contrast first, not generic web admin dashboards, neon panels, gratuitous glow/gradients, text walls, or procedural geometry substituted for missing premium art. Existing SVG/vector semantic icons may be retained if approved/readable; do not replace good raster art with placeholder shapes.
Unify through existing CSS/components: semantic color (own/enemy/neutral, warning, rarity, available/locked, positive/negative with text/icon as well as color), type hierarchy, spacing, frame/surface materials, icon families, button normal/hover/pressed/focus/disabled, tabs, cards, item slots, meters, tooltips, modal, toasts, lists, empty/loading/error/locked states. Distinguish destructive/paid actions, keep actual action IDs and costs. Use actual game data, concise labels, image/icon first, contextual detail on demand. Every scene has a clear primary purpose, primary action, status, next step and back route. Not a blanket redesign of locked groups.

### 11.3 VFX architecture and production matrix (reuse existing Studio)
One presentation contract for each effect: real event/receipt + stable event ID, source/target IDs, position/anchor, semantic effect family, intensity, layers, duration, impact frame, playback speed, cancellation, fallback, accessibility, audio cue and exact asset/profile reference. Presentation must never mutate engine, grant reward, or invent result. Effects fire once per actual committed change, not every rerender/tick; failure gets only truthful feedback. Replay and live share combat playhead; UI receipt effect scheduler may be separate but must clean up and never block controls.
Cover, map, and close gaps by grouped family:
1. Combat: melee, spear, archer projectile, cavalry charge, shield/guard, miss/block/crit, hit/knockback/death/retreat/recovery, impact debris/dust, damage pop, wall hit/breach, formation switches, defeat/victory. Correct actor/target/seq; no second phantom strike on casualty receipt.
2. Skills/artifacts: charge -> release -> projectile/travel where applicable -> target impact -> residue, distinguish element/role/specific artifact with readable silhouettes, not only recolor; protect target visibility and actual HP/MP.
3. Map/war: march/recall/transport/occupation, target selection, ready/arrival/under attack/battle notice, cooldown, recovery and ownership changes, only if canonical state supports them.
4. UI micro-motion: hover/press/focus/selection, tab/panel transitions, slot/equipment compare, scroll hint, brief feedback, no slow mandatory entrance.
5. Economy/HUD: true signed delta, resource flight/hút tài nguyên from actual reward source to actual HUD destination only if a measured committed increase; display exact before/after; multi-resource batch coalescing and overflow/held state, no fake counters or duplicate credit. Missing anchor = compact delta fallback.
6. Rewards: common/rare/legendary/batch, item mirror/reflection and glint, finite depth layers, loot pickup, reward claim, pending inventory, no rare effects on common loot, never hide quantity.
7. Growth/recruitment/forge: XP/level/talent/cultivation/refine/ascend/rebirth/deify/recruit, equipment upgrade/enchant/craft, actual receipts and cost; reuse 176-frame hero family, no new individual hero portraits.
8. City/quests/technology: construction start/finish, upgrade, training, heal, research, rank promotion, quest objective/claim, map reveal, valid status cues; don't animate passive resource ticks unnecessarily.
9. Ambient and scene transitions: subtle atmosphere, hierarchy and backdrop, suspend offscreen/document hidden, reduce motion/effects and no flashing abuse.
10. Audio: existing licensed local assets first; UI confirm/failure, weapon/arrow/impact, skill/artifact, march/arrival/war outcome, separate music/SFX controls, bounded concurrency and cleanup. No new external audio streaming or mandatory sound; mute remains playable.
Each family has a registry/coverage mapping: existing verified/reuse, partial, missing, intentional static, unavailable/HOLD, with event, asset and runtime evidence. Do not start another competing backlog; append coverage to relevant existing GS/CB and checklist rows. No asset if motion/material reuse solves gap. Use 2–3 coordinated channels initially; more layers only when they improve actual read. Intensity common < rare < exceptional; effects never cover gameplay-critical HUD. Evaluate motion in real video, not still shots alone.

### 11.4 Mandatory atlas-first pipeline (large batches, not one image per request)
1. Inventory canonical asset IDs, manifests, art masters, source rights/provenance, missing roles/actions/states and current consumer. Deduplicate by semantic role and hashes, never by visual guess; preserve actual ID -> asset mapping and approved shared assets. Do not render all 482 heroes or all 2036 items by default.
2. Prepare a batch contact sheet/production brief grouping homogeneous visual families, same scale, palette, lighting, perspective, line weight, alpha, anchor, cell size. Give explicit stable IDs, states/actions/directions/frame count and grid positions. Batch size is determined by detail/resolution, not arbitrary output quantity. Provisional practical grids 4x4 or 6x6 (16–36 cells); 8x8/64 only if each cell retains required pixel detail. For troops group compatible roles in sheets and multiple state sequences; don't mix incompatible dimensions or unrelated styles. Prefer grouped asset production, not one generation or one CI per icon.
3. Art master: separate master files or lossless master atlas plus metadata. Generate transparent RGBA (or deliberately opaque environment), no text/number labels inside actual sprites, no baked UI values. Preserve silhouettes, feet/pivots, frame order, weapon reach, scale, no cutoffs/overlap/stray backgrounds, transparent gaps, no halo/alpha contamination. Backgrounds/parallax/scenes may require separate large textures, not force them into icon sheets.
4. Production atlas families (proposed only if actual gaps): UI frames/buttons/9-slice & states; resource/command/status/rarity/timer icons; item/equipment semantic families; troop role idle/run/attack/hit/retreat/death animation sequences with direction; combat VFX charge/slash/projectile/impact/residue; UI VFX spark/glint/flight/reward/aura; map markers/terrain props; environment materials. Keep master identity and portrait mappings untouched. Reuse existing HERO/ITEM/UI/Dark Ink atlases before adding sheets.
5. Pack through existing scripts/manifest pipeline or scoped extension with proven gap; use fixed grid for frame sequences or rect packing for irregular UI art, with padding/extruded edge appropriate to filtering. Typical starting sheet 1024/2048, 4096 only after device/texture/memory measurement; lossless RGBA master, WebP/PNG runtime variant only if alpha and appearance preserve quality. No single giant atlas or fake upscale; divide by scene/load lifetime. Existing cell sizes take precedence when compatible.
6. Manifest per entry: stable asset ID, semantic role/source ID, sheet path, x/y/w/h or grid, original dimensions, trim/pivot/anchor, action/direction, frame count/order/duration/impact frame, 9-slice margins where relevant, alpha/color space, provenance/approval, source/master path and Git blob/SHA256, runtime bytes and checksum, fallback/shared/unique status and actual consumers. Validate bounds, duplicates, padding, decode, expected count, no missing/unused reference, and embedded file:// source. Preserve master and previous valid runtime asset; no bulk overwrite or removal of accepted art.
7. Integrate atlas via existing asset resolver, CSS background-position/9-slice or Canvas drawImage source rect; one decoded cache per sheet, scene-local lifetime, measured DPR/filtering, no independent texture per frame when sheet suffices. Build includes only required runtime sheets, not unused previews/masters. Maintain source manifest and guard; exact approved path/hash change only, no broad guard bypass.
8. Review contact sheet at 100% and actual game scale; inspect every new cell for wrong ID, crop, alpha, style, duplicate and animation frame sequence, plus representative actual interactions at 1280x720/1920x1080. Batch release gate: master+manifest+runtime+video+checksum in same scoped production batch; no release based on contact sheet only. If image generation/rendering capability unavailable, inventory/reuse and flag specific missing batch instead of fabricated outputs or stopping all non-art work. No new hero portrait art.

### 11.5 HUD & intelligent UX: whole-game state contract
- Global HUD: actual resources, population, capacity, queue, research, notices, selected city, 13 navigation destinations, readable numbers and detailed tooltip; toggle/collapse, no overlapping other panels, preserve focus/return route. Queue cards show time/progress/cancel/instant completion with exact cost and confirmation where rules permit. Existing timer remains canonical; do not create local simulation.
- War HUD: as CB09/10, independent army card and map ETA, route/phase, commander/army count/food, ready/return/stranded, tactical target, locate/recall/supply, pending actions and unread reports. Map camera/minimap/zoom and labels remain usable; no overlay obstruction.
- Combat HUD: actual troop/squad/vitals/status/round/initiative and replay playhead, skill/artifact cost/cooldown/available reason, reserve and switching, clear outcome and report/return. Avoid large portraits covering formation.
- City/economy: plot state, build/upgrade quote, worker/queue and completion controls, production/stock changes, compare actual current vs next level, city switch and local inventory, governance and strategic spell requirements.
- Heroes/items: list/search/filter/sort, roster ownership and busy reasons, compact dossier, compare current/projected, actual attribute effects and source/travel/cultivation/recruitment/progression requirements, inventory grid, equip/unequip, per-copy item, rarity/stack/locked/pending state. No hero portrait expansion.
- Training/clinic/tech/market: actual costs, max capacity, shortages, timing, queue/claim, before-after delta, correct city/source; guard double-clicks, invalid/stale actions, cancellation and full capacity.
- Quests/PvE/endgame: next reachable goal, progress, reward, navigation shortcut, unlock reason, remaining attempts, auto controls and stop, tier/mission outcomes, no fake eligible state or reward.
- Reports/settings/library: search/filter/pagination, readable outcome/deltas/replay, export/import/recover, audio/effect/motion accessibility, source detail separate from ordinary play; Vietnamese accents and concise terms, full exact values via tooltip.
- On every canonical screen verify happy path, unavailable/empty/locked/insufficient/complete, overflow/multiple concurrent jobs, destructive actions with confirmation, keyboard/focus/escape, pointer and tooltips, no unclickable invisible control, no wrong target, retained scroll/selection when appropriate. Do not imply mobile release; desktop 1280x720 and 1920x1080 are required, narrow desktop/1024x600 spot-check only if necessary.

### 11.6 Other critical quality gates (cross-cutting, not new gameplay)
- Game feel and visual readability: camera framing, silhouettes, hierarchy, negative space, readable troop motion, no blank assets, no source/technical jargon in normal UI. Inspect actual continuous video incl. transitions and competing overlays. CI/VAS geometry success does not equal aesthetic acceptance.
- Performance: profile current and candidate on same desktop/browser/fixture, frame-time p50/p95, long tasks/stutters, decode startup, canvas/DOM counts, memory before/after repeated live/replay/close, asset and HTML bytes. Target smooth 60 FPS where feasible; publish measured results, not unverified guarantee. Batch/cap particles by meaningful priority, pool/reuse, avoid per-tick DOM rebuild, pause offscreen, cap DPR, release listeners/timers/decoded images when appropriate; no quality downgrade or broad refactor without evidence.
- Reliability: isolated Save v4 backup/import/reload/offline advancement, concurrent jobs and armies, one settlement/reward/claim, no duplicate debit, no invalid negative values, no changes to combat/RNG/odds/economy/source IDs/LOCKs. Preserve rollback compatibility, strong-v2/restore-v1; no migration version bump. Error handling and recovery without losing player property.
- Accessibility and usability: keyboard/visible focus, Escape and restored focus, meaningful icon labels, text+color state, contrast/readability, effects/reduced motion and sound off, no persistent screen shake or mandatory animations. Do not hide critical information when motion disabled.
- Product progression: verify the actual fresh-account loop through recruit/train/equip/march/battle/return/reward/growth/save, then representative mid/endgame and failure/retry, no forced fixture pretending to be earned progress. Document observed balancing issue separately; no unilateral gameplay changes.
- Asset persistence and source fidelity: preserve master, manifest, provenance, actual source ID, approved shared mapping, exact consumer and hashes. HOLD is not PASS; shared is not unique and approved shared portrait is not HOLD. New image capability/gap stated explicitly. No duplicate asset aliases or orphaned sheets.
- Packaging: ONE offline HTML, source tree remains maintainable, build verifies embedded manifests, no external/companion file/network, correct checksum, exact tested SHA, user-save compatibility. Record actual HTML bytes and evidence. No deployment or merge main.
- Evidence and batching: group coherent production batches by dependency, not hundreds of tiny approval/CI loops. Reuse existing exact-scope CI evidence and scoped runner; new checks only close missing critical behavior. Video actual live+replay+map; screenshot all changed main screens and meaningful states; compare before/after and actual engine/UI deltas. Use VAS on actual viewport for clipping/overlap and manually inspect pixels; no acceptance solely from decoded flags or CI PASS. Keep docs concise and canonical; update checkpoint with decisions, evidence and blockers.
Apply as an extension of CB06/07/08/09/10/11/12 and existing GS families; preserve CB01–05 first. Completion of combat, visuals and remaining checklist is evidence-based, not a promise. Owner has authorized atlas-first batch approach and comprehensive UI/UX scope, not new portraits or unapproved gameplay/engine changes.
