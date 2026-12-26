# Tiên giới Premium R1
Owner-selected art direction, isolated preview before general rollout. All game art and action labels remain native. The component material assets are original SVG (editable scalable masters), loaded inline via data URI for file://. Use tokens.css before components.css after the existing preview adapter. The semantic adapter only decorates real controls. All gameplay writes are still native. The original 716a2452 release candidate stays intact.
## Component contract
- Main/secondary surfaces: 9-slice jade-frame and command-strip; clear content grouping; corner detail without decorative noise.
- Buttons: action / action-selected, 3px corners; selected light jade, normal dark, disabled opacity; focus ring. Don't replace semantic action ids.
- Relics: geometric well, maintain existing item rarity/quantity/icon. Use circular seal only for portraits / cast cue.
- HUD: compact resource values, grouped hero metrics, separate HP red / MP blue; no global color filter. Battle cue maps only recorded native artifact events and exact mana cost, no fabricated hit. Native atlas, soldiers and background unchanged.
- Tooltips and dialogs: same frame material, readable text; don't remove native placement, keyboard or close. Native reward receipts style only, not new simulated reward events.
- Acceptance: screenshot 1280x720 City, Heroes, Equipment, bag and real replay event 13. Validate actual earned property equality, no network. Review frame seams, typography, semantic contrast, clipped controls, portrait and battlefield. No release acceptance before visual inspection. No new Harness or source overwrite.
