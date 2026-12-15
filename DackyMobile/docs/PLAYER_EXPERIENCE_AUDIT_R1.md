# PLAYER EXPERIENCE AUDIT R1 — maintenance
Owner-authorized comprehensive audit. Baseline CI220 accepted; CI221 23c890b2f096d90117586929e3ad7ad33f071d34 FAIL, job 152835638921. Read repository AGENTS, dacky-luna-final, game-production-toolchain, CURRENT_RELEASE and DECISIONS.

| ID | Evidence | Status pending next CI |
|---|---|---|
| UX01/02 | CI221 WORLD COMMAND 13 identical raster icons; computed Be Vietnam Pro | existing PASS |
| UX06 | world tick recreates scene while editing | restore focused draft |
| UX07 | report rail hides old filtered/paged selection | exact ID/page, reset filters |
| UX09 | activeQuest represents incomplete quest, not reward | actual D07 claimable quotes |
| UX10 | assigned hero count differs from tower-ready party | show actual ready selection |
| UX11 | old account UI selection and drafts survive import | reset local UI only |
| UX13 | G00 failed: guide obstructed by battle theater; replay starts after await persist | synchronous replay launch, finished battle focus, explicit G00 close |
| UX14 | initial undefined speed click yields 1x | first click 2x |
| UX15 | mutable profile name in notice key | stable account creation key and real report receipt |
| UX16 | stale replay timer may redraw new replay; Escape ignored overlay | per-replay token, modal Escape |
| UX17 | report rail selection not acknowledged | acknowledge clicked ID |
| UX18 | dismiss acknowledges all without saying so | explicit label |

CI221 browser gates artifact=0, g03=0, r2=0, ops=0, f01=0, quest=0, vfx=0, perf=0. COMPACT06 and WORLD COMMAND PASS; actual auto farm/G01/4408/parallel and Save v4 evidence retained. Static action audit of ui/main/operations/native/world-command: 228 switch handlers; battleSpeed handled separately. No claim of exhaustive gameplay coverage.

Extend existing G00/WORLD COMMAND tests, not new QA jobs: actual manual arrival while typing, first speed click, exact report link with opposing filter, replay Escape and rename. UX03–05/12 visual and language polish require actual screenshots; UX08 old reports lack maximum HP/MP, do not invent values. Existing manual wait LOCK remains; no unsupported 30-second timing change. Engine, assets, combat, Save v4, AMD-R2, G01, rates and other LOCK/HOLD unchanged. No merge main. CI220 remains last accepted release; successor acceptance pending.
