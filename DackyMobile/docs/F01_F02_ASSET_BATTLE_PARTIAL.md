# F01/F02 asset and battle completion — partial integration
Baseline 14a595d5bbab698ac7f6687e16348aaabc89630d. No combat engine, catalog, progression or save changes.
- Offline CSS references the existing deduplicated binary table; retains all CSS assets and all source asset paths. Exact savings pending CI.
- Recorded loss, HP damage, troop recovery, cast and commander switches drive the live manual/replay HUD. Unqualified strike loss no longer uses a critical effect; spell/treasure casts indicate the caster rather than asserting an unknown target. Zero-loss strikes produce no impact.
- Canvas increases readable unit height and adjusts anticipation/recovery/hit movement; visual company cap unchanged. Idle rendering throttled; no paint for zero-size canvas.
- Canonical and native roster expose recorded HP/MP where maxima exist. Portrait cues use actual events.
- New focused event tests; full CI and real screenshots pending.
- HOLD: HERO STATIC FINAL ZIP/HTML absent from supplied files and repository. Do not reconstruct approved WebP or remap hero identities. B08 full scenario acceptance, full B01–B10 coverage and final offline release remain pending. No ImageGen, no gameplay changes, no main merge.
