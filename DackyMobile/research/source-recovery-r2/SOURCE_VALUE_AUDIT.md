# Dacky source value audit — 2026-12-30

Decision: stop exhaustive Flash reconstruction; retain evidence and recover only verified missing/superior material for a concrete production need. No candidate reached production admission in this sampled audit. No runtime or Save change.

## Checkpoints
- Research 1b07c662c98e6b092ecfd8a407bca031ffe1549d
- Production 4d5de7beca43d2a4121ca66b19394a2b4ca8631f
- Drive search returned ten A2 staging documents and legacy folder 1UDaWNn7Qhg6OzImwD-F2QI1S9oj0MsjZ; document contents and raw binary cache not revalidated.

## Actual visual comparisons (binary fetched and viewed, not runtime captures)
Three pairs at chipdien/DackyClient c2c58bf10bed03314e51cf92a2ffedf407cdbd38, res/icon/hero/1/n_hero_ID.png versus DackyMobile/assets/mobile-source/assets/hero-hd/1/ID.webp at production:
| ID | Legacy Git blob | Mobile Git blob | Legacy size | Mobile size |
|---|---|---|---|---|
|227|e6cb7c986011c5713dfc4c50e5a348984f1c07d0|6e7080d564a9ee7b47187b8c555c38bb585d1cde|80x108|320x432|
|800|1d4107cb413a4818e5f915cf24d3cb0cd7bd98f0|c6ad36feddb86ca29fe02b66fbf65f0f4f7eae4b|80x108|320x432|
|802|6643f78ec9cac1a17d695295487c3d0ee337c75d|c8a5e6e4cddc13f9225a4961a0f871fafd13cacf|80x108|320x432|
All three visually depict the same underlying portraits; Mobile has 16x pixel count and apparent resampling/restoration, not proven native HD. Do not replace owner-approved fantasy hero art. Do not infer pixel-equivalence for other candidates.
Viewed production spear master assets/visual/assets/combat-units/spear.webp (c3867d8a9f135ece699440bff265bd60ca3d7399), detailed full-body armored artwork. Viewed Mobile army00-attack.png (0fac871a8c2defcd7a87f71fb72a656f1bcade91), 672x41 strip, eight 84x41 cells; retain as motion reference. Viewed skill fire272.webp (99e96e57bffc50d2dee5f612786ce473e781ed28), native green effect atlas; manifest gives six frames. R2 clip 138 is one small flash layer, not a full alternative. No comparable complete legacy troop/action or VFX proved superior. No new motion render or runtime QA in this audit.
Existing visual-art-manifest: 150 entries, including 90 troop sprite entries, 30 commander sprite entries, six generated combat masters, four effect references, 17 scene art entries and three audio files. Separate research acquisition already documents 337 VFX and 54 troop sprite binaries; do not confuse research with runtime use.

## Gameplay data exact match
DATA_COVERAGE.json records 208/208 pinned allowlist files verified historically; 67/70 tables decoded, 161331 records, 613 schema fields, source commit 13d969fc88c141553535c70943aaa98cf9f86616. Cross-joined each of the 67 DECODED tables' recorded MYD/FRM/MYI SHA against R1 Git manifest path mapping: 201/201 match, zero mismatches. No repeat download/decode justified.
Three HOLD tables: fieldrandeventcfginfo only FRM present (MYD/MYI absent); generalrefreshlevellimitinfo unsupported block type 249; upgradeexp unsupported block type 253. The latter two have all three source files, but a concrete active consumer gap must justify decoding. Do not infer server formulas from UI, retired gap matrices, or Flash timing. Historical coverage does not prove current full parity.

## Disposition
RETAIN: Mobile masters, existing source catalog (2656 records; 2209 bundled assets), locked troop/city artwork, existing VFX and audio, previously decoded legacy records.
REFERENCE ONLY: FLA streams, SWF vector/timeline inventories, 3 paired portraits, old UI.
CONDITIONAL: SpecialTerra terrain animation, complete combat effect layers, 506 unmatched raster candidates, two parse-blocked gameplay tables; pursue only with named production need and visual/semantic proof. 19 exact raster matches and 185 additional identity candidates do not merit bulk import. No exact pixel comparison across 710 undertaken.
STOP: full Flash reconstruction, duplicate forks, entire DB recovery, raw executable execution. No new raw archive or Drive upload, no production assets imported, no CI triggered.
Rights: OWNER_ATTESTED per PRODUCTION_POLICY.md; no independent third-party license assertion. All new audit evidence is metadata and references only. No main merge or Codex Cloud.
