# Combat troop art integration contract

The six high-resolution role masters in `assets/visual/assets/combat-units/` are generated presentation art. They are not claimed as original Dacky client art and do not replace troop IDs, statistics, source images, or combat rules.

## Shared visual lookup

`src/visual-art-catalog.js` exports `battleTroopMaster(troop)`. Every unit-facing screen must use this lookup for the rendered character body:

- Binh Doanh list and selected troop dossier.
- Hero formation editor.
- March support selector.
- Live combat formation and report replay.

The order is cavalry, archer, siege, mystic, shield, then spear fallback. Resolution checks the troop name, role, mobile class, and occupation. The exact source-client `mobileImage` remains as a small identity badge beside the generated body art.

## Presentation and gameplay boundary

Each master is a single static image. Idle, hit, and charge motion uses CSS transforms; this does not claim frame animation or skeletal rigging. Battlefield crowd count is a display-only logarithmic approximation (one to five figures; siege uses at most two) and never changes the stored troop count or combat result.

The offline builder embeds each master through `assets/visual-art-manifest.json`. Preserve the generated-art manifest rows when reimporting public visual assets. Do not create a screen-specific replacement image; add or revise a shared role master and keep all consumers on `battleTroopMaster`.

## Evidence

Full-HD Playwright captures and the real battle/replay frame capture are stored in `qa/combat-production/`. The asset manifest records each optimized output hash, source hash, dimensions, and transparency note.
