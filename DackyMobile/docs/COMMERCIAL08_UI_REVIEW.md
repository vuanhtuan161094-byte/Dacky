# COMMERCIAL08 — independent commercial UI review and scoped rebuild
Base 7e16b421f459dce361d18c0af18eb8a233c53d33 (CI201 build and frozen LOCK gate PASS; runtime still in progress at execution). Review source: actual 13-screen CI200 compact artifact 16740196280 (SHA256 0d4d85d3cb9bf6de8792ed80f219c1a3fa52e0101a3e6b9cfde41eccc8f51873) and CI200 inventory artifact. Reopened and visually inspected all 13 screenshots, including exact source-ID 6196 library image. No claim of CI201 runtime acceptance before publication.
## Per-screen visual findings and disposition
| Screen | Observation and action |
|---|---|
| City | Keep CITY FINAL LOCK. Distinct coherent illustration/architecture; no change. |
| Heroes | Clear main character and equipment hierarchy; retain HERO01 scope, no change. |
| Inventory | CI200 image overlaps labels and rail categories collapse; COMPACT07 already corrects these, preserve pending CI201 verification, no speculative rework. |
| Army | Only four repeated family illustrations over large empty grid; replace rail art with original per-unit source/fallback and use eight real cards at desktop with one four-category strip; keep training portrait, quote, controls and paging. |
| World | Preserve map geometry, route controls and locked art, no change. |
| PvE | Oversized matching-height challenge cards and text-only tabs; reuse raster tab icons, size cards by content, improve progress and CTA hierarchy. Preserve every challenge condition and action. |
| Tech | Maxed-state wording repeated in list; compact maxed tiles, retain level/effect and MAX state, no new research mechanics. |
| Library | Source detail visually flat; stronger heading, restrained material and fact group. Keep COMPACT07 input-width and provenance gates. |
| Quests | Blank strip below guide illustration, redundant uppercase eyebrow, large text-only task list; use full-width tasks and raster tab art, preserve reward and eligibility. |
| Events | Material hierarchy of selected activity card; retain COMPACT07 disclosure fix and all operations. |
| Market | Duplicate explanatory copy and flat confirmation panel; keep actual form, price, selected city and quote; use small header, distinct confirmation/output. |
| Reports | Redundant total/title bars and nested metric frames; combine original totals and operations into one header, preserve replay and settlement data. |
| Settings | Add clear semantic raster icons to side tabs and compact setting rows; no changed setting values or persistence behavior. |
## Controls
Reuse existing embedded assets, no new art. Scope all presentation changes to unlocked native routes, never city, heroes, map or live battle. Eight-card army pagination is a presentation decision; original source images are authoritative and original fallback preserved. No changes to quote functions, action handlers, catalog, engine, combat, Save v4 or other LOCK. Existing CI201 fixes/tests retained. New acceptance checks for 8 distinct visible/hit-testable troops, raster navigation art decoding, report counters, and diagnostic counts for max-tech and quest list layout. User approval of new art direction still pending actual runtime evidence.
