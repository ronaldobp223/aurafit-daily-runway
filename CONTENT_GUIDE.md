# Hướng Dẫn Biên Tập Nội Dung (Content Guide) — AuraFit: Daily Runway

Khung sườn game đã tách toàn bộ **dữ liệu nội dung** vào thư mục `src/shared/` để bạn có thể tự thêm trang phục, câu hỏi, chủ đề ngày và giám khảo mà **không cần đụng vào logic giao diện**.

---

## 1. Mở Rộng Ngân Hàng Câu Hỏi (`src/shared/quizBank.ts`)

Hiện tại file đang có sẵn **105 câu hỏi** (`5` câu mỗi ô trong `7 chủ đề × 3 mức độ Dễ / Trung bình / Khó`, bao gồm gói +21 câu Meme Pack). Có thể tiếp tục bổ sung để tăng độ đa dạng:

### Quy tắc viết câu hỏi chuẩn Mobile Reddit:
* **Ngôn ngữ:** Tiếng Anh chuẩn, súc tích (giám khảo Reddit & phần đông người chơi Reddit dùng tiếng Anh).
* **Độ dài `prompt`:** Tối đa **110–130 ký tự** để đọc nhanh trên điện thoại trong 10–15 giây.
* **Độ dài mỗi đáp án trong `options`:** Tối đa **35 ký tự**, không đặt đáp án quá dài làm vỡ nút 2 cột.
* **`funFact`:** 1 câu ngắn giải thích thú vị sau khi trả lời.

### Mẫu copy-paste vào mảng `QUIZ_BANK` trong `src/shared/quizBank.ts`:
```ts
{
  id: 'q_cult_e2', // Đặt ID duy nhất không trùng
  topic: 'culture', // 'lifestyle' | 'culture' | 'language' | 'science' | 'pop' | 'animals' | 'fashion'
  difficulty: 'easy', // 'easy' | 'medium' | 'hard'
  prompt: 'Which country is the origin of traditional kimono garments?',
  options: ['Thailand', 'Japan', 'South Korea', 'Mongolia'],
  correctIndex: 1, // Vị trí đáp án đúng: 0, 1, 2 hoặc 3
  funFact: 'The word kimono literally translates to "thing to wear".',
},
```

---

## 2. Thêm / Cân Bằng Trang Phục (`src/shared/fashionCatalog.ts`)

Mỗi món đồ trong mảng `FASHION_CATALOG` kiểm soát trực tiếp:
1. **Hiển thị trong Tủ đồ & Cửa hàng** (`name`, `slot`, `price`, `rarity`).
2. **Cách phối hợp Phong cách** (`primaryStyle`, `secondaryStyle`, `baseScore`).
3. **Đặc tính riêng (`traitType`)**:
   * `safe_step`: Giảm phạt khi trả lời sai câu hỏi
   * `finale_ramp`: Tăng điểm ở Vòng 3 Chung kết
   * `aura_amp`: Nhân % điểm Aura nhận từ Quiz
   * `base_boost`: Cộng thẳng điểm gốc trang phục
   * `wildcard_spike`: Bùng nổ điểm khi phối đồ dị / nhiều hệ hoặc trả lời câu Khó
   * `tech_synergy`: Cộng điểm khi có buff Khoa học
   * `crowd_pop`: Cộng điểm khi có buff Pop / Ngôn ngữ
   * `coin_saver`: Giảm sinh hoạt phí hoặc cộng thêm Xu ở đường phố

### Mẹo cân bằng giá & điểm:
* Đồ `starter`: `price: 0`, `baseScore: 10–12`
* Đồ `common`: `price: 35–110`, `baseScore: 14–20`
* Đồ `rare`: `price: 150–220`, `baseScore: 22–28`

---

## 3. Thêm Chủ Đề Ngày, Giám Khảo & Công Văn (`src/shared/gameEngine.ts` & `src/shared/judgeEngine.ts`)

* **Thêm Chủ đề Ngày mới:** Bổ sung vào mảng `THEME_PRESETS` trong `src/shared/gameEngine.ts`. Mỗi ngày (theo UTC `YYYY-MM-DD`), hàm `getDailyThemeForDate` sẽ tự xoay vòng chủ đề, bốc Style Hợp Mệnh/Đại Kỵ và chọn ra 3 trong 9 Giám khảo thường.
* **Điều chỉnh 10 Giám Khảo & Công Văn:** Toàn bộ lời thoại tiếng Anh (`EN`), dấu mộc (`stamps`), luật phạt/thưởng của 9 Giám khảo thường + Sít Rịt **Nana Halo**, Công văn (`DAILY_MEMOS`, `ROUND2_AMENDMENTS`) và 3 quyền can thiệp (`appeal`, `coffee_fee`, `blame_opponent`) nằm tập trung trong `src/shared/judgeEngine.ts`.
* **Thêm Đối thủ NPC mới:** Bổ sung vào `NPC_RIVAL_PRESETS` (chú ý sắp xếp độ mạnh tăng dần để cân với hệ thống trộn **Clone Outfit của người chơi thật trên Reddit**).

---

## 4. Kiểm Tra Nhanh Sau Khi Bạn Thêm Nội Dung

Mỗi lần sửa file trong `src/shared/`, chạy 2 lệnh sau bên trong thư mục `aurafit/` để đảm bảo không gõ nhầm chính tả hay thiếu đáp án:

```powershell
cd d:\01.Hackathon\reddit-game-of-the-day\aurafit
npm run test:types
npm run test:unit
```
