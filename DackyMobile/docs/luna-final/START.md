# Dacky FINAL — one entry
Use .agents/skills/dacky-luna-final/SKILL.md. V1–V3 TMB tooling concepts are adapted to Dacky; no Godot runtime or new game. Baseline inspected a9dc142b3b3ee8d2ccc65df4c94addf98ccb267d; current active branch integration/dacky-total-finalization, deploy/dacky-one-game-v1 is distribution, not development. Read root AGENTS and applicable owner policies.
## Route
- ARCHITECTURE.md: source map, real commands and data identity.
- SOURCE_COMBAT.md: source confidence, squad/duel, events, endgame.
- VISUAL_RELEASE.md: city, separate screens, visual review, Web/offline and APK public-only.
- JOURNEYS.csv: actual game loops and failure cases.
- HANDOFF.md: one prompt for Codex.
- tools/luna/final/dacky_inspect.py: symbol, API, asset, CI, evidence, web sizing, benchmark, selftest.
- dacky_visual.py: knowledge, module graph, optional Pillow compare/similar.
- dacky_lookup.py: exact token ID snippets in large source catalogs without loading their contents into model context.
From repository root:
    python tools/luna/final/dacky_lookup.py 4710
    python tools/luna/final/dacky_inspect.py symbols --query doAction --api
    python tools/luna/final/dacky_inspect.py assets --query portraits
    python tools/luna/final/dacky_visual.py knowledge "phoi quan"
    python tools/luna/final/dacky_visual.py graph DackyMobile/src/main.js
    python tools/luna/final/dacky_inspect.py web DackyMobile/dist
    python tools/luna/final/dacky_visual.py compare before.png after.png --output /tmp/review.png
Python 3.9+; Pillow only for visual commands, no automatic installation. Output bounded, read-only except explicit new comparison PNG. Source scan is lexical and working tree may differ from HEAD; not an AST, full graph or visual classifier. Big generated data excluded from generic symbol/knowledge scan; lookup reads matching catalogs locally, returns bounded snippets. No raw private source, credentials or research evidence release. Run selftest locally before use. No measured usage gain yet.

## Deep research supplement (read first for product closure)
DEEP_AUDIT.md reconciles old gap docs with actual code; SCREEN_CONTRACTS.md provides per-screen actual actions and battle composition; REFERENCE_RESEARCH.md records inspected upstream examples. DEEP_HANDOFF.md supersedes earlier prompt wording. `python tools/luna/final/dacky_audit.py --selftest` and `python tools/luna/final/dacky_audit.py --query march` for bounded action trace. See tools/luna/final/QA_DEEP_AUDIT.md for verified limits.

## FINAL product execution (latest handoff)
Use DackyMobile/docs/luna-final/FINAL_EXECUTION.md as the single handoff. Read COMBAT_ENGINE_REVIEW.md for concrete reproduction and scoped hypotheses, ENDGAME_DIAGNOSTICS.md for legal progression bottlenecks, VISUAL_AUDIT_RUNTIME.md for eight visually inspected runtime screenshots. These supplement earlier research, not new permissions. Run dacky_progress.py --selftest and use it to summarize existing progression JSON when relevant. Do not read every guide or rerun all historical simulations. Prioritize actual defects and product quality.
