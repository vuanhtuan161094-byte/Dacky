# Thiết kế tổng thể · Mưu Định Phong Thần

Game chiến thuật 2D tiếng Việt, đơn người chơi, offline-first. ONE GAME · Web Desktop · Save v4.

## Vòng chơi hiện hành
Thành trì / kinh tế → thần tiên và trang bị → quân đội → trinh sát, hành quân, chiến đấu → chiến lợi phẩm, hậu cần, thành phụ → tiến trình nhiệm vụ và Boss.

Các hệ thống phải dùng state, quote, điều kiện, consumer và receipt thực tế. Giữ R2 Tiên cảnh/Luyện Tiên, Thành chủ, Quân lệnh và cơ chế điều quân hiện hành; R6 city masters và 151 VFX. Không thay đổi cơ chế, hệ số hoặc dữ liệu nguồn từ tài liệu tổng quan này.

## Nguồn sự thật
- [CURRENT_PRODUCT_REGISTER](docs/CURRENT_PRODUCT_REGISTER.md) — active product scope, canonical consumers, remaining decisions.
- [CURRENT_RELEASE](docs/CURRENT_RELEASE.md) — accepted delivery and candidate evidence.
- [DECISIONS](DECISIONS.md) — ràng buộc có hiệu lực.
- Actual consumers under `src/` and associated ID registries/tests — behavior and effective numeric values.
- [Design register](docs/TOTAL_GAME_DESIGN_LOCK.md) and [refinement register](docs/PRODUCT_REFINEMENT_MASTER.md) — only relevant unsuperseded explicit owner-approved clauses. Historical counts and pending proposals are not current requirements.

Historical only — do not use as active rules. Old P2 snapshot and numerical table: [historical design](https://github.com/vuanhtuan161094-byte/Dacky/blob/bdd72935ed4e070e9b64f2af0060d89e9cbb79c0/DackyMobile/GAME_DESIGN.md). No game mechanic is changed by replacing this overview.
