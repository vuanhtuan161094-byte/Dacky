# COMPACT06 — total UI density rebuild, batch 1
Owner report: library screenshot with redundant titles, source metadata, separate field labels, note and pager taking a disproportionate vertical region. Actual screenshot is owner supplied; estimated old red rectangle is about 38% of its workspace, not a measured browser DOM baseline. CI199 at 34394de677e1313de426586fb7c2618e733872fd is build/LOCK PASS but Chromium was still running at implementation; no unverified runtime acceptance claimed.
## Audit inventory and scope
| Screen | Action |
| --- | --- |
| City | CITY FINAL LOCK: inspect only. |
| Heroes | HERO01: inspect only, no changes. |
| Inventory | TRM05/CI199: inspect only, preserve pending acceptance. |
| Army | Merge result count into search; collapse explanatory source-stat note, preserve quote and controls. |
| World | Preserve map and route geometry; inspect only. |
| PvE | Reduce deck chrome; only identical static headings removed. |
| Tech | Compact academy header; redundant instruction into title; preserve research queue. |
| Library | Remove redundant standalone title; original provenance accessible from raster info disclosure; category/search single row; pager below record rail; larger art; fill available height. |
| Quests | Compact deck spacing, eliminate strictly duplicate static headings only. |
| Events | Move two explanatory notes into tab strip, keep claim capacity accessible; compact cards. |
| Market | Compact search/deck spacing, no change to offers or trade controls. |
| Reports | Compact four counters, move source note into info disclosure; more room for actual reports. |
| Settings | Compact deck spacing and strictly duplicate static headings. |
## Safeguards
No asset, engine, catalog, save, item ID, action, offer, combat, city/hero/map geometry changes. Only move existing DOM controls; explanatory information remains retrievable. Compact class toggles off on locked views and active battle. Exact duplicated headings with no additional content or controls may be hidden. No global selectors. Retain CI199 and all previous gates.
## Acceptance
New independent compact06 Chromium gate produces 13 real screenshot views, per-screen top-chrome/viewport geometry (diagnostic, not a blanket aesthetic score), visible controls and duplicates, source search for 6196 and actual raster binding, one-row toolbar <=58 px, pager below rail, record height >3x toolbar height, info disclosure and real second page. Full Options fixture only; no earned progression. No claim all 13 are visually accepted until artifact review. No merge main.
