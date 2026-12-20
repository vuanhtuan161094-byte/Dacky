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
