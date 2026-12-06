# P6 — GODLIKE runtime art integration
Baseline: 498471308ce1359b1ed250a9b3cf1204d2b37c99, CI #6 PASS, artifact 15998593527, SHA256 483567dce78f0b30312829e991e8a7122caa44e23274293e7851ba84f9528a68. Actual replay confirmed real damage and artifact, but figures overlapped and scene was plain. Keep original 126 P5 assets and source files. No full-screen mockup embedded.

- 3x3 representative formation: maximum nine visible figures per side, no added troops, complete counts in roster, no combat grid/rule changes.
- Reuse source valley backdrop (manifest verified), with previous grass foreground; reuse existing exact-ID HD art for hero-01 Khương Tử Nha and hero-02 Na Tra if canonical name also matches. Source portrait path is fallback; do not deduplicate shared source images or modify source catalog.
- Real event VFX: colored ground seals (decorative, not status), trails from actual attack/cast, actual wall damage separate from army HP. Colors use presentation/hero identity, not inferred elemental damage.
- 27 building types × four visual upgrade overlays (levels 5, 10, 20, 30), original base building art retained. Decorative roof ornaments, side pavilions, lanterns, flags, seals and aura; NOT independent architectural rebuilds. No unlock/level effects.
- Equipment uses source quality Phàm/Lục/Lam/Tím/Cam/Đỏ; empty slots remain neutral. Actual combat power/gear only; no fake enhancement or stars.

## Portrait preservation correction
HERO STATIC FINAL prior handoff: 482/482 bindings: 29 unique, 7 substitutes, 446 occupation-based; ZIP Dacky_Hero_Static_FINAL_Source_Patch.zip and HTML previously delivered, not committed according to handoff. Original archive not found in current file search. No re-render or substitution for those rows. Shared images may be deliberate; classify as SHARED_APPROVED_OR_SOURCE, not missing. Current source registry preserved verbatim. Recovery must use exact original ZIP and manifest, verify path and checksum before binding. Current source paths grouped in P6_SOURCE_PORTRAIT_GROUPS.json; no deduplication or missing count inferred from reuse.

Changed bindings: import; layer helper; primary tier; primary stage overlay; plot tier; plot stage overlay; hero exact portrait; hero HD binding; roster HD; recruit HD; field portrait HD; battle panel HD; gear rarity; actual bag rarity; actual detail rarity; hero frame; actual hero power; formation cap; actual formation presentation; preserved scene art; more recorded event cues; effect positioning; wall damage consumer; actual siege number; artifact tier data; artifact quality frame; formation sigils; preserve soldier art; actual arc animation; formation metadata; cache revision; precache visual assets; formation runtime smoke; capture real VFX after decode; freeze correct relative paths.
Optional anchors not changed: none.
Exact-HEAD Chromium pending; prior CI PASS does not certify new visuals. No Engine, Store, Save v4, D01-D08, merge or deployment changes.
