# Dacky product refinement

Branch under review: `review/dacky-premium-visual-rebuild`

## P00 · Shared UI — TECHNICAL PASS (CI47 / 2c0e5f91)

### Total game experience rebuild — 2026-12-08

- Owner selected the existing review branch and a screen-by-screen product closure. P00 covers the shared shell only; P01 city, P02 heroes, P03 inventory/artifacts, P04 armies, P05 world/factions, P06 battle/VFX/audio, P07 PvE, P08 research/economy/market, P09 quests/events, P10 reports/library/settings, P11 full playthrough follow in that order. No new game, engine, Save or release branch.
- CI46 stopped before build on the three already-reviewed P02 asset files. The old freeze now excludes exactly those paths and separately pins them to `9f5b8b43`; all other original lock checks and hero source-lock assertions remain.
- Shared shell: reuse existing 13 nav nodes and six resource nodes across screen transitions; tick resource amounts from actual state, cache production quote labels, avoid unchanged clock/heading writes; preserve tooltips during refresh. Desktop shell uses a single blue-black, gold and jade palette, existing Vietnamese Be Vietnam Pro font and existing icon assets. Transient messages no longer intercept pointer events. No additional asset is needed for this P00 increment.
- Extend the existing pointer audit with a persistent-shell identity/active-view check during its existing 13-screen route. Exact-head CI and matching screenshots are pending; do not claim P00 visual acceptance before reviewing them. The local sandbox cannot access GitHub clone or navigate file/localhost Chromium (administrator policy); use the already configured CI, not a duplicate QA system.

- City-only HUD keeps battle controls off the city screen. The navigation dock stays put during resource updates. Selecting a building updates the command rail without recreating the city scene or moving the map camera.
- At 1440×900 the building inspector opens to 760 px, with a 26 px title, larger resource text, and a full construction budget. Tablet width scales to 680 px; phone width fills the 390 px viewport. The phone budget table now fits inside the panel without page-level horizontal scrolling.
- The city pan handler batches pointer movement to one camera update per animation frame.
- Live Chromium review at a 1200 px viewport confirmed the inspector opens across the right side at about 660 px with readable headings, costs and status. The outer-city overview toggle, pan gesture and build panel also responded.
- The world-map target window was also widened on desktop after finding its inspector was only 285 px with 10–11 px text. At 1280×720 it now opens at 550 px, with a 25 px target name and 14 px action controls; the map remains visible beside it. Evidence: `docs/refinement/map-inspector-after.png`.
- Earlier Chromium profile at 1440×900, fresh save, 27 building selections: DOM count 532 → 352; click-to-two-paints P95 41.1 → 31.7 ms; observed P95 frame time 33.3 → 16.8 ms. Short windows still recorded occasional frames over 100 ms. These local headless samples are not GPU or long-session memory acceptance.
- Evidence: `docs/refinement/hud-art-before.jpg`, `hud-art-after.jpg`, `city-art-before.jpg`, `city-art-after.jpg`, `city-inspector-after.jpg`, `city-inspector-mobile-after.jpg`, and `profile-before.json` / `profile-after.json`.

## P01 · Citadel and city maps — ACCEPTED (CI50 / 162dd671; current live scope)

The previous interior map was dominated by repeated stone rows; the outer map was a field of flat green blocks. Both now use dedicated 1440×760 painted terrain, with buildings and available plots layered above them. The inspector opens horizontally from the right and uses the available desktop width.

- Interior terrain: `assets/city-refinement/inner-city-ground.webp` — walled stone courtyard, water, gardens, bridges and a central axis.
- Outer terrain: `assets/city-refinement/outer-city-ground.webp` — valley, hills, river and connected paths.
- Map captures: `docs/refinement/map-inner-after.jpg` and `map-outer-after.jpg`.
- All 27 runtime building sprites were reviewed again from the CI48 HTML asset table. The earlier 18 refined sprites stay unchanged. Nine legacy sprites failed style consistency and were replaced by the original P01 atlas cutouts. The previous contact sheet is historical evidence only.

### Asset audit

| ID | Previous issue | Current artwork | Status |
|---|---|---|---|
| `foundryfield` | Iron-smelter image shown as a copper quarry | `city-refinement/foundryfield.webp` | REWORK → REPLACED |
| `storehouse` | House image shown as a warehouse | `city-refinement/storehouse.webp` | WRONG → REPLACED |
| `grove` | Logging yard repeated as a sacred grove | `city-refinement/grove.webp` | WRONG → REPLACED |
| `caravan` | Stable shown as a trade station | `city-refinement/caravan.webp` | WRONG → REPLACED |
| `granary` | Market scene repeated as a grain store | `city-refinement/granary.webp` | WRONG → REPLACED |
| `farm` | Flat top-down rectangle conflicts with isometric scene | `city-refinement/farm.webp` | REWORK → REPLACED |
| `lumber` | Blurry low-detail log pile | `city-refinement/lumber.webp` | REWORK → REPLACED |
| `quarry` | Weak rock pile with no quarry silhouette | `city-refinement/quarry.webp` | REWORK → REPLACED |
| `mine` | Blurry pile did not read as a mine entrance | `city-refinement/mine.webp` | REWORK → REPLACED |
| `manor` | Dark, indistinct low-detail house | `city-refinement/manor.webp` | REWORK → REPLACED |
| `watch` | Low-detail tower lacked a clear lookout | `city-refinement/watch.webp` | REWORK → REPLACED |
| `workshop` | Small, dark sprite was difficult to identify | `city-refinement/workshop.webp` | REWORK → REPLACED |
| `stable` | Dark roof mass lacked a clear stable silhouette | `city-refinement/stable.webp` | REWORK → REPLACED |
| `academy` | 203×136 px source was blurred and hard to identify | `city-refinement/academy.webp` | REWORK → REPLACED |
| `embassy` | Low red platform did not read as a guild hall | `city-refinement/embassy.webp` | REWORK → REPLACED |
| `housing` | Empty-looking courtyard did not read as a residential area | `city-refinement/housing.webp` | REWORK → REPLACED |
| `skirmisher` | Dark tent with unclear scouting function | `city-refinement/skirmisher.webp` | REWORK → REPLACED |
| `market` | 161×114 px source was too small and visually indistinct | `city-refinement/market.webp` | REWORK → REPLACED |
| `citadel`, `wall`, `government`, `altar`, `hostel`, `clinic`, `foundry`, `barracks`, `training` | CI48 audit: inconsistent legacy art style and resolution | `assets/city-refinement/<id>.webp` | REPLACED · pending runtime review |

New source PNGs are in `docs/refinement/source-art/`; manifest rows record object ID, purpose, size, format, source, audit finding and runtime binding. Runtime WebPs use transparent 520×320 cutout canvases. In a fresh local QA save, building outer plot 22 as a farm deducted its listed costs; after the 55-second queue, the farm appeared, the outer count changed from 1/9 to 2/9 and food production rose from +106 to +194 per hour. Reload preserved the built farm. A farm upgrade deducted the shown 126 food, 315 wood, 140 stone and 210 copper and entered its 2m50s queue; after completion, reload restored the farm at level 2 with 272 food/hour shown in its stat table. Locked plot 50 explains that the citadel must be upgraded first. A desktop smoke save built and completed the altar, then demolished it and confirmed the plot remained clear after reload. Build, upgrade, production, pan, overview, demolition and save/reload paths are exercised. The earlier nine KEEP decisions were superseded after CI48 visual review.

### P01 living city — 2026-12-08

- CI47 exact HEAD `2c0e5f91`: artifact audit PASS, 13/13 persistent HUD/navigation, 350 clicks, 27 buildings, 8 filters, five armies, Save v4; 63.5 seconds soak, no findings or runtime errors. Chromium city showed legacy grid anchors on refined painted scenery, oversized tier decorations and command overlay.
- Re-anchor all 28 inner and 37 outer plots plus citadel/wall as presentation-only data; original plot keys/occupancy/unlocks stay in the engine. Update architecture annex paths to the already-refined building assets and retain original five tier milestone plans. Use lightweight grounded shadows and ambient shimmer respecting effects/reduced motion.
- Existing 27 building sprites and two terrain paintings are present; no new image files required for this integration batch. Nine original sprites still need art-quality review on the new runtime screenshots; do not label them final. Keep exact source assets and previous CI locks.
- Show actual queue count, countdown and progress from the existing queue; use true resource production with existing premium icons; show live building facts before architectural comparison, accurate budget and verified function shortcut. Shortcuts route into existing management, army, hero, inventory, technology, market and world views; no invented consumer. Unverified D08 effects remain unverified.
- Existing Chromium audit captures both zones and verifies canonical plot counts; P01 remains OPEN pending matching runtime screenshots and interaction acceptance.

### P01 final visual/function closure — CI48 correction

- CI48 at `cff7cb29`: build and frozen-state checks PASS, real Chromium G00 FAIL because guide width was 205.59 px and description hidden. Only fresh city image was captured, so no new outer-city or 27-building runtime acceptance is claimed.
- Restore readable new-player descriptions and guide width while preserving the existing G00 assertions. Shorten city nameplates so architecture is visible; align gate anchor with foreground road; filter satellite construction queues out of capital plot timers.
- The exact CI48 embedded sprite table was visually compared. Retain all 18 refined images; generate nine original matching RGBA sprites from ImageGen atlas 398490fa-d6bd-49a6-9b55-725b5bfb6fb2. Split/crop and normalize to 520x320. Nine blob hashes verified against the exported WebPs; manifest records source, cell, bytes and SHA256. Bind all 27 city types, including tier annex art, to the refined path. Original art09 and premium locks stay intact.
- Existing P7 contract checks the 27 refined paths and new hashes. Existing 27-building pointer loop records the actual function panel; no new workflow. Actual building actions, 65 plot IDs and existing progression/save gates remain canonical. No claim that the unverified D08 effects are implemented.
- P01 is OPEN until exact-head CI and both zone screenshots are accepted. Do not advance P02 or release the HTML yet.

### P01 exact-head acceptance — CI49 and observed visual correction

- CI49 exact HEAD `29b35c27`: G00/G03 and pointer audit PASS. Guide 244 px, visible description, no overflow. Both zone captures, 28/37 canonical plots, 27 distinct building function panels, 338 actual clicks, zero reported findings/errors, no late-game or combat image errors; Save v4 and 64.7 s soak pass. Existing G00 real progression includes construction, recruitment and chapter II. The directory panel check does not prove every D08 consumer or every full-city layout.
- Actual `p01-inner.png` shows the level-30 citadel and granary obscured by golden blueprint line art. Suppress only these decorative line-art layers in the living city and architectural preview; retain all original assets, five architecture stages, real annexes and level badges. `p01-outer.png` shows the farm at the stream edge, two empty plots crossing the stream, and always-visible trapezoidal footprints. Move the three presentation anchors (b-farm/o15/o31) onto grass and show the footprint only when inspected. Plot IDs and engine unchanged.
- CI49 timings: fresh/city 58.5 FPS, established city 59.2 FPS, city P95 frame 16.7 ms; building selections median 34.6 ms, max 78.8 ms. Startup 4.12–4.34 s and max recorded late-game long task 1315 ms remain an overall performance concern. Do not call the whole game lag-free.
- No asset regeneration, no new QA workflow or expanded test suite. P01 remains OPEN until the correction is confirmed by matching Chromium images. Unverified D08 functions stay unverified; no false consumer claims. Do not advance P02 or publish an HTML before P01 is accepted.

### P01 acceptance checkpoint — CI50

- Exact HEAD `162dd671`: CI50 PASS, 366 real pointer clicks, 27 distinct building panels, 28 inner / 37 outer plots, 13 screens, Save v4 and 64.4 seconds continuous use. Actual `p01-inner.png` and `p01-outer.png` confirm the gold blueprint overlay is gone and corrected farm/plot placements and hidden empty-lot footprints are visible. Startup 2.94–2.99 s, city 60 FPS. Preserve all 27 sprites.
- Accept the existing city UI/art and exercised live functions, not every frozen D08 design consumer. Full dense-city occupation and all individual D08 effects are not proven by this fixture; keep prior HOLD decisions. Global startup long task still reached 971 ms, so the whole game is not certified lag-free.

### P01 owner extension — second inner-city page

- Owner explicitly requested two inner-city pages. Retain all 28 page-I IDs and placements; add 28 actual independent `i10..i37` plots for 56 total plus citadel/wall. Same capital, inventory, construction queues, production consumers and Save v4. Keep existing repeatable/unique restrictions and costs. Extra real buildings can increase capacity/output.
- Chosen unlock schedule: one new plot per citadel level from 3 through 30; existing 28 always open. Page II reuses approved terrain and 27 sprites provisionally; no second ground painting or cloned buildings. Directory and queue navigation select the correct page. Focused city-land test verifies actual construction, capacity and migration; existing pointer route verifies all 56 distinct IDs and page-II build panel. Exact-head acceptance pending.

## P02 · Immortals — IN PROGRESS

### P02 celestial heroes — first native refinement

- CI50 actual hero screenshot: nine equipment controls are not all fully readable because bottom rows and portrait caption overlap. Reallocate portrait, five equipment rows, caption and action footer; fit six roster entries, unify navy/jade/gold palette with P00.
- Canonical art contract covers 482 source hero IDs (29 direct, seven approved substitute entries, 446 profession fallbacks; the two dedicated identity corrections override two of the seven substitutes). All existing bindings retained; show dedicated/direct, substitute and profession fallback provenance explicitly, not 482 unique portraits. No missing path demonstrated; no new image generation in this batch.
- Show actual G03 busy status, reserve/ready/governor filters and page-consistent selection; use the engine's existing training costs (65 food and 85 gold per current level), resource shortfall, capacity, station and busy gates. Keep the current stat values, XP, affinity, potential, talent and growth actions; no invented progression or change to Engine/Save. At cap, show complete XP meter. Recruitment shows gold/jade quote, real locked reason, ownership and portrait provenance, preserves direct/Dịch Quán and earned routes. Successful train/recruit shows action feedback from returned state. Avoid expensive hidden gear/matrix/recruit work when not needed.
- Extend only the existing hero pointer route with nine slot hit checks, actual reserve hero-06 paid cultivation and persisted XP/affinity evidence, growth/recruit screenshots and portrait provenance labels. G00 already exercises real recruitment. P02 remains OPEN pending exact-head CI and actual images. No asset files, combat, source lock, Save or workflow changes.


The live 1280×720 roster showed a clear identity mismatch: Khương Tử Nha displayed a female portrait, and Dương Tiễn displayed Ngao Bính. The approved static archive remains untouched; two runtime bindings use dedicated portraits. Khương Tử Nha reuses the existing `assets/portraits/jiang-zia.webp`. Dương Tiễn is explicitly depicted as a woman per the owner's direction. A first male replacement was wrong and has been replaced by a transparent full-body female portrait and square roster crop. Source art and runtime paths are recorded in `assets/hero-refinement/manifest.json` and `docs/refinement/source-art/yang-jian.png`. The original-statistics reference now starts collapsed so the live combat values and growth controls are visible first.

| Hero asset | Previous binding | Status | Runtime art |
|---|---|---|---|
| `hero-01` · Khương Tử Nha | `hero-static-r1/thai-at-chan-nhan.webp` — wrong identity and gender | WRONG → REPLACED | Existing dedicated `portraits/jiang-zia.webp` |
| `hero-03` · Dương Tiễn | `hero-static-r1/ngao-binh.webp` — wrong character; first replacement was also wrong because it depicted a man | WRONG → REPLACED | Female `hero-static-r1/duong-tien.webp` plus `duong-tien-avatar.webp` |
| `hero-02` · Na Tra | Exact direct source portrait | KEEP | `hero-static-r1/na-tra.webp` |

The 1280×720 Chromium smoke now checks the live Khương Tử Nha portrait path and confirms the source reference starts closed. A real tu luyện click spent 195 food and 255 gold, granted 128 XP and 3 affinity, and the XP progress remained visible after reload. The QA fixture restores its pre-action save afterward so unrelated construction tests retain their resources. Native R4–R6 previews still cover roster search, combat stats, growth, artifact slots, specialty and skill preview. P02 remains open for a full roster art audit and live validation of skill effects and formation changes. Evidence: `docs/refinement/hero-identity-after.png`.

### P02 CI51 observed corrections

- CI51 `2953e0a5` PASS, 351 pointer clicks, 9/9 gear slots, 58.5 FPS hero screen, no findings/runtime/image errors, 64.2 s soak, Save v4. Hero-06 level 40 paid cultivation: XP 0 to 720, affinity 0 to 3, food -2600 and gold -3400. G00 recruitment PASS. Actual screenshots show recruitment filter row collapsed and growth potential/talent below scroll.
- Fix four-control filter grid and growth XP spacing; split evolution and talent/potential with grouped real +1/+10 actions. Preserve all nine tabs and source art. Capture nine tab images within existing pointer route; no broad QA or mass portrait regeneration. Generic class art remains a limitation. No new missing path or specific mismatch shown in CI51.
- P02 remains OPEN pending matching images of corrected screens and all nine tabs. Do not start P03 or release HTML.

### CI52 review and final visible deltas

- Exact HEAD `6253fb85` CI52 PASS. Read audit, G00 receipt and actual three city areas, nine hero tabs and growth/potential/recruit screenshots. 56 distinct inner plots (28+28), 37 outer, 27 function panels, 378 pointer actions, 9/9 gear hits, 8 recruit cards, 63.7 s soak, Save 4, zero findings/errors/image errors, city and heroes 60 FPS, startup 2.95–2.99 s. The existing focused engine test passed actual page-II housing construction/capacity and save reload. Browser clicked the new plot and opened real build choices, not a completed second-district building.
- Page II had visibly duplicated page-I ground. Create separate painted 4 x 7 district ground, normalized 1440x760, SHA256 f3ed3b18ab482a651410732611ef1ef745685351c9da02d9082c8387af3b7e0c. Keep all 27 sprites, original plot identities/unlock rules, common queues and Save v4. Measured 28 anchors on the new art; suppress duplicate decorative foundations and use page-local plot number. Manifest makes the new asset part of the existing offline build. No changes to engine or economy.
- P02 recruitment filter now fits, XP and cultivation work, all nine tabs render. Actual skill screenshot shows preview pushing real skill cards out of view; move the real controls above a collapsed, clearly labeled shared VFX preview. Potential screenshot shows fifth row clipped: two-column compact grid for five attributes. No fake skill or new portrait claims. Generic class art remains visible and limited.
- Existing test now also upgrades page-II housing, builds page-II market, checks increased real gold production and both records after reload. Existing pointer route checks three distinct grounds and real skill cards. No extra workflow. P01 expanded and P02 stay open until exact-head screenshots and results confirm these deltas. Do not advance P03 before acceptance.

### Owner visual acceptance — P01/P02 polish (2026-12-08)

- CI53 PASS is the baseline, not owner sign-off. Owner requires actual matching screenshots, motion evidence where relevant, self-review of UI/UX, art, logic, consumers, performance and Save before advancing any screen. P03 remains closed until owner approves.
- H01 correction supersedes the previous male identity decision: Khương Tử Nha must be female, like the owner's direction for Dương Tiễn. Current tree and restored R1 registry contained no dedicated female Khương portrait; reuse the two already produced WebP blobs, full 640x960 / avatar 256x256, with manifest SHA256 checks. Keep original legacy Jiang art and all source lock files intact. Freeze Dương Tiễn images and other manifest rows separately; no wholesale asset exemption.
- C01/C02/C03: compact command header without shrinking the required fresh-account guide; open/locked/under-construction plot indicators, selection and existing architecture preserved. C04: isolated district review builds six actual structures with doAction/advance, then Chromium clicks housing upgrade, captures populated/pending/completed and checks Save reload. Virtual clock only for completion, not FPS. C05: feedback tied to successful build commands and actual settled level increases. C06: keep real function panels and state-derived values; display opened inner land. Unverified D08 consumers remain HOLD, not implemented by a visual cue.
- H02/H03/H04: visual hierarchy for live stats, actual allocated points, successful cultivation/potential feedback and requested persisted +1 potential proof. H05: current nine gear slots with direct access to existing filtered inventory/comparison, no separate equipment engine. H06: real item description or stats; H07: five specialty rank indicators; H08: retain existing real skill controls above optional labeled preview; H09: distinguish active/unlocked matrix; H10: click troop image to focus quantity, existing allocation action; H11: actual title progress; H12: retain explicit fallback provenance and correct H01, no mass portrait generation. None of these prove every individual skill, artifact, matrix or title consumer.
- Capture existing per-tab Chromium images and short GIFs from actual browser frames for construction/cultivation/potential feedback, not mockups. Exact-head CI and visual review still pending. No Engine, Combat, Save, other asset or release change. No new workflow.

### CI54 observed blocker closure (F01–F06)

- Exact baseline `a1bdb9e8` CI54 PASS, 362 clicks, no runtime errors, 59.2 FPS city/heroes. Real images: new female Jiang Ziya bound correctly, six constructed second-district buildings, actual i10 level 1→2 reload, hero-06 XP/affinity and potential +1. Owner has not approved. P03 remains closed.
- F01: three partial plot hits and command overlay in actual populated screenshot. Reserve normal desktop command rail outside map, reserve bottom tools/production space, shrink oversized empty-plot hit regions to visible markers. Expanded inspector keeps its existing temporary modal layout. Record real center and usable hits for all three zones. Preserve 93 IDs, all anchors and 27 sprites.
- F02: merge duplicate source-stat details into existing expandable data panel; compact real stat grid and keep active panel scrollable. Remove empty gear repair/forge placeholder, retain real repair/forge controls when equipped.
- F03: existing successful-action event now adds two expanding rings and six finite CSS sparks with gold/jade tones; no canvas loop or assets, honor reduced motion/effects off. Capture actual GIF frames with measured intervals. These are UI cues, not new gameplay/production mechanics.
- F04: reuse isolated district review context with disclosed seeded compatible items and idle level-40 hero; pre-equip one source weapon using real engine. Browser clicks comparison, replaces gear, equips artifact, activates matrix; check persisted state and capture equipped/active screenshots. Engine dry-run confirms eligibility only. This does not prove all artifact combat casts or every D08 consumer.
- F05: stable round-robin by actual portrait path within today's-offer and other candidate groups; preserve all IDs, search, ownership and offer gates. No mass render, no identity misrepresentation. Generic class portrait reuse remains a limitation.
- F06: artifact HTML bytes CI52 62,497,601; CI53 62,973,178; CI54 63,053,007 (only +79,829 vs CI53). Fresh startup 2.97 / 3.87 / 4.53 s; late-game largest long tasks 992 / 1204 / 1491 ms. Single-run CI differences are not a controlled benchmark. Replace per-byte callback base64 decode with native Uint8Array.fromBase64 when available and simple loop fallback; preserve gzip roundtrip and every asset. Record asset table, decode, inflate, execution, save load/advance and first render marks. Exact cause and improvement require new measurements; no lag-free claim.
- No new workflow, no engine/save/combat or portrait asset modifications, no release. Reuse CI54 audit route. Owner acceptance remains OPEN until matching screenshots and GIFs are reviewed.

## Combat VFX — IN PROGRESS

Normal and critical damage now recolor the source SVG as well as its impact ring and floating HP/loss numbers. Damage uses vermilion (`#f04438` / `#ff453b`); healing stays jade (`#57e58b`).

Chromium replayed a real saved manual battle from the G03 multi-army fixture. Across the sampled replay, normal damage VFX resolved to the red tint, red ring and source-image filter; damage numbers were red; there were no page errors. Capture: `docs/refinement/replay-vfx-after.jpg`. That siege replay had no recovery event, so the live healing cue still needs a replay sample.

## Build and review boundary

The asset manifest now supplies a runtime path for every listed file. Offline packaging embeds the new city terrain and replacement sprites and skips their superseded `art09-buildings` copies. Combat Engine rules, save migration and runtime data remain unchanged; the only non-art source change in this increment passes Node's configured proxy option to the pinned R3 importer during builds.

The desktop menu smoke review also found two Chinese heading fragments on the Vietnamese Khoa kỹ screen; both are now localized. Its assertion now checks the actual 19 research branches and 570-level limit instead of an absent `UNKNOWN` label.

The Web/PWA and offline build now passes: MAP02 sliced 215 tiles, ART13 verified two scenes and 27 sprites, the pinned R3 source asset passed its Git blob check, and the latest offline HTML is 61,729,876 bytes with 88 bundled modules. The build launcher now passes the configured proxy option to its Node child importer. The 1280×720 browser smoke completed all 12 main screens, hero growth and saved XP, live construction, demolition, recruitment, equipment, troop training, a real march and saved battle report; it also passed the R4–R6 preview checks with zero browser runtime or console errors. Its recorded PvE outcome is a retreat and is documented below. The staging copy must include `art-source/`; the saved onboarding install script has been updated to include it. Its draft still requires publication for future environments.

## Commits on the review branch

- `4fbf3a9` HUD menu and dock alignment.
- `38b04c1` exact missing-resource message.
- `616ce96` defer city management rendering and skip hidden directory quotes.
- `85d5ba3` legible construction budget table.
- `a1e9329` keep the camera mounted and add pointer profiling.
- `eed6bee` widen city controls and color damage feedback.
- `51e28fb` replace five duplicated city building sprites.
- `576fd66` upgrade inner and outer city terrain and replace weak building art.
- `2384604` add five city sprite replacements and widen the world-map inspector.
- `9edc062` correct two mismatched immortal portraits and record P02 assets.

## Remaining acceptance work

- Verify the jade healing effect in a recorded replay containing an actual recovery event; check VFX cadence and reduced-motion behavior.
- Finish P01 acceptance and P02; continue through P03–P16 in order.

## Runtime finding to carry forward

In the desktop smoke path, an 18-unit dispatch against Tây Kì produced an actual 50-round retreat, seven dead, four wounded and no loot. The PvE screen and saved report render that outcome correctly. Combat Engine remains LOCK, so this refinement does not change the combat balance or turn that result into a win; retain it as an open gameplay acceptance finding.

## CI58 checkpoint and P03 inventory closure — 2026-12-08

- Exact baseline `eaff7e2c`, CI58 PASS. 405 real clicks, 93/93 plots, 9/9 gear slots, consumer receipts, Save v4, no runtime/image errors. Startup 2.22 s fresh / 2.25 s late-game median; 96 duplicated catalog image references replaced with exact equivalent values, asset table unchanged. This is technical acceptance, not owner aesthetic sign-off. Owner explicitly requested continuation of the whole product rather than playing unfinished increments. Carry portrait reuse and modest VFX forward; do not release an intermediate HTML.
- Actual CI58 `view-inventory.png`: horizontal filter strip clips Nguyên liệu / Nhiệm vụ, selected item repeats visual hierarchy and comparison extends below fold. P03 batch: fit all nine filters in two rows at desktop, show real item-copy counts/capacity, compact item inspector and retain comparison, harmonize merchant/forge/equipped palettes, correct equipped slot names (nine equipment and four artifact slots), use actual item icons and existing enhancement rank. Match bag slot using existing engine equipmentSlot, preserve legacy mode and all original actions/quotes/source labels/HOLD restrictions.
- Avoid building hidden merchant/forge/equipped card content and quotes on every bag selection. No engine, combat, economy, Save, asset or release changes. Existing pointer route now captures four P03 tabs and checks all nine filter centers; existing G00/P02 consumer checks remain unchanged. P03 OPEN pending exact-head images and existing CI. Proceed sequentially P04–P11 after focused closure; no owner interruptions solely for intermediate builds.

## CI59 review / P03-P05 observed layout closure

- CI59 exact head `3758d474`: artifact SHA256 ce3befa6a07f2cea773b6d10d393a55951551d3a179567d13a23cd85e28387b2 verified; 416 actual clicks, P03 9/9 filter centers, 4 actual tab screenshots, all P02 receipts intact, 0 findings/errors, fresh startup 2.18 s, late-game median 2.13 s, inventory/army/world 60 FPS. Actual fixture has three legacy equipment slots per hero, not evidence of all 13 populated modern slots.
- P03 screenshot review: all filters now visible. Merchant/forge still showed long clipped grids; paginate six desktop cards (eight at >=1600) with fixed footer and independently scrollable item grid. Keep all catalog entries, quotes, locks and actions. Existing comparisons may still scroll. 
- P04 screenshot: troop row squeezed by the family/search/count/pager rows; art took 41% screen width. Reserve 72% for functional work area, 42% of body height for list, keep 4 troop cards (5 wide), compact stats and retain training button. No new troops, art replacements or cost/engine edits.
- P05 screenshot: inspector covered actual terrain filters and level select; CI59 flagged 28 covered elements (27 campus buttons plus level select), and partial hits. Reserve a distinct right-hand inspector width; terrain picker remains in map viewport and aligned right, including at open inspector. Campus areas retain their existing interaction/ownership identities; overlap with other map markers or HUD may still remain, so do not claim all campus hits resolved. Preserve zoom, pan, eight terrain filters, five armies and faction data.
- Extend existing screenshot route only: P03 next/back pager, P04 five tabs and actual troop card selection, P05 all eight filters/level/find center hits with inspector open. CI60 images pending. No gameplay/Save/assets/workflow change, no release. P06 onward remains open.

## CI60 actual review / P03-P07 continuous closure

- Exact CI60 `55a7a0b3` artifact SHA256 714139a061dbd5047084f87789ef9e9ab6bcf2077bf17c65f82f280fbdb711bd, verified. FAIL only world/terrain/wonderland: reopen-inspector button covered terrain while closed. P03 nine filter hits, actual merchant/forge paging screenshots, P04 four troop card hits and selected troop receipt, P05 open inspector eight filters + level + find usable, five armies, 398 clicks, zero runtime/image errors, Save 4. Covered count 28 -> 0 (partial/clipped map items remain). Fresh startup 3.25 s vs CI59 2.18; late median 3.17 vs 2.13, long task 1338 vs 865 ms. CI60 HTML 51,339,022 bytes; preserve CI58 bundle dedup, do not infer startup cause from one CI pair. Combat samples 58–58.8 FPS, city/army/world 60 FPS.
- Actual P03 four screenshots: six merchant/forge cards and separate pager now fit. Actual P04 five tabs: restored four unit cards and training area, shared family art remains. Move army panel into camp above reserve/queue status. Correct P05 closed inspector reopen control by moving into existing toolbar (not overlapping terrain); retain map camera reconciliation and actual eight terrain actions. Existing audit checks both open/closed geometry and reselects unlocked troop for train-button hit.
- P06 actual live battle and after-command screenshots: G03 overlay obscures left HUD; move summary into top center. Wall damage use bounded warm impact and readable orange numbers, preserve red damage / jade healing / blue MP and existing event-specific art. Actual combat engine/canvas remain locked. Existing three MP3 assets embedded; reuse march audio after accepted dispatch; add original short event-triggered sound cues from live timeline via Web Audio with gesture unlock, sound setting, visibility and dedupe. No new file/asset or continuous animation loop. Playback audio/recovery still need evidence; do not claim heard audio from headless screenshots.
- P07 actual challenge screen: three long cards, G03 overlay covering tower, current Buzhou action clipped and numeric army count narrow. Place army panel in existing tab row, compact three cards, preserve real gates, reward values, five doors and all original action handlers; retain route selection and source labels. Existing pointer route captures live command GIF and checks three visible challenge action centers (including disabled gate controls). This is UI improvement, not proof of endgame win or every loot consumer. P06/P07 remain OPEN pending matching CI61 evidence.
- No new workflow, no asset/Combat Engine/Save change, no release. Continue P08–P11 once direct blockers closed.

## CI61 review / P08-P09 continuous closure

- CI61 `0b214508` exact artifact SHA256 2ccf3271e6d98c4e2fb014883f47b6985be0ea8fbafacfabe42eda674ecd2f22 verified; 407 actual clicks, 13 views, no findings/errors/image errors, covered count 0. P04 4/4 troops, enabled train hit; P05 open/closed inspector 8/8 filters, level/find/reopen and five armies. P06 six actual GIF frames 2.52 s show red troop HP damage and orange wall HP event, HUD clear; P07 all three challenge buttons center hit. Layout closure, not proof of endgame win or audible sound. CI61 startup 3.31 s fresh/3.17 s late median, long task 1339 ms. Retain lossless asset dedup (HTML 51,346,225 bytes); no speculative startup changes. Combat replay 57.2 FPS, live 58.8, most screens 60.
- P08 actual screenshot: show exact next-level quote, conditions, progress, queue, provenance disclosure. Market default two distinct resources, use existing d05TradeQuote result in four fields, preserve pricing/limit formula. Earned items use existing source icons; tax morale progress.
- P09 actual screenshot: event grid truncated, guide sparse. Guide progress/current action, D07 chapter claimed/ready counts. Event categories retain original actions, one selected activity card with real enabled-action count; build only selected tab. Existing art reused, generic glyph where missing; pending choice prioritized. No reward/probability/currency change.
- Existing route reuses isolated district fixture with academy and market to start research, submit 100 food -> timber, verify saved receipts and free spin; six event tab screenshots. Enable sound only in isolated battle fixture and record live scheduled cue; not proof of audible output. No workflow/engine/canvas/asset/Save change or release. P08/P09 OPEN pending exact CI62 evidence; continue P10/P11.

## CI62 review / P10 and P11 earned continuation

- Exact CI62 `6bebdeb0`, artifact SHA256 e9cb573b99e2c065c5cad009070e4d2125732a651ef91b52b1f6b7fdf7feab30, verified. 434 pointer actions, 13 views, zero findings/runtime errors/covered controls. Real district research tech-01 level 1, cost food120/timber60/stone40/iron40/gold506, 178.22 seconds; actual trade 100 food -> 67 timber, used100, Save4; spin first receipt, Save4; live Web Audio cue wallHit observed, audible quality not independently heard. Startup 2.38s fresh/2.34s late median, max long task 947ms, combat live 60 FPS/replay 58.9. Preserve lossless asset table.
- Actual CI62 P08 research action below fold; move same action above detailed cost/source notes. P09 honor/war cream rows washed out; use dark cards, clear disabled state, no reward/gate changes.
- P10 actual library: long full-width records, redundant lower pager. Retain exact category/search/page and all original record data/provenance; select one real record via rail, skip pointless serialization when query empty. Reports: preserve win/loss search, use paged record rail and selected detail, real report counts, empty-state world/PvE actions. Settings: clarify sound/effects, honest Web Desktop/offline scope, remove irrelevant APK release claim, preserve existing Save/export/import.
- P11 actual G00 route CI62 reaches city3, tutorial6, first real win and two artifacts, 23.06 in-game minutes with no granted test resources. G01 verifies 629 loot pool, real six-round fixture victory and actual equipment consumers, not an earned endgame route. Existing post-intro guide was permanently stuck on Chapter II. Continue guide using exact open required D07 tasks, real claimable reward and next objective navigation; no engine balance/reward/unlock or save changes. Extend the existing G00 browser route after original acceptance to claim Chapter II q1 on same earned Save, review real first-win report/replay, select second library record, persist reduced-motion setting. No new QA workflow. Full Chapter II onward, economy pacing, all PvE/endgame gates, audio quality, portrait diversity, premium VFX remain OPEN; no FINAL HTML.

### P11 earned route — actual Chapter II closure at CI62 gameplay rules

- Decoded the verified CI62 offline bundle, used the exact embedded image-reference values and original engine module factories in Node (no browser emulation, no save mutation, no gameplay changes). Replayed all 21 G00 commands at recorded timestamps, matched every recorded resource balance to <0.00001 and the final balance to <0.001, reached citadel 3 at 23.0568833 in-game minutes. CI63 changes only guide presentation in engine.
- At Chapter II q1 claim, gold 642.095747 -> 842.095747. With only required reward, Canh tác thuật cost506 and the next Chinh binh thuật cost509 leave a shortfall of 171.795341 gold; gold production 27/h implies ~6.36h passive wait. The already-completed optional q3 (Rèn trang bị) grants 200 gold with existing legal rules, removing this shortfall. Replayed with q1/q3 claims and both actual research orders/settlements, then q2 claim; both techs level1, gold279.313571, at 28.9974833 in-game minutes. Fix guide to offer any already-earned, affordable-to-store reward after required ones, without requiring optional objectives or changing balance.
- Continued from that same earned state: Khương Tử Nha level3 and 38 troop-03, Na Tra level1. Actual legal scout/raid land-65-60 level2 Hồ nước (7 guards) won in 1 round, zero dead/wounded, food110, claim c2q4. Actual legal scout/capture land-65-63 level1 Mỏ đá (6 guards) won in 1 round, zero dead/wounded; confirmed 3 troop-03 garrison, settled occupation and return, claim c2q5. Chapter III open at total 46.3474833 in-game minutes; all six Chapter II objectives done, five claimed, c2q6 optional reward available. Final 35 troops with hero + 3 garrison, 3 real wins, no active army, connected owned land produces 7 stone/h, gold827.017571, food3028.057543, timber2457.957566, stone2205.975588, iron2015.226547, jade4.163743, hero HP141/MP20. This is an exact-engine accelerated-clock route, not elapsed human play or Chromium endgame proof.
- Local trace SHA256: required-only bc24ece7aaa561aba45d2347b5b395f6a5b2639c75fab89a93882baee51826c5; completed research c0695e065836666dabe7a5ac495a2fe9c0ea59ecd715114ea81234b3a7921215; raid/capture f3ee500898631c8e6ac50b7c4095ad5eafd646e29085e5630651fc1af479a35e. No economy rebalance justified by this Chapter II route. Remaining: mana recovery, logistics of garrison, chapter III onward, tower/mountain and boss earned progression, real visual quality, final long-task and product closure. CI63 continues uncancelled, exact-head next CI needed for this narrow guide correction.

## CI64 / P11 earned Chapter III continuation and atomic event rewards

- Exact CI64 at `f63e4371`, artifact SHA256 861dd2a4f0d0ef62237665b4dd56c5d2341d9fcfaa3cb04a076415b193857e8d, PASS; G00 chapter-II receipt, earned report/replay/library/settings persistence and existing pointer route passed. Fresh 3.45s / late median 3.40s. Retain CI58 exact asset dedup. 
- Restored the earned Chapter III entry by replaying the saved Chapter II trace at every arrival/occupation/return boundary against exact CI64 module factories; matched resource and hero snapshots. Capital recovery MP20->290 within 20 game minutes, HP141/141. Actual production/claims/training and clock advances <=8h each: city4, two squads, city5, market1, granary2/storehouse2, legal Tát Kiên recruit level101 for 266 gold+1 jade (D01 explicitly retains source starting levels), tower1 loss after 24 rounds. No change to locked source levels, recruit quotes, NPC counts, EXP or build prices.
- Same earned account recruited Chúc Cửu Âm from actual hostel offer for 230 gold+2 jade; tower1 victory 24 rounds, +68 gold/+42 food. First legal mountain attempt elfland:300:1 against 1398 source guards, 170 troops, loss after 3 rounds, 119 dead/51 wounded, no loot. Chapter III 4/6 done (4 claimed), first mountain win and optional enhancement outstanding. At 8105.598 game minutes from new account, city5, four heroes, no active orders, gold5678.299867, food1106.231164, timber1554.117444, stone5752.612646, iron6775.941460, jade55.400746. Khương Tử Nha HP0/156 MP45/315; Chúc Cửu Âm HP135/695 MP476/476. Persist the actual local earned checkpoint/trace separately from production, do not reset or grant catch-up resources. Real tower win, not a mountain/Boss victory.
- Demonstrated economic defect at timestamp 1796612346767: Tuần Du legacy event intended +900 gold, gold5234.817571 with cap5300, received65.182429, lost834.817571 but receipt consumed. Subsequent Điểm Danh lost500 gold, daily gift lost163.763 food+300 gold, Miếu Hội lost700 gold. No retrospective regrant to already recorded receipts (avoid duplicate rewards). Implement exact resource-capacity check for explicit LIVE_EVENTS, PRODUCT_ACTIONS and R4 reward grants only; aggregate reward rows, check after costs within existing cloned doAction transaction. Production, battle settlement, return cargo, storage and all reward amounts unchanged. UI explains retry within activity period. Existing Save v4 receipt semantics intact; no guaranteed reward carryover past daily expiry.
- Local focused proof on verified CI64 bundle with the exact four proposed Engine substitutions, replayed actual earned history through the clipped event: reject missing835 gold without any state/receipt change; paid Sale11.11 rejects without jade charge; four legal hero training actions (255+255+255+340 gold) create room; retry same command ID grants full900 (4129.817571->5029.817571), original receipt recorded once; same-command replay no duplicate, new-command duplicate rejected. This diagnostic branch is NOT substituted for the ongoing city5 checkpoint. R4/product share the same helper; exact-head CI pending. Further focused work: HP0 recovery, clinic, population/training capacity, earned army strength and mountain gate, then chapters IV–VIII. No new asset files or release in this batch.
