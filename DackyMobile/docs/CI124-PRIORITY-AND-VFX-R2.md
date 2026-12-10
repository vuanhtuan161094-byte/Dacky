# Priority and VFX R2

- `assigned` is the city-local quick-selection priority list, not an active army or troop allocation. UI labels, city count, roster and dispatch selection clarify that distinction. No Save migration or gameplay change.
- Reuse original unmodified FLARE atlases from PR #4, with original animation definitions and existing CC BY-SA notices. Add runes, channel, fireball, freeze, quake, spark_green, dark_mist to the four previous atlases (11 total). Element motifs reflect existing catalog hero element, and are decorative only: no status/elemental damage is invented. Actual damage/recovery/critical events remain authoritative. Failed casts are not visualized as successful hits.
- Render current atlas frame only, lazy load per relevant timeline, no external CDN. Actual runtime still requires Chromium acceptance. Preserve ONE GAME and all engine rules.
