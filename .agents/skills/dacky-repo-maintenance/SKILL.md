---
name: dacky-repo-maintenance
description: Maintain the canonical Dacky repository, CI, build and source provenance without altering gameplay or reopening paused art.
---

# Canonical repo maintenance

Read root AGENTS.md, DackyMobile/docs/CURRENT_RELEASE.md, DackyMobile/DECISIONS.md and DackyMobile/docs/PRODUCTION_POLICY.md. Verify live HEAD and run SHA. Keep one game, one automatic workflow, Web/offline HTML and Save v4. Never claim a CI result for a different HEAD.

1. Inspect only the relevant paths and existing workflow, package scripts, source consumers or artifacts. Identify duplicate code/docs with dependency evidence; do not delete history or approved assets.
2. For an actual CI failure inspect exact job log and artifact, fix the root cause without weakening tests or locks. No new broad QA; reuse existing scoped checks. Tooling-only edits must not cancel a running game CI unnecessarily.
3. For performance distinguish measured runtime, build time, file size and agent context cost; measure before changing runtime. Don't migrate engine/framework or add packages merely to optimize.
4. For public source record repository, pinned commit, license/NOTICE, exact file path/hash, relevance and risks. No arbitrary source scripts, hidden credentials, auto installs, remote agents or secret access.
5. Commit only scoped changes on active branch with expected HEAD, no force or merge. Report exact changed files, verified evidence, blockers and what remains untested.

Commercial R3 artwork is paused. No gameplay, save, database, artwork or player acceptance modifications unless the owner reopens the specific scope.
