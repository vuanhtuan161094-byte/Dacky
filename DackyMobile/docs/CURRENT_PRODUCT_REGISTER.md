# CURRENT PRODUCT REGISTER — 2026-12-16

**Player acceptance RESET:** [PLAYER_ACCEPTANCE_CHECKLIST](PLAYER_ACCEPTANCE_CHECKLIST.md) is the sole active player-facing acceptance work queue. All previous FINAL acceptance labels are historical; technical checks remain evidence, not owner approval. Start at 00.01, sequentially. Preserve owner-approved mechanics and Save v4; do not delete or rewrite blindly.
Single active status/decision index. Canonical development branch: `review/dacky-premium-visual-rebuild` (contains the accepted CI220 history and later owner-approved changes). `integration/dacky-total-finalization` is a synchronized historical checkpoint, not a second development/release line. Do not resume work from its earlier commits. Runtime behavior is determined by the actual consumer, not by this summary. Explicit owner decisions override earlier design notes; source tables are evidence, not automatically executable rules. Historical files remain in Git because Save v4 and provenance require stable IDs.

## Canonical current systems
| Area | Current consumer / data | Status |
|---|---|---|
| D01 heroes (482) | src/hero-rules-d01.js, hero-progression-r2.js, combat/product-v13.js | existing; preserve |
| D02 military (25) | src/d08-runtime-data.js, engine.js quoteTraining, combat/specialty-d02.js | existing; preserve |
| D03 combat | src/combat/product-v13.js, army-battle.js, battle-session-v10.js | existing; B pending |
| D04 items (2036 including 151 artifacts; 534 gear) | src/d08-content-data.js, gameplay-p15.js, d04-runtime.js, combat/army-artifacts.js | NPC purchase and source chest HOLD guards candidate; actual per-ID closure pending |
| D05 city/economy (27 buildings, 19 technologies) | src/d05-runtime.js, d05-governance.js, engine.js | ×5 production, ×10 training, ×20 march; labor CI224 PASS; transport speed/capacity and trade fee candidate connected; other effects pending |
| D06 world (512×512, 73 cities, 624 mountains, 27 strongpoints, 5 advanced fields) | src/d06-world-data.js, d06-world.js, g03-armies.js, d06-logistics.js, d06-treatment.js, d06-occupation.js | preserve; fix defects only |
| D07 progression (9999 tower floors; 19 Buzhou waves) | src/d07-runtime.js, d07-flex-runtime.js, g01-pve-reward.js, pve-campaign.js | canonical flex quote re-export and exact item reward namespace candidate; endgame closure pending |
| D08 official rank | src/official-rank.js (effective ladder and quote), d08-runtime.js, d08-content-runtime.js, engine.js, ui.js | 18 named promotions, 10 alternatives and one-time vouchers implemented; CI229 protected tests/build passed at 2c73ac2b; random source connected; deterministic earned-offer candidate added; rank 19 save preserved |
| Art/UI | src/ui.js, native-runtime.js, battle-canvas.js, visual-art-catalog.js | 13 views evidence; visual acceptance pending; DIVINE LEGION V3 not recovered |
| Save | src/store.js, engine.js migrateSave | Save v4; no destructive cleanup |

## Owner scope
A01-C: NPC diplomacy, existing relation/discount, donation and campaign receipts retained. Commit 2e1301375b1cfc651515aaf5044303a1381af3dc; candidate CI225.
A02 correction: 95821–95830 have an effective offline rank-material consumer with existing D08 earned offers. Original Mobile realm description remains historical source only; no separate realm or new IDs. 
A03-C/A04-C: archive IDs 4805/4806/4807/4406/6256/6625/95001 plus 4915 (A01), keep acquired goods and receipts. D08 HOLD blocks earned offers; exact archived IDs also blocked in NPC purchase quote. Source catalog has no vat-pham reward link to these eight IDs. Preserve acquired items and existing receipts; no claim of all-route audit.
A05-A: 151 artifacts, exact effect/MP/target/receipt; 8906 HOLD pending.
A06-A: 43 sets, 129 milestones (111 ACTIVE, 18 HOLD) — no activation without mechanics evidence; descriptions alone do not establish timing/target/formula for siege extra kills, shield petrification or defending governance.
A07-A: finish missing building/technology consumers, not economy rewrite.
A08-A: preserve logistics/territory.
A09-A: preserve PvE content, complete progression/rewards; no new modes.
A10-B: sunset new VIP/online rewards, keep accrued rights; retire sale_11_11 and black_friday; candidate CI225.
A11/B choice: [official rank reconstruction proposal](OFFICIAL_RANK_RECONSTRUCTION_PROPOSAL.md). Owner approved numerical offline ladder and ten alternate inputs on 2026-12-16; code implemented, exact-head tests pending. Preserve rank 19 existing saves. Source 8941–8943: existing Thỏ Vàng (9014) earned offer wired to the existing mobileChest consumer, with all 24 exact source links required to resolve to non-HOLD targets. Price 104 vouchers, hero level 20, market 1, existing daily quotas unchanged. CI229 protected tests and build passed at 2c73ac2b. Effective metadata for 8941–8943 now uses the existing atomic rank promotion sink, not reserved event exchange. No direct earned offer invented. Existing no-weight fallback has 24 outcomes: independent uniform approximation for 25 copies of one outcome is 600 openings / 62,400 vouchers, not a playtest or guarantee. New candidate: three final materials each have a deterministic direct earned offer derived from the existing 9014 offer (104 vouchers, qty 1, hero 20, market 1, one per ID/day and existing 10 shared transactions/day). This is an explicit local offline acquisition balance, not source odds or a new subsystem. Rank 18/19 disables direct rank material purchases. For ranks 17–18 total 58 units cost 6,032 vouchers, minimum 25 UTC purchase days from zero under per-ID quotas; competing spending and gates extend this. Tests/build/runtime pending. Bất Chu Sơn floor 4 for 8941 is source evidence only; no new chest odds or Buzhou supply invented.
B battle, C UI/UX follow A. No new art render, no merge main, no Codex Cloud. No final lock.

## Information policy
Current release and this register replace contradictory current-status headings (CI220 FINAL LOCK, R10 CI146, empty backlog). Historic D01–D08 designs, raw Mobile/Legacy, old tests/assets and receipts are reference, not duplicate active instructions. Do not delete runtime-linked files, source ID rows, migrations, old receipts or user-owned assets. Any further removal must establish consumer reachability and save compatibility. This register is not proof of full audit of every ID.


## Branch disposition evidence (exact blob comparison against 2c73ac2b)
The nine diverged refs were compared by changed path and exact SHA at each tip, with full non-truncated tree listings. Counts are per branch, not unique files across refs.

| Branch | Same blob | Different blob | Branch-only |
|---|---:|---:|---:|
| feature/dacky-combat-core | 18 | 22 | 0 |
| feature/dacky-premium-combat | 8 | 4 | 8 |
| qa/trm04-ci198-evidence | 0 | 0 | 2 |
| review/dacky-art-direction | 0 | 0 | 211 |
| review/dacky-asset-factory | 26 | 11 | 52 |
| review/dacky-combat-density-r2 | 11 | 7 | 15 |
| review/dacky-combat-fidelity | 2 | 8 | 1 |
| review/pf05-vfx-evidence | 0 | 0 | 4 |
| review/total-ui-raster-migration | 34 | 44 | 12 |
| Total | 99 | 96 | 305 |

Six other refs are ancestors (including main and integration/dacky-total-finalization); deploy/dacky-one-game-v1 has no common ancestor reported by GitHub. Same blob requires no re-integration. Different blobs require semantic review, not old-file replacement. Branch-only content includes review workflows, QA evidence, historical art packs, reuse assets and alternative raster/troop modules. Do not merge or delete refs/unique assets without consumer and preservation proof. No branch-only runtime import has been activated by this batch. See [historical branch reconciliation](CANONICAL_BRANCH_RECONCILIATION.md). No new design.

## Effective consumer batch
D05 caravan transportSpeedPct and stable convoyCapacityBonusPct use the owned origin city; additive to existing tech percentage, snapshot at dispatch (legacy redirects retain prior behavior). Trade fee uses exact D08 percentage. D04 HOLD/archive rewards from existing chest and NPC purchase are rejected without new grant. D07 compatibility exports delegate to flex; exact vat-pham namespace on legacy rewards including pending settlement, future events excluded. Full per-ID audit and 96 semantic branch deltas remain open. CI231 protected gate/build/checksum passed, browser pending at check.

## Unresolved mechanics batch
CI232 protected gate/build/checksum passed; browser remained in progress. D07 exact achievement IDs (actual mountain encounter, named city source ID, Buzhou gate, Boss) and deduplication aligned with P05 receipt-only lock. A contested recapture of a previously uncontested city now records its first siege receipt, independent of the one-time founding counter. Existing claims preserved; no legacy clears inferred. D05 UI now uses existing named-city capacity and NPC warning consumer rather than source-only values; removes obsolete universal research cap (630 exact tech rows, three techs to level 50), workshop duplicate level and old warning field from display only. D04 151 source artifact rows and exact three missing-MP overrides added to protected regression; 8906 and 18 set HOLD kept, no unsupported mechanics activated. No source data deletion or new system. Full runtime and branch semantic acceptance pending.

## CI232 standalone regression
CI232 completed FAIL: HTTP runtime gates succeeded but standalone F01, quest, VFX, city, hero and inventory could not boot (`appendChild: Unexpected string`). Source inspection identified a direct ESM re-export introduced in e081abe3: the regex bundler removed the export list but left `from ...` as invalid classic script; flex also imported the same module. Extracted the unchanged hero quote to a dependency leaf, imported then exported local bindings and added build-time classic-script syntax validation. No gameplay changes. CI233 preceded this fix; exact-head offline acceptance pending.

## Offline balance — owner override 2026-12-16
CI235 at 780941cb completed success (standalone file:// F01 recovery and all browser gates). The previous A05/A06 HOLD policy is superseded for the 19 named effects only: 18 set thresholds now use explicit bounded local formulas and 8906 uses a 250-MP same-round 25% enemy army/siege damage penalty. Raw source text remains provenance; new battles opt in; existing snapshots retain their old policy. CI236 at 207a04a5 passed protected tests/build/checksum; browser still pending at check. Follow-up synchronizes item/command UI and adds actual resolver checks for all 18 exact thresholds plus the 8906 cast, cost, targeting, negative/legacy cases. New runtime and branch semantic review not accepted until exact-head evidence. No claim of exhaustive long-term balance.

## Combat visual acceptance reopened by owner
CI237 completed success but the owner rejected the combat presentation. CI236 actual first-battle screenshot shows distant ranks, oversized commander portraits and unused scenic area; replay capture can lack visible soldiers. Technical gates do not constitute visual approval. First presentation-only candidate brings the two 3×3 formations forward, increases representative soldier height, reduces commander scale, crops terrain toward ground, removes decorative central oval and increases melee presentation travel. Local Chromium isolated renderer preview with actual embedded assets drew 18/18 figures with no page error; not a full game or animation acceptance. No gameplay or Save change. The six role masters are not equivalent to 25 unique troop art assets; exact troop artwork and full live/replay visual acceptance remain open.
