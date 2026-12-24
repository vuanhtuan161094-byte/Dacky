# Current checkpoint

See [CURRENT_RELEASE](docs/CURRENT_RELEASE.md) for exact-SHA build evidence and the owner pause; [CURRENT_PRODUCT_REGISTER](docs/CURRENT_PRODUCT_REGISTER.md) for product status. No independent work queue or repeated CI status is maintained here.

<!-- HARNESS_CHECKPOINT_BEGIN -->
```json
{
  "schema": 1,
  "baseHead": "c0bc87d88991373f16c9db0526146d89341dd4c1",
  "scope": "Group15 combat results and battle reports; scoped group14 closure",
  "nextAction": "Group15 15.01–15.07: reuse settled receipts, verify actual rules and improve battle report interaction. Carry only explicit group14 gaps; no art redesign or catalog audit.",
  "evidence": [
    "https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/51290376277",
    "https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/51286994297",
    "https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/51270845451",
    "https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/51298101092",
    "https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/51472752197"
  ],
  "blockers": [
    "87/138 scoped functional rows; 11.06/13.05 and 14.02/05/06/07/08 remain open. CI449 field timer observation and Boss fixture pending exact runtime; no broad repeated QA or commercial art claim. No Engine/Save/assets/main changes."
  ]
}
```
<!-- HARNESS_CHECKPOINT_END -->

## Asset Factory R2 · review candidate on 65d1962c
Owner requested GitHub integration of previously generated art. Project-generated WebP derivatives from Dacky-Factory-Reuse.zip and Dacky-TT-R4B-451-WebP-Optimized.zip. PNG masters retained separately. See factory-r2 for manifests. No third-party rights changes.
- 451 R4B portrait slots by source slug, preserving direct and dedicated art. 8 festival icons. ID-based fallback for missing art.
- 25 paired idle/contact sheets' identities and 151 paired artifact/spirit assignments are provisional by visual order. CI347 failed the frozen inventory guard. Restored battle-canvas and the full assets tree to baseline. Separate optional pack for the library, roster and cast receipt icons. In-field animation uses locked strips. Keep original energy and Sakuga effects. Three spare FX atlases staged only.
- Syntax and 811 cell checks passed in isolation. Browser gameplay, G00 and offline size pending CI. No progress gate change, no main merge.

## MAP11 owner geometry revision — 2026-12-23

Owner approved removing local D06 artificial road bands and multi-cell auxiliary reservations. Retain 512x512 coordinate space, capital/city/shrine IDs and anchors, reserved encounter self-anchors, rivers/crossings and ridge rules. Existing saves retain their shrine registry (no re-placement), territory records, persisted troop orders/routes/clocks and convoy ledgers. Release auxiliary landmarkCells entries where key differs from owner; migration is idempotent, no Save version or store change. New worlds reserve only actual anchors. Newly generated former road cells follow the existing deterministic resource distribution; no claimed recovery of original server terrain. New route quotes may change because road discounts no longer apply; existing order route clocks are not rewritten. CI416 full accidentally ran because marker was [11.01]; use [player 11.01] [map-art] [world-geometry] and existing scoped visual/navigation receipt. CI412/413 convoy receipts retained, no repeat settlement. Original server geometry remains unverified; no combat/report/assets/main changes. Runtime acceptance pending.

## MAP11 CI417 acceptance follow-up

CI 51270845451 at 7b6bf897: 13 real runtime captures inspected; artificial grass voids resolved in sampled scenes, capital/shrine anchor and compact level badges visually improved. 73 unique cities and 624 unique shrines, supply 100 and 10 escorts returned, reload receipt PASS. The event-payload dependent geometry assertion did not run (receipt omitted geometry); fix scope marker lookup from checkout SHA, seed a disposable legacy auxiliary reservation before browser boot, verify exact shrine registry/owned identity/garrison and persistence on reload, and capture actual recovering plot. Increase only the state overlay derivative display detail from existing troop/ruins raster; leave original terrain/city masters unchanged. No repeat supply transaction for this map-art scope. In-flight pre-migration army route not covered by CI417; do not claim full migration acceptance until evidence. No combat/report/main changes.

- Combat14 CI432 blocked before runtime by legacy fixture's multi-type party exceeding current D02/G03 dispatch rules. Runtime-first uses one homogeneous reserve type, current population-aware quote, actual manual march/round and actual auto settlement, independent field/siege/immortal captures and real Playwright recordings. Existing strict control/VFX suite retained but not accepted by this narrower scope. No Engine, Save, asset or map changes. No group14 acceptance until runtime evidence.

- CI433: all three real G03 fixtures rendered nine active troops per side (field, siege, immortal), zero page errors, but harness incorrectly waited for a map-only ops trigger after automatic battle entry. Preserve three opening screenshots and native recordings as baseline, not combat acceptance. Ground projected lanes below horizon, modest depth scaling and stronger contact shadows; only known full-body commander art gets full actor, shared fallback stays portrait; collapse empty artifact slots while retaining four slot controls. Fix only entry wait in existing harness, exact renderer blob guard updated. No combat rules, save, asset masters or map changes; group14 remains open until actual strike/replay evidence.

- CI434 (9f957b9a) actual field/siege/immortal Live+Replay PASS, 21 screenshots/3 recordings. Art remains open. Motion production R1: deterministic slot continuity through casualties, actual close-contact block travel and return, native atlas timing, physical projectile material and localized contact, wall anchor aligned to architecture, compact combat HUD; 1260ms display-only physical event envelope. No new receipt, troop master, Engine, Save, geography or duplicate QA. Runtime acceptance pending.

- Combat14 Motion R2: CI435 3/3 actual battle/replay cases PASS; visual review found mounted overlap, turn-on-return, duplicate generic DOM slash on ranged contact and wall hit beneath enemy HUD. Scoped presentation changes only. Owner reaffirmed one commander / one troop type. Source audit: allocateCommandSquads is homogeneous for player dispatch, but product-v13 marchInput groups named NPC rows by name and falls back to enemySquads=[enemyStacks] for unnamed formations. Mixed legacy NPC squads remain an explicit gameplay blocker; HUD now displays actual active troop type(s) rather than hiding mismatch. No NPC reallocation, combat rules, balance, Save or asset changes; resolving NPC grouping requires a separately authorized data/adapter correction. Keep group14 open.

- Owner-approved NPC homogeneous correction: new squad-mode encounters split by exact source commander and one troop ID; unresolved source rows become explicitly unidentified local NPC detachments, using existing encounter stat profiles without new named heroes/portraits. Dynamic garrison override preserves source quantities and leaves surplus unidentified; all per-type totals validated. Frozen battleInput and old reports unchanged; outcomes of new encounters may change with reserve order and resources. Six-slot conflicts remain explicit blockers, not troop deletion. Motion R2 CI436 PASS on three legacy-mixed fixtures, new runtime not yet accepted.

- Preserve raw named source rows when a matching hero profile is absent, with source-name/unmapped label and no misleading portrait. Anonymous slots use the exact same baseline profile seed as the original encounter, not a different arbitrary profile per slot. Source name conflicts retain first homogeneous assignment and leave conflicting troops unresolved. No new hero catalog rows.

- CI437 at 4e1d07ff: 9183 catalog formation plans checked, no blocked plan, 33355 unresolved slots (not verified hero identities); 3 actual homogeneous encounters settled and replay first-round receipts preserved. Motion R3 presentation-only: recorded squad exit/entry, unobtrusive side marks, foreground projectile flight, reduced wall VFX and short unresolved detachment field labels. Existing CI captures now target one real NPC replacement in recorded field battle if present. Historical mixed snapshots unchanged by this patch; no full historical-client save acceptance claimed. Group14 art remains open.

- CI438 eaa01bc7 PASS: three homogeneous Live/Replay cases; field 16 rounds, two NPC switches; first switch round 8, exit and enter captured, reserve total 17 conserved. Keep CI437 catalog lock. R4 presentation only: clearer physical arrow silhouette, quicker recoil and controlled settling, earlier opacity recovery on recorded squad entry, role-local contact/dust, compact own-army cast sigils and formation-centred cast anchor, distinguish anonymous squad numbers in event text. No engine, save, sprite or VFX master modifications. Existing runtime harness retained; R4 visual acceptance pending.

- Combat14 final experience candidate after CI439 exact 4b386dcf (26 PNG, 3 browser videos, three real settlements and recorded NPC switch): compact projected squad rail, full squad tooltip, shorter unresolved label, caster identity at event, clearer artifact/command hierarchy, grounded staggered formation and visible replacement entry, receipt-only own-army cast link. Existing selectors/command adapter preserved; no new QA suite, no Engine/Save/master or homogeneous audit change. Subjective visual approval and full 14.01–09 closure remain pending exact runtime.

- CI440 exact video receipt: 17/4/7 rounds; 14.09 scoped functional accepted. Correct future-order deck visible during playback, squeezed artifact description, and non-actionable squad chips. Retain all existing master art and data, no broader QA.

- CI441 exact 845424a3 artifact 17724853935: runtime receipt PASS, manual order lock/unlock true and squad switch preserved. Owner rejects unequal 3x3 spacing. Correct fixed mirrored 92 logical px slot pitch, uniform same-type height, common 420 logical px fit, stable survivor slot plan; constrain inspector images and scroll target, show actual event/progress in locked deck. Existing CI scope only. No commercial art acceptance or additional rows pending runtime. Engine/Save/assets unchanged.

- CI442 b6d0c194 (51482922260, artifact 17726281268): 3 runtime cases PASS, live lock/unlock and NPC switch retained. Visual issues: row clearance, cavalry poses, replacement near HUD, inspector clipping, terrain grounding. Candidate presentation adjustments: 102px uniform pitch, 104px mirrored front offset, role heights 84/86/90, bottom-anchored lanes, shorter switch translation, inspector and background blend; exact renderer edits recorded in commit. No Engine/Save/master changes; no new test suite; no commercial lock; 84/138 retained.

- Combat14 turn experience: foreground 30s first / 20s subsequent decision clock keyed to profile+army+battle+round; waits for real timeline unlock, sessionStorage preserves remaining time on reload in same tab, pauses offscreen/hidden. Expiry issues one existing auto-stance command, continuous auto advances one round at a time with a 1s opportunity to interrupt; separate full-battle settlement retained. Existing Engine/Save/25 master/NPC audit untouched. Scoped field runtime evidence added to existing harness (no additional suite); acceptance pending CI.

- Combat14 owner review: fixed side panels and repeated commander art obstruct battle, backgrounds lack coherent ground, and two same-type commanders are insufficient coverage. Compact six-slot rails and on-demand details; native source ground for field, distinct sky/city compositions; six-card command selection with troop identity. Added six real commanders / six distinct troop types and actual manual switch fixture alongside pending turn-clock cases. New layout and mixed fixture remain unaccepted until runtime. Engine/Save/master untouched.

- Battle Screen R1: shared fixed Live/Replay shell, compact unique commander rails, per-squad inspector and switch proxy through existing command draft, four artifact icons, central clock, no duplicate large commander. Four build-time raster compositions from existing artwork (not new paintings), offline embedded and exported. CI445 functional receipts retained; skip catalog audit, add layout-only actual dispatch captures for 1/3/4/5 commanders, reuse 2/6. No Engine/Save/master changes. Runtime and beauty acceptance pending.

- CI446 PASS: fixed 1280x548 field, actual 1–6 commander layouts and six-commander switch; visual review rejected clock occlusion by legacy G03 panel, clipped artifact summary, wide inspector and dissolved siege gate. R1 correction hides only obsolete G03 overlay in battle, keeps command access in header, fits artifact row + summary, preserves panorama gate and aligns wall hit to x=.815,y=.36. Boss composition remains a candidate, not a bespoke original painting or verified Boss encounter. Engine/Save/master/LOCK untouched; no new catalog audit. Visual acceptance pending.

- Battlefield R2 art candidate: CI447 failed stale battle-command-ui pin (only two tooltip attributes changed); exact pin repaired. Four newly generated painterly raster backgrounds selected from source A/B, actual WebP Git blob SHA verified against local bytes. New exact assets only, no old asset edits; R1 composition script retained but retired from build. Same 1280x548 camera and 3x3 formation; siege gate near existing 0.815/0.36 impact anchor. Art source PNGs and runtime WebPs backed up privately on Drive. No Engine/Save/master edits; runtime beauty acceptance pending. Inherit CI446 layout/biên chế receipts; do not reopen catalog audit.

- CI448 PASS at fb31a9d6: R2 authored raster backgrounds verified in field/siege/immortal, 1280x548 layout, 1–6 commanders, manual switch, 30/20 clock, one-round timeout and Replay receipts. Preserve all four R2 asset hashes and existing lock; no background regeneration. Final integration adjusts contact shadows to padded feet, mild environment grade, artifact link to actual active squad rather than removed commander art, R2 gate impact and floating wall damage. Add actual first advanced Boss admission/capture via current Engine and check Live/Replay scene identity. Boss runtime and visual integration pending; no new audit/Engine/Save changes.

- CI448 PASS; CI449 INCOMPLETE (3 battle settlements PASS, four layout cases PASS). Move visible KanaWorks attribution to Settings > Ghi công, retain original source license and assets; remove canvas/footer credit. Report screen starts Group15 with per-round native ledger disclosure. Correct fixture legacy Boss own troop selection and phase observation that consumed next-turn decision time. No new audit, Engine/Save or background changes.
