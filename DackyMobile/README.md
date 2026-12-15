# Đắc Kỷ · Mưu Định Phong Thần

Game chiến thuật 2D tiếng Việt, đơn người chơi, offline-first. ONE GAME · Web Desktop · Save v4.

**FINAL RELEASE — [CI220 PASS](https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/49617211048) · build f892dd09 · CLOSED / LOCKED.** See [CURRENT_RELEASE](docs/CURRENT_RELEASE.md) for the exact artifact, verification status and scope; [DECISIONS](DECISIONS.md) for active rules. See [TOTAL GAME FINAL LOCK](docs/TOTAL_GAME_FINAL_LOCK.md). Active development backlog is empty; older builds, images and documents are historical reference only. Official standalone delivery needs no build or server.

## Build Web
From `DackyMobile/`:

```sh
npm ci
npm run build
npm run serve
```

Open http://127.0.0.1:4173/ or `dist/offline.html`. Save v4 uses IndexedDB, localStorage fallback and JSON import/export. See [build guide](docs/BUILD_GUIDE.md).

Runtime: `src/`, `assets/`, `art-source/`; tests/QA: `tests/`, `qa/`; reference history and source evidence: `docs/`, `research/`. Start from CURRENT_RELEASE, not old roadmaps. Android is outside the current release scope.
