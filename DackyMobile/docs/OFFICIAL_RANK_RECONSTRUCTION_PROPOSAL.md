# Official rank reconstruction — historical approved design receipt
Owner B and subsequent explicit approval, 2026-12-16. Effective implementation: `src/official-rank.js`; actual acceptance and remaining source feasibility: CURRENT_PRODUCT_REGISTER. The following table is the approved design history, not a second active database. Source: quest-conditions-p16.js, Legacy quests 10010–10018 and 10024–10032. Mobile names cross-checked by ID in mobile-source-catalog.js; same ID and comparable name is a candidate semantic join, not proof of matching every rule.

Verified: source ranks 1–18, starting Toại Nhân rank 0. Existing numeric rank 19 has no matching promotion quest in this extracted set. Preserve existing rank 19 saves; do not invent a title or grant retroactive rewards. Source rank 16 requires fame 400m, impossible under current migration cap 99,999,999. Gold storage depends on citadel and storehouses; source 50m payments cannot simply be copied. G01 material pool does not currently include these promotion materials. Preserve source raw rows; replace old runtime promotion adapter only after approval, route seals through the same quote, avoid bypass.

## Proposed offline ladder (all local balance, not source values)
| Rank | Name | Legacy quest | Citadel | Fame | Gold | Material source IDs (quantity) | One-time vouchers |
|---|---|---|---|---|---|---|---|
| 1 | Toại Sư | 10010 | 2 | 1000 | 1000 | — | 20 |
| 2 | Toại Đại Phu | 10011 | 4 | 3000 | 2500 | — | 30 |
| 3 | Hạ Đại Phu | 10012 | 6 | 5000 | 5000 | — | 40 |
| 4 | Trung Đại Phu | 10013 | 8 | 10000 | 8000 | 4701×1, 4702×1, 4703×1 | 50 |
| 5 | Thượng Đại Phu | 10014 | 10 | 20000 | 12000 | 4702×2, 4703×2, 4704×1 | 60 |
| 6 | Tư Khấu | 10015 | 12 | 35000 | 18000 | 4704×2, 4705×2, 4706×1 | 70 |
| 7 | Tư Sĩ | 10016 | 12 | 50000 | 25000 | 4705×2, 4706×2, 4707×1 | 80 |
| 8 | Tư Không | 10017 | 14 | 75000 | 35000 | 4707×2, 4708×2 | 90 |
| 9 | Tư Mã | 10018 | 16 | 100000 | 50000 | 4708×2, 4709×2 | 100 |
| 10 | Tư Đồ | 10024 | 18 | 150000 | 65000 | 4708×3, 4709×3 | 110 |
| 11 | Thái Bốc | 10025 | 20 | 200000 | 80000 | 4708×4, 4709×4 | 120 |
| 12 | Thái Sĩ | 10026 | 22 | 300000 | 100000 | 4708×5, 4709×5 | 130 |
| 13 | Thái Chúc | 10027 | 24 | 450000 | 125000 | 4708×6, 4709×6 | 140 |
| 14 | Thái Sử | 10028 | 26 | 600000 | 150000 | 4709×6, 4726×2 | 150 |
| 15 | Thái Tông | 10029 | 28 | 800000 | 180000 | 4726×4 | 160 |
| 16 | Thái Tể | 10030 | 30 | 1000000 | 220000 | 4726×6 | 180 |
| 17 | Thái Bảo | 10031 | 30 | 1500000 | 260000 | 4708×5, 4709×5, 4726×5, 8941×10, 8942×10, 8943×3 | 200 |
| 18 | Thái Phó | 10032 | 30 | 2000000 | 300000 | 4708×6, 4709×6, 4726×6, 8941×15, 8942×15, 8943×5 | 220 |

Source 17/18 do not specify citadel/fame/gold in the extracted rows; the proposed rank 30 gates and all local amounts are new design choices. Preserve source reward types only after chest/key consumer and economic feasibility checks; no automatic source quantities (thousands of vouchers). Proposed reward vouchers are additional one-time rewards, no daily reset.

## Owner's ten retained materials
Propose local alternative inputs (not ID aliases) to avoid adding a realm. One accepted alternative unit satisfies one unit of the same listed promotion requirement, never double-count. Existing original items remain usable.
| Existing source material | Alternative candidate |
|---|---|
| 4701 Kim Châu | 95821 Linh Thạch |
| 4702 Bạch Ngọc | 95823 Ứng Long Châu |
| 4703 Ngọc Bích Ngũ Sắc | 95824 Chúc Âm Châu |
| 4704 Tơ Thiên Tàm | 95825 Thiên Xu Thạch |
| 4705 Thất Thái Lưu Ly | 95826 Diêu Quang Thạch |
| 4706 Ngũ Sắc Thần Thạch | 95827 Hoàng Châu |
| 4707 Bổ Thiên Thạch | 95829 Bí Thuật Quyển |
| 4708 Thâm Hải Long Châu | 95830 Tiên Tinh |
| 4709 Thiên Đế Bảo Châu | 95828 Thần Thạch |
| 4726 Côn Lôn Thần Ngọc | 95822 Ngũ Sắc Thạch |

Use existing D08 earned offer prices (22/39/62/95/143 vouchers) and existing account/day quotas as candidate source, only once rank consumer is functional. Check level/market gates and accessible sources for 8941/42/43; do not force unknown legacy joins. Preserve G01 odds. Explain sources in UI. Owner has approved activation of the ten 958xx rows through the effective offline rank consumer; source rows retain original provenance.

## Implementation acceptance
One canonical promotion quote/settlement with sequential rank, citadel/fame/gold, atomic inventory and receipt; rank UI name, next requirements, owned quantities and actual source route. No rank reduction, no re-awarding old rank on migration, no duplicate grant, no loss of old items/seals, no unsupported source rank 19 title. Distinguish old rank ownership from newly earned promotion. Check daily/weekly quest tier and rank tech gates. Preserve Save v4. Full game audit not completed by this proposal.
