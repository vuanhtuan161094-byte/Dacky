# Dacky product refinement

Branch under review: `review/dacky-premium-visual-rebuild`

## P00 · Shared UI — IN PROGRESS

- City-only HUD keeps battle controls off the city screen. The navigation dock stays put during resource updates. Selecting a building updates the command rail without recreating the city scene or moving the map camera.
- At 1440×900 the building inspector opens to 760 px, with a 26 px title, larger resource text, and a full construction budget. Tablet width scales to 680 px; phone width fills the 390 px viewport. The phone budget table now fits inside the panel without page-level horizontal scrolling.
- The city pan handler batches pointer movement to one camera update per animation frame.
- Earlier Chromium profile at 1440×900, fresh save, 27 building selections: DOM count 532 → 352; click-to-two-paints P95 41.1 → 31.7 ms; observed P95 frame time 33.3 → 16.8 ms. Short windows still recorded occasional frames over 100 ms. These local headless samples are not GPU or long-session memory acceptance.
- Evidence: `docs/refinement/hud-art-before.jpg`, `hud-art-after.jpg`, `city-art-before.jpg`, `city-art-after.jpg`, `city-inspector-after.jpg`, `city-inspector-mobile-after.jpg`, and `profile-before.json` / `profile-after.json`.

## P01 · Citadel and city maps — IN PROGRESS

The previous interior map was dominated by repeated stone rows; the outer map was a field of flat green blocks. Both now use dedicated 1440×760 painted terrain, with buildings and available plots layered above them. The inspector opens horizontally from the right and uses the available desktop width.

- Interior terrain: `assets/city-refinement/inner-city-ground.webp` — walled stone courtyard, water, gardens, bridges and a central axis.
- Outer terrain: `assets/city-refinement/outer-city-ground.webp` — valley, hills, river and connected paths.
- Map captures: `docs/refinement/map-inner-after.jpg` and `map-outer-after.jpg`.
- All 27 runtime building sprites were checked in one contact sheet; 13 assets with wrong bindings, weak detail or conflicting perspective were replaced. The sheet loaded with zero broken images: `docs/refinement/city-assets-after.jpg`.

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
| `citadel`, `wall`, `government`, `academy`, `altar`, `hostel`, `embassy`, `clinic`, `housing`, `market`, `foundry`, `barracks`, `training`, `skirmisher` | Individually bound assets look coherent in the contact sheet; keep for now | `assets/art09-buildings/<id>.webp` | KEEP · provisional |

New source PNGs and their generation sheets are in `docs/refinement/source-art/`; manifest rows record object ID, purpose, size, format, source, audit finding and runtime binding. Runtime WebPs use transparent 520×320 cutout canvases. The 14 KEEP assets still need a full-size audit in their actual map placements. P01 gameplay, build/demolish, plot unlock, save/reload, production and upgrade interaction acceptance remains open.

## Combat VFX — IN PROGRESS

Normal and critical damage now recolor the source SVG as well as its impact ring and floating HP/loss numbers. Damage uses vermilion (`#f04438` / `#ff453b`); healing stays jade (`#57e58b`).

Chromium replayed a real saved manual battle from the G03 multi-army fixture. Across the sampled replay, normal damage VFX resolved to the red tint, red ring and source-image filter; damage numbers were red; there were no page errors. Capture: `docs/refinement/replay-vfx-after.jpg`. That siege replay had no recovery event, so the live healing cue still needs a replay sample.

## Build and review boundary

The asset manifest now supplies a runtime path for every listed file. Offline packaging embeds the new city terrain and replacement sprites and skips their superseded `art09-buildings` copies. The review workflow permits changes only inside the scoped `assets/city-refinement/` folder; it continues to freeze combat rules, save migration and all other source assets relative to `eed6bee`.

The full production build remains blocked at `scripts/prepare-map02.py`: its remote source returned HTTP 403 during the earlier build attempt. The onboarding draft allows `dackytruvuong.com`, but it has not been published or applied yet.

## Commits on the review branch

- `4fbf3a9` HUD menu and dock alignment.
- `38b04c1` exact missing-resource message.
- `616ce96` defer city management rendering and skip hidden directory quotes.
- `85d5ba3` legible construction budget table.
- `a1e9329` keep the camera mounted and add pointer profiling.
- `eed6bee` widen city controls and color damage feedback.
- `51e28fb` replace five duplicated city building sprites.

## Remaining acceptance work

- Complete the full-size audit and map-placement review of the remaining 14 building assets.
- Verify the jade healing effect in a recorded replay containing an actual recovery event; check VFX cadence and reduced-motion behavior.
- Finish P01 interaction and save/reload acceptance, then continue through P02 onward in order.
- Re-run production build after the map source access is available.
