# F01/F02 asset and battle completion — partial integration
Baseline 14a595d5bbab698ac7f6687e16348aaabc89630d. No combat engine, catalog, progression or save changes.
- Offline CSS references the existing deduplicated binary table; retains all CSS assets and all source asset paths. Exact savings pending CI.
- Recorded loss, HP damage, troop recovery, cast and commander switches drive the live manual/replay HUD. Unqualified strike loss no longer uses a critical effect; spell/treasure casts indicate the caster rather than asserting an unknown target. Zero-loss strikes produce no impact.
- Canvas increases readable unit height and adjusts anticipation/recovery/hit movement; visual company cap unchanged. Idle rendering throttled; no paint for zero-size canvas.
- Canonical and native roster expose recorded HP/MP where maxima exist. Portrait cues use actual events.
- New focused event tests; full CI and real screenshots pending.
- HOLD: HERO STATIC FINAL ZIP/HTML absent from supplied files and repository. Do not reconstruct approved WebP or remap hero identities. B08 full scenario acceptance, full B01–B10 coverage and final offline release remain pending. No ImageGen, no gameplay changes, no main merge.

## Follow-up to f3ef7468
- Exact HEAD CI: 312/312 regression; five of seven workflows green. Integration failed at obsolete critical-impact fixture; canonical publish failed because public HTML was 105390839 bytes. Public candidate itself built and launched successfully.
- Fix the fixture to require an ordinary recorded strike effect and zero fabricated criticals. Add event identity to the presentation element. HP-only recorded damage drives Canvas attack/hit motion as well.
- Losslessly gzip the JS/catalog payload with build-time exact byte round-trip check; browser uses native DecompressionStream with no external fetch. CSS and existing image lookup retained. Enforce public file size limit at build. Add new presentation dependencies to service-worker shell; adjust file smoke wait for compressed startup.
- Full new CI, browser screenshots, actual size and public deployment remain pending. HERO STATIC FINAL original package still absent; no new art, no gameplay change.

## Owner-authorized battle completion
- HERO STATIC FINAL is no longer a gating dependency; use existing GitHub portraits only.
- Remove product build cap; oversized offline HTML remains in Actions artifact, Pages publishes same-SHA multi-file Web. Keep lossless compression.
- D2 smoke and battle capture explicitly await async boot, squad result and ready canvas. Prior internal build measured 59223972 bytes; new-head runtime validation pending.
- Recorded guard, recovery, divine skills, retreat, fatigue, bounded effects, HUD and portrait polish use existing renderer; no engine or save mutation. New runtime acceptance and scenario-specific evidence pending.
