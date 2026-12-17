# Đắc Kỷ · Mưu Định Phong Thần

Game chiến thuật 2D tiếng Việt, đơn người chơi, offline-first. ONE GAME · Web Desktop · Save v4.

**Development reopened by owner — see [CURRENT_RELEASE](docs/CURRENT_RELEASE.md) for accepted delivery versus candidate build; [CURRENT_PRODUCT_REGISTER](docs/CURRENT_PRODUCT_REGISTER.md) is the only active work/status register.** CI220 remains the last explicitly accepted delivery, not evidence that all current work is done.

## Build Web
From `DackyMobile/`:

```sh
npm run build
npm run serve
```

Open http://127.0.0.1:4173/ or `dist/offline.html`. Save v4 uses IndexedDB, localStorage fallback and JSON import/export. See [build guide](docs/BUILD_GUIDE.md).

Runtime: `src/`, `assets/`, `art-source/`; tests/QA: `tests/`, `qa/`; reference history and source evidence: `docs/`, `research/`. Start from CURRENT_RELEASE, not old roadmaps. Android is outside the current release scope. Web build needs Node 24 and the Python packages in the canonical CI, not npm ci. The retained Capacitor package lock is for historical native tooling only.
