# AuraFit: Daily Runway — Bảng Chuẩn Đồng Bộ Tham Chiếu Game & Lắp Ghép Code

Tài liệu này đối chiếu trực tiếp thiết kế của **AuraFit** với các tựa game 2D/Pixel Art đầu ngành cùng thể loại để khóa **1 ngôn ngữ hình ảnh – bố cục – cảm giác bấm (Game Feel)** duy nhất trước khi lắp ghép toàn bộ ảnh vào `public/assets/` và hoàn thiện giao diện code.

---

## 1. Bảng Tham Chiếu Chéo Các Tựa Game Mẫu

| Mảng trong AuraFit | Game tham chiếu | Cơ chế / Thiết kế học hỏi & áp dụng cụ thể |
|---|---|---|
| **Nhân vật & Tủ đồ Paper-Doll 6 lớp** | *Stardew Valley*, *Habbo Hotel*, *Pocket Love* | Chung 1 lưới pixel `160 × 200` (`4× Nearest-Neighbor` → **`640 × 800 px`**), 1 trục vai–eo–chân cho cả Nam & Nữ, luật **Top Layer Wins + Phủ cạp quần +2px**, tách riêng phụ kiện sau lưng (`acc_y2k_wings` xuống Layer `-1`). |
| **Phòng thay đồ & Thẻ chọn đồ** | *Pocket Love*, *Kairosoft (Pocket Clothier)* | Kéo sáng nền phòng `home_room.png` (`opacity-90`), đặt bóng elip pixel dưới chân nhân vật trước gương vàng; thẻ trang phục dạng **ô inventory vuông cạnh viền `#18181b` 2px** có thumbnail ảnh đồ thật. |
| **Đi bộ ngoài phố & Hỏi đáp NPC** | *Coffee Talk*, *Stardew Valley*, *Kairosoft City* | Player & NPC đứng **ngang tầm nhau** trên vỉa hè (`bottom-3`), bỏ bong bóng chữ chật hẹp phía trên NPC; dùng **Hộp thoại Neo-Pixel ở cạnh dưới** kèm Nameplate góc trên trái + chuỗi nền lặp `[thường, lật ngang, thường, lật ngang]` triệt tiêu vết cắt parallax. |
| **Sàn Runway, 10 Giám Khảo & Công Văn** | *Dress to Impress*, *Ace Attorney*, *Papers, Please* | Kéo sáng `runway_stage.png` (`opacity-85`), đặt nhân vật đúng tâm spotlight; **KHÔNG cắt tròn** ảnh Giám khảo mà đặt trong **Thẻ Tòa án 4:5** (`w-20 h-24`) để giữ nguyên tay cầm bánh quy / búa cấm / sổ thuế; Stage 1 Memo & Round 2 Amendment dùng thẻ **Công văn giấy ngà** chữ monospace + **Dấu mộc nghiêng `-6deg`** kiểu *Papers, Please*. |
| **UI Chrome, Nút bấm & Phông chữ** | *Balatro*, *Coffee Talk*, *Ace Attorney* | **Không trộn kính mờ/bo tròn kiểu SaaS** (`rounded-full`, `backdrop-blur`, `blur-xl`) với sprite 16-bit. Chuyển sang **Neo-Pixel Tactile Card**: `rounded-md border-2 border-[#18181b] shadow-[4px_4px_0_#18181b]`, nhấn lún khi tap; Aura Glow dùng vòng/hạt sao pixel 4 góc sắc cạnh. |

---

## 2. Phát Hiện Lệch Pha Hiện Tại & Cách Sửa Ngay Khi Lắp Ghép

### A. Về Hình Ảnh & Tách Lớp Sprite (`public/assets/` & `extract_pixel_assets.py`)
1. **Khắc phục khe hở `1px` giữa áo và quần (`pixel_duo_composite_check.png`):**
   * Hiện tại ở `top_daily_tee` kết thúc ở hàng `y = 121` trong khi `bot_daily_jeans` bắt đầu ở `y = 123` → lòi `1px` áo bodysuit xám (`y = 122`).
   * **Quy tắc bắt buộc khi gen/vẽ toàn bộ nhóm `top_*`:** Mọi áo phải dài trùm xuống **qua đường cạp quần ít nhất 2 pixel lưới (`y ≈ 124–128`)** để gấu áo che kín hoàn toàn viền cạp quần theo đúng chuẩn *Stardew / Habbo*. Với `top_daily_tee.png` đã gen, có thể kéo xuống 1–2 pixel trước khi đưa vào `public/assets/`.
2. **Khắc phục vùng cẳng chân tối màu trên `base_male` / `base_female`:**
   * Mẫu thử đầu tiên có phần bắp chân dưới đầu gối hơi tối giống tất nâu (che ổn khi mặc quần dài, nhưng sẽ lộ khi mặc `bot_cozy_shorts` hoặc `bot_y2k_skirt`).
   * **Hướng xử lý trước khi gen đại trà:** Làm đều tông da chân từ đùi xuống cổ chân ở `base_male.png` & `base_female.png` để mọi quần short và váy ngắn đều lên dáng tự nhiên.
3. **Chuẩn hóa kích thước lưới thực tế theo đầu ra Gemini (`160 × 200` × 4 = `640 × 800 px`):**
   * Thực nghiệm đo trên ảnh Gemini (`896 × 1200 px`) cho thấy bước hạt pixel tự nhiên là `6 px` (`150 × 200` cột hàng, bù lề mỗi bên `5 px` thành **`160 × 200`**, tỉ lệ chuẩn **`4:5`**).
   * Xuất PNG ở `4× Nearest-Neighbor` (**`640 × 800 px`** cho nhân vật/đồ `~30–37KB`, **`320 × 400 px`** hoặc `640 × 800 px` cho NPC/Giám khảo, **`1280 × 720 px`** cho nền cảnh) cho hạt pixel vuông đều 100%, không bị sai số bước lẻ.

### B. Về Lắp Ghép Code Giao Diện (`aurafit/src/client/`)
1. **`Avatar2D.tsx`:**
   * Bổ sung **bóng đổ pixel dưới chân** (`w-24 h-3 bg-[#18181b]/30`) để nhân vật đứng bám sàn trong cả 3 cảnh (thay cho SVG bóng mờ tách rời khi dùng PNG).
   * Tách phụ kiện sau lưng (`acc_y2k_wings`) render **trước `base` (Layer `-1`)**, giữ kính/túi ở **Layer `5`** để cánh tiên không đè lên vai áo hoặc tóc bob.
   * Thay `<div className="blur-xl" />` của hào quang Aura bằng vòng chấm pixel lấp lánh / sao 4 cánh sắc cạnh.
2. **`SceneCloset.tsx`:**
   * Đưa `home_room.png` lên `opacity-90` kèm thảm đứng trước gương; thẻ đồ hiển thị ảnh thumbnail `/assets/items/...` trực tiếp (vẫn giữ fallback chấm màu nếu ảnh chưa chép vào).
   * Chuyển nút `Female / Male`, `5 Slot Tabs` và card đồ sang viền `#18181b` `2px` + bóng cứng `3px–4px`.
3. **`SceneStreet.tsx`:**
   * Tăng kích thước NPC trên phố lên `w-28 h-36 sm:w-32 sm:h-40` ngang tầm với Player (`w-36 h-44`) để giống cảnh đối thoại *Coffee Talk / RPG*, thêm bong bóng pixel `!` khi dừng bước.
   * Lặp nền `street_bg.png` theo chuỗi `[0, mirrored, 0, mirrored]` (`w-[400%]`, cuộn `-50%`) để hai mép phố nối liền hoàn toàn khi nhân vật bước đi.
   * Đưa lời thoại NPC & bộ chọn Quiz vào khung hộp có **Nameplate gắn góc trên-trái**.
4. **`SceneRunway.tsx`:**
   * Đưa `runway_stage.png` lên `opacity-85`, canh `Avatar2D` vào đúng vùng spotlight trung tâm trên sân khấu; khung điểm của từng Giám khảo hiển thị **Thẻ Tòa án chữ nhật `w-20 h-24`** (bỏ `rounded-full`) để thấy rõ biểu cảm và đạo cụ tay cầm.
   * Thẻ `Stage 1 Daily Memo`, `Round 2 Amendment` và tem dấu mộc `[APPROVED] / [403 FORBIDDEN] / [SHADOWBANNED] / [BLESSED]` dùng phong cách công văn *Papers, Please* viền đôi & con dấu nghiêng `-6deg`.
   * Giữ **bảng tỷ số (Standings) & nút Flex Court Transcript** gọn gàng, độ tương phản cao trên mobile dọc (`max-w-4xl`).

---

## 3. Quy Trình 3 Bước Đi Vào Lắp Ghép Chính Thức

1. **Bước 1 (Tinh chỉnh mẫu & chép Đợt 1 vào `aurafit/public/assets/`):** Xử lý da chân đều + kéo gấu `top_daily_tee` phủ eo `+2px`, chép bộ 14 PNG mẫu (`base_male`, `base_female`, 6 Starter, 3 nền, `judge_automod`, `judge_nana_halo`, `devpost_cover`) vào game.
2. **Bước 2 (Đồng bộ Pixel UI trong `src/client/`):** Áp dụng bộ class Pixel Tactile (`index.css`, `Avatar2D.tsx`, `SceneCloset.tsx`, `SceneStreet.tsx`, `SceneRunway.tsx`, `splash.tsx`) + test `test:types`, `lint`, `test:unit`, `build`.
3. **Bước 3 (Sản xuất & nạp nốt tài nguyên):** Gen tuần tự 3 NPC phố + 8 Giám khảo còn lại + 27 trang phục shop (đều áp dụng luật trùm eo `+2px` và kiểm tra qua `extract_pixel_assets.py`), song song mở rộng `quizBank.ts` lên 90–105 câu.
