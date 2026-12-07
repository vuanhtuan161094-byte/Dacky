# Dacky product refinement

Branch under review: `review/dacky-premium-visual-rebuild`

## P00 · Shared UI — IN PROGRESS

- The city-only HUD no longer shows controls reserved for battle. The navigation dock keeps its position during one-second resource updates.
- Selecting a building updates the command rail without recreating the city scene. The map camera and scroll position stay mounted.
- On desktop, the selected-building panel opens to 420–560 px with larger text and a resource-by-resource construction budget. On smaller screens it uses up to 72% of the viewport. The `Quản thành` control is larger.
- The city pan handler coalesces pointer movement to one camera update per animation frame.
- Browser profile on Chromium at 1440×900, fresh save, 27 building selections: DOM count 532 → 352; click-to-two-paints P95 41.1 → 31.7 ms; observed P95 frame time 33.3 → 16.8 ms. Short interaction windows still recorded occasional frames over 100 ms. These are local headless measurements, not a GPU or long-session memory acceptance.
- Before/after captures: `docs/refinement/hud-art-before.jpg`, `hud-art-after.jpg`, `city-art-before.jpg`, `city-art-after.jpg`. Runtime profiles: `docs/refinement/profile-before.json`, `profile-after.json`.

## P01 · Citadel and city maps — IN PROGRESS

The inner-city view uses a detailed palace courtyard, but its broad repeated stone rows leave vacant plots visually dominant. The outer-city view shows large empty green rectangles and only one starter farm. The enlarged inspector makes the selected citadel cost legible, but the terrain layout still needs a dedicated art pass.

Asset binding audit from `CITY_R9_LAYOUT` and `assets/art09-buildings/manifest.json`:

| ID | Bound artwork | Finding | Status |
|---|---|---|---|
| `foundryfield` | `RES_IRONSMITH_IMAGE.png` | Smelter icon represents a copper-field plot | REWORK |
| `storehouse` | `RES_HOUSE_IMAGE.png` | House icon repeats under a warehouse name | REWORK |
| `grove` | `RES_LUMBERYARD_IMAGE.png` | Repeats lumber yard art | REWORK |
| `caravan` | `RES_HORSESTALL_IMAGE.png` | Stable reused for the caravan station | REWORK |
| `granary` | `RES_FSMARKET_IMAGE.png` | Market scene reused for the granary | REWORK |
| `citadel`, `wall`, `government`, `academy`, `altar`, `hostel`, `embassy`, `clinic`, `housing`, `market`, `foundry`, `barracks`, `training`, `workshop`, `watch`, `skirmisher`, `stable`, `lumber`, `quarry`, `mine`, `farm`, `manor` | Individual source bindings | Keep pending full-size visual audit | KEEP · provisional |

The current premium runtime workflow verifies that `assets/` stays unchanged from its reviewed source commit. Replacing these images requires an explicitly scoped asset update to that gate. No substitute art is represented as completed here.

## VFX — IN PROGRESS

Recorded damage and critical impacts use a high-contrast vermilion tint. Healing remains jade green. This is a presentation change and does not create combat events or change settlement. Verify the tint during actual battle replay before acceptance.

## Commits on the review branch

- `4fbf3a9` HUD menu and dock alignment.
- `38b04c1` exact missing-resource message.
- `616ce96` defer city management rendering and skip hidden directory quotes.
- `85d5ba3` legible construction budget table.
- `a1e9329` keep the camera mounted and add pointer profiling.

## Remaining acceptance work

- Redesign the vacant parcel presentation and the separate outer-city terrain with production art.
- Replace the five mismatched building sprites after the asset gate has an authorized scoped update.
- Capture and inspect before/after views of both city zones and the building inspector.
- Validate the damage and healing colors during live battle replay, then check combat VFX cadence and reduced-motion behavior.
- Continue P02 onward after the city and shared UI pass their screen contract.
