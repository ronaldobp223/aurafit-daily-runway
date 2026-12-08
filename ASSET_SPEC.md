# Yêu Cầu Hình Ảnh & Tài Nguyên Pixel Art 2D Đồng Nhất — AuraFit: Daily Runway

Toàn bộ đồ họa của **AuraFit: Daily Runway** sử dụng chuẩn **Pixel Art 2D đồng nhất** (phong cách 16-bit / 32-bit hiện đại kiểu *Stardew Valley / Coffee Talk / Habbo*), hiển thị sắc nét bằng `image-rendering: pixelated`.

---

## 1. Quy Chuẩn Kỹ Thuật Pixel Art Đồng Nhất

### A. Lưới Pixel Gốc (Unified Pixel Grid — BẮT BUỘC GIỮ NGUYÊN)
Để nhân vật, quần áo, NPC và nền cảnh có **cùng một kích thước hạt pixel (pixel density)**, không bị tình trạng nền thì mịn còn người thì vỡ hạt (chi tiết đối chiếu game mẫu xem [DESIGN_BIBLE.md](file:///d:/01.Hackathon/reddit-game-of-the-day/aurafit/DESIGN_BIBLE.md)):
* **Nhân vật & 45 Món Trang Phục (`character/`, `items/*`):**
  * Lưới pixel gốc chuẩn **`160 × 200 px`** (bắt khớp bước hạt `6 px` của ảnh sinh `896×1200`), xuất PNG phóng to chính xác **`4× Nearest-Neighbor` → `640 × 800 px`** (tỉ lệ `4:5`, nền **trong suốt PNG**, `< 50KB/file`).
  * **Cả 2 nhân vật chính (`base_male.png` & `base_female.png`) dùng chung đúng 1 tọa độ khung xương** (cùng chiều cao, vị trí vai, eo, tay, chân, màu da đồng nhất từ đùi xuống cổ chân để mặc đẹp cả short & váy) để **toàn bộ 45 món đồ mặc vừa khít cho cả Nam lẫn Nữ**.
  * **Luật khít khớp *Stardew / Habbo* ("Top Layer Wins"):** Mọi áo (`top_*`) phải dài phủ qua cạp quần tối thiểu `+2 px` lưới (`y ≈ 124–128`) để gấu áo che kín cạp quần, tuyệt đối không để hở áo bodysuit xám ở eo. Phụ kiện sau lưng (`acc_y2k_wings.png`) được code render sau lưng (Layer `-1`) thay vì đè lên vai/tóc.
* **3 NPC & 10 Giám Khảo (`npcs/`):**
  * Lưới pixel gốc **`160 × 200 px`** (hoặc `80 × 100` nếu chân dung nhỏ), xuất **`4× Nearest-Neighbor` → `640 × 800 px`** (hoặc `2×` **`320 × 400 px`**, tỉ lệ `4:5` nền trong suốt — đặt trong **Khung Thẻ Tòa án chữ nhật** trong UI, không cắt tròn làm mất đạo cụ tay cầm).
* **3 Nền Cảnh (`backgrounds/`):**
  * Lưới pixel gốc **`320 × 180 px`**, xuất **`4× Nearest-Neighbor` → `1280 × 720 px`** (`street_bg.png` lặp kết hợp lật ngang `[0, mirrored]` trong code để cuộn parallax liền mạch 100%).
* **Ánh sáng & Viền Pixel đồng bộ:**
  * Viền pixel đậm đồng đều `1px` gốc (`4px` khi nhân 4x) màu `#18181b`.
  * Ánh sáng chiếu thống nhất từ **trên-trái (top-left)**, tối đa 2–3 sắc độ shading mỗi mảng màu, tuyệt đối không mờ nhòe anti-alias.

---

## 2. Danh Sách Chi Tiết Hình Ảnh Cần Tạo

### Nhóm 1: 2 Nhân Vật Chính Nam & Nữ (`public/assets/character/`)
| Tên file | Kích thước xuất | Mô tả |
|---|---|---|
| `base_male.png` | `640 × 800 px` (`160×200` 4x) | **Nhân vật Nam gốc:** dáng đứng thẳng đối xứng nhìn trước, đầu hói để ghép tóc/mũ, mắt đen pixel tinh anh, lông mày gọn, da chân đều màu từ đùi xuống cổ chân, mặc áo ba lỗ & quần short xám trung tính. |
| `base_female.png` | `640 × 800 px` (`160×200` 4x) | **Nhân vật Nữ gốc:** **dùng chung đúng khung vai/eo/chân** với `base_male.png` (chỉ tinh chỉnh mắt có hàng mi nhẹ & má hồng dịu, đầu hói để ghép tóc/mũ, da chân đều màu), mặc đồ lót thể thao xám trung tính. |

---

### Nhóm 2: 45 Món Trang Phục Pixel Art (`640 × 800 px` nền trong suốt — dùng chung cho cả Nam & Nữ)

#### `public/assets/items/head/` (10 file)
| Tên file | Tên món trong game | Phong cách | Mô tả |
|---|---|---|---|
| `head_daily_messy.png` | Messy Natural Hair | Daily (Starter Nam) | Tóc ngắn đánh rối tự nhiên màu nâu hạt dẻ |
| `head_daily_bob.png` | Soft Layered Bob | Daily (Starter Nữ) | Tóc bob ngang vai mềm mại màu nâu trầm |
| `head_hiphop_cap.png` | Backwards Snapback | Hiphop | Mũ lưỡi trai đội ngược đỏ-đen + mái tóc |
| `head_vintage_beret.png` | Artist Wool Beret | Vintage | Mũ nồi len nâu đỏ nghiêng nhẹ + lọn tóc cổ điển |
| `head_y2k_cat_phones.png` | Neon Cat Headphones | Y2K / Cyber | Tai nghe tai mèo phát sáng hồng-cyan |
| `head_elegant_pearl.png` | Pearl Updo Crown | Elegant | Tóc búi sang trọng cài chuỗi ngọc trai & trâm vàng |
| `head_odd_mushroom.png` | Glowing Mushroom Crown | Avant-Garde | Mũ hình nấm phát sáng chấm vàng siêu thực |
| `head_cozy_frog.png` | Froggy Knit Beanie | Cozy / Daily | Mũ len ếch xanh mắt lồi hai tai dài (Drive Pack) |
| `head_odd_propeller.png` | Propeller Aviator Cap | Avant-Garde / Y2K | Mũ phi công hồng kính xanh gắn chong chóng cầu vồng (Drive Pack) |
| `head_meme_nonla.png` | Cyber Nón Lá & Shades | Avant-Garde / Cyber | Nón lá viền neon cyan + kính pixel Deal-With-It (Drive Pack) |

#### `public/assets/items/top/` (11 file)
* `top_daily_tee.png`, `top_cozy_cardigan.png`, `top_hiphop_hoodie.png`, `top_vintage_jacket.png`, `top_cyber_vest.png`, `top_odd_asymmetric.png`, `top_elegant_velvet.png`, `top_cozy_sakura.png`, `top_hiphop_puffer.png`, `top_meme_jersey.png`, `top_gamer_jacket.png`

#### `public/assets/items/bottom/` (9 file)
* `bot_daily_jeans.png`, `bot_cozy_shorts.png`, `bot_hiphop_cargo.png`, `bot_y2k_skirt.png`, `bot_vintage_flare.png`, `bot_elegant_silk.png`, `bot_odd_prism.png`, `bot_meme_boxers.png`, `bot_heritage_peacock.png`

#### `public/assets/items/shoes/` (8 file)
* `shoes_daily_sneakers.png`, `shoes_hiphop_chunky.png`, `shoes_vintage_oxford.png`, `shoes_cyber_boots.png`, `shoes_elegant_crystal.png`, `shoes_odd_springs.png`, `shoes_daily_sandals.png`, `shoes_odd_chickens.png`

#### `public/assets/items/accessory/` (7 file)
* `acc_daily_tote.png`, `acc_hiphop_shades.png`, `acc_vintage_glasses.png`, `acc_y2k_wings.png`, `acc_cyber_visor.png`, `acc_elegant_clutch.png`, `acc_meme_boba_banana.png`

---

### Nhóm 3: 3 Nền Pixel Art (`public/assets/backgrounds/` — `1280 × 720 px`)
* `home_room.png`: Phòng thay đồ pixel art ấm áp (tủ gỗ, gương vàng, cây monstera, thảm dệt).
* `street_bg.png`: Con phố thời trang pixel art thẳng góc nhìn ngang lặp seamless (cửa tiệm pastel, mái hiên cà phê, cây xanh, vỉa hè phẳng).
* `runway_stage.png`: Sàn Runway pixel art tối màu với ánh đèn spotlight vàng và khán giả 2 bên.

---

### Nhóm 4: 3 NPC & 10 Giám Khảo Pixel Art (`public/assets/npcs/` — `320 × 400 px` hoặc `640 × 800 px`, `4:5`)
* **3 NPC:** `npc_barista.png`, `npc_photographer.png`, `npc_critic.png`
* **10 Giám Khảo:** `judge_red_tape.png`, `judge_hoa_brenda.png`, `judge_moonbeam.png`, `judge_hr_susan.png`, `judge_automod.png`, `judge_bella_ego.png`, `judge_monsieur_void.png`, `judge_timmy_rules.png`, `judge_officer_bob.png`, `judge_nana_halo.png`
