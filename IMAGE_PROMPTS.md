# Bộ Prompt Tạo Ảnh Pixel Art 2D Đồng Nhất — AuraFit: Daily Runway

Tất cả **51 prompt** dưới đây được chuẩn hóa theo **1 phong cách Pixel Art duy nhất** (16-bit / 32-bit hiện đại, nét pixel `#18181b` sắc cạnh, không mờ, không vector trơn, không 3D) để mọi nhân vật, trang phục, NPC, Giám khảo và nền cảnh ghép lại ăn khớp 100%.

---

## ⚠️ Quy Trình Tạo & Khóa Đồng Nhất Pixel Art

1. **Tạo `base_male.png` trước** (Gemini Aspect `3:4`, nền trắng `#FFFFFF`), sau đó **dùng `base_male` làm Reference Image** để tạo **`base_female.png`** giữ nguyên y hệt tọa độ vai/eo/tay/chân (chỉ đổi nét mặt nữ tính hơn). Nhờ đó cả 33 món trang phục mặc lên **Nam hay Nữ đều khớp 100%**!
2. **Tạo 33 món trang phục:** Luôn đính kèm `base_male` (hoặc `base_female` cho tóc nữ `head_daily_bob`) làm Reference Image để giữ đúng tỉ lệ lưới pixel.
3. **Ép lưới Pixel sắc nét bằng script hậu kỳ:** Sau khi gen ảnh, chạy script thu xuống lưới pixel gốc (`160×200` theo tâm `6px` cho đồ & chân dung, `320×180` cho nền) rồi phóng **`Nearest-Neighbor 4×`** (`640×800 px` cho nhân vật/đồ/chân dung, `1280×720 px` cho nền) + tách nền trắng → đảm bảo mọi hạt pixel vuông vức, đồng đều nhau 100%!
4. **Quy tắc khớp đồ chuẩn *Stardew / Habbo*:** Áo (`top_*`) phải phủ dài xuống **che qua cạp quần short bodysuit ít nhất 2 pixel lưới** để không bao giờ hở khe ở eo; cơ thể `base_male` / `base_female` giữ màu da đều xuống tận cổ chân để mặc đẹp quần short và váy ngắn.

---

## 1. 2 Nhân Vật Chính Nam & Nữ (`public/assets/character/` — `640 × 800 px`)

* **`base_male.png`** — Nhân vật Nam gốc (Tạo trước tiên)
  ```text
  Crisp 16-bit/32-bit modern indie pixel art character sprite (Stardew Valley and Coffee Talk aesthetic), symmetrical front-facing standing male fashion mannequin, arms angled slightly away from torso, feet shoulder-width apart, cute chibi-modern proportions, round bald hairless head (no hair so hats/wigs layer cleanly), dark pixel eyes, confident neat eyebrows, gentle smile, even light skin tone smoothly down both bare legs and ankles (NO dark socks shading), wearing a neutral light-gray sleeveless tank top and shorts bodysuit, crisp 1px dark charcoal (#18181b) pixel outlines, clean 2-tone cel-shaded pixel clusters, top-left lighting, centered with generous pure solid white (#FFFFFF) margin around head and feet, strictly crisp square pixels, NO anti-aliasing blur, NO vector smoothness, NO 3D, NO text.
  ```

* **`base_female.png`** — Nhân vật Nữ gốc (Đính kèm `base_male` làm Reference!)
  ```text
  Edit the attached pixel art male base mannequin so the overall silhouette, head size, shoulder width, arm angles, waist height, leg stance, foot position, even light skin tone down legs and ankles, crisp dark #18181b pixel outlines, and pure white (#FFFFFF) background remain IDENTICAL and pixel-aligned (so unisex pixel clothes fit both!). Change ONLY the face and subtle torso contour to a cute female stylist: slightly softer rosy cheeks, tiny pixel eyelashes at the outer eye corners, gentle sweet smile, and a slightly fitted neutral light-gray tank-and-shorts bodysuit. Strictly crisp 16-bit pixel art matching the exact pixel grid size of the reference image, no hair (bald head for layering wigs/hats), no blur, no text.
  ```

---

## 2. 33 Món Trang Phục Pixel Art (`640 × 800 px` — Đính kèm `base_male` làm Reference)

> **Lưu ý:** Riêng `head_daily_bob.png` đính kèm `base_female` làm Reference để lọn tóc ôm sát khuôn mặt nữ; 32 món còn lại đính kèm `base_male` để giữ đồng bộ trục xương!

### 2.1. Thư mục `public/assets/items/head/` (7 món)
* **`head_daily_messy.png`** (Starter Nam)
  ```text
  Edit the attached pixel art base character, keeping the exact body, face, grey bodysuit, pose, pixel grid size, and pure white #FFFFFF background unchanged. Draw ONLY a crisp 16-bit pixel art short messy natural dark chestnut-brown hairstyle sitting cleanly on the character's head with tousled pixel bangs above the eyes. Crisp #18181b pixel outlines, 2-tone pixel shading, no extra clothes, no blur.
  ```
* **`head_daily_bob.png`** (Starter Nữ — Đính kèm `base_female`)
  ```text
  Edit the attached pixel art female base character, keeping the exact body, face, eyelashes, grey bodysuit, pose, pixel grid size, and pure white #FFFFFF background unchanged. Draw ONLY a crisp 16-bit pixel art soft chin-length layered bob hairstyle in warm dark chestnut brown framing the cheeks and ears cleanly. Crisp #18181b pixel outlines, 2-tone pixel shading, no extra clothes, no blur.
  ```
* **`head_hiphop_cap.png`**
  ```text
  Edit the attached pixel art base character, keeping body, face, pose, pixel grid, and #FFFFFF background unchanged. Add ONLY a crisp 16-bit pixel art red-and-black backwards snapback baseball cap with a tiny gold pixel emblem and neat dark hair bangs peeking out at the front. Sharp square pixels, #18181b outlines.
  ```
* **`head_vintage_beret.png`**
  ```text
  Edit the attached pixel art base character, keeping body, face, pose, pixel grid, and #FFFFFF background unchanged. Add ONLY a crisp 16-bit pixel art tilted warm rust-brown wool artist beret with wavy vintage hair tufts underneath. Sharp square pixels, #18181b outlines.
  ```
* **`head_y2k_cat_phones.png`**
  ```text
  Edit the attached pixel art base character, keeping body, face, pose, pixel grid, and #FFFFFF background unchanged. Add ONLY crisp 16-bit pixel art oversized glowing hot-pink and cyan cat-ear headphones over sleek Y2K bangs. Sharp square pixels, #18181b outlines.
  ```
* **`head_elegant_pearl.png`**
  ```text
  Edit the attached pixel art base character, keeping body, face, pose, pixel grid, and #FFFFFF background unchanged. Add ONLY a crisp 16-bit pixel art midnight-navy sculptural updo hairstyle wrapped with pixel pearls and a gold crown hairpin. Sharp square pixels, #18181b outlines.
  ```
* **`head_odd_mushroom.png`**
  ```text
  Edit the attached pixel art base character, keeping body, face, pose, pixel grid, and #FFFFFF background unchanged. Add ONLY a crisp 16-bit pixel art oversized surreal magenta-and-purple mushroom cap hat with glowing pale-yellow pixel spots. Sharp square pixels, #18181b outlines.
  ```

### 2.2. Thư mục `public/assets/items/top/` (7 món — *Mọi áo đều phủ trùm qua cạp quần bodysuit ít nhất 2px để không hở eo*)
* **`top_daily_tee.png`**
  ```text
  Edit the attached pixel art base character, keeping head, face, lower arms, shorts, legs, pixel grid, and #FFFFFF background identical. Dress ONLY the torso in a crisp 16-bit pixel art white short-sleeve crew-neck t-shirt with subtle cool slate pixel shadow folds, extending slightly down past the waist hip line so it cleanly overlaps pants waistbands. Sharp #18181b pixel outlines, no blur.
  ```
* **`top_cozy_cardigan.png`**
  ```text
  Edit the attached pixel art base character, keeping head, face, lower arms, shorts, legs, pixel grid, and #FFFFFF background identical. Dress ONLY the torso in a crisp 16-bit pixel art sage-green knit cardigan over a cream inner shirt with tiny yellow-and-white pixel daisy flowers, extending slightly down past the waist hip line to overlap pants cleanly. Sharp #18181b pixel outlines.
  ```
* **`top_hiphop_hoodie.png`**
  ```text
  Edit the attached pixel art base character, keeping head, face, hands, shorts, legs, pixel grid, and #FFFFFF background identical. Dress ONLY the torso in an oversized crisp 16-bit pixel art black bomber hoodie with bright orange and sky-blue pixel graffiti patches, extending past the waist hip line. Sharp #18181b pixel outlines.
  ```
* **`top_vintage_jacket.png`**
  ```text
  Edit the attached pixel art base character, keeping head, face, hands, shorts, legs, pixel grid, and #FFFFFF background identical. Dress ONLY the torso in a crisp 16-bit pixel art 1970s caramel-brown leather collared jacket over a cream turtleneck extending past the waist hip line. Sharp #18181b pixel outlines.
  ```
* **`top_cyber_vest.png`**
  ```text
  Edit the attached pixel art base character, keeping head, face, hands, shorts, legs, pixel grid, and #FFFFFF background identical. Dress ONLY the torso in a sleek dark-navy 16-bit pixel art techwear cropped jacket over a dark undershirt extending cleanly down past the waist hip line, with glowing cyan neon pixel circuit lines. Sharp #18181b pixel outlines.
  ```
* **`top_odd_asymmetric.png`**
  ```text
  Edit the attached pixel art base character, keeping head, face, hands, shorts, legs, pixel grid, and #FFFFFF background identical. Dress ONLY the torso in an avant-garde 16-bit pixel art asymmetric magenta-and-white origami cape-top extending past the waist hip line with one dramatic puffed geometric shoulder and gold pixel trim. Sharp #18181b pixel outlines.
  ```
* **`top_elegant_velvet.png`**
  ```text
  Edit the attached pixel art base character, keeping head, face, hands, shorts, legs, pixel grid, and #FFFFFF background identical. Dress ONLY the torso in a tailored deep royal-indigo 16-bit pixel art velvet blazer extending past the waist hip line with gold buttons and satin lapels. Sharp #18181b pixel outlines.
  ```

### 2.3. Thư mục `public/assets/items/bottom/` (7 món)
* **`bot_daily_jeans.png`**
  ```text
  Edit the attached pixel art base character, keeping head, face, upper tank torso, arms, bare feet, pixel grid, and #FFFFFF background identical. Dress ONLY the legs down to the ankles in crisp 16-bit pixel art classic blue denim straight jeans. Sharp #18181b pixel outlines.
  ```
* **`bot_cozy_shorts.png`**
  ```text
  Edit the attached pixel art base character, keeping head, face, upper tank torso, arms, bare legs below knees, feet, pixel grid, and #FFFFFF background identical. Dress ONLY the waist and thighs in relaxed pastel mint-green 16-bit pixel art linen shorts with a cream drawstring. Sharp #18181b pixel outlines.
  ```
* **`bot_hiphop_cargo.png`**
  ```text
  Edit the attached pixel art base character, keeping head, face, upper tank torso, arms, bare feet, pixel grid, and #FFFFFF background identical. Dress ONLY the legs in baggy dark charcoal-gray 16-bit pixel art cargo pants with hanging amber webbing straps. Sharp #18181b pixel outlines.
  ```
* **`bot_y2k_skirt.png`**
  ```text
  Edit the attached pixel art base character, keeping head, face, upper tank torso, arms, lower legs, feet, pixel grid, and #FFFFFF background identical. Dress ONLY the waist and upper legs in a glossy hot-pink 16-bit pixel art pleated Y2K mini skirt with a silver buckle belt. Sharp #18181b pixel outlines.
  ```
* **`bot_vintage_flare.png`**
  ```text
  Edit the attached pixel art base character, keeping head, face, upper tank torso, arms, bare feet, pixel grid, and #FFFFFF background identical. Dress ONLY the legs in 1970s brown-and-ochre plaid 16-bit pixel art flare bell-bottom pants. Sharp #18181b pixel outlines.
  ```
* **`bot_elegant_silk.png`**
  ```text
  Edit the attached pixel art base character, keeping head, face, upper tank torso, arms, bare feet, pixel grid, and #FFFFFF background identical. Dress ONLY the waist and legs in a flowing midnight-navy 16-bit pixel art silk maxi skirt with a side slit. Sharp #18181b pixel outlines.
  ```
* **`bot_odd_prism.png`**
  ```text
  Edit the attached pixel art base character, keeping head, face, upper tank torso, arms, bare feet, pixel grid, and #FFFFFF background identical. Dress ONLY the legs in avant-garde asymmetric 16-bit pixel art prism pants (left leg violet trouser, right leg cropped magenta-cyan wrap). Sharp #18181b pixel outlines.
  ```

### 2.4. Thư mục `public/assets/items/shoes/` (6 món)
* **`shoes_daily_sneakers.png`**
  ```text
  Edit the attached pixel art base character, keeping head, face, bodysuit, arms, bare legs, pixel grid, and #FFFFFF background identical. Dress ONLY the feet in a pair of clean white 16-bit pixel art low-top canvas sneakers with thick soles. Sharp #18181b pixel outlines.
  ```
* **`shoes_hiphop_chunky.png`**
  ```text
  Edit the attached pixel art base character, keeping head, face, bodysuit, arms, bare legs, pixel grid, and #FFFFFF background identical. Dress ONLY the feet in a pair of chunky red-black-and-white 16-bit pixel art high-top sneakers. Sharp #18181b pixel outlines.
  ```
* **`shoes_vintage_oxford.png`**
  ```text
  Edit the attached pixel art base character, keeping head, face, bodysuit, arms, bare legs, pixel grid, and #FFFFFF background identical. Dress ONLY the feet in a pair of polished mahogany-brown 16-bit pixel art vintage Oxford shoes. Sharp #18181b pixel outlines.
  ```
* **`shoes_cyber_boots.png`**
  ```text
  Edit the attached pixel art base character, keeping head, face, bodysuit, arms, bare legs, pixel grid, and #FFFFFF background identical. Dress ONLY the feet in dark tactical 16-bit pixel art hover boots with glowing cyan pixel LED soles. Sharp #18181b pixel outlines.
  ```
* **`shoes_elegant_crystal.png`**
  ```text
  Edit the attached pixel art base character, keeping head, face, bodysuit, arms, bare legs, pixel grid, and #FFFFFF background identical. Dress ONLY the feet in shimmering icy-silver 16-bit pixel art crystal gala heels with gold straps. Sharp #18181b pixel outlines.
  ```
* **`shoes_odd_springs.png`**
  ```text
  Edit the attached pixel art base character, keeping head, face, bodysuit, arms, bare legs, pixel grid, and #FFFFFF background identical. Dress ONLY the feet in bizarre pink-and-cyan 16-bit pixel art boots mounted on golden coiled spring heels. Sharp #18181b pixel outlines.
  ```

### 2.5. Thư mục `public/assets/items/accessory/` (6 món)
* **`acc_daily_tote.png`**
  ```text
  Edit the attached pixel art base character, keeping the exact pose, both downward arms, face, bodysuit, bare legs, pixel grid, and #FFFFFF background identical. Add ONLY a cute cream-colored 16-bit pixel art minimalist canvas tote bag with amber pixel stitching hanging from the character's left wrist/hand (viewer's right side). Sharp #18181b pixel outlines.
  ```
* **`acc_hiphop_shades.png`**
  ```text
  Edit the attached pixel art base character, keeping head, face, body, pixel grid, and #FFFFFF background identical. Add ONLY square matte-black 16-bit pixel art hiphop sunglasses with glowing neon-yellow and pink pixel rims over the eyes. Sharp #18181b outlines.
  ```
* **`acc_vintage_glasses.png`**
  ```text
  Edit the attached pixel art base character, keeping head, face, body, pixel grid, and #FFFFFF background identical. Add ONLY thin round antique-gold 16-bit pixel art spectacles over the eyes. Sharp #18181b outlines.
  ```
* **`acc_y2k_wings.png`**
  ```text
  Edit the attached pixel art base character, keeping head, face, body, arms, pixel grid, and #FFFFFF background identical. Add ONLY translucent pastel pink-and-cyan holographic 16-bit pixel art fairy wings behind the shoulders. Sharp #18181b outlines.
  ```
* **`acc_cyber_visor.png`**
  ```text
  Edit the attached pixel art base character, keeping head, face, body, pixel grid, and #FFFFFF background identical. Add ONLY a wraparound black 16-bit pixel art cyber visor displaying glowing cyan and purple pixel eyes over the face. Sharp #18181b outlines.
  ```
* **`acc_elegant_clutch.png`**
  ```text
  Edit the attached pixel art base character, keeping the exact pose, both downward arms, bodysuit, bare legs, pixel grid, and #FFFFFF background identical. Add ONLY a glittering silver-and-diamond star-shaped 16-bit pixel art clutch purse held in the character's left hand (viewer's right side). Sharp #18181b pixel outlines.
  ```

---

## 3. 3 Nền Pixel Art Đồng Bộ (`public/assets/backgrounds/` — `1280 × 720 px`)

> **Mẹo đồng nhất:** Tạo `home_room.png` trước theo chuẩn pixel art `16-bit/32-bit`, sau đó đính kèm `home_room` làm style reference khi tạo `street_bg.png` và `runway_stage.png`!

* **`home_room.png` (`320 × 180` gốc → `1280 × 720 px`, Aspect `16:9`)**
  ```text
  Crisp 16-bit/32-bit modern indie pixel art bedroom dressing studio background (Stardew Valley / Habbo aesthetic), sunlit pastel cream pixel walls, wooden wardrobe closet on left, ornate gold-framed standing mirror in center-left, potted monstera plant, soft woven pixel rug, crisp dark #18181b pixel outlines, clean pixel clusters, strictly NO blur, NO smooth gradients, NO characters, NO text.
  ```
* **`street_bg.png` (`320 × 180` gốc → `1280 × 720 px`, Aspect `16:9`, Đính kèm `home_room` làm style reference)**
  ```text
  Matching the exact 16-bit/32-bit pixel art scale, pixel size, #18181b outlines, and warm pastel palette of the reference image. Create a seamless horizontally tileable pixel art city sidewalk street background in straight-on orthographic front elevation: sunny blue sky with pixel clouds, boutique storefronts in pastel cream/sage/blush, striped espresso cafe awning with pixel string lights, potted street trees, and a continuous level paved pixel sidewalk across the bottom quarter. Strictly NO characters, NO vehicles, NO text, NO blur.
  ```
* **`runway_stage.png` (`320 × 180` gốc → `1280 × 720 px`, Aspect `16:9`, Đính kèm `home_room` làm style reference)**
  ```text
  Matching the exact 16-bit/32-bit pixel art scale, pixel size, and #18181b outlines of the reference image. Dramatic pixel art high-fashion runway stage interior: deep midnight indigo and purple theater backdrop, glossy elevated central pixel catwalk with gold trim, dithered golden overhead spotlight beams, dark silhouette audience along left and right tiered seats, strictly NO characters on runway, NO text, NO blur.
  ```

---

## 4. 3 NPC & 10 Giám Khảo Pixel Art (`public/assets/npcs/` — `320 × 400 px` hoặc `640 × 800 px`, `4:5`)

> **Mẹo đồng nhất:** Đều đính kèm `base_male` làm Reference để giữ đúng cỡ đầu/tỉ lệ pixel chibi và nét viền `#18181b`!

### 4.1. 3 NPC Đường Phố
* **`npc_barista.png`**
  ```text
  Crisp 16-bit pixel art half-body portrait matching the exact pixel grid size, chibi head proportions, and #18181b outlines of the attached base character: "Milo the Barista", cheerful young male cafe scout in mustard-amber apron over white shirt holding a steaming coffee cup, friendly wink, solid pure white #FFFFFF background, no blur, no text.
  ```
* **`npc_photographer.png`**
  ```text
  Crisp 16-bit pixel art half-body portrait matching the exact pixel grid size, chibi head proportions, and #18181b outlines of the attached base character: "Zara Lens", energetic female street paparazzi in a pink jacket holding a retro flash camera, cheeky grin, solid pure white #FFFFFF background, no blur, no text.
  ```
* **`npc_critic.png`**
  ```text
  Crisp 16-bit pixel art half-body portrait matching the exact pixel grid size, chibi head proportions, and #18181b outlines of the attached base character: "Prof. Hoot", scholarly fashion critic in an indigo tweed vest and round spectacles holding a glowing trivia book, raised eyebrow, solid pure white #FFFFFF background, no blur, no text.
  ```

### 4.2. Hội Đồng 10 Giám Khảo Runway
* **`judge_red_tape.png`**
  ```text
  Crisp 16-bit pixel art half-body portrait matching the exact pixel grid size and #18181b outlines of the attached base character: "Commissioner Red-Tape", stern bureaucratic fashion inspector in stiff gray suit and crooked tie holding a giant red rubber stamp and clipboard, solid white #FFFFFF background, no text.
  ```
* **`judge_hoa_brenda.png`**
  ```text
  Crisp 16-bit pixel art half-body portrait matching the exact pixel grid size and #18181b outlines of the attached base character: "HOA President Brenda", judgmental suburban lady with blonde bob hair, pearl earrings, pastel sweater clutching a rulebook binder, solid white #FFFFFF background, no text.
  ```
* **`judge_moonbeam.png`**
  ```text
  Crisp 16-bit pixel art half-body portrait matching the exact pixel grid size and #18181b outlines of the attached base character: "Mystic Moonbeam", cosmic astrology consultant in purple star shawl, crystal pendant, and crescent-moon glasses, dreamy smirk, solid white #FFFFFF background, no text.
  ```
* **`judge_hr_susan.png`**
  ```text
  Crisp 16-bit pixel art half-body portrait matching the exact pixel grid size and #18181b outlines of the attached base character: "VP Susan", hyper-corporate HR executive in sharp blazer with headset mic holding an iced matcha and tablet, forced corporate smile, solid white #FFFFFF background, no text.
  ```
* **`judge_automod.png`**
  ```text
  Crisp 16-bit pixel art half-body portrait matching the exact pixel grid size and #18181b outlines of the attached base character: "AutoMod-9000", retro moderation robot in dark suit and red-orange tie with a CRT monitor head showing a smug glowing orange pixel face and metallic ban-hammer lapel pin, solid white #FFFFFF background, no text.
  ```
* **`judge_bella_ego.png`**
  ```text
  Crisp 16-bit pixel art half-body portrait matching the exact pixel grid size and #18181b outlines of the attached base character: "Bella Von Ego", dramatic bitter ex-runway diva in faux fur collar and oversized dark sunglasses peeking down haughtily, solid white #FFFFFF background, no text.
  ```
* **`judge_monsieur_void.png`**
  ```text
  Crisp 16-bit pixel art half-body portrait matching the exact pixel grid size and #18181b outlines of the attached base character: "Monsieur Void", dramatic starving post-modern art critic in all-black turtleneck and scarf, tired eyes, holding a tiny espresso cup with disdain, solid white #FFFFFF background, no text.
  ```
* **`judge_timmy_rules.png`**
  ```text
  Crisp 16-bit pixel art half-body portrait matching the exact pixel grid size and #18181b outlines of the attached base character: "Rules Lawyer Timmy", pedantic nerd hall-monitor with thick round glasses, bow tie, suspenders, pointing one finger up while hugging a giant tax rulebook, solid white #FFFFFF background, no text.
  ```
* **`judge_officer_bob.png`**
  ```text
  Crisp 16-bit pixel art half-body portrait matching the exact pixel grid size and #18181b outlines of the attached base character: "Officer Bob", friendly chubby mall security guard in navy uniform shirt and security cap holding a flashlight and iced coffee, solid white #FFFFFF background, no text.
  ```
* **`judge_nana_halo.png`** (SÍT RỊT)
  ```text
  Crisp 16-bit pixel art half-body portrait matching the exact pixel grid size and #18181b outlines of the attached base character: "Nana Halo", heartwarming sweet silver-haired grandmother with hair bun, cozy pastel lavender knitted shawl, warm loving smile, glowing golden pixel halo floating above her head and holding a plate of chocolate chip cookies, solid white #FFFFFF background, no text.
  ```

---

## 5. Ảnh Bìa Nộp Giải Devpost (`devpost_cover.png` — Aspect `16:9`)

```text
Crisp 16-bit/32-bit modern indie pixel art promotional key art banner for a fashion trivia game, center stylish Male and Female pixel art stylists strutting together down a glowing purple-and-gold pixel runway surrounded by shimmering pixel sparks and floating blank icon cards (stars, crowns, hangers), behind them 3 hilarious pixel cartoon judges holding red and gold stamps, vibrant indigo-magenta-gold lighting, crisp #18181b outlines, NO embedded text or letters.
```
