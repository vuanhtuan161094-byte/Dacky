# Authored VFX replacement — source review
Date: 2026-12-11. Scope: Dacky review branch only; ONE GAME, Save v4 and all gameplay locks unchanged. Do not merge main. Stop expanding the R2 procedural geometry approach. This is a source review, not a runtime acceptance.

## KanaWorks SAKUGA VFX
Source: https://github.com/kanaworksai-hue/kanaworks-sakuga-vfx
Source revision: 7cfc9e6bd6ecc0239f3c141e9c5c42cbdc8bb365
Gallery: https://kanaworksai-hue.github.io/kanaworks-sakuga-vfx/
License file: LICENSE.md, KanaWorks_AI VFX Asset License v1.0; Japanese version governs. Free commercial and personal use only for eligible users whose prior fiscal-year gross revenue, including affiliates, is below USD 1,000,000. Visible credit required: VFX: KanaWorks_AI (@KanaWorks_AI). Reposts require repository link and credit. No standalone asset-pack redistribution. Code MIT does not apply to art. Eligibility has not been confirmed, so no source image is vendored or integrated. The source license disclaims non-infringement warranty. Do not characterize the art as verified human-authored.

Method: directly fetched 16 original animated WebP previews; parsed animation metadata and inspected 38 sampled encoded frame patches, without repainting them. A patch can be cropped or dependent on prior animation frames; this is a source-frame screening, not full playback, alpha validation, atlas validation or in-game review. Preview IDs and Git blob hashes below. Seven advance to trial, three hold, six reject. No rating is an acceptance score.

| Source ID | Preview blob SHA | Preview frames | Decision | Reason |
|---|---|---:|---|---|
| light_slash_01 | 5afeca591f552e3aea176978047ca9f840de073d | 64 | TRIAL | Golden crescent and coherent bright edge; test ordinary sword strike at bounded size. |
| wind_slash_01 | 3ac1c4766082a095067336b671d001a3b7e69ce8 | 64 | TRIAL | Teal stream and dispersing flecks; distinct enough from the gold motif to try. |
| thunder_strike_02 | 834c1e5320972618d72f03e65e319bc0039aecbc | 56 | TRIAL | Branching vertical lightning with ground contact; test legibility on light battlefield. |
| ice_impact_02 | df687208cbc51247d667247223950ef61eb992a6 | 64 | TRIAL | Layered ice crystal silhouettes; clear frost motif; test contrast. |
| rock_impact_01 | 5de8c001a32b7d9d1aebd883ed3bc09978d7ae71 | 64 | TRIAL | Scattered rock chunks with identifiable material; candidate for siege contact, not new wall destruction mechanics. |
| dark_impact_02 | 07bf0cbf8e4226a54ebfe8837fcec800f8fb6e82 | 63 | TRIAL | Purple void motif differs in silhouette; only use for matching existing artifact family. |
| light_shield_01 | 60138eed1b487ff8fff39622063bbe95ba3df046 | 40 | TRIAL | Recognizable protective shell; verify opacity and character visibility. |
| fire_impact_03 | e737e6e4632dafc15bfbc6861dfe4cf329b1129c | 64 | HOLD | Busy fire-and-rock explosion; possible special attack, not ordinary hit. |
| fire_slash_01 | 58f12bb94560bf6f161f2652c12b2157d0b44a9a | 64 | HOLD | Similar crescent geometry to gold slash; avoid redundant variants. |
| thunder_impact_02 | 6735c3fa4a5ba080155f3ac35adfa27bd8193982 | 64 | HOLD | Circular electrical web; less expressive than vertical strike. |
| rock_impact_03 | 11d13d7fd15df7ab8fcbbb6b94824d4cebfc05bb | 60 | REJECT | Repeated gold-looking spires, weaker material identity. |
| wind_vortex_02 | 20493a68b87d462eea0a8bead2a8b2499e0f32a4 | 56 | REJECT | Very pale and narrow, weak readability against battlefield. |
| fire_impact_01 | a86d0cd1e7daa6c0d55a07408143d6e11d90b168 | 64 | REJECT | Cartoon starburst, repeats the CI130 visual problem. |
| thunder_slash_01 | d552f664cac5660340509a8da8d50a42efd97518 | 64 | REJECT | Repeated crescent; weak lightning identity. |
| light_column_02 | 11459630e49823785707ddccdd3c6d9f512b8804 | 56 | REJECT | Washed-out vertical column, insufficient contrast. |
| dark_shield_01 | 5deb020ea52d07216567db811607388b6db5c3fd | 40 | REJECT | Recolored honeycomb shell; redundant with light shield. |

Preview URL pattern: https://github.com/kanaworksai-hue/kanaworks-sakuga-vfx/blob/7cfc9e6bd6ecc0239f3c141e9c5c42cbdc8bb365/assets/<element>/<id>/preview.webp

## Other candidates, license checks, and blockers
- Unity Labs: https://unity.com/blog/engine-platform/free-vfx-image-sequences-flipbooks — CC0 stated by original publisher; Houdini-produced sequences. Shortlist Explosion02, DiscSmoke01 and WispySmoke01 for physically convincing impact layers. Original binary downloads and frame inspection not completed; no integration.
- AD_FX: https://ad-fx.itch.io/free — current original listing charges at least USD 1 despite old free/CC0 index. Excluded under zero-spend instruction.
- Sugawara Studio: https://sugawara-studio.itch.io/cel-shaded-style-slash-animation-asset-free — red slash free, commercial use and edits allowed; no redistribution/resale. Original archive not downloaded; suitability for public repository raw assets must be resolved before integration.
- SEAMPROOF: https://seamproof.itch.io/free-vfx-sampler — free commercial sampler, eight animations, procedural rendering; not preferred for authored direction. Archive/license file not inspected.
- Arcane Forge Studio: https://mstfgncr.itch.io/arcane-combat-vfx-lite — commercial-use free sampler, disclosed AI-assisted procedural animation; not preferred. Archive/license file not inspected.
- Direct external binary download unavailable in the local execution environment. No claim of reviewing the animations from these remaining packs.

## Integration gate
1. Confirm license eligibility and distribution terms before copying or publishing source art. Keep credits visible in game and attribution in preview links.
2. Select only the approved seven trial candidates plus independently verified missing effects; pin actual atlas SHA, metadata, dimensions, frame order, pivot and license. No 90-effect bulk import.
3. Keep existing event semantics and ONE GAME offline HTML; replace renderer visual consumer only. No procedural geometry redesign, no additional runtime network dependencies, no gameplay or save changes.
4. Capture actual battlefield GIFs with every adopted effect, both sides, ordinary and Overkill hits; test HUD legibility, alpha and actual FPS/p95. Reject effects that fail visual review. Existing CI131 belongs to prior capture-fix commit 9e88de98; do not use it as proof of new assets.
5. Missing effects (notably recovery and unique artifact identities) remain unapproved rather than assigning unrelated art. No release or merge from this source-only review.
