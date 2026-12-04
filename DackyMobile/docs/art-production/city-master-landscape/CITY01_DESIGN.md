# CITY01 — Total Master City Landscape Design
Owner approved option A, 2026-12-04. Baseline e0e1c368. Registry is the authoritative art-local design (not runtime coordinate migration). Preserve H00/H01B–H16B, U01–U16 functional design, 80 mockup IDs, gameplay, Save v4, and all prior asset files.
## Spatial grammar
Orthographic 2:1 dimetric ground, azimuth 45°, elevation 30°, 64×32 px tile, 16 px projected rise per elevation step. Inner 48×44; outer 60×44 art-local cells. World map remains 512×512. Overview uses fit/pan/zoom, not a fixed downscaled sprite size. Actual camera and hit-target readability must be reviewed in native Studio.
Inner: Z3 palace, Z2 northern spiritual/civic precinct, Z1 middle residential/trade, Z0 southern production/military. Main ceremonial spine joins south gate; cross streets and service lane connect each lot. Wall ID is a continuous perimeter, not another freestanding building. Outer: Z2 north-east rock terraces, Z1 forest/ore, Z0 fields and riverbanks. Gate links are paired across separate scenes, not new travel mechanics. The river corridor crosses the transport road at a dedicated bridge. Access polylines specify centerlines only; stairs, ramps, retaining walls and widths need actual scene design.
## Zones
- K01 Trung tâm quyền lực: citadel, government. Bậc đá, sân nghi lễ, tượng linh thú, cờ, cổ kim. ENV ENV03, ENV04, ENV05, ENV06, ENV09, ENV10; FX FX01, FX08, FX14.
- K02 Thần tiên và tu luyện: academy, embassy, altar, manor. Trúc, hồ sen, linh thạch, miếu, sương và pháp trận. ENV ENV02, ENV05, ENV07, ENV08, ENV09, ENV10, ENV12; FX FX01, FX05, FX11, FX12, FX16.
- K03 Dân sinh: hostel, clinic, housing. Sân nhà, giếng, vườn thuốc, phố nhỏ. ENV ENV03, ENV04, ENV07, ENV08, ENV10, ENV12; FX FX06, FX07, FX08, FX15.
- K04 Thương mại và hậu cần: market, granary, storehouse, caravan. Phố chợ, mái bạt, xe hàng, sân kho. ENV ENV03, ENV04, ENV10, ENV11, ENV12; FX FX08, FX14.
- K05 Chế tạo: foundry, workshop. Lò, than, giá dụng cụ, mái mở. ENV ENV03, ENV04, ENV11, ENV12, ENV13; FX FX09, FX14.
- K06 Quân sự và phòng thủ: wall, barracks, training, watch, skirmisher, stable. Tường thành, sân binh, cờ, trống, chuồng ngựa. ENV ENV03, ENV04, ENV06, ENV10, ENV13; FX FX06, FX08, FX10, FX14.
- K07 Lâm nghiệp: lumber, grove. Rừng phong/trúc, suối, gỗ xếp. ENV ENV01, ENV02, ENV03, ENV07, ENV08, ENV11; FX FX01, FX03, FX06, FX07.
- K08 Khai khoáng: quarry, mine, foundryfield. Vách đá, cửa hang, đường quặng, giàn gỗ. ENV ENV01, ENV03, ENV09, ENV11, ENV15; FX FX01, FX13, FX16.
- K09 Nông nghiệp: farm. Ruộng bậc thang, kênh tưới, guồng nước. ENV ENV02, ENV03, ENV05, ENV08, ENV12, ENV14; FX FX03, FX05, FX07, FX14, FX15.
## Art production contract
Use gongbi architecture and mineral shan shui with restrained dark ink atmosphere. Charcoal shadows and distant ink silhouettes, jade/blue-green roofs, cinnabar woodwork, aged bronze accents, ivory stone, mist. Same upper-left diffuse light across all modules. No black overlay, no glossy neon, no oversized magical effects. Preserve whitespace and readable routes. Master painted environment is a separate full scene with open lots; buildings, shadows, foreground occluders, light masks and VFX separate. Do not crop a concept board. Align art with registered footprint; anchor is the front-edge midpoint reference, not a bounding-box center. Store actual alpha bounds, baseline, ground polygon, roof height, footprint, render order, source hash and scale after export. Use footprint depth, split foreground occluders when needed, not arbitrary image stacking.
## Planned inventory
- ENV01: 12 individually named planned IDs.
- ENV02: 12 individually named planned IDs.
- ENV03: 16 individually named planned IDs.
- ENV04: 12 individually named planned IDs.
- ENV05: 12 individually named planned IDs.
- ENV06: 18 individually named planned IDs.
- ENV07: 24 individually named planned IDs.
- ENV08: 20 individually named planned IDs.
- ENV09: 16 individually named planned IDs.
- ENV10: 24 individually named planned IDs.
- ENV11: 24 individually named planned IDs.
- ENV12: 16 individually named planned IDs.
- ENV13: 16 individually named planned IDs.
- ENV14: 12 individually named planned IDs.
- ENV15: 12 individually named planned IDs.
246 ENV planned; 16 FX planned. None counted as produced in CITY01. FX02 and FX04 are scene-wide/region-bound effects. ENV06 wall parts serve the existing wall gameplay ID, not new buildings. All props are cosmetic. Six duplicate R2 source path pairs to replace: wall/manor; housing/storehouse; market/granary; caravan/stable; foundry/foundryfield; lumber/grove. No reassigning gameplay ID.
## Production gates
CITY02: environment kit representative independent assets, first verify a contiguous road/court/river/wall junction and terrain elevation. CITY03: architecture kit roof/wall/columns/doors/stairs, shared projection, materials and silhouette. CITY04: 27 exact-ID building artwork, distinguish duplicate sources. CITY05: assembly, real native browser scenes, no overlap in routes, check sprite occlusion and zoom. CITY06: 16 real-time VFX, masks and toggle checks. CITY07: four-panel actual browser review, manifest/atlas and acceptance. Only owner-approved visual result moves to ART03.
## Validation
27/27 source IDs; 21 inner / 6 outer; 205 rectangle pairs checked; no rectangle overlap, out-of-bounds, or road intersections; 26 lot access centerlines terminate at roads, no sampled crossing of other building rectangles. Wall and gate are separate perimeter geometry. This is a logical design check, not a collision/occlusion or visual runtime acceptance. No art production, gameplay changes, UI runtime, ART03, main merge or Codex Cloud.
