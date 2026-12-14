# TOTAL UI RASTER MIGRATION — TRM01
**Design audit only · baseline CI194 PASS / 525368b5b685b800cd2c8b24f02f32aee0cb159e.** Production branch stays unchanged. Do not treat local RASTER R1 candidate as a merged or accepted runtime.

## 1. Evidence and limitations
- Current premium manifest contains 234 exact SVG paths: 39 icons, 77 named supplemental item illustrations, 108 legacy building overlays and 10 effects. Two more are crest.svg and heroes-atlas.svg in the embedded table. The machine-readable ledger lists every path, ID, name/quality when given, disposition, planned cell and guard.
- Local CI192 original HTML table: 2,944 paths, 2,293 distinct data payloads and 236 SVG paths. Current GitHub comparison 231f443b→525368b5 has no asset or asset-manifest changes. The RASTER R1 candidate bearing CI194 build revision has 3,010 paths, exactly 66 new raster resources, same 236 old SVG path names and payload bytes. The local full CI194 ZIP is incomplete (official 423,818,080 bytes; local 406,847,488); the build header is recoverable but a fresh full ZIP SHA and new browser run are not established. This is a source and embedded-inventory audit, not proof every asset appears in a live session.
- At exact HEAD, premiumIconPath is a shared resolver, not only a HERO01 resolver; navMarkup uses 13 premium icons. itemArtBinding prefers real mobileImage/localImage and then premiumItemPath. None of the 77 supplemental item IDs has a direct matching n_item_ID image filename in the pinned mobile-source manifest; aliases or other sources are not excluded. Their original representative artwork provenance is retained.
- No runtime, Save, gameplay, engine, city, combat, asset or build modifications in TRM01.

## 2. Disposition of 236 embedded SVG files
| Group | Count | Decision |
|---|---:|---|
| Navigation | 13 | P1 raster candidate, isolate locked consumers |
| Shared UI icons | 26 | P1 raster candidate, reuse R1 atlas first |
| Item ID illustrations | 77 | P2 candidate, exact ID/name/quality and HOLD verification |
| City building overlays | 108 | HOLD: CITY FINAL LOCK and legacy reachability |
| Shared VFX | 10 | HOLD: combat; UI skill preview may get separate raster |
| Crest | 1 | P3 brand review, not automatic replacement |
| Legacy hero atlas | 1 | HOLD: approved portraits and fallback reachability |
| Total | 236 | 116 static replacement candidates + 1 brand review + 119 HOLD |

The 116 are candidates, not confirmed visible deficiencies. Do not delete SVG simply because a raster is available. Existing item/source asset names and exact fallback semantics must remain.

## 3. Dynamic SVG and code art
- **D01 HERO01 — runtime SVG generator** (22 +1 unchanged/failure profile): `src/hero-ui-fx.js` / heroFxProfile, playHeroUiFx, svg, scene. REPLACE_WITH_RASTER_R1. 23 alpha WebP frame atlases; preserve event/result, ms, reduced-motion and anchoring. R1 bake has 565 frames; art approval still pending.
- **D02 HERO01 — semantic icons** (26): `src/hero-ux.js` / heroUxIcon, shapes. REPLACE_WITH_RASTER_R1. Reuse 6×6 raster master; preserve aria-label and tooltip.
- **D03 HERO01 — group nav icons** (5): `src/hero-components.js` / icons, heroStudioTabs. REPLACE_WITH_RASTER_R1. R1 icon aliases; keep five groups.
- **D04 HERO01 — element icons** (7): `src/hero-components.js` / heroElementIcon, elementShapes. REPLACE_WITH_RASTER_R1. Kim/Mộc/Thủy/Hỏa/Thổ/Phong/trung tính; no rules change.
- **D05 HERO01 — portrait ornament** (7): `src/hero-components.js` / heroStudioStage, motifs. REPLACE_WITH_RASTER_R1. Seven transparent raster backdrops; preserve approved portrait pixels, bounds and static motion policy.
- **D06 HERO01 — indirect icon consumers** (indirect/shared): `src/hero-game-art.js` / emblem, skillDiagram, mountGallery, enhanceRefinement, enhancePotential. USE_SHARED_RASTER_ICON. Use same atlas through heroUxIcon; no duplicate renders, no changes to actual action/cost/skill.
- **D07 HERO01 skill preview — decorative shared VFX** (1): `src/ui.js` / nativeSkillPreview → premiumFxPath("skill"). UI_ONLY_RASTER_CANDIDATE. Separate namespace from combat; label preview as sample, do not simulate a real cast.
- **D08 CITY FINAL LOCK — tool icons** (4): `src/city-components.js` / ZOOM_IN, OVERVIEW, CENTER, LABEL. HOLD_CITY. Zoom/overview/center/labels are approved controls; proposal only, no change without owner approval.
- **D09 CITY FINAL LOCK — licensed hammer icon** (1): `src/vendor/gvs-sources.js; src/visual-studio.js` / GVS_HAMMER → gvsHammerIcon. HOLD_CITY. Preserve source attribution Lorc/game-icons.net CC BY 3.0.
- **D10 World — dynamic map terrain geometry** (1): `src/map02-renderer.js` / map02-ground. KEEP_FUNCTIONAL. Keep visible chunk/bounds, map hit testing; optional cached raster terrain is separate technical proposal, not static screenshot.
- **D11 World — functional overlays** (4): `src/ui.js` / map02-cell-grid, map02-route, map02-strategy-layer, data-map-minimap. KEEP_FUNCTIONAL. Keep dynamic routes, coords, region marks and minimap interaction. Only pictorial markers/ornament can migrate in separate scope.
- **D12 Battle/replay — shared battle VFX, shader and code cues** (indirect/shared): `src/ui.js; native-ui.css; src/battle-canvas.js; src/battle-command-ui.js; src/artifact-energy-material.js` / premiumFxPath, p5-fx, battle-code-cue, projectile fallback. HOLD_COMBAT. Preserve 151 existing VFX, licensed sprite sheets, battle engine, event timing, actual damage numbers.
- **D13 UI feedback — CSS cues (not SVG file)** (indirect/shared): `src/main.js; native-ui.css; src/visual-studio.js` / p01p02Cue, p01PlotCue, p02HeroCue, cityStudioCue, h01-forge-cue, h01-ux-event. SCOPE_BY_CONSUMER. Retain real text, focus, progress and pointer feedback; replace only large decorative animation if approved, never add VFX on every click.
- **D14 Shared — dynamic path resolver** (indirect/shared): `src/premium-art.js; src/item-art-r1.js; src/ui.js` / premiumIconPath, premiumItemPath, premiumFxPath, buildingUpgradeArt, itemArtBinding. SCOPED_RESOLVER_REQUIRED. Do not mutate shared paths. New UI namespace, per-screen resolution and registry integrity. Existing source portraits/items/raster assets win.
- **D15 Vendor — general SVG support** (indirect/shared): `src/vendor/anime-v3.2.2.js` / anime SVG support code. KEEP_VENDOR. Do not patch or strip vendor library for cosmetic audit.

26+5+7 are icon **roles**, not distinct mandatory renders. Seven backgrounds and 22+1 interaction/failure profiles are separate. HERO01 R1 is a prior locally prepared candidate (36 icons, 7 element backdrops, 23 frame atlases / 565 frames, 66 added raster resources); not yet integrated or art accepted. Do not reimplement them from zero or claim all new frames were independently AI-generated. Runtime must play baked alpha frames, not draw SVG or procedural magic geometry.

## 4. Entire UI map
| ID | Screen | Source findings | Decision | Priority |
|---|---|---|---|---|
| G00 | Đăng nhập / thương hiệu | crest.svg embedded, header/login image | REVIEW_BRAND | P3 |
| G01 | HUD / Điều hướng / thông báo / popup | 13 nav icons via navMarkup; shared premiumIcon resource/action icons; legacy glyphs | RENDER_NAV_COMMON | P1 |
| S01 | Thành trì | City R6 raster art; four inline SVG tool icons + licensed hammer; 108 legacy overlays | HOLD_CITY | HOLD |
| S02 | Thần tiên / HERO01 | 26 UX roles, 5 nav roles, 7 elements, 7 stages, 22 interaction profiles + neutral failure, shared premium item/category and skill preview | RASTER_R1_CANDIDATE | P0 |
| S03 | Túi đồ / Rèn / Pháp bảo | itemArtBinding, 77 named supplemental SVG items; category fallback premium icons | RENDER_ITEM_AND_COMMON | P2 |
| S04 | Binh doanh | Existing troop source raster art, shared UI icons through helpers | REUSE_EXISTING_RASTER | P3 |
| S05 | Thế giới | Map02 chunk terrain, grid, routes, strategic layer, minimap; pictorial shared icons | KEEP_FUNCTIONAL | P3 |
| S06 | Thử thách | premiumIcon food/gold/pve/siege/world; battle preview/replay shared | UI_ONLY_RENDER | P3 |
| S07 | Khoa kỹ | Existing source tech JPG; shared fallback premiumIcon | REUSE_EXISTING_RASTER | P3 |
| S08 | Thư tịch | Catalog previews, shared category/art resolution; library nav icon | RENDER_FALLBACK_ONLY | P3 |
| S09 | Nhiệm vụ | premiumIcon quests; shared reward art helper | UI_ONLY_RENDER | P3 |
| S10 | Sự kiện | VIP crest branch; reward/item art and status | RENDER_FALLBACK_ONLY | P3 |
| S11 | Thị trường | Item/trade views, shared item/resource art helpers | RENDER_ITEM_AND_COMMON | P3 |
| S12 | Chiến báo | Replay and battle presentation fallback VFX; shared category icons | HOLD_BATTLE_PRESENTATION | HOLD/P3 |
| S13 | Cài đặt | Shared nav/setting symbols; no direct self-rendered SVG stage identified | RENDER_FALLBACK_ONLY | P3 |
| G02 | Trung tâm quân lệnh | ops-trigger, orders, status and shared UI cue helpers | UI_ONLY_RENDER | P3 |
| G03 | Chiến trường / replay | 151 combat VFX + premiumFxPath fallback and code cues | HOLD_COMBAT | HOLD |
All 13 top-level screens and four cross-screen surfaces (login, HUD, orders, battle) are covered by source classification. Reachability and appearance of actual dynamic states remain pending targeted screenshots/video, not blanket new QA.

## 5. Atlas production design
| Sheet | Grid | Cell target | Sheet size | Occupied / capacity | Purpose |
|---|---|---:|---:|---:|---|
| HERO01-R1 icons | 6×6 | existing master | existing | 36/36 | Reuse, inspect alpha and tiny-size legibility |
| UI-NAV-01 | 4×4 | 160 | 640×640 | 13/16 | 13 coherent nav silhouettes, 3 spare |
| UI-COMMON-01 | 6×6 | 128 | 768×768 | 26/36 | Shared icons; reuse equivalent R1 cells before commissioning new art |
| ITEM-ID-01 | 6×6 | 160 | 960×960 | 36/36 | Manifest order 1–36 |
| ITEM-ID-02 | 5×5 | 160 | 800×800 | 25/25 | Manifest order 37–61 |
| ITEM-ID-03 | 4×4 | 160 | 640×640 | 16/16 | Manifest order 62–77 |
| Interaction short | 4×4 | 160–256 | 640–1024 square | 16 frames | Socket/remove/short confirmation only if required |
| Interaction medium | 5×5 | 160–256 | 800–1280 square | 25 frames | Standard action animation |
| Interaction major | 6×6 | 160–256 | 960–1536 square | 36 frames | Ascension etc.; reuse R1 unless art fails |
The five proposed static sheets are a maximum packing budget (116 assigned cells, 13 spare); not five mandatory new render calls. Reuse existing raster by semantic identity, then pack only missing roles; never redraw approved source art. Exact item atlas cells are in the JSON, 1-based row/column and zero-based index. Cell size estimates are authoring targets, not measured memory/final bytes. Atlases require consistent geometry, straight alpha, safe gutters and no labels, badges, background panels or neighboring bleed. Compress to WebP only after checking appearance at native small sizes; retain source PNG masters in art pipeline as allowed. No SVG-to-PNG tracing or generic recolor masquerading as new item. Preserve actual name/ID/quality; labels remain UI text.
Use 4×4/5×5/6×6 **temporal** atlases for animation, row-major playback, correct contact and settle. No fake success for unchanged/failure; neutral fade, actual receipt drives result. One bounded active UI layer, no pointer interception, reduced-motion/effects-off, no persistent autoplay in overview. No code-drawn magic paths/gradients as replacement art; code handles image playback, position, opacity and timing only.

## 6. Implementation order and acceptance
1. **TRM02** integrate HERO01 RASTER R1 using a new namespaced raster registry and scoped consumers, verify actual source pack and offline embedding. Existing 151 VFX + city frozen. Keep HERO01 info, icons and navigation accessible. Inspect actual before/after screenshots and action videos; only fix defects.
2. **TRM03** shared icons/nav in approved unlocked screens: match R1 reuse by semantic role, make only missing cells. Use contextual resolver (view/component) instead of globally changing premiumIconPath; do not modify CITY FINAL LOCK, combat or approved brand without approval. Verify all routes, labels/tooltips and statuses unchanged.
3. **TRM04** 77 item ID art candidates: verify each actual binding, provenance and HOLD, then render approved missing portraits/objects in batches 36/25/16. Keep source image priority. Show representative low/high quality and comparison, no loss of ID/price/upgrade info.
4. **TRM05** per-screen polish, remaining fallback art: one screen at a time in priority order inventory→army→world pictorial overlays→PvE UI→tech→library→quests→events→market→report list→settings→orders; no changes to locked city/combat/functional map geometry. Each must be independently visually accepted before final lock.
5. **TRM06** cleanup only after exact reference/consumer proof. Do not delete retained SVGs, licensed assets or legacy fallback paths in TRM01–05. Preserve One Game and standalone offline HTML.

Acceptance: real Chromium screenshots and actual result videos; no missing asset decode, atlas bleed or SVG decorative generator remaining in the approved migrated scope; exact data/tooltip/action/state preserved; compare approved locked screens byte/path and image evidence where shared components touched; no new engine/Save/catalog changes; effects disabled and reduced-motion respected; verify offline no network dependency, measured image size/decode cost and pointer response relative to baseline (no arbitrary claimed FPS savings). Record artistic pass/fail manually; technical pass is not owner final lock.

## 7. Locks and artifacts
- CITY FINAL LOCK, 151 combat VFX, Save v4, engine, approved portrait registry, current R6 art and all HOLD preserved. No merge main, no Codex Cloud.
- Source ledger: `TRM01_RASTER_ASSET_REGISTER.json` (236 explicit asset rows + dynamic roles + screen matrix).
- This branch is audit-only; no renders generated in this step, no production HTML rebuilt, no repeat CI194. Candidate R1 assets exist from prior turn but do not equal verified runtime.
