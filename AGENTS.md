# Dacky — current project instructions (2026-12-12)

Repository: `vuanhtuan161094-byte/Dacky`. One game in `DackyMobile/`. Active branch: `review/dacky-premium-visual-rebuild`.

## Single entry point
Read [CURRENT_RELEASE](DackyMobile/docs/CURRENT_RELEASE.md) first and verify the current branch HEAD. [DECISIONS](DackyMobile/DECISIONS.md) lists effective owner rules. Historical design registers and evidence are read only for the relevant subsystem; the latest explicit owner-approved supersession wins. Actual runtime consumers establish behavior, not obsolete prototype notes or old CI numbers.

ONE GAME · Web Desktop/offline HTML · Save v4 · strong-v2 / restore-v1. Preserve economy ×5, training ×10, march ×20, R6 city artwork, 151 artifact effects, source IDs/odds, all unsuperseded LOCKs and player property. No reset, new game, merge main, force push, Codex Cloud, unrequested agents, broad QA or new rendering. Make scoped changes only when requested; report verified evidence and real limitations.

Follow [PRODUCTION_POLICY](DackyMobile/docs/PRODUCTION_POLICY.md) for rights and provenance. Keep original source masters, intentional duplicates, approved production assets, data registries and migrations. Historical files and reports are evidence, not pending tasks. Generated QA outputs belong in CI artifacts or ignored local directories. No deletion of branches or history; no new paid work without permission.

## Task-scoped skill harness (2026-12-17)
Commercial R3 art is paused until the owner reopens it. For development tasks, read [dacky-project-router](.agents/skills/dacky-project-router/SKILL.md) and use [the offline harness](.agents/harness/README.md) before modifying code. Run `route.mjs --recover` on a checkout; use `--auto` for local-first routing, `--context` / `--read-range` for bounded reads, `--evaluate` for admission and `--checkpoint` to update the existing PROGRESS ledger before handoff. Without terminal, verify GitHub HEAD/CI and the canonical checklist directly. Select at most three relevant local skill references. No automatic installs, external scripts, agent launches or engine migrations. If the connector has no terminal, select manually from the catalog and read only the relevant files. Project rules and runtime evidence override upstream advice. The external registry is discovery metadata only, not executable approval.
