# Đắc Kỷ · Mưu Định Phong Thần

Game chiến thuật 2D tiếng Việt, đơn người chơi, offline-first. ONE GAME · Web Desktop · Save v4.

## Bản chính thức
[CI77 PASS](https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/48223404250) · release `fc350fcd` · HTML offline 51,774,741 byte. Xem [CURRENT_RELEASE](docs/CURRENT_RELEASE.md) để lấy đúng artifact, SHA256, LOCK hiện hành và giới hạn nghiệm thu. Không coi ảnh QA/prototype cũ là bản hiện tại.

## Build Web
Từ `DackyMobile/`:

```sh
npm ci
npm run build
npm run serve
```

Mở http://127.0.0.1:4173/ hoặc `dist/offline.html`. Save v4 dùng IndexedDB, dự phòng localStorage và import/export JSON. Xem [hướng dẫn build](docs/BUILD_GUIDE.md).

## Cấu trúc
- `src/`, `assets/`, `art-source/`: runtime, asset và pack nguồn cần thiết.
- `docs/`: LOCK, thiết kế, tài liệu nguồn và checkpoint; bắt đầu ở [CURRENT_RELEASE](docs/CURRENT_RELEASE.md).
- `qa/`, `tests/`: kiểm tra và ledger; ảnh/video cũ chuyển về lịch sử Git theo [manifest](docs/REPOSITORY_CLEANUP_20261209.json).
- `research/`: bằng chứng nguồn, không phải nội dung phát hành.
- Android chỉ là hồ sơ/toolchain lịch sử, không thuộc phạm vi phát hành hiện tại.
