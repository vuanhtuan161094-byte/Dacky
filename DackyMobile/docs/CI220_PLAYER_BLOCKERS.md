# CI220 player-reported maintenance scope (2026-12-16)

Owner reported three actual issues in the final CI220 HTML: globally inconsistent navigation artwork, inconsistent Vietnamese typography, missing direct arrival/result interaction.

- Root cause: syncSharedShellRaster toggled shared assets based on scene. Global resource/dock icons now use the already approved raster set on every screen; scoped scene art unchanged.
- Local Vietnamese font already present; legacy explicit Georgia declarations bypassed it. Resolve display font via existing native font token, normalize realm lettering. No new fonts/assets.
- Battle bulletin derives from actual G03 pending orders and real settled army reports; direct entry or exact report/replay. Session/account-local acknowledgement is not a gameplay save field. Normal manual dispatch requests wait for explicit entry; tutorial still retains existing behavior. No auto-modal during auto-farm.
- Original 17173 historical article (2010-10-12): https://web.17173.com/content/2010-10-12/20101012095631991.shtml confirms prominent arrival notice, direct entry and automatic completion if missed; exact 30-second duration unverified. Existing Engine manual waiting contract remains unchanged pending explicit owner timing decision. Do not claim original 30 seconds or invent timer evidence.

CI220 remains last accepted handoff until successor runtime evidence. Preserve all other FINAL LOCKs, Save v4, AMD-R2, G01, combat, engine and assets. No merge main, no broad new QA.
