# CURRENT PRODUCT REGISTER — 2026-12-16
Single active status/decision index. Canonical development branch: `review/dacky-premium-visual-rebuild` (contains the accepted CI220 history and later owner-approved changes). `integration/dacky-total-finalization` is a synchronized historical checkpoint, not a second development/release line. Do not resume work from its earlier commits. Runtime behavior is determined by the actual consumer, not by this summary. Explicit owner decisions override earlier design notes; source tables are evidence, not automatically executable rules. Historical files remain in Git because Save v4 and provenance require stable IDs.

## Canonical current systems
| Area | Current consumer / data | Status |
|---|---|---|
| D01 heroes (482) | src/hero-rules-d01.js, hero-progression-r2.js, combat/product-v13.js | existing; preserve |
| D02 military (25) | src/d08-runtime-data.js, engine.js quoteTraining, combat/specialty-d02.js | existing; preserve |
| D03 combat | src/combat/product-v13.js, army-battle.js, battle-session-v10.js | existing; B pending |
| D04 items (2036 including 151 artifacts; 534 gear) | src/d08-content-data.js, gameplay-p15.js, d04-runtime.js, combat/army-artifacts.js | actual per-ID closure pending |
| D05 city/economy (27 buildings, 19 technologies) | src/d05-runtime.js, d05-governance.js, engine.js | ×5 production, ×10 training, ×20 march; labor CI224 PASS; effects pending |
| D06 world (512×512, 73 cities, 624 mountains, 27 strongpoints, 5 advanced fields) | src/d06-world-data.js, d06-world.js, g03-armies.js, d06-logistics.js, d06-treatment.js, d06-occupation.js | preserve; fix defects only |
| D07 progression (9999 tower floors; 19 Buzhou waves) | src/d07-runtime.js, d07-flex-runtime.js, g01-pve-reward.js, pve-campaign.js | endgame closure pending |
| D08 official rank | src/official-rank.js (effective ladder and quote), d08-runtime.js, d08-content-runtime.js, engine.js, ui.js | 18 named promotions, 10 alternatives and one-time vouchers implemented; CI and final material source reachability pending; rank 19 save preserved |
| Art/UI | src/ui.js, native-runtime.js, battle-canvas.js, visual-art-catalog.js | 13 views evidence; visual acceptance pending; DIVINE LEGION V3 not recovered |
| Save | src/store.js, engine.js migrateSave | Save v4; no destructive cleanup |

## Owner scope
A01-C: NPC diplomacy, existing relation/discount, donation and campaign receipts retained. Commit 2e1301375b1cfc651515aaf5044303a1381af3dc; candidate CI225.
A02 correction: 95821–95830 have an effective offline rank-material consumer with existing D08 earned offers. Original Mobile realm description remains historical source only; no separate realm or new IDs. 
A03-C/A04-C: archive IDs 4805/4806/4807/4406/6256/6625/95001 plus 4915 (A01), keep acquired goods and receipts. D08 HOLD blocks new earned offers; exact all-route enforcement not independently verified.
A05-A: 151 artifacts, exact effect/MP/target/receipt; 8906 HOLD pending.
A06-A: 43 sets, 129 milestones (111 ACTIVE, 18 HOLD) — no activation without mechanics evidence.
A07-A: finish missing building/technology consumers, not economy rewrite.
A08-A: preserve logistics/territory.
A09-A: preserve PvE content, complete progression/rewards; no new modes.
A10-B: sunset new VIP/online rewards, keep accrued rights; retire sale_11_11 and black_friday; candidate CI225.
A11/B choice: [official rank reconstruction proposal](OFFICIAL_RANK_RECONSTRUCTION_PROPOSAL.md). Owner approved numerical offline ladder and ten alternate inputs on 2026-12-16; code implemented, exact-head tests pending. Preserve rank 19 existing saves. Source 8941–8943: existing Thỏ Vàng (9014) earned offer wired to the existing mobileChest consumer, with all 24 exact source links required to resolve to non-HOLD targets. Price 104 vouchers, hero level 20, market 1, existing daily quotas unchanged. CI acceptance pending; random acquisition is not proof of sustainable completion. Bất Chu Sơn floor 4 for 8941 is source evidence only; no new chest odds or Buzhou supply invented.
B battle, C UI/UX follow A. No new art render, no merge main, no Codex Cloud. No final lock.

## Information policy
Current release and this register replace contradictory current-status headings (CI220 FINAL LOCK, R10 CI146, empty backlog). Historic D01–D08 designs, raw Mobile/Legacy, old tests/assets and receipts are reference, not duplicate active instructions. Do not delete runtime-linked files, source ID rows, migrations, old receipts or user-owned assets. Any further removal must establish consumer reachability and save compatibility. This register is not proof of full audit of every ID.


## Branch disposition evidence (comparison against 93444016)
Nine diverged refs (unique commits / commits behind): feature/dacky-combat-core 23/903; feature/dacky-premium-combat 1/626; qa/trm04-ci198-evidence 1/36; review/dacky-art-direction 32/858; review/dacky-asset-factory 33/858; review/dacky-combat-density-r2 14/626; review/dacky-combat-fidelity 16/858; review/pf05-vfx-evidence 1/40; review/total-ui-raster-migration 2/40. Counts overlap; not proof of missing features. deploy/dacky-one-game-v1 has no common ancestor reported by GitHub. Six other refs are ancestors (including main and integration/dacky-total-finalization). Do not merge or delete any ref until exact code/asset equivalence and runtime dependency are verified. Historical QA and visual evidence do not define active gameplay. No new design or blanket archive deletion.
