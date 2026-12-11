// Explicit per-ID energy art profiles derived from frozen mobile catalog 5d78c226cb.
// Shape/palette/motion are proposed presentation only. No mechanics or balance data.
// Names, effect text, and operation categories are verified against source in tests.
export const ARTIFACT_ENERGY_PROFILES=Object.freeze({
 "5001": {
  "id": "5001",
  "form": "ring",
  "palette": "gold",
  "count": 1,
  "brief": "Càn khôn kim hoàn co lại thành một vệt xoắn",
  "name": "Kim Càn Khôn",
  "mode": "pressure",
  "effect": "Giảm 10% số lính địch",
  "ops": [
   "troopLoss:enemy"
  ],
  "status": "CANDIDATE"
 },
 "5002": {
  "id": "5002",
  "form": "mirror",
  "palette": "gold",
  "count": 1,
  "brief": "Gương phản quang mở một phiến sáng đứng",
  "name": "Gương Lạc Phách",
  "mode": "empower",
  "effect": "Tăng 10% công kích phe ta",
  "ops": [
   "modifier:attack:own"
  ],
  "status": "CANDIDATE"
 },
 "5003": {
  "id": "5003",
  "form": "seal",
  "palette": "gold",
  "count": 2,
  "brief": "Thái cực ấn hai luồng linh lực đan xen",
  "name": "Phù Ấn Thái Cực",
  "mode": "guard",
  "effect": "Tăng 10% phòng thủ phe ta",
  "ops": [
   "modifier:defense:own"
  ],
  "status": "CANDIDATE"
 },
 "5004": {
  "id": "5004",
  "form": "gourd",
  "palette": "gold",
  "count": 1,
  "brief": "Hồ lô hai bầu sáng và dòng linh khí trở về",
  "name": "Hồ Lô Vàng",
  "mode": "restore",
  "effect": "Tăng 5% số lính phe ta (không vượt quá số mang theo lúc vào trận)",
  "ops": [
   "troopRecover:own"
  ],
  "status": "CANDIDATE"
 },
 "5005": {
  "id": "5005",
  "form": "seal",
  "palette": "crimson",
  "count": 3,
  "brief": "Ôn ấn đỏ rạn ba mạch nóng",
  "name": "Ấn Liệt Ôn",
  "mode": "pressure",
  "effect": "Giảm 5% số lính địch",
  "ops": [
   "troopLoss:enemy"
  ],
  "status": "CANDIDATE"
 },
 "5006": {
  "id": "5006",
  "form": "sand",
  "palette": "gold",
  "count": 5,
  "brief": "Thần sa tụ hạt vàng thành dải cuốn",
  "name": "Thần Sa",
  "mode": "pressure",
  "effect": "Giảm 5% số lính địch",
  "ops": [
   "troopLoss:enemy"
  ],
  "status": "CANDIDATE"
 },
 "5007": {
  "id": "5007",
  "form": "gourd",
  "palette": "fire",
  "count": 5,
  "brief": "Bầu tụ nhiều sợi hỏa linh hướng lên",
  "name": "Bầu Vạn Nha",
  "mode": "empower",
  "effect": "Tăng 5% công kích phe ta",
  "ops": [
   "modifier:attack:own"
  ],
  "status": "CANDIDATE"
 },
 "5008": {
  "id": "5008",
  "form": "seal",
  "palette": "earth",
  "count": 1,
  "brief": "Hình Thiên đại ấn nén vệt lực",
  "name": "Ấn Hình Thiên",
  "mode": "pressure",
  "effect": "Giảm 5% phòng thủ địch",
  "ops": [
   "modifier:defense:enemy"
  ],
  "status": "CANDIDATE"
 },
 "5009": {
  "id": "5009",
  "form": "mirror",
  "palette": "yin",
  "count": 2,
  "brief": "Âm dương kính hai bán nguyệt đối lưu",
  "name": "Gương Âm Dương",
  "mode": "pressure",
  "effect": "Giảm 5% công kích địch",
  "ops": [
   "modifier:attack:enemy"
  ],
  "status": "CANDIDATE"
 },
 "5010": {
  "id": "5010",
  "form": "seal",
  "palette": "gold",
  "count": 4,
  "brief": "Thiên ấn bốn phương hợp quang",
  "name": "Ấn Chiếu Thiên",
  "mode": "guard",
  "effect": "Tăng 5% phòng thủ phe ta",
  "ops": [
   "modifier:defense:own"
  ],
  "status": "CANDIDATE"
 },
 "5011": {
  "id": "5011",
  "form": "blade",
  "palette": "violet",
  "count": 1,
  "brief": "Kiếm Hãm Tiên lưỡi khí thẳng nén",
  "name": "Kiếm Hãm Tiên",
  "mode": "pressure",
  "effect": "Giảm 10% số lính địch",
  "ops": [
   "troopLoss:enemy"
  ],
  "status": "CANDIDATE"
 },
 "5012": {
  "id": "5012",
  "form": "mace",
  "palette": "ice",
  "count": 8,
  "brief": "Bát lăng chùy tám gờ sáng ở đầu",
  "name": "Chùy Bạc Bát Lăng",
  "mode": "empower",
  "effect": "Tăng 10% công kích phe ta",
  "ops": [
   "modifier:attack:own"
  ],
  "status": "CANDIDATE"
 },
 "5013": {
  "id": "5013",
  "form": "bow",
  "palette": "gold",
  "count": 2,
  "brief": "Cung vàng và lưỡi kích bạc hợp thế hộ quân",
  "name": "Cung Vàng Kích Bạc",
  "mode": "guard",
  "effect": "Tăng 10% phòng thủ phe ta",
  "ops": [
   "modifier:defense:own"
  ],
  "status": "CANDIDATE"
 },
 "5014": {
  "id": "5014",
  "form": "blade",
  "palette": "wind",
  "count": 1,
  "brief": "Phi Yên kiếm khói thanh trở về",
  "name": "Kiếm Phi Yên",
  "mode": "restore",
  "effect": "Tăng 5% số lính phe ta (không vượt quá số mang theo lúc vào trận)",
  "ops": [
   "troopRecover:own"
  ],
  "status": "CANDIDATE"
 },
 "5015": {
  "id": "5015",
  "form": "blade",
  "palette": "earth",
  "count": 1,
  "brief": "Cự Khuyết trọng kiếm bản rộng",
  "name": "Kiếm Cự Khuyết",
  "mode": "pressure",
  "effect": "Giảm 5% số lính địch",
  "ops": [
   "troopLoss:enemy"
  ],
  "status": "CANDIDATE"
 },
 "5016": {
  "id": "5016",
  "form": "blade",
  "palette": "gold",
  "count": 1,
  "brief": "Thái A kiếm quang dài tinh gọn",
  "name": "Kiếm Thái A",
  "mode": "pressure",
  "effect": "Giảm 5% số lính địch",
  "ops": [
   "troopLoss:enemy"
  ],
  "status": "CANDIDATE"
 },
 "5017": {
  "id": "5017",
  "form": "blade",
  "palette": "yin",
  "count": 2,
  "brief": "Âm dương song luồng trên cùng kiếm thân",
  "name": "Kiếm Âm Dương",
  "mode": "empower",
  "effect": "Tăng 5% công kích phe ta",
  "ops": [
   "modifier:attack:own"
  ],
  "status": "CANDIDATE"
 },
 "5018": {
  "id": "5018",
  "form": "spear",
  "palette": "gold",
  "count": 2,
  "brief": "Phương thiên kích hai nhánh móc",
  "name": "Kích Phương Thiên",
  "mode": "pressure",
  "effect": "Giảm 5% phòng thủ địch",
  "ops": [
   "modifier:defense:enemy"
  ],
  "status": "CANDIDATE"
 },
 "5019": {
  "id": "5019",
  "form": "spear",
  "palette": "fire",
  "count": 1,
  "brief": "Hỏa tiêm thương mũi hỏa linh hẹp",
  "name": "Hỏa Tiêm Thương",
  "mode": "pressure",
  "effect": "Giảm 5% công kích địch",
  "ops": [
   "modifier:attack:enemy"
  ],
  "status": "CANDIDATE"
 },
 "5020": {
  "id": "5020",
  "form": "blade",
  "palette": "wind",
  "count": 1,
  "brief": "Thanh Vân kiếm quang bao thân",
  "name": "Kiếm Thanh Vân",
  "mode": "guard",
  "effect": "Tăng 5% phòng thủ phe ta",
  "ops": [
   "modifier:defense:own"
  ],
  "status": "CANDIDATE"
 },
 "5021": {
  "id": "5021",
  "form": "ribbon",
  "palette": "crimson",
  "count": 2,
  "brief": "Hỗn Thiên Lăng hai dải hồng lụa năng lượng",
  "name": "Hỗn Thiên Lăng",
  "mode": "pressure",
  "effect": "Giảm 10% số lính địch",
  "ops": [
   "troopLoss:enemy"
  ],
  "status": "CANDIDATE"
 },
 "5022": {
  "id": "5022",
  "form": "banner",
  "palette": "violet",
  "count": 6,
  "brief": "Lục hồn phướn sáu vệt linh hồn",
  "name": "Phướn Lục Hồn",
  "mode": "empower",
  "effect": "Tăng 10% công kích phe ta",
  "ops": [
   "modifier:attack:own"
  ],
  "status": "CANDIDATE"
 },
 "5023": {
  "id": "5023",
  "form": "ruyi",
  "palette": "jade",
  "count": 3,
  "brief": "Tam bảo như ý ba thùy ngọc quang",
  "name": "Tam Bảo Ngọc Như Ý",
  "mode": "guard",
  "effect": "Tăng 10% phòng thủ phe ta",
  "ops": [
   "modifier:defense:own"
  ],
  "status": "CANDIDATE"
 },
 "5024": {
  "id": "5024",
  "form": "orb",
  "palette": "yin",
  "count": 2,
  "brief": "Thủy hỏa hai luồng gặp nhau rồi hồi tụ",
  "name": "Thủy Hỏa Phong",
  "mode": "restore",
  "effect": "Tăng 5% số lính phe ta (không vượt quá số mang theo lúc vào trận)",
  "ops": [
   "troopRecover:own"
  ],
  "status": "CANDIDATE"
 },
 "5025": {
  "id": "5025",
  "form": "vessel",
  "palette": "water",
  "count": 4,
  "brief": "Tứ hải bình bốn dòng thủy linh",
  "name": "Bình Tứ Hải",
  "mode": "pressure",
  "effect": "Giảm 5% số lính địch",
  "ops": [
   "troopLoss:enemy"
  ],
  "status": "CANDIDATE"
 },
 "5026": {
  "id": "5026",
  "form": "tower",
  "palette": "earth",
  "count": 4,
  "brief": "Tứ tượng tháp bốn tầng sáng",
  "name": "Tháp Tứ Tượng",
  "mode": "pressure",
  "effect": "Giảm 5% số lính địch",
  "ops": [
   "troopLoss:enemy"
  ],
  "status": "CANDIDATE"
 },
 "5027": {
  "id": "5027",
  "form": "pillar",
  "palette": "fire",
  "count": 1,
  "brief": "Trụ hỏa thông thiên cột lửa thẳng",
  "name": "Trụ Lửa Thần Thông Thiên",
  "mode": "empower",
  "effect": "Tăng 5% công kích phe ta",
  "ops": [
   "modifier:attack:own"
  ],
  "status": "CANDIDATE"
 },
 "5028": {
  "id": "5028",
  "form": "sand",
  "palette": "violet",
  "count": 7,
  "brief": "Hắc sa tán mảnh tử quang",
  "name": "Hắc Sa Lạc Hồn",
  "mode": "pressure",
  "effect": "Giảm 5% phòng thủ địch",
  "ops": [
   "modifier:defense:enemy"
  ],
  "status": "CANDIDATE"
 },
 "5029": {
  "id": "5029",
  "form": "staff",
  "palette": "gold",
  "count": 1,
  "brief": "Gậy vàng dải trục sáng",
  "name": "Gậy Vàng",
  "mode": "pressure",
  "effect": "Giảm 5% công kích địch",
  "ops": [
   "modifier:attack:enemy"
  ],
  "status": "CANDIDATE"
 },
 "5030": {
  "id": "5030",
  "form": "canopy",
  "palette": "jade",
  "count": 5,
  "brief": "Lọng anh lạc và tua linh khí",
  "name": "Lọng Anh Lạc",
  "mode": "guard",
  "effect": "Tăng 5% phòng thủ phe ta",
  "ops": [
   "modifier:defense:own"
  ],
  "status": "CANDIDATE"
 },
 "5031": {
  "id": "5031",
  "form": "mace",
  "palette": "gold",
  "count": 1,
  "brief": "Thần chử tụ khối quyền lực đầu chử",
  "name": "Thần Chử Giá Trì",
  "mode": "pressure",
  "effect": "Giảm 10% công kích địch",
  "ops": [
   "modifier:attack:enemy"
  ],
  "status": "CANDIDATE"
 },
 "5032": {
  "id": "5032",
  "form": "lotus",
  "palette": "gold",
  "count": 12,
  "brief": "Kim liên mười hai cánh quang nở",
  "name": "Kim Liên Thập Nhị Phẩm",
  "mode": "pressure",
  "effect": "Giảm 10% phòng thủ địch",
  "ops": [
   "modifier:defense:enemy"
  ],
  "status": "CANDIDATE"
 },
 "5033": {
  "id": "5033",
  "form": "charm",
  "palette": "jade",
  "count": 3,
  "brief": "Hộ tang phù ba nét sinh khí",
  "name": "Phù Ấn Hộ Tang",
  "mode": "restore",
  "effect": "Tăng 7% số lính phe ta (không vượt quá số mang theo lúc vào trận)",
  "ops": [
   "troopRecover:own"
  ],
  "status": "CANDIDATE"
 },
 "5034": {
  "id": "5034",
  "form": "ribbon",
  "palette": "gold",
  "count": 1,
  "brief": "Khổn long dây linh lực quấn xoắn",
  "name": "Dây Khổn Long",
  "mode": "empower",
  "effect": "Tăng 12% công kích phe ta",
  "ops": [
   "modifier:attack:own"
  ],
  "status": "CANDIDATE"
 },
 "5035": {
  "id": "5035",
  "form": "bamboo",
  "palette": "jade",
  "count": 6,
  "brief": "Lục căn trúc sáu đốt thanh tịnh",
  "name": "Trúc Lục Căn Thanh Tịnh",
  "mode": "guard",
  "effect": "Tăng 12% phòng thủ phe ta",
  "ops": [
   "modifier:defense:own"
  ],
  "status": "CANDIDATE"
 },
 "5036": {
  "id": "5036",
  "form": "bell",
  "palette": "violet",
  "count": 3,
  "brief": "Lạc hồn chung ba dư chấn mềm",
  "name": "Chuông Lạc Hồn",
  "mode": "pressure",
  "effect": "Giảm 12% công kích địch",
  "ops": [
   "modifier:attack:enemy"
  ],
  "status": "CANDIDATE"
 },
 "5037": {
  "id": "5037",
  "form": "wheel",
  "palette": "gold",
  "count": 5,
  "brief": "Ngũ long luân năm đuôi năng lượng",
  "name": "Bánh Xe Ngũ Long",
  "mode": "pressure",
  "effect": "Giảm 12% phòng thủ địch",
  "ops": [
   "modifier:defense:enemy"
  ],
  "status": "CANDIDATE"
 },
 "5038": {
  "id": "5038",
  "form": "sand",
  "palette": "poison",
  "count": 6,
  "brief": "Ôn dịch sương lục tụ hạt cục bộ",
  "name": "Ôn Dịch Định Hình",
  "mode": "pressure",
  "effect": "Giảm 12% số lính địch",
  "ops": [
   "troopLoss:enemy"
  ],
  "status": "CANDIDATE"
 },
 "5039": {
  "id": "5039",
  "form": "ribbon",
  "palette": "jade",
  "count": 1,
  "brief": "Phục yêu dây quay vòng hồi tụ",
  "name": "Dây Phục Yêu",
  "mode": "restore",
  "effect": "Tăng 10% số lính phe ta (không vượt quá số mang theo lúc vào trận)",
  "ops": [
   "troopRecover:own"
  ],
  "status": "CANDIDATE"
 },
 "5040": {
  "id": "5040",
  "form": "wings",
  "palette": "lightning",
  "count": 6,
  "brief": "Phong lôi song dực sáu tầng lôi vũ mỗi bên",
  "name": "Đôi Cánh Phong Lôi",
  "mode": "guard",
  "effect": "Tăng 18% phòng thủ phe ta",
  "ops": [
   "modifier:defense:own"
  ],
  "status": "CANDIDATE"
 },
 "5041": {
  "id": "5041",
  "form": "staff",
  "palette": "lightning",
  "count": 2,
  "brief": "Lôi thần trượng hai mạch điện bọc trục",
  "name": "Gậy Vàng Lôi Thần",
  "mode": "empower",
  "effect": "Tăng 20% công kích phe ta",
  "ops": [
   "modifier:attack:own"
  ],
  "status": "CANDIDATE"
 },
 "5042": {
  "id": "5042",
  "form": "bow",
  "palette": "fire",
  "count": 1,
  "brief": "Hỏa thần cung cong và dây hỏa quang",
  "name": "Cung Hỏa Thần Chúc Dung",
  "mode": "empower",
  "effect": "Tăng 20% công kích phe ta",
  "ops": [
   "modifier:attack:own"
  ],
  "status": "CANDIDATE"
 },
 "5043": {
  "id": "5043",
  "form": "blade",
  "palette": "crimson",
  "count": 1,
  "brief": "Diệt sát kiếm khí thân dài và chóp nén mạnh",
  "name": "Kiếm Diệt Sát Thiên Địa",
  "mode": "pressure",
  "effect": "Giảm 16% số lính địch",
  "ops": [
   "troopLoss:enemy"
  ],
  "status": "CANDIDATE"
 },
 "5044": {
  "id": "5044",
  "form": "mace",
  "palette": "crimson",
  "count": 2,
  "brief": "Diệt thần chử đôi gờ lực",
  "name": "Chử Diệt Thần",
  "mode": "empower",
  "effect": "Tăng 15% công kích phe ta",
  "ops": [
   "modifier:attack:own"
  ],
  "status": "CANDIDATE"
 },
 "5045": {
  "id": "5045",
  "form": "brush",
  "palette": "gold",
  "count": 5,
  "brief": "Phạm hoang trần năm sợi quang phất ra",
  "name": "Phạm Hoang Trần",
  "mode": "empower",
  "effect": "Tăng 15% công kích phe ta",
  "ops": [
   "modifier:attack:own"
  ],
  "status": "CANDIDATE"
 },
 "5046": {
  "id": "5046",
  "form": "blade",
  "palette": "gold",
  "count": 1,
  "brief": "Thần tôn kiếm vàng lưỡi thon và hộ thủ",
  "name": "Kiếm Thần Tôn",
  "mode": "empower",
  "effect": "Tăng 15% công kích phe ta",
  "ops": [
   "modifier:attack:own"
  ],
  "status": "CANDIDATE"
 },
 "5047": {
  "id": "5047",
  "form": "wheel",
  "palette": "fire",
  "count": 3,
  "brief": "Phong hỏa luân ba lưỡi hỏa khí quay",
  "name": "Bánh Xe Phong Hỏa",
  "mode": "empower",
  "effect": "Tăng 15% công kích phe ta",
  "ops": [
   "modifier:attack:own"
  ],
  "status": "CANDIDATE"
 },
 "5048": {
  "id": "5048",
  "form": "beast",
  "palette": "gold",
  "count": 2,
  "brief": "Thiên khuyển linh ảnh đầu thú hai tai",
  "name": "Khiếu Thiên Khuyển",
  "mode": "empower",
  "effect": "Tăng 15% công kích phe ta",
  "ops": [
   "modifier:attack:own"
  ],
  "status": "CANDIDATE"
 },
 "5049": {
  "id": "5049",
  "form": "spear",
  "palette": "lightning",
  "count": 1,
  "brief": "Phi lôi thương lôi mạch chạy dọc",
  "name": "Thương Phi Lôi",
  "mode": "empower",
  "effect": "Tăng 15% công kích phe ta",
  "ops": [
   "modifier:attack:own"
  ],
  "status": "CANDIDATE"
 },
 "5050": {
  "id": "5050",
  "form": "tower",
  "palette": "gold",
  "count": 5,
  "brief": "Phục yêu bảo tháp năm tầng",
  "name": "Bảo Tháp Phục Yêu",
  "mode": "pressure",
  "effect": "Giảm 12% số lính địch",
  "ops": [
   "troopLoss:enemy"
  ],
  "status": "CANDIDATE"
 },
 "5051": {
  "id": "5051",
  "form": "wheel",
  "palette": "fire",
  "count": 3,
  "brief": "Phong hỏa luân thu vòng phong tỏa",
  "name": "Bánh Xe Phong Hỏa",
  "mode": "seal",
  "effect": "Khoá tướng hiện tại của đối phương không cho thay ra, đến khi binh lực về 0.",
  "ops": [
   "lockSwitch"
  ],
  "status": "CANDIDATE"
 },
 "5052": {
  "id": "5052",
  "form": "banner",
  "palette": "yin",
  "count": 3,
  "brief": "Bàn cổ phan hút và hội linh khí",
  "name": "Phan Bàn Cổ",
  "mode": "seal",
  "effect": "Nuốt hiệu quả pháp thuật của thần tiên địch và tăng 20% phòng thủ lính.",
  "ops": [
   "cancelSpell",
   "modifier:defense:own"
  ],
  "status": "CANDIDATE"
 },
 "5053": {
  "id": "5053",
  "form": "fan",
  "palette": "fire",
  "count": 7,
  "brief": "Ngũ hỏa thất cầm quạt bảy phiến hồi tụ",
  "name": "Quạt Ngũ Hỏa Thất Cầm",
  "mode": "restore",
  "effect": "Đốt tinh lực để tăng thể lực tướng hiện tại.",
  "ops": [
   "convert"
  ],
  "status": "CANDIDATE"
 },
 "5054": {
  "id": "5054",
  "form": "banner",
  "palette": "crimson",
  "count": 6,
  "brief": "Lục hồn phan rút linh quang về trục",
  "name": "Phan Lục Hồn",
  "mode": "restore",
  "effect": "Đốt thể lực để tăng tinh lực tướng hiện tại.",
  "ops": [
   "convert"
  ],
  "status": "CANDIDATE"
 },
 "5055": {
  "id": "5055",
  "form": "blade",
  "palette": "violet",
  "count": 1,
  "brief": "Thiên Hình kiếm với vết sáng phân nhánh",
  "name": "Kiếm Thiên Hình",
  "mode": "pressure",
  "effect": "Giảm 15% phòng thủ lính địch và trừ 1 điểm bền mọi trang bị của thần tiên địch.",
  "ops": [
   "modifier:defense:enemy",
   "durability:enemy"
  ],
  "status": "CANDIDATE"
 },
 "5056": {
  "id": "5056",
  "form": "banner",
  "palette": "fire",
  "count": 4,
  "brief": "Phát táo phướn xung linh khí hướng vào tâm",
  "name": "Phướn Phát Táo",
  "mode": "pressure",
  "effect": "Giảm 5 điểm trung thành của thần tiên địch hiện tại.",
  "ops": [
   "loyalty:enemy"
  ],
  "status": "CANDIDATE"
 },
 "5057": {
  "id": "5057",
  "form": "bowl",
  "palette": "violet",
  "count": 2,
  "brief": "Tử kim bát bán cầu hội tụ phản quang",
  "name": "Bát Vu Tử Kim",
  "mode": "guard",
  "effect": "Hiệp này không đánh; khi trúng đòn trả lại lượng tổn thất tương đương. Chỉ hiệu lực khi bị địch diệt gọn.",
  "ops": [
   "skipAttack",
   "reflectLethal"
  ],
  "status": "CANDIDATE"
 },
 "5058": {
  "id": "5058",
  "form": "spear",
  "palette": "ice",
  "count": 3,
  "brief": "Tam tiêm đao ba mũi khí",
  "name": "Đao Tam Tiêm Lưỡng Nhận",
  "mode": "empower",
  "effect": "Tăng 20% công kích lính; nếu quân địch đông gấp 2 lần quân ta, tăng thêm 15% nữa.",
  "ops": [
   "modifier:attack:own",
   "modifier:attack:own"
  ],
  "status": "CANDIDATE"
 },
 "5059": {
  "id": "5059",
  "form": "banner",
  "palette": "crimson",
  "count": 8,
  "brief": "Vạn nhận quân tám dải áp lực, không thêm đòn",
  "name": "Quân Vạn Nhận",
  "mode": "pressure",
  "effect": "Đưa thể lực thần tiên CẢ HAI BÊN về đúng 1 điểm.",
  "ops": [
   "setVitalityBoth"
  ],
  "status": "CANDIDATE"
 },
 "5060": {
  "id": "5060",
  "form": "robe",
  "palette": "violet",
  "count": 2,
  "brief": "Tử thụ tiên y hai tà linh lực khép hộ thể",
  "name": "Áo Tiên Tử Thụ",
  "mode": "guard",
  "effect": "Hiệp này chặn mọi đòn của địch nhưng bản thân cũng không đánh.",
  "ops": [
   "skipAttack",
   "blockAttack"
  ],
  "status": "CANDIDATE"
 },
 "5061": {
  "id": "5061",
  "form": "eye",
  "palette": "gold",
  "count": 1,
  "brief": "Kim nhãn mở đồng tử và mi quang",
  "name": "Thần Oanh Kim Nhãn",
  "mode": "empower",
  "effect": "Tăng 20% công kích phe ta",
  "ops": [
   "modifier:attack:own"
  ],
  "status": "CANDIDATE"
 },
 "5062": {
  "id": "5062",
  "form": "bowl",
  "palette": "gold",
  "count": 2,
  "brief": "Hỗn nguyên kim đấu xoáy hút vào lòng",
  "name": "Kim Đấu Hỗn Nguyên",
  "mode": "seal",
  "effect": "Nuốt hiệu quả pháp thuật của thần tiên địch và tăng 30% phòng thủ lính.",
  "ops": [
   "cancelSpell",
   "modifier:defense:own"
  ],
  "status": "CANDIDATE"
 },
 "5063": {
  "id": "5063",
  "form": "blade",
  "palette": "wind",
  "count": 1,
  "brief": "Thanh quang bảo kiếm lưỡi thanh sắc",
  "name": "Bảo Kiếm Thanh Quang",
  "mode": "empower",
  "effect": "Tăng 17% công kích phe ta",
  "ops": [
   "modifier:attack:own"
  ],
  "status": "CANDIDATE"
 },
 "5064": {
  "id": "5064",
  "form": "lute",
  "palette": "jade",
  "count": 4,
  "brief": "Bích ngọc tỳ bà bốn dây sóng âm",
  "name": "Tỳ Bà Bích Ngọc",
  "mode": "pressure",
  "effect": "Giảm 17% công kích địch",
  "ops": [
   "modifier:attack:enemy"
  ],
  "status": "CANDIDATE"
 },
 "5065": {
  "id": "5065",
  "form": "canopy",
  "palette": "gold",
  "count": 8,
  "brief": "Trân châu ô tám tua hồi linh",
  "name": "Ô Trân Châu Hỗn Nguyên",
  "mode": "restore",
  "effect": "Tăng 10% số lính phe ta (không vượt quá số mang theo lúc vào trận)",
  "ops": [
   "troopRecover:own"
  ],
  "status": "CANDIDATE"
 },
 "5066": {
  "id": "5066",
  "form": "beast",
  "palette": "violet",
  "count": 2,
  "brief": "Tử kim hoa hồ điêu linh ảnh đuôi dài",
  "name": "Hoa Hồ Điêu Tử Kim",
  "mode": "pressure",
  "effect": "Giảm 13% số lính địch",
  "ops": [
   "troopLoss:enemy"
  ],
  "status": "CANDIDATE"
 },
 "5067": {
  "id": "5067",
  "form": "banner",
  "palette": "ice",
  "count": 4,
  "brief": "Bạch cốt u hồn phan bốn tua sáng lạnh",
  "name": "Phan Bạch Cốt U Hồn",
  "mode": "guard",
  "effect": "Tăng 10% phòng thủ phe ta",
  "ops": [
   "modifier:defense:own"
  ],
  "status": "CANDIDATE"
 },
 "5068": {
  "id": "5068",
  "form": "blade",
  "palette": "crimson",
  "count": 1,
  "brief": "Hóa huyết đao bán nguyệt hồi tụ",
  "name": "Đao Thần Hóa Huyết",
  "mode": "restore",
  "effect": "Tăng 5% số lính phe ta (không vượt quá số mang theo lúc vào trận)",
  "ops": [
   "troopRecover:own"
  ],
  "status": "CANDIDATE"
 },
 "5069": {
  "id": "5069",
  "form": "cloud",
  "palette": "fire",
  "count": 5,
  "brief": "Vân yên nhiều luồng khí cuốn",
  "name": "Vạn Lý Khởi Vân Yên",
  "mode": "pressure",
  "effect": "Giảm 5% số lính địch",
  "ops": [
   "troopLoss:enemy"
  ],
  "status": "CANDIDATE"
 },
 "5070": {
  "id": "5070",
  "form": "banner",
  "palette": "gold",
  "count": 1,
  "brief": "Hạnh hoàng kỳ một cánh quang phất",
  "name": "Hạnh Hoàng Kỳ",
  "mode": "pressure",
  "effect": "Giảm 5% số lính địch",
  "ops": [
   "troopLoss:enemy"
  ],
  "status": "CANDIDATE"
 },
 "5071": {
  "id": "5071",
  "form": "ring",
  "palette": "ice",
  "count": 1,
  "brief": "Bạch ngọc hoàn sáng trắng mỏng",
  "name": "Vòng Bạch Ngọc",
  "mode": "empower",
  "effect": "Tăng 5% công kích phe ta",
  "ops": [
   "modifier:attack:own"
  ],
  "status": "CANDIDATE"
 },
 "5072": {
  "id": "5072",
  "form": "staff",
  "palette": "earth",
  "count": 1,
  "brief": "Độn long cọc trụ đứng nén",
  "name": "Cọc Độn Long",
  "mode": "pressure",
  "effect": "Giảm 5% phòng thủ địch",
  "ops": [
   "modifier:defense:enemy"
  ],
  "status": "CANDIDATE"
 },
 "5073": {
  "id": "5073",
  "form": "banner",
  "palette": "fire",
  "count": 4,
  "brief": "Phát táo phướn thu dải linh lực giảm công",
  "name": "Phướn Phát Táo",
  "mode": "pressure",
  "effect": "Giảm 5% công kích địch",
  "ops": [
   "modifier:attack:enemy"
  ],
  "status": "CANDIDATE"
 },
 "5074": {
  "id": "5074",
  "form": "orb",
  "palette": "gold",
  "count": 1,
  "brief": "Hỗn nguyên bảo châu xoáy hút",
  "name": "Hỗn Nguyên Bảo Châu",
  "mode": "seal",
  "effect": "Vô hiệu pháp bảo đối phương, tăng 50% công kích phe ta",
  "ops": [
   "cancelArtifact",
   "modifier:attack:own"
  ],
  "status": "CANDIDATE"
 },
 "5075": {
  "id": "5075",
  "form": "orb",
  "palette": "ice",
  "count": 1,
  "brief": "Khai thiên châu ánh sáng hộ thể",
  "name": "Khai Thiên Châu",
  "mode": "guard",
  "effect": "Tăng 5% phòng thủ phe ta",
  "ops": [
   "modifier:defense:own"
  ],
  "status": "CANDIDATE"
 },
 "5076": {
  "id": "5076",
  "form": "mace",
  "palette": "crimson",
  "count": 1,
  "brief": "Đâm tâm chùy gờ nhọn đỏ",
  "name": "Chùy Đâm Tim",
  "mode": "empower",
  "effect": "Tăng 10% công kích phe ta",
  "ops": [
   "modifier:attack:own"
  ],
  "status": "CANDIDATE"
 },
 "5099": {
  "id": "5099",
  "form": "scroll",
  "palette": "gold",
  "count": 2,
  "brief": "Càn khôn quyển hai mép cuộn",
  "name": "Càn Khôn Quyện",
  "mode": "empower",
  "effect": "Tăng 12% công kích phe ta",
  "ops": [
   "modifier:attack:own"
  ],
  "status": "CANDIDATE"
 },
 "5100": {
  "id": "5100",
  "form": "wheel",
  "palette": "fire",
  "count": 2,
  "brief": "Thanh loan hỏa phượng luân hai vệt cánh",
  "name": "Bánh Xe Thanh Loan Hỏa Phượng",
  "mode": "pressure",
  "effect": "Giảm 15% công kích địch",
  "ops": [
   "modifier:attack:enemy"
  ],
  "status": "CANDIDATE"
 },
 "5101": {
  "id": "5101",
  "form": "spear",
  "palette": "gold",
  "count": 2,
  "brief": "Bá vương hoàng long thương hai dòng hộ thân",
  "name": "Thương Bá Vương Hoàng Long",
  "mode": "restore",
  "effect": "Tăng 14% số lính phe ta (không vượt quá số mang theo lúc vào trận), tăng 20% công kích phe ta",
  "ops": [
   "troopRecover:own",
   "modifier:attack:own"
  ],
  "status": "CANDIDATE"
 },
 "5102": {
  "id": "5102",
  "form": "ring",
  "palette": "gold",
  "count": 2,
  "brief": "Cường giả nhẫn vòng đôi khép hộ",
  "name": "Nhẫn Cường Giả",
  "mode": "guard",
  "effect": "Tăng 20% phòng thủ phe ta, giảm 15% công kích địch",
  "ops": [
   "modifier:defense:own",
   "modifier:attack:enemy"
  ],
  "status": "CANDIDATE"
 },
 "5103": {
  "id": "5103",
  "form": "charm",
  "palette": "spectrum",
  "count": 5,
  "brief": "Ngũ sắc phù năm nét màu",
  "name": "Thần Phù Ngũ Sắc",
  "mode": "pressure",
  "effect": "Giảm 15% số lính địch",
  "ops": [
   "troopLoss:enemy"
  ],
  "status": "CANDIDATE"
 },
 "5104": {
  "id": "5104",
  "form": "ribbon",
  "palette": "fire",
  "count": 2,
  "brief": "Hàng yêu phi phượng roi hai luồng như cánh",
  "name": "Roi Hàng Yêu Phi Phượng",
  "mode": "guard",
  "effect": "Giảm 12% số lính địch, tăng 8% phòng thủ phe ta",
  "ops": [
   "troopLoss:enemy",
   "modifier:defense:own"
  ],
  "status": "CANDIDATE"
 },
 "5105": {
  "id": "5105",
  "form": "ring",
  "palette": "crimson",
  "count": 2,
  "brief": "Dũng giả nhẫn song vòng nén cùng tâm",
  "name": "Nhẫn Dũng Giả",
  "mode": "pressure",
  "effect": "Đưa thể lực thần tiên CẢ HAI BÊN về đúng 1 điểm.",
  "ops": [
   "setVitalityBoth"
  ],
  "status": "CANDIDATE"
 },
 "5106": {
  "id": "5106",
  "form": "spear",
  "palette": "water",
  "count": 2,
  "brief": "Phân thủy thích hai lưỡi nước",
  "name": "Lưu Vân Phân Thủy Thích",
  "mode": "pressure",
  "effect": "Giảm 14% số lính địch",
  "ops": [
   "troopLoss:enemy"
  ],
  "status": "CANDIDATE"
 },
 "5107": {
  "id": "5107",
  "form": "mace",
  "palette": "water",
  "count": 4,
  "brief": "Huyền vũ thần chử bốn gờ vỏ giáp",
  "name": "Thần Chử Huyền Vũ",
  "mode": "pressure",
  "effect": "Giảm 15% số lính địch",
  "ops": [
   "troopLoss:enemy"
  ],
  "status": "CANDIDATE"
 },
 "5108": {
  "id": "5108",
  "form": "staff",
  "palette": "violet",
  "count": 8,
  "brief": "Tử kim bát quái trượng tám nhánh khí đầu gậy",
  "name": "Gậy Tử Kim Bát Quái",
  "mode": "empower",
  "effect": "Tăng 20% công kích phe ta",
  "ops": [
   "modifier:attack:own"
  ],
  "status": "CANDIDATE"
 },
 "5109": {
  "id": "5109",
  "form": "ring",
  "palette": "crimson",
  "count": 1,
  "brief": "Thách đấu nhẫn vòng xiết",
  "name": "Nhẫn Thách Đấu",
  "mode": "pressure",
  "effect": "Giảm 16% phòng thủ địch",
  "ops": [
   "modifier:defense:enemy"
  ],
  "status": "CANDIDATE"
 },
 "5110": {
  "id": "5110",
  "form": "scissors",
  "palette": "gold",
  "count": 2,
  "brief": "Kim giao kéo hai lưỡi đối xứng khép",
  "name": "Kéo Kim Giao",
  "mode": "pressure",
  "effect": "Tăng 16% công kích phe ta, giảm 16% phòng thủ địch",
  "ops": [
   "modifier:attack:own",
   "modifier:defense:enemy"
  ],
  "status": "CANDIDATE"
 },
 "5111": {
  "id": "5111",
  "form": "cloud",
  "palette": "rose",
  "count": 3,
  "brief": "Khuynh thành linh quang ba dải giao hồi",
  "name": "Nhất Tiếu Khuynh Thành",
  "mode": "restore",
  "effect": "Giảm 10% số lính địch, tăng 7% số lính phe ta (không vượt quá số mang theo lúc vào trận)",
  "ops": [
   "troopLoss:enemy",
   "troopRecover:own"
  ],
  "status": "CANDIDATE"
 },
 "5112": {
  "id": "5112",
  "form": "beast",
  "palette": "violet",
  "count": 2,
  "brief": "Hao thiên khuyển hai tai sắc và hàm khí",
  "name": "Hao Thiên Khuyển",
  "mode": "pressure",
  "effect": "Giảm 8% số lính địch, giảm 18% phòng thủ địch",
  "ops": [
   "troopLoss:enemy",
   "modifier:defense:enemy"
  ],
  "status": "CANDIDATE"
 },
 "5113": {
  "id": "5113",
  "form": "hand",
  "palette": "jade",
  "count": 5,
  "brief": "Ngọc thủ năm ngón ánh sáng",
  "name": "Bàn Tay Ngọc Thon",
  "mode": "guard",
  "effect": "Tăng 35% phòng thủ phe ta, giảm 7% số lính địch",
  "ops": [
   "modifier:defense:own",
   "troopLoss:enemy"
  ],
  "status": "CANDIDATE"
 },
 "5114": {
  "id": "5114",
  "form": "heart",
  "palette": "rose",
  "count": 2,
  "brief": "Tình yêu hai dòng hội thành tâm",
  "name": "Tình Yêu Chân Thành",
  "mode": "restore",
  "effect": "Tăng 10% phòng thủ phe ta, hồi 10% số lính phe ta (không vượt quá số mang theo lúc vào trận)",
  "ops": [
   "modifier:defense:own",
   "troopRecover:own"
  ],
  "status": "CANDIDATE"
 },
 "5115": {
  "id": "5115",
  "form": "seal",
  "palette": "earth",
  "count": 1,
  "brief": "Phiên thiên ấn hình khối lật bằng ánh sáng",
  "name": "Ấn Phiên Thiên",
  "mode": "pressure",
  "effect": "Tăng 12% công kích phe ta, giảm 5% số lính địch",
  "ops": [
   "modifier:attack:own",
   "troopLoss:enemy"
  ],
  "status": "CANDIDATE"
 },
 "5116": {
  "id": "5116",
  "form": "blade",
  "palette": "ice",
  "count": 1,
  "brief": "Trảm tiên kiếm khí trắng lam",
  "name": "Kiếm Trảm Tiên",
  "mode": "pressure",
  "effect": "Tăng 12% công kích phe ta, giảm 12% phòng thủ địch",
  "ops": [
   "modifier:attack:own",
   "modifier:defense:enemy"
  ],
  "status": "CANDIDATE"
 },
 "5117": {
  "id": "5117",
  "form": "robe",
  "palette": "violet",
  "count": 2,
  "brief": "Tử thụ tiên y thu tà như màn phong ấn",
  "name": "Áo Tiên Tử Thụ",
  "mode": "seal",
  "effect": "Cấm thần tiên đối phương thi triển pháp thuật",
  "ops": [
   "silenceSpell"
  ],
  "status": "CANDIDATE"
 },
 "5118": {
  "id": "5118",
  "form": "canopy",
  "palette": "fire",
  "count": 9,
  "brief": "Ly hỏa cửu long lồng chín vệt hỏa",
  "name": "Lồng Ly Hỏa Cửu Long",
  "mode": "pressure",
  "effect": "Giảm 16% số lính địch",
  "ops": [
   "troopLoss:enemy"
  ],
  "status": "CANDIDATE"
 },
 "5119": {
  "id": "5119",
  "form": "lotus",
  "palette": "gold",
  "count": 7,
  "brief": "Thất bảo kim liên bảy cánh quang",
  "name": "Kim Liên Thất Bảo",
  "mode": "guard",
  "effect": "Tăng 15% phòng thủ phe ta, giảm 8% công kích địch",
  "ops": [
   "modifier:defense:own",
   "modifier:attack:enemy"
  ],
  "status": "CANDIDATE"
 },
 "5120": {
  "id": "5120",
  "form": "staff",
  "palette": "earth",
  "count": 2,
  "brief": "Khốn long cọc hai dải buộc vào trụ",
  "name": "Cọc Khốn Long",
  "mode": "seal",
  "effect": "Khoá thần tiên địch không cho thay ra đến khi lính về 0, giảm 10% phòng thủ địch",
  "ops": [
   "lockSwitch",
   "modifier:defense:enemy"
  ],
  "status": "CANDIDATE"
 },
 "5121": {
  "id": "5121",
  "form": "vessel",
  "palette": "jade",
  "count": 1,
  "brief": "Lưu ly thanh tịnh bình dòng hồi khí trong",
  "name": "Bình Lưu Ly Thanh Tịnh",
  "mode": "restore",
  "effect": "Tăng 12% số lính phe ta (không vượt quá số mang theo lúc vào trận)",
  "ops": [
   "troopRecover:own"
  ],
  "status": "CANDIDATE"
 },
 "5122": {
  "id": "5122",
  "form": "banner",
  "palette": "spectrum",
  "count": 5,
  "brief": "Ngũ hành thú phướn năm dải quang",
  "name": "Phướn Thú Ngũ Hành",
  "mode": "guard",
  "effect": "Tăng 12% công kích phe ta, tăng 10% phòng thủ phe ta",
  "ops": [
   "modifier:attack:own",
   "modifier:defense:own"
  ],
  "status": "CANDIDATE"
 },
 "5123": {
  "id": "5123",
  "form": "bag",
  "palette": "gold",
  "count": 1,
  "brief": "Càn khôn túi miệng túi xoáy hút",
  "name": "Túi Càn Khôn",
  "mode": "pressure",
  "effect": "Giảm 10% số lính địch, giảm 10% công kích địch",
  "ops": [
   "troopLoss:enemy",
   "modifier:attack:enemy"
  ],
  "status": "CANDIDATE"
 },
 "5124": {
  "id": "5124",
  "form": "mace",
  "palette": "gold",
  "count": 3,
  "brief": "Hàng ma chày ba gờ lực",
  "name": "Chày Hàng Ma",
  "mode": "pressure",
  "effect": "Giảm 12% công kích địch, giảm 12% phòng thủ địch",
  "ops": [
   "modifier:attack:enemy",
   "modifier:defense:enemy"
  ],
  "status": "CANDIDATE"
 },
 "5125": {
  "id": "5125",
  "form": "fan",
  "palette": "fire",
  "count": 7,
  "brief": "Thất cầm quạt xòe bảy phiến hỏa quang",
  "name": "Quạt Ngũ Hỏa Thất Cầm",
  "mode": "empower",
  "effect": "Tăng 20% công kích phe ta",
  "ops": [
   "modifier:attack:own"
  ],
  "status": "CANDIDATE"
 },
 "5126": {
  "id": "5126",
  "form": "scroll",
  "palette": "gold",
  "count": 1,
  "brief": "Kim tiên chứng thư tờ sáng dựng hộ thân",
  "name": "Chứng Thư Kim Tiên",
  "mode": "guard",
  "effect": "Tăng 22% phòng thủ phe ta",
  "ops": [
   "modifier:defense:own"
  ],
  "status": "CANDIDATE"
 },
 "5127": {
  "id": "5127",
  "form": "heart",
  "palette": "jade",
  "count": 2,
  "brief": "Tố tâm hai dòng sinh khí hội tụ",
  "name": "Ngọc Nữ Tố Tâm",
  "mode": "restore",
  "effect": "Hồi 8% số lính phe ta (không vượt quá số mang theo lúc vào trận), tăng 8% công kích phe ta",
  "ops": [
   "troopRecover:own",
   "modifier:attack:own"
  ],
  "status": "CANDIDATE"
 },
 "6553": {
  "id": "6553",
  "form": "staff",
  "palette": "gold",
  "count": 2,
  "brief": "Đả thần tiên thân roi hai đốt linh quang",
  "name": "Đả Thần Tiên",
  "mode": "restore",
  "effect": "Tăng 9% số lính phe ta (không vượt quá số mang theo lúc vào trận), tăng 18% công kích phe ta",
  "ops": [
   "troopRecover:own",
   "modifier:attack:own"
  ],
  "status": "CANDIDATE"
 },
 "6554": {
  "id": "6554",
  "form": "ribbon",
  "palette": "lightning",
  "count": 1,
  "brief": "Lôi công roi dải điện cuộn",
  "name": "Roi Lôi Công",
  "mode": "pressure",
  "effect": "Tăng 20% công kích phe ta, giảm 10% số lính địch",
  "ops": [
   "modifier:attack:own",
   "troopLoss:enemy"
  ],
  "status": "CANDIDATE"
 },
 "8722": {
  "id": "8722",
  "form": "ribbon",
  "palette": "violet",
  "count": 1,
  "brief": "Tử kim roi sắc tím và viền vàng",
  "name": "Roi Tử Kim",
  "mode": "guard",
  "effect": "Tăng 20% công kích phe ta, tăng 10% phòng thủ phe ta",
  "ops": [
   "modifier:attack:own",
   "modifier:defense:own"
  ],
  "status": "CANDIDATE"
 },
 "8735": {
  "id": "8735",
  "form": "blade",
  "palette": "gold",
  "count": 2,
  "brief": "Nhị long kiếm hai thân khí giao nhau",
  "name": "Kiếm Nhị Long",
  "mode": "pressure",
  "effect": "Tăng 20% công kích phe ta, giảm 15% phòng thủ địch",
  "ops": [
   "modifier:attack:own",
   "modifier:defense:enemy"
  ],
  "status": "CANDIDATE"
 },
 "8743": {
  "id": "8743",
  "form": "spear",
  "palette": "gold",
  "count": 3,
  "brief": "Khai thiên chiến kích ba đầu lực",
  "name": "Chiến Kích Khai Thiên",
  "mode": "empower",
  "effect": "Tăng 20% công kích phe ta",
  "ops": [
   "modifier:attack:own"
  ],
  "status": "CANDIDATE"
 },
 "8744": {
  "id": "8744",
  "form": "brush",
  "palette": "ice",
  "count": 6,
  "brief": "Di thiên pháp trần sáu sợi sáng",
  "name": "Pháp Trần Di Thiên",
  "mode": "empower",
  "effect": "Tăng 20% công kích phe ta",
  "ops": [
   "modifier:attack:own"
  ],
  "status": "CANDIDATE"
 },
 "8745": {
  "id": "8745",
  "form": "blade",
  "palette": "spectrum",
  "count": 5,
  "brief": "Ngũ hành linh kiếm năm sợi sắc cùng thân",
  "name": "Kiếm Linh Ngũ Hành",
  "mode": "empower",
  "effect": "Tăng 20% công kích phe ta",
  "ops": [
   "modifier:attack:own"
  ],
  "status": "CANDIDATE"
 },
 "8769": {
  "id": "8769",
  "form": "staff",
  "palette": "gold",
  "count": 2,
  "brief": "Thần viên gậy vàng hai đầu sáng",
  "name": "Gậy Vàng Thần Viên",
  "mode": "guard",
  "effect": "Tăng 20% phòng thủ phe ta, giảm 20% công kích địch",
  "ops": [
   "modifier:defense:own",
   "modifier:attack:enemy"
  ],
  "status": "CANDIDATE"
 },
 "8821": {
  "id": "8821",
  "form": "ribbon",
  "palette": "violet",
  "count": 2,
  "brief": "Tử kim tiên hai vòng linh lực hỗ trợ bộ",
  "name": "Roi Tử Kim",
  "mode": "guard",
  "effect": "Tăng 25% công kích lính phe ta; nếu Triệu Công Minh mang Định Hải Thần Châu thì tăng thêm 25% phòng thủ.",
  "ops": [
   "modifier:attack:own",
   "modifier:defense:own"
  ],
  "status": "CANDIDATE"
 },
 "8822": {
  "id": "8822",
  "form": "orb",
  "palette": "water",
  "count": 3,
  "brief": "Định hải thần châu ba vòng thủy khí",
  "name": "Định Hải Thần Châu",
  "mode": "guard",
  "effect": "Tăng 25% phòng thủ lính phe ta; nếu Triệu Công Minh mang Tử Kim Tiên thì tăng thêm 25% công kích.",
  "ops": [
   "modifier:defense:own",
   "modifier:attack:own"
  ],
  "status": "CANDIDATE"
 },
 "8823": {
  "id": "8823",
  "form": "blade",
  "palette": "gold",
  "count": 1,
  "brief": "Thái hoàng đao lưỡi cong rộng",
  "name": "Đao Thái Hoàng",
  "mode": "empower",
  "effect": "Tăng 20% công kích phe ta",
  "ops": [
   "modifier:attack:own"
  ],
  "status": "CANDIDATE"
 },
 "8824": {
  "id": "8824",
  "form": "sand",
  "palette": "spectrum",
  "count": 5,
  "brief": "Ngũ quang thạch năm hạt quang hội",
  "name": "Ngũ Quang Thạch",
  "mode": "seal",
  "effect": "Cấm thần tiên đối phương thi triển pháp thuật",
  "ops": [
   "silenceSpell"
  ],
  "status": "CANDIDATE"
 },
 "8825": {
  "id": "8825",
  "form": "ribbon",
  "palette": "gold",
  "count": 1,
  "brief": "Khổn tiên dây thu vòng giải trừ",
  "name": "Dây Khổn Tiên",
  "mode": "seal",
  "effect": "Xua tan mọi hiệu quả pháp thuật",
  "ops": [
   "dispelSpells"
  ],
  "status": "CANDIDATE"
 },
 "8826": {
  "id": "8826",
  "form": "gourd",
  "palette": "crimson",
  "count": 1,
  "brief": "Hồng hồ lô hai bầu và miệng hút",
  "name": "Bầu Hồ Lô Đỏ",
  "mode": "seal",
  "effect": "Vô hiệu pháp bảo đối phương và giảm 10% binh lực địch",
  "ops": [
   "cancelArtifact",
   "troopLoss:enemy"
  ],
  "status": "CANDIDATE"
 },
 "8827": {
  "id": "8827",
  "form": "ribbon",
  "palette": "gold",
  "count": 2,
  "brief": "Thư hùng roi hai dải giữ hộ",
  "name": "Roi Vàng Thư Hùng",
  "mode": "guard",
  "effect": "Khi binh lực còn trên 1: hiệp này dù địch đánh bao nhiêu, binh lực không tụt dưới 1.",
  "ops": [
   "floorOne"
  ],
  "status": "CANDIDATE"
 },
 "8828": {
  "id": "8828",
  "form": "spear",
  "palette": "fire",
  "count": 1,
  "brief": "Hỏa nhẫn thương một mũi lửa",
  "name": "Thương Hỏa Nhẫn",
  "mode": "empower",
  "effect": "Tăng 25% công kích phe ta",
  "ops": [
   "modifier:attack:own"
  ],
  "status": "CANDIDATE"
 },
 "8829": {
  "id": "8829",
  "form": "blade",
  "palette": "violet",
  "count": 1,
  "brief": "Trấn hồn đao rộng tử quang",
  "name": "Đao Trấn Hồn",
  "mode": "empower",
  "effect": "Tăng 30% công kích phe ta",
  "ops": [
   "modifier:attack:own"
  ],
  "status": "CANDIDATE"
 },
 "8830": {
  "id": "8830",
  "form": "blade",
  "palette": "gold",
  "count": 1,
  "brief": "Thiên cang kiếm chóp quang mạnh",
  "name": "Kiếm Thiên Cang",
  "mode": "empower",
  "effect": "Tăng 25% công kích phe ta",
  "ops": [
   "modifier:attack:own"
  ],
  "status": "CANDIDATE"
 },
 "8831": {
  "id": "8831",
  "form": "bag",
  "palette": "violet",
  "count": 3,
  "brief": "Tụ phong huyền âm túi ba dòng hút",
  "name": "Túi Tụ Phong Huyền Âm",
  "mode": "pressure",
  "effect": "Giảm 14% số lính địch",
  "ops": [
   "troopLoss:enemy"
  ],
  "status": "CANDIDATE"
 },
 "8832": {
  "id": "8832",
  "form": "orb",
  "palette": "violet",
  "count": 1,
  "brief": "Trạc mục châu đồng tâm nén quang",
  "name": "Trạc Mục Châu",
  "mode": "seal",
  "effect": "Cấm thần tiên đối phương thi triển pháp thuật",
  "ops": [
   "silenceSpell"
  ],
  "status": "CANDIDATE"
 },
 "8833": {
  "id": "8833",
  "form": "mace",
  "palette": "gold",
  "count": 3,
  "brief": "Hàng long chày ba gờ quấn",
  "name": "Chày Hàng Long",
  "mode": "empower",
  "effect": "Tăng 25% công kích phe ta",
  "ops": [
   "modifier:attack:own"
  ],
  "status": "CANDIDATE"
 },
 "8834": {
  "id": "8834",
  "form": "blade",
  "palette": "ice",
  "count": 2,
  "brief": "Ngô câu kiếm móc đôi",
  "name": "Kiếm Ngô Câu",
  "mode": "empower",
  "effect": "Tăng 25% công kích phe ta",
  "ops": [
   "modifier:attack:own"
  ],
  "status": "CANDIDATE"
 },
 "8835": {
  "id": "8835",
  "form": "staff",
  "palette": "lightning",
  "count": 2,
  "brief": "Lôi thần trượng dẫn hai mạch hồi linh",
  "name": "Gậy Vàng Lôi Thần",
  "mode": "restore",
  "effect": "Tăng 25% công kích phe ta, hồi 10% số lính phe ta",
  "ops": [
   "modifier:attack:own",
   "troopRecover:own"
  ],
  "status": "CANDIDATE"
 },
 "8836": {
  "id": "8836",
  "form": "wheel",
  "palette": "fire",
  "count": 3,
  "brief": "Phong hỏa luân ba vệt cuốn phát lực",
  "name": "Bánh Xe Phong Hỏa",
  "mode": "pressure",
  "effect": "Tăng 20% công kích lính phe ta, giảm 7% toàn bộ lính địch",
  "ops": [
   "modifier:attack:own",
   "troopLoss:enemy"
  ],
  "status": "CANDIDATE"
 },
 "8837": {
  "id": "8837",
  "form": "beast",
  "palette": "gold",
  "count": 2,
  "brief": "Thiên khuyển linh ảnh thu khí phong ấn",
  "name": "Khiếu Thiên Khuyển",
  "mode": "seal",
  "effect": "Cấm thần tiên đối phương thi triển pháp thuật",
  "ops": [
   "silenceSpell"
  ],
  "status": "CANDIDATE"
 },
 "8838": {
  "id": "8838",
  "form": "spear",
  "palette": "lightning",
  "count": 1,
  "brief": "Phi lôi thương mũi sáng hộ thân",
  "name": "Thương Phi Lôi",
  "mode": "guard",
  "effect": "Khi binh lực còn trên 1: hiệp này dù địch đánh bao nhiêu, binh lực không tụt dưới 1.",
  "ops": [
   "floorOne"
  ],
  "status": "CANDIDATE"
 },
 "8839": {
  "id": "8839",
  "form": "tower",
  "palette": "gold",
  "count": 5,
  "brief": "Phục yêu tháp năm tầng nén mạnh",
  "name": "Bảo Tháp Phục Yêu",
  "mode": "pressure",
  "effect": "Giảm 20% số lính địch",
  "ops": [
   "troopLoss:enemy"
  ],
  "status": "CANDIDATE"
 },
 "8840": {
  "id": "8840",
  "form": "spear",
  "palette": "gold",
  "count": 3,
  "brief": "Tam tiêm lưỡng nhận ba chóp sáng",
  "name": "Đao Tam Tiêm Lưỡng Nhận",
  "mode": "pressure",
  "effect": "Tăng 30% công kích phe ta, giảm 7% số lính địch",
  "ops": [
   "modifier:attack:own",
   "troopLoss:enemy"
  ],
  "status": "CANDIDATE"
 },
 "8841": {
  "id": "8841",
  "form": "bowl",
  "palette": "gold",
  "count": 2,
  "brief": "Kim đấu hợp vòng hút rồi khép hộ",
  "name": "Kim Đấu Hỗn Nguyên",
  "mode": "seal",
  "effect": "Nuốt hiệu quả pháp thuật của thần tiên địch và tăng 100% phòng thủ lính phe ta",
  "ops": [
   "cancelSpell",
   "modifier:defense:own"
  ],
  "status": "CANDIDATE"
 },
 "8877": {
  "id": "8877",
  "form": "tablet",
  "palette": "lightning",
  "count": 3,
  "brief": "Điện thoại thần tiên phù điện hình bản đứng",
  "name": "Điện Thoại Thần Tiên",
  "mode": "guard",
  "effect": "Tăng 20% phòng thủ phe ta",
  "ops": [
   "modifier:defense:own"
  ],
  "status": "CANDIDATE"
 },
 "8901": {
  "id": "8901",
  "form": "beam",
  "palette": "spectrum",
  "count": 5,
  "brief": "Thần quang năm tia linh sắc",
  "name": "Thần Quang Ngũ Sắc",
  "mode": "seal",
  "effect": "Vô hiệu pháp bảo đối phương, giảm 16% số lính địch",
  "ops": [
   "cancelArtifact",
   "troopLoss:enemy"
  ],
  "status": "CANDIDATE"
 },
 "8906": {
  "id": "8906",
  "form": "wheel",
  "palette": "violet",
  "count": 4,
  "brief": "Cối xay số mệnh bốn cánh quay thu",
  "name": "Cối Xay Số Mệnh",
  "mode": "seal",
  "effect": "Dùng trong trận: khoá tuyệt kỹ bị động Nghịch Thiên Thuật của địch trong hiệp này.",
  "ops": [
   "sealPassive"
  ],
  "status": "CANDIDATE"
 },
 "8907": {
  "id": "8907",
  "form": "mountain",
  "palette": "earth",
  "count": 3,
  "brief": "Sơn thần ba đỉnh áp lực hộ thể",
  "name": "Sức Mạnh Sơn Thần",
  "mode": "guard",
  "effect": "Tăng 25% phòng thủ phe ta",
  "ops": [
   "modifier:defense:own"
  ],
  "status": "CANDIDATE"
 },
 "8908": {
  "id": "8908",
  "form": "tree",
  "palette": "jade",
  "count": 5,
  "brief": "Trường sinh cội linh thụ năm nhánh",
  "name": "Cội Nguồn Trường Sinh",
  "mode": "restore",
  "effect": "Tăng 15% công kích phe ta, hồi 10% số lính phe ta",
  "ops": [
   "modifier:attack:own",
   "troopRecover:own"
  ],
  "status": "CANDIDATE"
 },
 "8909": {
  "id": "8909",
  "form": "seal",
  "palette": "spectrum",
  "count": 5,
  "brief": "Thiên mệnh ngũ hành ấn năm nút linh khí",
  "name": "Thiên Mệnh Ngũ Hành",
  "mode": "seal",
  "effect": "Nuốt hiệu quả pháp bảo địch, giảm 12% số lính địch",
  "ops": [
   "cancelArtifact",
   "troopLoss:enemy"
  ],
  "status": "CANDIDATE"
 },
 "8958": {
  "id": "8958",
  "form": "mace",
  "palette": "gold",
  "count": 4,
  "brief": "Chiến thần linh chùy bốn gờ sáng",
  "name": "Linh Chùy Chiến Thần",
  "mode": "guard",
  "effect": "Tăng 30% công kích phe ta, tăng 30% phòng thủ phe ta",
  "ops": [
   "modifier:attack:own",
   "modifier:defense:own"
  ],
  "status": "CANDIDATE"
 },
 "8959": {
  "id": "8959",
  "form": "blade",
  "palette": "crimson",
  "count": 1,
  "brief": "Diệt thần thiên kiếm bản dài",
  "name": "Thiên Kiếm Diệt Thần",
  "mode": "pressure",
  "effect": "Giảm 25% số lính địch, giảm 25% công kích địch",
  "ops": [
   "troopLoss:enemy",
   "modifier:attack:enemy"
  ],
  "status": "CANDIDATE"
 },
 "8960": {
  "id": "8960",
  "form": "brush",
  "palette": "jade",
  "count": 6,
  "brief": "Khô mộc pháp trần sáu sợi sinh khí",
  "name": "Pháp Trần Khô Mộc",
  "mode": "restore",
  "effect": "Tăng 25% phòng thủ phe ta, hồi 25% số lính phe ta",
  "ops": [
   "modifier:defense:own",
   "troopRecover:own"
  ],
  "status": "CANDIDATE"
 },
 "9035": {
  "id": "9035",
  "form": "moon",
  "palette": "ice",
  "count": 1,
  "brief": "Bảo nguyệt một liềm nguyệt quang",
  "name": "Đại Thiên Bảo Nguyệt",
  "mode": "seal",
  "effect": "Vô hiệu pháp bảo đối phương, tăng 50% công kích phe ta",
  "ops": [
   "cancelArtifact",
   "modifier:attack:own"
  ],
  "status": "CANDIDATE"
 },
 "9037": {
  "id": "9037",
  "form": "spear",
  "palette": "gold",
  "count": 9,
  "brief": "Cửu xỉ đinh ba chín đầu khí",
  "name": "Cửu Xỉ Đinh Ba",
  "mode": "seal",
  "effect": "Vô hiệu pháp bảo đối phương, tăng 50% phòng thủ phe ta",
  "ops": [
   "cancelArtifact",
   "modifier:defense:own"
  ],
  "status": "CANDIDATE"
 },
 "9039": {
  "id": "9039",
  "form": "staff",
  "palette": "jade",
  "count": 1,
  "brief": "Gậy cưu đầu cong như chim",
  "name": "Gậy Cưu",
  "mode": "seal",
  "effect": "Vô hiệu pháp bảo đối phương, giảm 25% số lính địch",
  "ops": [
   "cancelArtifact",
   "troopLoss:enemy"
  ],
  "status": "CANDIDATE"
 },
 "95901": {
  "id": "95901",
  "form": "drum",
  "palette": "earth",
  "count": 6,
  "brief": "Trống đồng Mê Linh mặt trống và sáu tia cộng hưởng",
  "name": "Trống Đồng Mê Linh",
  "mode": "restore",
  "effect": "Tăng 9% số lính phe ta (không vượt quá số mang theo lúc vào trận), tăng 18% công kích phe ta",
  "ops": [
   "troopRecover:own",
   "modifier:attack:own"
  ],
  "status": "CANDIDATE"
 },
 "95902": {
  "id": "95902",
  "form": "blade",
  "palette": "water",
  "count": 2,
  "brief": "Trảm kình song kiếm hai lưỡi khí đối ứng",
  "name": "Trảm Kình Song Kiếm",
  "mode": "pressure",
  "effect": "Tăng 30% công kích phe ta, giảm 7% số lính địch",
  "ops": [
   "modifier:attack:own",
   "troopLoss:enemy"
  ],
  "status": "CANDIDATE"
 },
 "95903": {
  "id": "95903",
  "form": "book",
  "palette": "gold",
  "count": 2,
  "brief": "Binh thư hai trang sáng mở",
  "name": "Binh Thư Yếu Lược",
  "mode": "seal",
  "effect": "Vô hiệu pháp bảo đối phương, giảm 16% số lính địch",
  "ops": [
   "cancelArtifact",
   "troopLoss:enemy"
  ],
  "status": "CANDIDATE"
 },
 "95904": {
  "id": "95904",
  "form": "bamboo",
  "palette": "jade",
  "count": 5,
  "brief": "Tre đằng ngà năm đốt năng lượng",
  "name": "Tre Đằng Ngà",
  "mode": "pressure",
  "effect": "Tăng 20% công kích lính phe ta, giảm 7% toàn bộ lính địch",
  "ops": [
   "modifier:attack:own",
   "troopLoss:enemy"
  ],
  "status": "CANDIDATE"
 },
 "95905": {
  "id": "95905",
  "form": "brush",
  "palette": "rose",
  "count": 3,
  "brief": "Bút lưu hương ba nét linh mực",
  "name": "Bút Lưu Hương",
  "mode": "restore",
  "effect": "Giảm 10% số lính địch, tăng 7% số lính phe ta (không vượt quá số mang theo lúc vào trận)",
  "ops": [
   "troopLoss:enemy",
   "troopRecover:own"
  ],
  "status": "CANDIDATE"
 }
});
export const ARTIFACT_FORMS=Object.freeze(["ring","mirror","seal","gourd","sand","blade","mace","bow","spear","ribbon","banner","ruyi","orb","vessel","tower","pillar","staff","canopy","lotus","charm","bamboo","bell","wheel","wings","brush","beast","fan","bowl","robe","eye","lute","cloud","scroll","scissors","hand","heart","bag","tablet","beam","mountain","tree","moon","drum","book"]);
export const ARTIFACT_PALETTES=Object.freeze(["gold","crimson","fire","earth","yin","violet","ice","wind","jade","water","poison","lightning","spectrum","rose"]);
export const ARTIFACT_MOTIONS=Object.freeze(['empower','guard','restore','pressure','seal']);
export function artifactEnergyProfile(id){return ARTIFACT_ENERGY_PROFILES[String(id)]||null;}
