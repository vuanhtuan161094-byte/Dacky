# Dacky skill harness — 2026-12-17

The purpose is to reduce repeated improvisation and context cost, not modify the game. Root AGENTS.md remains the entry point.

- SkillRadar (MIT), pinned c36ac5126c612bcf5726bde76ee02e3a4eef8b5f: exact upstream CLI and original offline registry of 415 candidate records. Local routing uses the actual upstream matching implementation against a small separate catalog. Discovery uses the original registry, read-only. No Codex plugin/MCP installation, API or telemetry required.
- GameDev Agent Skills (Apache-2.0), pinned 70affc740b0922045f13f673e582c9605b3e7069: eight selected SKILL.md documents and their directly linked Markdown references. Full upstream LICENSE and NOTICE retained. Executable helpers are excluded. Use existing Dacky scripts/Chromium. No engine migration.
- Vercel Skills and SkillRoute were evaluated, not installed. Do not execute arbitrary commands or auto-update skills. Candidate metadata does not grant rights to copy referenced content.

From repo root:
```sh
node .agents/harness/route.mjs "sửa giao diện thần tiên và tooltip"
node .agents/harness/route.mjs "tối ưu fps và bộ nhớ"
node .agents/harness/route.mjs --discover "JavaScript browser game accessibility"
```

For agents without terminal, manually select from catalog.json, then fetch only the selected SKILL.md via GitHub; this is not automatic routing. Resolve references relative to each skill folder. Unknown or irrelevant matches are gaps. Scores are heuristic; local B labels are not an independent security audit. Inspect all new candidates and their license, risks and version before enabling; no auto installation. No new workflow.

The original registry contains candidate metadata, not 415 active skills. Keep at most three active task references. Nine local specialists (eight upstream references and one project maintenance skill) plus one entry router. No additional dependencies, scripts in the shipped game or network requests in routing.

Commercial R3 remains paused. Exact technical evidence and the current owner scope are maintained only in [CURRENT_RELEASE](../../DackyMobile/docs/CURRENT_RELEASE.md). No measured game performance improvement claimed.

## Intelligent control extension (2026-12-18)

Use the same offline route entry point:

```sh
node .agents/harness/route.mjs --recover
node .agents/harness/route.mjs --context DackyMobile/DECISIONS.md DackyMobile/src/engine.js
node .agents/harness/route.mjs --evaluate path/to/candidate.json
node .agents/harness/route.mjs --verify-receipt path/to/receipt.json <full-SHA> <scope>
```

Recovery derives next row and accepted count from the canonical checklist, reports actual local Git HEAD/branch and tracked dirty state. Verify remote HEAD/CI separately; never treat recorded CI as current automatically. Context manifest permits only tracked regular text paths, 32 KiB per file and 48 KiB total, reports deferred reads and checkpoint need. These are source-byte limits, not token or model-context measurements. No file contents in manifest. Candidate/receipt JSON may be local untracked regular files within the checkout; no external path or symlink, bounded to 16 KiB/256 KiB respectively. Receipt gate returns nonzero on head/scope/error mismatch; recovery returns nonzero for tracked dirty state, noncanonical branch or inconsistent pointer. For candidate JSON supply source (exact repository HTTPS URL), full commit, license/licenseEvidence/licenseVerified, securityEvidence/securityReviewed, compatibilityEvidence/compatible, dependencies/dependenciesReviewed, trialEvidence/trialPassed, rejectedPreviously/changedTechnicalBasis when applicable, and criteria with {score,evidence} for fit, effectiveness, integration, context, maintenance, securityLicense, reuse (25/20/15/15/10/10/5). Gate is fail-closed; reviewers must actually verify evidence before setting flags. No auto-admission, downloads, script execution or unpinned source. Preserve pinned SkillRadar and existing catalog; no new external package. Discovery scores are relevance only, not admission scores.

Memory: DECISIONS for LOCKs and supersessions, CURRENT_RELEASE for exact evidence and high-level scope, PLAYER_ACCEPTANCE_CHECKLIST for work pointer/acceptance, existing relevant SKILL/references for successful and rejected methods; never duplicate active queue. Record method failures and changed technical basis before retrying. Checkpoint before a deferred large read or context reset: exact head, scope, changed paths, evidence links, blockers and next action in the existing relevant ledger, not a new parallel backlog. No automatic context telemetry is available.

Validation: policy functions executed in isolated JavaScript tool runtime against exact HEAD checklist and CI286 log receipt. 8/8 checks passed (recovery, correct/wrong SHA/scope, admission missing evidence, path/byte budget, duplicate budget, updated pointer). Node 22.16.0 exercised all new CLI commands against a temporary Git fixture. First three invocations succeeded; six additional assertions passed after receipt-gate and fail-closed CLI refinement. The three final module blob SHAs and test details are in route-smoke-receipt.json. Full remote checkout and upstream SkillRadar spawn end-to-end remain unverified because container DNS blocked GitHub clone. See existing route-smoke-receipt for historical upstream routing tests. Do not claim new game runtime or token savings from policy tests. Real evidence reused: CI286 54 quotes/27 routes; 02.05 and 02.07 closure, 02.04 visual level/image gap retained. No new game CI needed for this tooling/receipt-only revision. Measured CURRENT_RELEASE UTF-8 bytes 7829 → 5307; actual recovery authority files total 58504 bytes, but compact recovery output is not a measured token saving.

Additional source review (not admitted): [Agent Skills specification](https://agentskills.io/specification) for staged loading; [actionlint](https://github.com/rhysd/actionlint) for workflow validation; [ast-grep](https://github.com/ast-grep/ast-grep) for structural consumer searches; [Gitleaks](https://github.com/gitleaks/gitleaks) for secret scans. No source copied, installation or actual candidate trial yet. Existing tools are preferred until a concrete capability gap is demonstrated. No dependency or CI additions in this change.

## Completion extension — 2026-12-18

`--auto <task>` tries local routing first and falls back to offline discovery only on a gap. External results remain REVIEW_REQUIRED. `--read-range <path> <start> <end>` returns at most 200 lines/16 KiB from a tracked regular text file, scans at most 2 MiB, and refuses binary or oversize ranges. `--context` checks every path including the first. Use `--checkpoint <input.json>` on a clean canonical checkout; input keys: baseHead (exact HEAD), scope, nextAction, evidence (project GitHub links), blockers, watch (1–12 tracked files). Updates only DackyMobile/PROGRESS.md atomically; review and commit. `--recover` reads the single checkpoint and flags stale watched blobs/ancestry. The checklist still owns the next player item. No model token telemetry; checkpoint command is explicit, not an automatic context-limit hook.

`--evaluate .agents/harness/sources.lock.json verification-before-completion`: actual pinned Superpowers candidate reviewed and held as-is because a blanket fresh rerun rule conflicts with exact-scope evidence reuse. No external source installed; retain existing evidence gate. Review provenance in sources.lock.json.

`node .agents/harness/selftest.mjs` runs eight targeted checks on an actual canonical checkout (including Node SkillRadar spawn, admission and checkpoint roundtrip). The existing canonical workflow supports explicit [harness-only] pushes; an exact diff allowlist fails if game paths are mixed in. It uses a sparse checkout at exact SHA and network-isolated Node; no game build/QA. All ordinary game pushes retain their previous path. [CI288 PASS](https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/50193040385) at exact tested HEAD 252fcbe5694c6c297596078b3f6a8724ab4cd712; 8/8 actual checkout checks; Node v24.24.0, network isolated. See route-smoke-receipt.json. No game build or Chromium run.

CI287 exact checkout: Node v24.24.0, scope guard passed, Chromium skipped, first six checks completed; bounded read failed because the line slice used 1-based start directly in a 0-based array. Fixed start-1 and assert exact 12-line output. Checkpoint roundtrip subsequently passed in CI288. Technical Harness acceptance for the authorized scope is complete; no claim of automatic model context telemetry or cross-chat benchmark. No game regression or external candidate installation.
