# Đắc Kỷ · Mưu Định Phong Thần

Game chiến thuật 2D tiếng Việt, đơn người chơi, offline-first. ONE GAME · Web Desktop · Save v4.

**R10 — [CI146 PASS](https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/48917140823) · runtime bdd72935.** See [CURRENT_RELEASE](docs/CURRENT_RELEASE.md) for the exact artifact, verification status and scope; [DECISIONS](DECISIONS.md) for active rules. Older builds, images and documents are historical reference only.

## Build Web
From `DackyMobile/`:

```sh
npm ci
npm run build
npm run serve
```

Open http://127.0.0.1:4173/ or `dist/offline.html`. Save v4 uses IndexedDB, localStorage fallback and JSON import/export. See [build guide](docs/BUILD_GUIDE.md).

Runtime: `src/`, `assets/`, `art-source/`; tests/QA: `tests/`, `qa/`; reference history and source evidence: `docs/`, `research/`. Start from CURRENT_RELEASE, not old roadmaps. Android is outside the current release scope.
