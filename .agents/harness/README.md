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

Commercial R3 paused at b717229310ab82f0cc28faefecd50b299b308bc9. CI273 at 16fd73dbe904ee1be95ba628e11ade6b40a80717 is the previous verified technical candidate. Verify exact CI274 result before resuming. This tooling-only commit skips game CI to avoid cancelling the R3 run. No measured game performance improvement claimed.
