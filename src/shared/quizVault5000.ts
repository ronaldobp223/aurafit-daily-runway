import type {
  OpenVibeOption,
  OpenVibeQuestion,
  QuizDifficulty,
  QuizQuestion,
  QuizTopic,
  StyleTag,
  TrueFalseQuestion,
} from './types.ts';

type Quad<T> = [T, T, T, T];

type BilingualFactQuad = {
  en: QuizQuestion;
  vi: {
    prompt: string;
    options: Quad<string>;
    funFact: string;
  };
};

type BilingualTf = {
  en: TrueFalseQuestion;
  vi: {
    statement: string;
    funFact: string;
  };
};

type BilingualOpenVibe = {
  en: OpenVibeQuestion;
  vi: {
    prompt: string;
    options: Quad<{ text: string; note: string }>;
  };
};

// Deterministic placement of correct answer + 3 distinct distractors from a peer list
const placeOptions = (
  correctEn: string,
  correctVi: string,
  poolEn: string[],
  poolVi: string[],
  selfIdx: number,
  salt: number
): { optionsEn: Quad<string>; optionsVi: Quad<string>; correctIndex: 0 | 1 | 2 | 3 } => {
  const n = poolEn.length;
  const distEn: string[] = [];
  const distVi: string[] = [];
  const usedEn = new Set<string>([correctEn.toLowerCase()]);

  let step = ((salt * 7 + 3) % Math.max(1, n - 1)) + 1;
  if (step % 2 === 0 && n % 2 === 0) step += 1;

  for (let k = 1; k <= n && distEn.length < 3; k += 1) {
    const idx = (selfIdx + k * step + salt) % n;
    if (idx === selfIdx) continue;
    const candEn = poolEn[idx]!;
    const candVi = poolVi[idx]!;
    if (!usedEn.has(candEn.toLowerCase())) {
      usedEn.add(candEn.toLowerCase());
      distEn.push(candEn);
      distVi.push(candVi);
    }
  }
  // Linear sweep fallback if hash step collided on common values (e.g. continent names)
  for (let idx = 0; idx < n && distEn.length < 3; idx += 1) {
    if (idx === selfIdx) continue;
    const candEn = poolEn[idx]!;
    const candVi = poolVi[idx]!;
    if (!usedEn.has(candEn.toLowerCase())) {
      usedEn.add(candEn.toLowerCase());
      distEn.push(candEn);
      distVi.push(candVi);
    }
  }
  while (distEn.length < 3) {
    const pad = `Option ${distEn.length + 1}`;
    distEn.push(pad);
    distVi.push(`Phương án ${distVi.length + 1}`);
  }

  const correctIndex = ((selfIdx * 3 + salt * 5) & 3) as 0 | 1 | 2 | 3;
  const outEn: string[] = [];
  const outVi: string[] = [];
  let di = 0;
  for (let pos = 0; pos < 4; pos += 1) {
    if (pos === correctIndex) {
      outEn.push(correctEn);
      outVi.push(correctVi);
    } else {
      outEn.push(distEn[di]!);
      outVi.push(distVi[di]!);
      di += 1;
    }
  }
  return {
    optionsEn: outEn as Quad<string>,
    optionsVi: outVi as Quad<string>,
    correctIndex,
  };
};

// ==============================================================================
// VERIFIED ENCYCLOPEDIA TABLES (7 TOPICS)
// ==============================================================================

// 1. LIFESTYLE & CAFE (32 verified entries)
const CAFE_ITEMS: Array<{
  nameEn: string;
  nameVi: string;
  originEn: string;
  originVi: string;
  keyEn: string;
  keyVi: string;
  craftEn: string;
  craftVi: string;
}> = [
  { nameEn: 'Espresso', nameVi: 'Cà phê Espresso', originEn: 'Italy', originVi: 'Ý', keyEn: 'Finely ground coffee & 9-bar hot water', keyVi: 'Bột cà phê mịn ép dưới áp suất 9 bar', craftEn: 'Topped with golden natural crema foam', craftVi: 'Phủ lớp bọt crema vàng óng tự nhiên' },
  { nameEn: 'Cà Phê Sữa Đá', nameVi: 'Cà phê sữa đá phin', originEn: 'Vietnam', originVi: 'Việt Nam', keyEn: 'Dark-roast Robusta & sweetened condensed milk', keyVi: 'Cà phê Robusta đậm pha phin cùng sữa đặc', craftEn: 'Slow-dripped through a metal phin filter over ice', craftVi: 'Nhỏ giọt chậm qua phin nhôm trên đá lạnh' },
  { nameEn: 'Hanoi Egg Coffee', nameVi: 'Cà phê trứng Hà Nội', originEn: 'Northern Vietnam', originVi: 'Miền Bắc Việt Nam', keyEn: 'Whipped egg yolk cream over hot Robusta', keyVi: 'Kem lòng đỏ trứng đánh bông trên cà phê nóng', craftEn: 'Created in 1946 when fresh milk was scarce', craftVi: 'Ra đời năm 1946 khi sữa tươi khan hiếm' },
  { nameEn: 'Matcha Latte', nameVi: 'Matcha Latte', originEn: 'Uji, Japan', originVi: 'Uji, Nhật Bản', keyEn: 'Shade-grown stone-milled green tea powder & milk', keyVi: 'Bột trà xanh che bóng nghiền cối đá và sữa', craftEn: 'Whisked in a W-motion with a bamboo chasen', craftVi: 'Khuấy chữ W bằng chổi tre chasen' },
  { nameEn: 'Brown Sugar Boba', nameVi: 'Trà sữa trân châu đường đen', originEn: 'Taiwan', originVi: 'Đài Loan', keyEn: 'Chewy cassava tapioca pearls & caramelized syrup', keyVi: 'Trân châu bột sắn dẻo và siro đường đen thắng', craftEn: 'Served with tiger-stripe syrup swirls on the cup wall', craftVi: 'Tạo vân hổ đường đen quanh thành ly' },
  { nameEn: 'Flat White', nameVi: 'Cà phê Flat White', originEn: 'Australia & New Zealand', originVi: 'Úc & New Zealand', keyEn: 'Double espresso & silky thin microfoam', keyVi: 'Espresso đúp phủ lớp bọt sữa siêu mịn mỏng', craftEn: 'Higher coffee-to-milk ratio than a standard latte', craftVi: 'Tỷ lệ cà phê cao hơn và ít bọt dày hơn latte' },
  { nameEn: 'Affogato', nameVi: 'Tráng miệng Affogato', originEn: 'Milan, Italy', originVi: 'Milan, Ý', keyEn: 'Vanilla gelato drowned in a hot espresso shot', keyVi: 'Viên kem gelato vani rưới espresso nóng hổi', craftEn: 'Its Italian name literally means "drowned"', craftVi: 'Tên tiếng Ý nghĩa đen là "được nhấn chìm"' },
  { nameEn: 'Cortado', nameVi: 'Cà phê Cortado', originEn: 'Spain', originVi: 'Tây Ban Nha', keyEn: 'Equal 1:1 parts espresso and warm steamed milk', keyVi: 'Tỷ lệ 1:1 espresso và sữa nóng ít bọt', craftEn: 'Warm milk cuts the espresso acidity cleanly', craftVi: 'Sữa ấm làm dịu vị chua của espresso' },
  { nameEn: 'Cold Brew', nameVi: 'Cà phê ủ lạnh Cold Brew', originEn: 'Kyoto & New Orleans', originVi: 'Kyoto & New Orleans', keyEn: 'Coarse coffee steeped in cold water for 12–18 hours', keyVi: 'Cà phê xay thô ngâm nước lạnh suốt 12–18 giờ', craftEn: 'Extracts smooth sweetness with ~65% lower perceived acidity', craftVi: 'Vị êm ngọt và giảm hẳn độ chua gắt' },
  { nameEn: 'Earl Grey Tea', nameVi: 'Trà bá tước Earl Grey', originEn: 'United Kingdom', originVi: 'Vương quốc Anh', keyEn: 'Black tea scented with aromatic bergamot citrus oil', keyVi: 'Trà đen ướp tinh dầu cam bergamot thơm ngát', craftEn: 'Classic base for a vanilla London Fog tea latte', craftVi: 'Nền trà kinh điển cho món London Fog Latte' },
  { nameEn: 'Chai Masala', nameVi: 'Trà sữa gia vị Masala Chai', originEn: 'India', originVi: 'Ấn Độ', keyEn: 'Assam black tea simmered with cardamom, ginger & cinnamon', keyVi: 'Trà đen Assam đun cùng thảo quả, gừng và quế', craftEn: 'Simmered directly with milk and whole crushed spices', craftVi: 'Đun sôi trực tiếp cùng sữa tươi và gia vị giã dập' },
  { nameEn: 'Turkish Ibrik Coffee', nameVi: 'Cà phê Ibrik Thổ Nhĩ Kỳ', originEn: 'Turkey', originVi: 'Thổ Nhĩ Kỳ', keyEn: 'Powder-fine unfiltered coffee brewed in a copper cezve', keyVi: 'Cà phê xay mịn như phấn đun trong ấm đồng cezve', craftEn: 'Recognized on UNESCO’s Intangible Cultural Heritage list', craftVi: 'Được UNESCO công nhận là Di sản văn hóa phi vật thể' },
  { nameEn: 'Croissant', nameVi: 'Bánh sừng bò Croissant', originEn: 'France & Austria', originVi: 'Pháp & Áo', keyEn: 'Yeast dough laminated with folded layers of cold butter', keyVi: 'Bột mì cán gấp nhiều lớp bơ lạnh (laminated dough)', craftEn: 'Steam from butter pockets puffs dozens of flaky honeycomb layers', craftVi: 'Hơi nước từ lớp bơ tạo cấu trúc tổ ong giòn rụm' },
  { nameEn: 'Sourdough Bread', nameVi: 'Bánh mì men tự nhiên Sourdough', originEn: 'Ancient Fertile Crescent', originVi: 'Lưỡng Hà cổ đại', keyEn: 'Wild yeast & lactic acid bacteria starter fermentation', keyVi: 'Lên men chậm từ men tự nhiên và lợi khuẩn lactic', craftEn: 'Develops an open airy crumb and crisp caramelized crust', craftVi: 'Ruột bánh rỗng thoáng khí và vỏ giòn thơm nhẹ vị chua' },
  { nameEn: 'Ristretto', nameVi: 'Cà phê Ristretto', originEn: 'Southern Italy', originVi: 'Miền Nam nước Ý', keyEn: 'Short-pulled espresso using half the water volume', keyVi: 'Chiết xuất ngắn với nửa lượng nước so với espresso thường', craftEn: 'Captures intense syrupy aromatics without late bitter compounds', craftVi: 'Giữ trọn hương thơm sánh đậm mà tránh vị đắng cuối' },
  { nameEn: 'Americano', nameVi: 'Cà phê Americano', originEn: 'WWII Italy', originVi: 'Ý thời Thế chiến II', keyEn: 'Hot water diluted cleanly with a rich espresso shot', keyVi: 'Pha loãng shot espresso đậm đặc cùng nước nóng', craftEn: 'Pouring espresso over hot water preserves top crema', craftVi: 'Rót espresso lên nước nóng giúp giữ lớp crema mịn' },
  { nameEn: 'Cappuccino', nameVi: 'Cà phê Cappuccino', originEn: 'Vienna & Italy', originVi: 'Vienna & Ý', keyEn: 'Balanced thirds of espresso, steamed milk & airy foam', keyVi: 'Tỷ lệ cân bằng 1/3 espresso, 1/3 sữa nóng, 1/3 bọt dày', craftEn: 'Named after the warm brown hoods of Capuchin friars', craftVi: 'Đặt tên theo màu áo choàng nâu của tu sĩ dòng Capuchin' },
  { nameEn: 'Hojicha', nameVi: 'Trà rang Hojicha', originEn: 'Kyoto, Japan', originVi: 'Kyoto, Nhật Bản', keyEn: 'Japanese green tea leaves roasted over high heat', keyVi: 'Lá trà xanh Nhật Bản đem rang thơm ở nhiệt cao', craftEn: 'Roasting lowers caffeine and creates toasty caramel notes', craftVi: 'Quá trình rang giảm caffeine và tạo hương caramel ấm' },
  { nameEn: 'Oolong Tea', nameVi: 'Trà Ô Long', originEn: 'Fujian & Taiwan', originVi: 'Phúc Kiến & Đài Loan', keyEn: 'Partially oxidized tea leaves rolled into tight pearls', keyVi: 'Lá trà lên men bán phần và vo viên tròn chặt', craftEn: 'Bridges floral green tea freshness and rich black tea depth', craftVi: 'Giao thoa giữa hương hoa trà xanh và vị hậu trà đen' },
  { nameEn: 'Tiramisu', nameVi: 'Bánh Tiramisu', originEn: 'Treviso, Italy', originVi: 'Treviso, Ý', keyEn: 'Espresso-soaked ladyfingers layered with mascarpone & cocoa', keyVi: 'Bánh quy Sampa nhúng espresso xen lớp kem mascarpone và cacao', craftEn: 'Its name translates to "pick me up" or "cheer me up"', craftVi: 'Tên bánh có nghĩa là "hãy vực dậy tinh thần tôi"' },
  { nameEn: 'Salted Cream Coffee', nameVi: 'Cà phê muối', originEn: 'Huế, Vietnam', originVi: 'Cố đô Huế, Việt Nam', keyEn: 'Whipped lightly salted cream floating over phin coffee', keyVi: 'Lớp kem mặn béo mịn phủ trên cà phê phin đậm', craftEn: 'A pinch of sea salt suppresses bitterness and amplifies caramel sweetness', craftVi: 'Vị mặn nhẹ làm dịu đắng và tôn hậu vị ngọt béo' },
  { nameEn: 'Pour-Over V60', nameVi: 'Cà phê giấy lọc V60', originEn: 'Tokyo, Japan', originVi: 'Tokyo, Nhật Bản', keyEn: '60-degree spiral-ribbed cone dripper & gooseneck kettle', keyVi: 'Phễu góc 60 độ rãnh xoắn ốc rót bằng ấm cổ ngỗng', craftEn: 'Highlights bright floral and fruity single-origin notes', craftVi: 'Làm nổi bật hương hoa quả thanh sáng của hạt đặc sản' },
  { nameEn: 'Macaron', nameVi: 'Bánh hạnh nhân Macaron', originEn: 'Paris, France', originVi: 'Paris, Pháp', keyEn: 'Almond flour meringue shells sandwiched with ganache', keyVi: 'Vỏ bánh bột hạnh nhân đánh lòng trắng trứng kẹp nhân ganache', craftEn: 'Prized for its smooth dome and ruffled base ring ("foot")', craftVi: 'Đặc trưng bởi mặt bánh láng mịn và viền chân bánh nở đều' },
  { nameEn: 'Kombucha', nameVi: 'Trà lên men Kombucha', originEn: 'East Asia', originVi: 'Đông Á', keyEn: 'Sweetened tea fermented by a symbiotic SCOBY culture', keyVi: 'Trà đường lên men tự nhiên nhờ con giống SCOBY', craftEn: 'Produces natural sparkling effervescence and tangy organic acids', craftVi: 'Tạo bọt ga sủi tự nhiên và vị chua thanh mát' },
];

// 2. LANGUAGE, SLANG & GLOBAL LOANWORDS (36 verified entries)
const LANG_TERMS: Array<{
  term: string;
  originEn: string;
  originVi: string;
  meaningEn: string;
  meaningVi: string;
  usageEn: string;
  usageVi: string;
}> = [
  { term: 'Avant-garde', originEn: 'French', originVi: 'Tiếng Pháp', meaningEn: 'Experimental, boundary-pushing art or fashion ahead of its time', meaningVi: 'Nghệ thuật hoặc thời trang tiên phong, phá cách vượt thời đại', usageEn: 'Sculptural runway silhouettes that challenge convention', usageVi: 'Những phom dáng điêu khắc phá vỡ quy chuẩn sàn diễn' },
  { term: 'Haute Couture', originEn: 'French', originVi: 'Tiếng Pháp', meaningEn: 'Custom hand-crafted high fashion made to strict Parisian atelier rules', meaningVi: 'Thời trang may đo thủ công cao cấp theo chuẩn nghiêm ngặt tại Paris', usageEn: 'One-of-a-kind red-carpet gowns stitched by hand', usageVi: 'Trang phục độc bản khâu tay hàng trăm giờ cho thảm đỏ' },
  { term: 'Silhouette', originEn: 'French (Étienne de Silhouette)', originVi: 'Tiếng Pháp (theo tên Étienne de Silhouette)', meaningEn: 'The outer contour shape cast by a garment or figure', meaningVi: 'Đường nét phom dáng tổng thể bên ngoài của bộ trang phục', usageEn: 'Stylists balance oversized tops with tailored bottoms for silhouette', usageVi: 'Stylist cân đối áo rộng và quần gọn để tôn phom dáng' },
  { term: 'Wabi-sabi', originEn: 'Japanese', originVi: 'Tiếng Nhật', meaningEn: 'Finding quiet beauty in imperfection, patina, and transience', meaningVi: 'Vẻ đẹp mộc mạc ẩn trong sự bất toàn và dấu vết thời gian', usageEn: 'Raw linen textures and hand-mended ceramic teacups', usageVi: 'Chất vải lanh thô mộc hay chén gốm men rạn tự nhiên' },
  { term: 'Tsundoku', originEn: 'Japanese', originVi: 'Tiếng Nhật', meaningEn: 'Buying stacks of books and letting them pile up unread', meaningVi: 'Thói quen mua thật nhiều sách chất chồng lên mà chưa kịp đọc', usageEn: 'A cozy bedside tower of untouched art monographs', usageVi: 'Chồng sách nghệ thuật cao ngất cạnh bàn trà' },
  { term: 'Hygge', originEn: 'Danish', originVi: 'Tiếng Đan Mạch', meaningEn: 'Warm, unhurried coziness shared with candles, knits, and hot drinks', meaningVi: 'Cảm giác ấm áp, thư thái bên ánh nến, áo len và tách trà nóng', usageEn: 'Chunky wool cardigans on a rainy autumn afternoon', usageVi: 'Khoác áo cardigan len mềm trong chiều mưa se lạnh' },
  { term: 'Lagom', originEn: 'Swedish', originVi: 'Tiếng Thụy Điển', meaningEn: 'Not too little, not too much—just the right balanced amount', meaningVi: 'Triết lý vừa đủ—không quá thừa cũng không quá thiếu', usageEn: 'Minimalist capsule wardrobes with zero clutter', usageVi: 'Tủ đồ tối giản tinh gọn, món nào cũng dùng tới' },
  { term: 'Schadenfreude', originEn: 'German', originVi: 'Tiếng Đức', meaningEn: 'Secret amusement at a rival’s minor stumble or misfortune', meaningVi: 'Sự hả hê ngầm trước cú vấp nhỏ của đối thủ', usageEn: 'Watching a boastful rival get fined by HOA Brenda', usageVi: 'Khoảnh khắc đối thủ khoe của bị giám khảo Brenda phạt điểm' },
  { term: 'Zeitgeist', originEn: 'German', originVi: 'Tiếng Đức', meaningEn: 'The defining cultural mood and spirit of a particular era', meaningVi: 'Tinh thần và hơi thở văn hóa đặc trưng của một thời đại', usageEn: 'Y2K chrome accessories captured the early-2000s tech optimism', usageVi: 'Phụ kiện ánh kim Y2K phản chiếu tinh thần đầu thập niên 2000' },
  { term: 'Paparazzi', originEn: 'Italian (La Dolce Vita, 1960)', originVi: 'Tiếng Ý (phim La Dolce Vita, 1960)', meaningEn: 'Freelance street photographers chasing candid celebrity shots', meaningVi: 'Thợ săn ảnh đường phố chuyên chộp khoảnh khắc ngôi sao', usageEn: 'Flashing cameras lining the entrance of Fashion Week', usageVi: 'Dàn ống kính nháy đèn liên hồi trước thềm Tuần lễ Thời trang' },
  { term: 'Barista', originEn: 'Italian', originVi: 'Tiếng Ý', meaningEn: 'A skilled espresso-bar craftsperson who prepares coffee drinks', meaningVi: 'Nghệ nhân pha chế cà phê chuyên nghiệp tại quầy bar', usageEn: 'Dialing in grind size and steaming glossy latte microfoam', usageVi: 'Căn chỉnh cỡ xay và đánh bọt sữa vẽ latte art' },
  { term: 'Umami', originEn: 'Japanese (Kikunae Ikeda, 1908)', originVi: 'Tiếng Nhật (Kikunae Ikeda, 1908)', meaningEn: 'The fifth basic taste—savory broth depth alongside sweet, sour, salty, bitter', meaningVi: 'Vị cơ bản thứ năm—vị ngọt thịt đậm đà bên cạnh chua, cay, mặn, ngọt, đắng', usageEn: 'Found naturally in kelp dashi, aged cheese, and mushrooms', usageVi: 'Có tự nhiên trong nước dùng tảo bẹ, nấm và phô mai ủ' },
  { term: 'OOTD', originEn: 'Internet Acronym', originVi: 'Từ viết tắt mạng xã hội', meaningEn: 'Outfit Of The Day—showcasing today’s coordinated look', meaningVi: 'Outfit Of The Day—bộ phối đồ diện trong ngày hôm nay', usageEn: 'Snapping a full-length mirror check before stepping outside', usageVi: 'Chụp nhanh một tấm trước gương toàn thân trước khi ra phố' },
  { term: 'GOAT', originEn: 'Sports & Pop Slang', originVi: 'Tiếng lóng thể thao & đại chúng', meaningEn: 'Greatest Of All Time—an undisputed legend of their craft', meaningVi: 'Greatest Of All Time—huyền thoại vĩ đại nhất mọi thời đại', usageEn: 'Winning multiple world championships across a decade', usageVi: 'Giữ vững đỉnh cao vô địch thế giới suốt cả thập kỷ' },
  { term: 'Easter Egg', originEn: 'Gaming & Cinema Slang', originVi: 'Thuật ngữ game & điện ảnh', meaningEn: 'A clever hidden secret or homage tucked inside a work by creators', meaningVi: 'Chi tiết bí mật thú vị được nhà sáng tạo khéo léo cài cắm', usageEn: 'Spotting a secret 10th judge when specific conditions align', usageVi: 'Kích hoạt vị giám khảo bí mật thứ 10 khi hội tụ đủ điều kiện' },
  { term: 'RNG', originEn: 'Gaming Acronym', originVi: 'Thuật ngữ game', meaningEn: 'Random Number Generation—luck and probability rolls in games', meaningVi: 'Cơ chế sinh số ngẫu nhiên quyết định xác suất mở hòm may rủi', usageEn: 'Pulling a 12% mythic couture piece from a victory chest', usageVi: 'Mở trúng món đồ độc bản xác suất 12% từ hòm quà chiến thắng' },
  { term: 'Déjà vu', originEn: 'French', originVi: 'Tiếng Pháp', meaningEn: 'The eerie sensation that a brand-new moment has happened before', meaningVi: 'Cảm giác kỳ lạ như thể khoảnh khắc hiện tại đã từng xảy ra rồi', usageEn: 'Seeing a 1990s trend return verbatim thirty years later', usageVi: 'Bắt gặp xu hướng thập niên 90 quay trở lại y hệt trên phố' },
  { term: 'Faux pas', originEn: 'French', originVi: 'Tiếng Pháp', meaningEn: 'An embarrassing social or dress-code misstep ("false step")', meaningVi: 'Một sai lầm kém tinh tế về giao tiếp hoặc quy tắc trang phục', usageEn: 'Wearing sunglasses indoors without a hat during Directive 01-B', usageVi: 'Đeo kính râm trong nhà mà thiếu mũ khi có Chỉ thị 01-B' },
  { term: 'Capsule Wardrobe', originEn: 'Fashion Lexicon (Susie Faux, 1970s)', originVi: 'Thuật ngữ thời trang (Susie Faux, thập niên 1970)', meaningEn: 'A compact collection of versatile essentials that all mix effortlessly', meaningVi: 'Tủ đồ tinh gọn gồm các món cơ bản dễ dàng phối chéo với nhau', usageEn: 'Ten timeless pieces creating dozens of sharp daily outfits', usageVi: 'Mười món đồ chủ lực biến hóa thành hàng chục set đồ đẹp' },
  { term: 'Drip', originEn: 'Streetwear Slang', originVi: 'Tiếng lóng Streetwear', meaningEn: 'Effortlessly cool, high-confidence street styling and accessories', meaningVi: 'Phong thái phối đồ đường phố cực chất và cuốn hút', usageEn: 'Stepping onto the block in crisp sneakers and layered chrome', usageVi: 'Sải bước tự tin với giày sneaker chất và phụ kiện nổi bật' },
  { term: 'Speedrun', originEn: 'Gaming Culture', originVi: 'Văn hóa tốc chiến game', meaningEn: 'Completing a game or challenge in the fastest possible time', meaningVi: 'Hoàn thành màn chơi hoặc thử thách với thời gian kỷ lục nhanh nhất', usageEn: 'Nailing a Hard quiz with 9 seconds left for maximum speed chips', usageVi: 'Chốt đáp án câu Khó khi đồng hồ còn 9 giây để ăn trọn điểm tốc độ' },
  { term: 'Main Character Energy', originEn: 'Gen-Z Pop Idiom', originVi: 'Thành ngữ văn hóa trẻ', meaningEn: 'Radiating poised self-assurance as if the city street is your stage', meaningVi: 'Thần thái tự tin tỏa sáng như thể cả con phố là sàn diễn của riêng bạn', usageEn: 'Turning a sudden rain shower into a cinematic runway walk', usageVi: 'Biến cơn mưa bất chợt thành khoảnh khắc catwalk điện ảnh' },
  { term: 'atelier', originEn: 'French', originVi: 'Tiếng Pháp', meaningEn: 'An artist’s or fashion designer’s private workshop studio', meaningVi: 'Xưởng chế tác nghệ thuật hoặc phòng thiết kế may đo riêng', usageEn: 'Draping raw silk patterns on wooden dress forms', usageVi: 'Dựng phom lụa thủ công trên ma-nơ-canh gỗ trong xưởng' },
  { term: 'Trompe-l’œil', originEn: 'French Art & Fashion', originVi: 'Nghệ thuật & Thời trang Pháp', meaningEn: 'Optical-illusion design that tricks the eye into seeing 3D depth on flat fabric', meaningVi: 'Kỹ thuật thị giác đánh lừa mắt tạo chiều sâu 3D trên mặt phẳng vải', usageEn: 'Elsa Schiaparelli’s famous knit sweater with a knitted-in bow', usageVi: 'Chiếc áo len dệt hình nơ đánh lừa thị giác trứ danh của Schiaparelli' },
];

// 3. FASHION TEXTILES, CUTS & COLOR HARMONIES (36 verified entries)
const FASHION_ENTRIES: Array<{
  itemEn: string;
  itemVi: string;
  featureEn: string;
  featureVi: string;
  eraEn: string;
  eraVi: string;
  pairEn: string;
  pairVi: string;
}> = [
  { itemEn: 'Velvet (Nhung)', itemVi: 'Vải nhung Velvet', featureEn: 'Dense upright cut-pile threads that catch light with deep luster', featureVi: 'Bề mặt sợi tuyết dựng dày bắt sáng tạo chiều sâu sang trọng', eraEn: 'Renaissance royal courts', eraVi: 'Hoàng gia thời Phục Hưng', pairEn: 'Evening galas & pearl accessories', pairVi: 'Dạ tiệc tối và trang sức ngọc trai' },
  { itemEn: 'Selvedge Denim', itemVi: 'Vải Denim biên dệt Selvedge', featureEn: 'Tightly woven twill cotton with self-finished non-fraying edges on shuttle looms', featureVi: 'Vải chéo cotton dệt khung thoi cổ có biên vải tự khóa không tưa', eraEn: '1870s workwear heritage', eraVi: 'Di sản trang phục lao động thập niên 1870', pairEn: 'Cuffed ankles showing the clean selvedge seam', pairVi: 'Xắn gấu quần để lộ đường biên dệt sắc nét' },
  { itemEn: 'Corduroy', itemVi: 'Vải nhung tăm Corduroy', featureEn: 'Parallel raised vertical ridges called "wales" with warm texture', featureVi: 'Các đường gân nổi chạy dọc song song giữ ấm và giàu chất cảm', eraEn: '1970s indie & academic vintage', eraVi: 'Phong cách cổ điển học thuật thập niên 1970', pairEn: 'Earth-tone autumn layering & leather oxfords', pairVi: 'Phối lớp tông đất mùa thu cùng giày da Oxford' },
  { itemEn: 'Tweed', itemVi: 'Vải dạ Tweed', featureEn: 'Rough-spun colorful wool weave famed for weather resistance and structure', featureVi: 'Sợi len dệt thô đa sắc giữ phom cứng cáp và cản gió ẩm tốt', eraEn: 'Scottish Highlands & 1920s Parisian jackets', eraVi: 'Cao nguyên Scotland & áo khoác Paris thập niên 1920', pairEn: 'Structured collarless blazers & gold buttons', pairVi: 'Áo khoác đứng phom phối cúc ánh kim' },
  { itemEn: 'Mulberry Silk', itemVi: 'Lụa tơ tằm Mulberry', featureEn: 'Continuous natural protein filament prized for breathable drape and sheen', featureVi: 'Sợi tơ protein tự nhiên dài liền mạch, thoáng mát và rủ bóng mềm mại', eraEn: 'Ancient Silk Road trade', eraVi: 'Con đường Tơ lụa cổ đại', pairEn: 'Flowing bias-cut maxi skirts & evening wear', pairVi: 'Chân váy dài cắt xéo uyển chuyển dự tiệc' },
  { itemEn: 'Gore-Tex Membrane', itemVi: 'Màng vải kỹ thuật Gore-Tex', featureEn: 'Microporous membrane blocking liquid rain while letting sweat vapor escape', featureVi: 'Màng vi điểm chặn giọt nước mưa nhưng thoát hơi ẩm mồ hôi', eraEn: 'Modern Cyber & Techwear', eraVi: 'Thời trang Techwear & Cyber hiện đại', pairEn: 'Tactical multi-pocket shells & sealed zippers', pairVi: 'Áo khoác kỹ thuật nhiều túi và khóa chống nước' },
  { itemEn: 'Bias Cut', itemVi: 'Kỹ thuật cắt xéo canh vải 45° (Bias Cut)', featureEn: 'Cutting fabric diagonally at 45 degrees to the warp and weft for fluid drape', featureVi: 'Cắt vải nghiêng góc 45 độ so với thớ dọc ngang giúp ôm rủ tự nhiên', eraEn: 'Madeleine Vionnet in the 1920s–30s', eraVi: 'Madeleine Vionnet thập niên 1920–1930', pairEn: 'Liquid-like silk gowns moving with every step', pairVi: 'Đầm lụa mềm mại chuyển động theo từng bước chân' },
  { itemEn: 'Raglan Sleeve', itemVi: 'Tay áo Raglan', featureEn: 'Diagonal seam extending in one piece straight to the collar without a shoulder corner', featureVi: 'Đường ráp chéo kéo thẳng từ nách lên cổ áo giúp cử động vai linh hoạt', eraEn: '19th-century outerwear & varsity jerseys', eraVi: 'Áo khoác thế kỷ 19 & áo bóng chày varsity', pairEn: 'Two-tone bomber jackets and sporty streetwear', pairVi: 'Áo khoác bomber phối hai màu tương phản ở vai' },
  { itemEn: 'A-Line Silhouette', itemVi: 'Phom chữ A (A-Line)', featureEn: 'Fitted cleanly at the waist or shoulders while flaring gently toward the hem', featureVi: 'Ôm gọn phần eo hoặc vai rồi xòe nhẹ dần xuống gấu như chữ A', eraEn: 'Christian Dior’s 1955 spring collection', eraVi: 'Bộ sưu tập mùa xuân năm 1955 của Christian Dior', pairEn: 'Pleated skirts & balanced waist proportions', pairVi: 'Chân váy xếp ly tôn tỷ lệ vòng eo gọn gàng' },
  { itemEn: 'Houndstooth Pattern', itemVi: 'Họa tiết răng sói Houndstooth', featureEn: 'Broken four-pointed checks forming crisp interlocking geometric teeth', featureVi: 'Ô caro biến tấu bốn góc nhọn đan cài đối xứng sắc sảo', eraEn: 'Scottish woven wool classics', eraVi: 'Di sản dệt len truyền thống Scotland', pairEn: 'Monochrome coats, berets, and tailored trousers', pairVi: 'Áo khoác măng-tô đen trắng và mũ nồi cổ điển' },
  { itemEn: 'Oxford Brogue Shoe', itemVi: 'Giày Tây Oxford đục lỗ Brogue', featureEn: 'Closed-lacing leather dress shoe accented with decorative perforated wingtips', featureVi: 'Giày da buộc dây mui kín điểm xuyết hoa văn đục lỗ tinh xảo', eraEn: '1800s Scottish/Irish country footwear & Oxford students', eraVi: 'Sinh viên Oxford thế kỷ 19 cải biên từ giày vùng Scotland', pairEn: 'Cuffed flared trousers or tailored blazers', pairVi: 'Quần tây ống đứng hoặc blazer lịch lãm' },
  { itemEn: 'Pleated Mini Skirt', itemVi: 'Chân váy ngắn xếp ly', featureEn: 'Crisp pressed vertical folds that fan open dynamically during stride and twirls', featureVi: 'Các nếp gấp ép sắc nét xòe rộng sống động khi sải bước và xoay người', eraEn: '1960s London Mod & 2000s Y2K Pop revival', eraVi: 'Trào lưu Mod thập niên 1960 & làn sóng Y2K năm 2000', pairEn: 'Chunky platform boots or knee-high socks', pairVi: 'Bốt đế dày hoặc giày sneaker năng động' },
  { itemEn: 'Puffer Down Jacket', itemVi: 'Áo phao chần bông Puffer', featureEn: 'Quilted stitched baffles trapping warm air pockets for lightweight insulation', featureVi: 'Các khoang chần bông giữ túi khí ấm mà vẫn cực kỳ nhẹ', eraEn: 'Eddie Bauer 1936 & 1990s Hiphop street icon', eraVi: 'Phát minh năm 1936 & biểu tượng Hiphop thập niên 1990', pairEn: 'Slim or cargo pants balancing oversized upper volume', pairVi: 'Phối quần túi hộp tạo phom đường phố khỏe khoắn' },
  { itemEn: 'Cashmere Wool', itemVi: 'Len Cashmere thượng hạng', featureEn: 'Ultra-fine undercoat fibers combed from cashmere goats in cold mountain plateaus', featureVi: 'Lớp lông tơ siêu mảnh chải từ dê Cashmere vùng cao nguyên giá lạnh', eraEn: 'Kashmir & Himalayan textile craft', eraVi: 'Nghề dệt thủ công vùng Kashmir & Himalaya', pairEn: 'Feather-soft cardigans and winter scarves', pairVi: 'Áo len cardigan mềm nhẹ và khăn choàng mùa đông' },
  { itemEn: 'Complementary Navy & Gold', itemVi: 'Cặp màu tương phản Xanh Navy & Vàng Hoàng Kim', featureEn: 'Opposite warm-cool contrast on the color wheel making metallic accents pop vividly', featureVi: 'Tương phản nóng-lạnh đối đỉnh trên vòng màu giúp chi tiết ánh kim bật sáng', eraEn: 'Regal uniforms & red-carpet evening tailoring', eraVi: 'Lễ phục hoàng gia và thiết kế thảm đỏ cao cấp', pairEn: 'Indigo velvet blazer with gold star buttons', pairVi: 'Áo blazer nhung xanh thẫm đính cúc sao vàng' },
  { itemEn: 'Monochromatic Layering', itemVi: 'Phối lớp đơn sắc Monochrome', featureEn: 'Combining light, mid, and dark tints of one hue with varied fabric textures', featureVi: 'Kết hợp nhiều sắc độ sáng-trung-tối của cùng một tông màu kèm đa dạng chất liệu', eraEn: 'Modern minimalist runway direction', eraVi: 'Trường phái tối giản hiện đại trên sàn diễn', pairEn: 'Mixing matte wool, glossy satin, and structured leather in one hue', pairVi: 'Phối dạ lì, lụa bóng và da đứng phom trên cùng một gam màu' },
  { itemEn: 'Analogous Sage & Cream', itemVi: 'Bảng màu tương đồng Xanh Xô Thơm & Kem Ấm', featureEn: 'Neighboring gentle tones on the color wheel creating calm visual harmony', featureVi: 'Các gam màu liền kề trên bánh xe màu tạo cảm giác dịu mắt, thư thái', eraEn: 'Cottagecore & Indie Café aesthetic', eraVi: 'Thẩm mỹ Cottagecore & tiệm cà phê Indie', pairEn: 'Daisy knit cardigan over an ivory cotton tee', pairVi: 'Áo cardigan xanh lá nhạt khoác ngoài áo thun kem' },
  { itemEn: 'Nón Lá Conical Hat', itemVi: 'Nón lá truyền thống Việt Nam', featureEn: 'Hand-stitched palm leaves over concentric bamboo rings shedding both sun and rain', featureVi: 'Lá cọ/lá nón khâu tay tỉ mỉ trên khung vành tre đồng tâm che nắng mưa', eraEn: 'Centuries-old Vietnamese heritage craft', eraVi: 'Nghề thủ công truyền thống hàng trăm năm của Việt Nam', pairEn: 'Graceful Áo Dài or bold futuristic cyber fusion', pairVi: 'Tà Áo Dài truyền thống hoặc biến tấu Cyber phá cách' },
  { itemEn: 'Trench Coat Storm Flap', itemVi: 'Áo khoác Trench Coat có đáp ngực cản mưa', featureEn: 'Double-breasted gabardine coat with shoulder gun-flap shedding rainwater away', featureVi: 'Áo khoác vải gabardine hai hàng cúc có miếng đáp vai giúp trượt nước mưa', eraEn: 'Burberry & Aquascutum early-20th-century tailoring', eraVi: 'Kỹ thuật may đo đầu thế kỷ 20 của Anh Quốc', pairEn: 'Cinched waist belt over crisp trousers', pairVi: 'Đai thắt eo gọn lịch lãm trên phố mưa' },
  { itemEn: 'Platform Chunky Sole', itemVi: 'Đế giày bánh mì Chunky Platform', featureEn: 'Thick sculpted midsole adding height and bold street-level silhouette weight', featureVi: 'Phần đế đúc dày tôn chiều cao và tạo điểm nhấn khỏe khoắn cho đôi chân', eraEn: '1990s club kids & Harajuku/Hiphop street style', eraVi: 'Thời trang đường phố thập niên 1990 & Harajuku', pairEn: 'Wide-leg cargo pants or pleated Y2K mini skirts', pairVi: 'Quần ống rộng túi hộp hoặc chân váy ngắn Y2K' },
];

// 4. POP CULTURE, MUSIC, CINEMA & ESPORTS (28 verified entries)
const POP_ENTRIES: Array<{
  titleEn: string;
  titleVi: string;
  domainEn: string;
  domainVi: string;
  signatureEn: string;
  signatureVi: string;
  milestoneEn: string;
  milestoneVi: string;
}> = [
  { titleEn: 'The Met Gala', titleVi: 'Đêm hội thời trang Met Gala', domainEn: 'Annual Couture Charity Benefit in NYC', domainVi: 'Dạ tiệc gây quỹ Viện Trang phục tại New York', signatureEn: 'Traditionally held on the first Monday in May with a strict theme', signatureVi: 'Tổ chức vào thứ Hai đầu tiên của tháng Năm với chủ đề riêng biệt', milestoneEn: 'Famous museum staircase red-carpet entrances', milestoneVi: 'Thảm đỏ bậc thang Bảo tàng Nghệ thuật Metropolitan' },
  { titleEn: 'Studio Ghibli', titleVi: 'Hãng hoạt hình Studio Ghibli', domainEn: 'Hand-drawn Japanese Feature Animation', domainVi: 'Điện ảnh hoạt hình vẽ tay Nhật Bản', signatureEn: 'Co-founded in 1985 in Tokyo by Hayao Miyazaki & Isao Takahata', signatureVi: 'Đồng sáng lập năm 1985 tại Tokyo bởi Hayao Miyazaki & Isao Takahata', milestoneEn: 'Spirited Away won the Academy Award for Best Animated Feature', milestoneVi: 'Vùng Đất Linh Hồn giành giải Oscar Phim hoạt hình xuất sắc nhất' },
  { titleEn: '33⅓ RPM Vinyl LP', titleVi: 'Đĩa than Vinyl 33⅓ vòng/phút', domainEn: 'Analog Music Recording Format', domainVi: 'Định dạng âm thanh analog cổ điển', signatureEn: 'A diamond stylus traces microscopic spiral grooves on PVC discs', signatureVi: 'Kim đọc mũi kim cương lướt trên rãnh xoắn siêu nhỏ của đĩa', milestoneEn: 'Introduced by Columbia Records in 1948 for full albums', milestoneVi: 'Ra mắt năm 1948 mở ra kỷ nguyên nghe trọn album dài' },
  { titleEn: 'Roland TR-808', titleVi: 'Trống điện tử Roland TR-808', domainEn: 'Electronic Music & Hip-Hop Production', domainVi: 'Sản xuất nhạc Hip-Hop & Điện tử', signatureEn: 'Booming analog sub-bass kick drum & crisp cowbell circuits', signatureVi: 'Tiếng trống trầm 808 vang sâu đặc trưng định hình nhạc Hip-Hop', milestoneEn: 'Released in 1980 and became the heartbeat of modern streetwear beats', milestoneVi: 'Ra đời năm 1980 và trở thành nhịp đập của nhạc rap hiện đại' },
  { titleEn: 'Cannes Palme d’Or', titleVi: 'Giải Cành Cọ Vàng LHP Cannes', domainEn: 'International Cinema Prestige', domainVi: 'Giải thưởng cao quý nhất Liên hoan phim Cannes', signatureEn: '18-karat gold palm leaf resting on an emerald-cut crystal cushion', signatureVi: 'Nhành cọ vàng 18 karat đặt trên đế pha lê vát ngọc lục bảo', milestoneEn: 'First introduced at the Cannes Film Festival in 1955', milestoneVi: 'Chính thức trao tặng tại Pháp từ năm 1955' },
  { titleEn: '16-Bit Pixel Art Era', titleVi: 'Kỷ nguyên đồ họa Pixel 16-Bit', domainEn: 'Classic Console & Indie Game Aesthetics', domainVi: 'Mỹ thuật game console cổ điển & Indie', signatureEn: 'Layered parallax tilemaps, expressive sprite sheets & vibrant palettes', signatureVi: 'Phông nền cuộn thị sai nhiều lớp và hoạt ảnh sprite giàu biểu cảm', milestoneEn: 'Inspired modern hits like Stardew Valley, Eastward, and Balatro', milestoneVi: 'Truyền cảm hứng cho Stardew Valley, Eastward và Balatro' },
  { titleEn: 'League of Legends Worlds', titleVi: 'Chung kết Thế giới Liên Minh Huyền Thoại', domainEn: 'Global Esports Championship', domainVi: 'Giải vô địch Thể thao điện tử toàn cầu', signatureEn: 'Champions lift the 44-pound Summoner’s Cup crafted with Tiffany & Co.', signatureVi: 'Nhà vô địch nâng cao chiếc Cúp Summoner chế tác cùng Tiffany & Co.', milestoneEn: 'T1 and Faker set a historic dynasty of multiple world titles', milestoneVi: 'Đội tuyển T1 và Faker lập kỷ lục vô tiền khoáng hậu về số chức vô địch' },
  { titleEn: 'Voguing Ballroom Dance', titleVi: 'Vũ đạo Voguing', domainEn: 'Harlem Ballroom & Runway Performance', domainVi: 'Văn hóa sàn diễn Ballroom tại Harlem', signatureEn: 'Angular model-pose hand movements inspired by fashion magazine pages', signatureVi: 'Động tác tay tạo góc sắc nét mô phỏng dáng chụp bìa tạp chí thời trang', milestoneEn: 'Went global in 1990 through underground dancers and pop anthems', milestoneVi: 'Bùng nổ toàn cầu năm 1990 đưa ngôn ngữ tạo dáng lên sân khấu lớn' },
  { titleEn: 'K-Pop Lightstick Ocean', titleVi: 'Biển gậy phát sáng Lightstick K-Pop', domainEn: 'Concert Arena Fan Culture', domainVi: 'Văn hóa cổ vũ hòa nhạc thần tượng', signatureEn: 'Bluetooth-synced custom handheld lanterns changing color to the beat', signatureVi: 'Đèn cầm tay thiết kế riêng đồng bộ màu sắc qua Bluetooth theo nhịp nhạc', milestoneEn: 'Pioneered custom sculpted artist lightsticks in the mid-2000s', milestoneVi: 'Biến khán đài hàng vạn người thành biển ánh sáng nghệ thuật' },
  { titleEn: 'Synthwave Aesthetic', titleVi: 'Trào lưu nhạc & thị giác Synthwave', domainEn: 'Retro-Futuristic Electronic Subculture', domainVi: 'Tiểu văn hóa điện tử hoài cổ vị lai', signatureEn: 'Neon magenta-cyan sunset grids, chrome typography & analog synths', signatureVi: 'Lưới neon hồng-lam hoàng hôn, chữ mạ crôm và đàn synthesizer thập niên 80', milestoneEn: 'Bridges 1980s arcade nostalgia with cyberpunk fashion', milestoneVi: 'Kết nối ký ức điện tử thùng thập niên 80 với thời trang Cyberpunk' },
  { titleEn: 'Lo-Fi Beats to Study To', titleVi: 'Nhạc Lo-Fi Hip-Hop thư giãn', domainEn: '24/7 Internet Radio & Cozy Culture', domainVi: 'Đài phát nhạc trực tuyến & văn hóa tập trung', signatureEn: 'Warm vinyl crackle, mellow jazz chords, and looping anime desk scenes', signatureVi: 'Tiếng nổ đĩa than ấm áp, hợp âm jazz dịu nhẹ và cảnh góc bàn học mưa rơi', milestoneEn: 'Became a global digital café soundtrack for millions of students', milestoneVi: 'Trở thành âm thanh nền quen thuộc của hàng triệu người học tập và sáng tạo' },
  { titleEn: 'Comedian (Duct-Taped Banana)', titleVi: 'Tác phẩm Chuối Dán Băng Keo (Comedian)', domainEn: 'Viral Contemporary Art Provocation', domainVi: 'Tác phẩm nghệ thuật đương đại gây sốt toàn cầu', signatureEn: 'A fresh yellow banana taped to a gallery wall by Maurizio Cattelan', signatureVi: 'Quả chuối tươi dán băng keo xám lên tường triển lãm của Maurizio Cattelan', milestoneEn: 'Debuted at Art Basel Miami Beach in 2019 sparking worldwide memes', milestoneVi: 'Ra mắt tại Art Basel Miami năm 2019 và trở thành biểu tượng meme nghệ thuật' },
  { titleEn: 'Breakdancing (Breaking)', titleVi: 'Vũ đạo đường phố Breaking', domainEn: 'Bronx Hip-Hop Pillar & Olympic Sport', domainVi: 'Một trong bốn trụ cột văn hóa Hip-Hop từ Bronx', signatureEn: 'Toprock footwork, downrock freezes, and athletic headspins on cardboard/floors', signatureVi: 'Kết hợp bước nhảy toprock, xoay người power moves và đóng băng tư thế freeze', milestoneEn: 'Made its official Olympic debut at Paris 2024', milestoneVi: 'Chính thức ra mắt tại Thế vận hội Olympic Paris 2024' },
  { titleEn: 'IMAX 70mm Film', titleVi: 'Phim nhựa khổ lớn IMAX 70mm', domainEn: 'Large-Format Theatrical Projection', domainVi: 'Công nghệ chiếu phim khổ cực đại', signatureEn: 'Runs 15-perforation 70mm film horizontally for towering 1.43:1 clarity', signatureVi: 'Chạy dải phim 70mm nằm ngang 15 lỗ kéo cho khung hình cao choáng ngợp 1.43:1', milestoneEn: 'Delivers up to ~18K equivalent analog resolution on giant screens', milestoneVi: 'Đạt độ chi tiết tương đương ~18K trên màn bạc khổng lồ' },
  { titleEn: 'Grammy Golden Gramophone', titleVi: 'Tượng máy hát vàng Grammy', domainEn: 'Recording Academy Music Honors', domainVi: 'Giải thưởng âm nhạc Viện Thu âm', signatureEn: 'Hand-cast gilded gramophone trophy crafted in Colorado out of "grammium" alloy', signatureVi: 'Cúp hình máy đĩa quay cổ đúc thủ công mạ vàng sáng bóng', milestoneEn: 'First ceremony took place in May 1959 honoring 1958 recordings', milestoneVi: 'Lễ trao giải đầu tiên tổ chức vào tháng 5 năm 1959' },
  { titleEn: 'Stop-Motion Puppetry', titleVi: 'Hoạt hình tĩnh vật Stop-Motion', domainEn: 'Tactile Frame-by-Frame Filmmaking', domainVi: 'Nghệ thuật làm phim chụp từng khung hình thật', signatureEn: 'Physical miniature puppets & real stitched tiny garments posed 24 times per second', signatureVi: 'Mô hình thật mặc quần áo khâu siêu nhỏ được chỉnh dáng từng milimet mỗi khung hình', milestoneEn: 'Used in masterpieces like Coraline, Kubo, and Fantastic Mr. Fox', milestoneVi: 'Tạo nên những tuyệt tác như Coraline, Kubo và Fantastic Mr. Fox' },
  { titleEn: 'Boba & Neon Night Markets', titleVi: 'Văn hóa Chợ đêm Á Đông', domainEn: 'Urban Culinary & Streetwear Hub', domainVi: 'Không gian ẩm thực và thời trang dạo phố đêm', signatureEn: 'Lantern-lit pedestrian alleys mixing sizzling street snacks with indie boutiques', signatureVi: 'Phố đi bộ rực ánh đèn kết hợp ẩm thực vỉa hè và các sạp đồ thiết kế độc lập', milestoneEn: 'Inspired countless night-walk fashion lookbooks across Asia', milestoneVi: 'Nguồn cảm hứng bất tận cho các bộ ảnh street style châu Á' },
  { titleEn: 'Polaroid Instant Film', titleVi: 'Máy ảnh lấy liền Polaroid', domainEn: 'Analog Instant Street Photography', domainVi: 'Nhiếp ảnh in ảnh tức thì cổ điển', signatureEn: 'Self-developing chemical dye pack framed inside an iconic white square border', signatureVi: 'Tấm ảnh tự hiện màu hóa học trong khung viền trắng vuông kinh điển', milestoneEn: 'Used backstage at runway castings for decades before digital cameras', milestoneVi: 'Công cụ lưu hồ sơ người mẫu hậu trường suốt nhiều thập kỷ trước thời kỹ thuật số' },
  { titleEn: 'Chiptune Music', titleVi: 'Nhạc điện tử Chiptune 8-bit', domainEn: 'Retro Sound-Chip Composition', domainVi: 'Âm nhạc tổng hợp từ chip âm thanh cổ điển', signatureEn: 'Square, triangle, and pulse waves sculpted on vintage game hardware', signatureVi: 'Sóng vuông và sóng tam giác tạo giai điệu bắt tai trên phần cứng máy chơi game cổ', milestoneEn: 'Proved tiny memory limits breed unforgettable melodies', milestoneVi: 'Chứng minh giới hạn bộ nhớ nhỏ bé lại khai sinh những giai điệu bất hủ' },
  { titleEn: 'Broadway Tony Awards', titleVi: 'Giải thưởng sân khấu nhạc kịch Tony', domainEn: 'Live Musical & Theatrical Excellence', domainVi: 'Giải thưởng danh giá nhất sân khấu kịch Broadway', signatureEn: 'Spinning silver medallion displaying the masks of comedy and tragedy', signatureVi: 'Huy chương bạc xoay tròn khắc biểu tượng mặt nạ bi - hài kịch cổ điển', milestoneEn: 'Honors costume design alongside acting, choreography, and scores', milestoneVi: 'Vinh danh thiết kế phục trang sân khấu song hành cùng diễn xuất và âm nhạc' },
];

// 5. CULTURE, CAPITALS, LANDMARKS & HERITAGE (36 verified entries)
const CULTURE_ENTRIES: Array<{
  countryEn: string;
  countryVi: string;
  capitalEn: string;
  capitalVi: string;
  landmarkEn: string;
  landmarkVi: string;
  heritageEn: string;
  heritageVi: string;
}> = [
  { countryEn: 'Vietnam', countryVi: 'Việt Nam', capitalEn: 'Hanoi', capitalVi: 'Hà Nội', landmarkEn: 'Hạ Long Bay limestone karsts', landmarkVi: 'Vịnh Hạ Long', heritageEn: 'Áo Dài silk tunic & Huế Royal Court Music (Nhã nhạc)', heritageVi: 'Tà Áo Dài lụa & Nhã nhạc cung đình Huế' },
  { countryEn: 'Japan', countryVi: 'Nhật Bản', capitalEn: 'Tokyo', capitalVi: 'Tokyo', landmarkEn: 'Fushimi Inari vermilion torii gates', landmarkVi: 'Cổng torii đỏ Fushimi Inari (Kyoto)', heritageEn: 'Nishijin brocade Kimono weaving & tea ceremony', heritageVi: 'Nghệ thuật dệt gấm Kimono Nishijin & Trà đạo' },
  { countryEn: 'France', countryVi: 'Pháp', capitalEn: 'Paris', capitalVi: 'Paris', landmarkEn: 'The Louvre Glass Pyramid & Eiffel Tower', landmarkVi: 'Bảo tàng Louvre & Tháp Eiffel', heritageEn: 'Chambre Syndicale Haute Couture & lace craftsmanship', heritageVi: 'Nghệ thuật may đo Haute Couture & ren thủ công' },
  { countryEn: 'Italy', countryVi: 'Ý', capitalEn: 'Rome', capitalVi: 'Rome', landmarkEn: 'The Colosseum & Florence Duomo', landmarkVi: 'Đấu trường La Mã & Nhà thờ chính tòa Florence', heritageEn: 'Florentine leathercraft & Milanese tailoring', heritageVi: 'Chế tác đồ da Florence & may đo vest Milan' },
  { countryEn: 'Egypt', countryVi: 'Ai Cập', capitalEn: 'Cairo', capitalVi: 'Cairo', landmarkEn: 'Great Pyramids of Giza', landmarkVi: 'Quần thể Kim tự tháp Giza', heritageEn: 'Long-staple Nile cotton & pleated linen drapery', heritageVi: 'Bông sợi dài sông Nile & vải lanh xếp nếp cổ đại' },
  { countryEn: 'Peru', countryVi: 'Peru', capitalEn: 'Lima', capitalVi: 'Lima', landmarkEn: 'Machu Picchu Andean citadel', landmarkVi: 'Thành cổ Machu Picchu trên dãy Andes', heritageEn: 'Andean alpaca & ultra-rare golden vicuña wool weaving', heritageVi: 'Dệt len lạc đà Alpaca & sợi lông Vicuña quý hiếm' },
  { countryEn: 'South Korea', countryVi: 'Hàn Quốc', capitalEn: 'Seoul', capitalVi: 'Seoul', landmarkEn: 'Gyeongbokgung Royal Palace', landmarkVi: 'Cung điện Gyeongbokgung', heritageEn: 'Graceful high-waisted Hanbok & natural ramie fabric (Mosi)', heritageVi: 'Trang phục Hanbok duyên dáng & vải gai Mosi truyền thống' },
  { countryEn: 'Greece', countryVi: 'Hy Lạp', capitalEn: 'Athens', capitalVi: 'Athens', landmarkEn: 'The Parthenon atop the Acropolis', landmarkVi: 'Đền Parthenon trên đồi Acropolis', heritageEn: 'Draped chiton pleats & classical Olympic olive wreaths', heritageVi: 'Nghệ thuật xếp nếp y phục Chiton & vòng nguyệt quế cổ đại' },
  { countryEn: 'India', countryVi: 'Ấn Độ', capitalEn: 'New Delhi', capitalVi: 'New Delhi', landmarkEn: 'The white marble Taj Mahal in Agra', landmarkVi: 'Đền cẩm thạch trắng Taj Mahal (Agra)', heritageEn: 'Gold-brocade Banarasi silk Sari & indigo block printing', heritageVi: 'Lụa Sari dệt kim tuyến Banarasi & in mộc chàm thủ công' },
  { countryEn: 'Morocco', countryVi: 'Ma-rốc', capitalEn: 'Rabat', capitalVi: 'Rabat', landmarkEn: 'Chefchaouen blue alleys & Fez Medina', landmarkVi: 'Phố xanh Chefchaouen & Phố cổ Fez', heritageEn: 'Zellige mosaic tilework & hand-dyed leather babouche slippers', heritageVi: 'Gạch khảm Zellige & giày da thủ công Babouche' },
  { countryEn: 'United Kingdom', countryVi: 'Vương quốc Anh', capitalEn: 'London', capitalVi: 'London', landmarkEn: 'Big Ben (Elizabeth Tower) & Tower Bridge', landmarkVi: 'Tháp đồng hồ Big Ben & Cầu Tháp Luân Đôn', heritageEn: 'Savile Row bespoke suit tailoring & Scottish tartan', heritageVi: 'Phố may đo vest Savile Row & họa tiết kẻ Tartan' },
  { countryEn: 'Spain', countryVi: 'Tây Ban Nha', capitalEn: 'Madrid', capitalVi: 'Madrid', landmarkEn: 'Antoni Gaudí’s Sagrada Família in Barcelona', landmarkVi: 'Vương cung thánh đường Sagrada Família (Barcelona)', heritageEn: 'Tiered ruffled Flamenco dresses & acoustic guitar lutherie', heritageVi: 'Váy bèo nhún vũ điệu Flamenco & chế tác đàn guitar gỗ' },
  { countryEn: 'Mexico', countryVi: 'Mexico', capitalEn: 'Mexico City', capitalVi: 'Thành phố Mexico', landmarkEn: 'Chichén Itzá Mayan step pyramid', landmarkVi: 'Kim tự tháp Maya Chichén Itzá', heritageEn: 'Vibrant embroidered Huipil textiles & Talavera pottery', heritageVi: 'Thêu hoa thổ cẩm Huipil rực rỡ & gốm màu Talavera' },
  { countryEn: 'Turkey', countryVi: 'Thổ Nhĩ Kỳ', capitalEn: 'Ankara', capitalVi: 'Ankara', landmarkEn: 'Hagia Sophia & Cappadocia fairy chimneys', landmarkVi: 'Thánh đường Hagia Sophia & Thung lũng Cappadocia', heritageEn: 'Iznik cobalt-blue ceramics & hand-knotted Anatolian carpets', heritageVi: 'Gốm men lam Iznik & thảm dệt nút tay Anatolia' },
  { countryEn: 'Brazil', countryVi: 'Brazil', capitalEn: 'Brasília', capitalVi: 'Brasília', landmarkEn: 'Christ the Redeemer overlooking Rio', landmarkVi: 'Tượng Chúa Cứu Thế tại Rio de Janeiro', heritageEn: 'Feathered Rio Carnival samba regalia & bossa nova jazz', heritageVi: 'Lễ phục lông vũ lễ hội Carnival & âm nhạc Bossa Nova' },
  { countryEn: 'Netherlands', countryVi: 'Hà Lan', capitalEn: 'Amsterdam', capitalVi: 'Amsterdam', landmarkEn: 'Kinderdijk windmills & Amsterdam canal rings', landmarkVi: 'Cối xay gió Kinderdijk & Kênh đào Amsterdam', heritageEn: 'Delftware blue-and-white porcelain & Golden Age oil painting', heritageVi: 'Gốm sứ xanh trắng Delftware & hội họa sơn dầu thời Hoàng kim' },
  { countryEn: 'Thailand', countryVi: 'Thái Lan', capitalEn: 'Bangkok', capitalVi: 'Bangkok', landmarkEn: 'Wat Arun (Temple of Dawn) on the Chao Phraya', landmarkVi: 'Chùa Bình Minh Wat Arun bên sông Chao Phraya', heritageEn: 'Shimmering Mudmee ikat Thai silk & gilded crown dance', heritageVi: 'Lụa tơ tằm nhuộm ikat Mudmee & múa cổ điển Thái' },
  { countryEn: 'Austria', countryVi: 'Áo', capitalEn: 'Vienna', capitalVi: 'Vienna', landmarkEn: 'Schönbrunn Palace & Vienna State Opera', landmarkVi: 'Cung điện Schönbrunn & Nhà hát Opera Vienna', heritageEn: 'Viennese waltz ballroom culture & Gustav Klimt gold-leaf art', heritageVi: 'Văn hóa khiêu vũ Waltz & tranh dát vàng Gustav Klimt' },
  { countryEn: 'Norway', countryVi: 'Na Uy', capitalEn: 'Oslo', capitalVi: 'Oslo', landmarkEn: 'Geirangerfjord cliffs & Tromsø Aurora skies', landmarkVi: 'Vịnh hẹp Geirangerfjord & Bầu trời cực quang Tromsø', heritageEn: 'Eight-petal Selburose snowflake wool knitting & silver Bunad', heritageVi: 'Đan len họa tiết hoa tuyết tám cánh Selburose & lễ phục Bunad' },
  { countryEn: 'Portugal', countryVi: 'Bồ Đào Nha', capitalEn: 'Lisbon', capitalVi: 'Lisbon', landmarkEn: 'Belém Tower & yellow Lisbon hillside trams', landmarkVi: 'Tháp Belém & Tàu điện vàng leo dốc Lisbon', heritageEn: 'Painted tin-glazed Azulejo tiles & soulful Fado music', heritageVi: 'Nghệ thuật gạch men lam Azulejo & nhạc Fado sâu lắng' },
  { countryEn: 'Indonesia', countryVi: 'Indonesia', capitalEn: 'Jakarta', capitalVi: 'Jakarta', landmarkEn: 'Borobudur temple & Bali terraced rice fields', landmarkVi: 'Quần thể đền Borobudur & Ruộng bậc thang Bali', heritageEn: 'Wax-resist dyed Batik cloth (UNESCO heritage) & Gamelan ensembles', heritageVi: 'Nghệ thuật vẽ sáp nhuộm vải Batik & dàn nhạc Gamelan' },
  { countryEn: 'Czech Republic', countryVi: 'Cộng hòa Séc', capitalEn: 'Prague', capitalVi: 'Praha', landmarkEn: 'Charles Bridge & Prague Astronomical Clock', landmarkVi: 'Cầu Tình Charles & Đồng hồ Thiên văn Praha', heritageEn: 'Precision cut Bohemian crystal glassmaking', heritageVi: 'Nghệ thuật chế tác pha lê Tiệp Khắc (Bohemia) trứ danh' },
  { countryEn: 'Scotland (UK)', countryVi: 'Xứ Scotland', capitalEn: 'Edinburgh', capitalVi: 'Edinburgh', landmarkEn: 'Edinburgh Castle atop Castle Rock', landmarkVi: 'Lâu đài cổ Edinburgh trên đỉnh núi đá', heritageEn: 'Clan-specific woven wool Tartan kilts & Harris Tweed', heritageVi: 'Vải kẻ ô Tartan truyền thống theo gia tộc & dạ Harris Tweed' },
  { countryEn: 'Switzerland', countryVi: 'Thụy Sĩ', capitalEn: 'Bern', capitalVi: 'Bern', landmarkEn: 'The Matterhorn peak & Chapel Bridge in Lucerne', landmarkVi: 'Đỉnh núi Matterhorn & Cầu gỗ Chapel (Lucerne)', heritageEn: 'Mechanical horology watchmaking & St. Gallen fine embroidery', heritageVi: 'Chế tác đồng hồ cơ chính xác & nghệ thuật thêu ren St. Gallen' },
];

// 6. ANIMALS & NATURAL FIBERS (24 verified entries)
const ANIMAL_ENTRIES: Array<{
  animalEn: string;
  animalVi: string;
  traitEn: string;
  traitVi: string;
  habitatEn: string;
  habitatVi: string;
  superEn: string;
  superVi: string;
}> = [
  { animalEn: 'Octopus', animalVi: 'Bạch tuộc', traitEn: 'Pumps copper-rich blue blood using three separate hearts', traitVi: 'Có ba quả tim bơm dòng máu màu xanh dương giàu đồng', habitatEn: 'Coral reefs & deep ocean floors', habitatVi: 'Rạn san hô và đáy đại dương', superEn: 'Camouflages skin texture and color in milliseconds', superVi: 'Đổi màu và vân da ngụy trang chỉ trong chớp mắt' },
  { animalEn: 'Mantis Shrimp', animalVi: 'Tôm tít (Tôm bọ ngựa)', traitEn: 'Sees polarized light with up to 16 types of color photoreceptors', traitVi: 'Sở hữu tới 16 loại tế bào cảm thụ màu sắc và ánh sáng phân cực', habitatEn: 'Tropical Indo-Pacific shallows', habitatVi: 'Vùng biển nhiệt đới Ấn Độ - Thái Bình Dương', superEn: 'Strikes prey so fast it sparks underwater cavitation bubbles', superVi: 'Tung cú đấm nhanh tới mức tạo bong bóng xung kích dưới nước' },
  { animalEn: 'Peregrine Falcon', animalVi: 'Cắt lớn Peregrine', traitEn: 'Reaches diving speeds exceeding 320 km/h (200 mph)', traitVi: 'Đạt tốc độ lao xuống săn mồi trên 320 km/giờ', habitatEn: 'High cliff ledges & city skyscraper towers', habitatVi: 'Vách đá cao và nóc các tòa nhà chọc trời', superEn: 'Fastest recorded animal in the entire animal kingdom', superVi: 'Sinh vật có tốc độ di chuyển nhanh nhất hành tinh' },
  { animalEn: 'Tardigrade (Water Bear)', animalVi: 'Gấu nước Tardigrade', traitEn: 'Enters dry cryptobiosis to survive outer-space vacuum and freezing cold', traitVi: 'Ngủ đông khô hạn (cryptobiosis) sống sót cả trong chân không vũ trụ', habitatEn: 'Damp moss cushions worldwide', habitatVi: 'Các thảm rêu ẩm khắp thế giới', superEn: 'Microscopic eight-legged survivor under 1 millimeter long', superVi: 'Sinh vật tám chân siêu nhỏ dài chưa tới 1 milimet' },
  { animalEn: 'Axolotl', animalVi: 'Kỳ nhông nước Axolotl', traitEn: 'Regenerates entire lost limbs, spinal tissue, and heart muscle scar-free', traitVi: 'Tái tạo hoàn hảo chi bị đứt, tủy sống và mô tim không để lại sẹo', habitatEn: 'Freshwater canals of Xochimilco, Mexico', habitatVi: 'Hệ thống hồ nước ngọt Xochimilco, Mexico', superEn: 'Keeps its feathery external gill crown into adulthood', superVi: 'Giữ nguyên chùm mang ngoài xòe như vương miện suốt đời' },
  { animalEn: 'Barn Owl', animalVi: 'Cú lợn lưng xám', traitEn: 'Serrated velvet-fringed wing feathers silence flight turbulence completely', traitVi: 'Rìa lông cánh răng cưa mịn như nhung triệt tiêu hoàn toàn tiếng gió khi bay', habitatEn: 'Open meadows & quiet countryside barns', habitatVi: 'Đồng cỏ thoáng và mái chuồng trại yên tĩnh', superEn: 'Asymmetrical ear openings pinpoint rustling prey in total darkness', superVi: 'Đôi tai lệch cao-thấp định vị chính xác âm thanh trong bóng tối' },
  { animalEn: 'Vicuña', animalVi: 'Lạc đà núi Vicuña', traitEn: 'Produces the finest, lightest luxury animal wool fiber (~12 microns thin)', traitVi: 'Cho sợi lông tơ tự nhiên mảnh và đắt giá bậc nhất thế giới (~12 micron)', habitatEn: 'High Andean plains above 3,500 meters', habitatVi: 'Cao nguyên dãy Andes cao trên 3.500 mét', superEn: 'Shorn gently only once every two to three years in the wild', superVi: 'Chỉ được thu hoạch lông nhẹ nhàng mỗi 2–3 năm một lần' },
  { animalEn: 'Indian Peacock', animalVi: 'Chim công Ấn Độ', traitEn: 'Microscopic crystal lattices in tail barbules refract iridescent blues and greens', traitVi: 'Cấu trúc tinh thể siêu vi trên lông đuôi khúc xạ ánh xanh ngọc óng ánh', habitatEn: 'South Asian deciduous forests', habitatVi: 'Rừng thưa vùng Nam Á', superEn: 'Color comes from structural physics rather than blue pigment!', superVi: 'Màu xanh rực rỡ là hiệu ứng quang học chứ không phải sắc tố màu!' },
  { animalEn: 'Sea Otter', animalVi: 'Rái cá biển', traitEn: 'Boasts the densest fur on Earth (~150,000 hairs per square centimeter)', traitVi: 'Sở hữu bộ lông dày nhất thế giới động vật (~150.000 sợi/cm²)', habitatEn: 'Pacific coastal kelp forests', habitatVi: 'Rừng tảo bẹ ven bờ Thái Bình Dương', superEn: 'Tucks a favorite rock tool inside a natural underarm skin pocket', superVi: 'Giữ viên đá đập vỏ sò yêu thích trong chiếc túi da dưới nách' },
  { animalEn: 'Arctic Fox', animalVi: 'Cáo Bắc Cực', traitEn: 'Molts seasonally from smoky brown summer fur to pure snow-white winter coat', traitVi: 'Thay màu lông theo mùa từ nâu xám mùa hè sang trắng muốt mùa đông', habitatEn: 'Circumpolar Arctic tundra', habitatVi: 'Đồng rêu băng giá vùng Bắc Cực', superEn: 'Furry paw pads act like insulated snowshoes at -50°C', superVi: 'Đệm chân phủ kín lông dày như đôi ủng tuyết chịu lạnh -50°C' },
  { animalEn: 'Mulberry Silkworm', animalVi: 'Tằm ăn lá dâu', traitEn: 'Spins a single unbroken silk filament up to 900 meters long for its cocoon', traitVi: 'Nhả một sợi tơ liền mạch dài tới 900 mét để dệt thành một chiếc kén', habitatEn: 'Cultivated white mulberry groves', habitatVi: 'Các vùng trồng dâu nuôi tằm truyền thống', superEn: 'Foundation of five thousand years of luxury silk weaving', superVi: 'Nền tảng của hơn năm thiên niên kỷ nghệ thuật dệt lụa' },
  { animalEn: 'Chameleon', animalVi: 'Tắc kè hoa', traitEn: 'Tunes spacing between dermal guanine nanocrystals to shift reflected wavelengths', traitVi: 'Co giãn khoảng cách tinh thể nano dưới da để đổi bước sóng ánh sáng phản xạ', habitatEn: 'Madagascar & tropical tree canopies', habitatVi: 'Tán rừng nhiệt đới và đảo Madagascar', superEn: 'Eyes swivel independently across a 360-degree visual field', superVi: 'Hai mắt xoay độc lập quan sát toàn cảnh 360 độ' },
  { animalEn: 'Emperor Penguin', animalVi: 'Chim cánh cụt Hoàng đế', traitEn: 'Fathers balance the single egg on their feet under a warm brood pouch through winter', traitVi: 'Chim bố ấp trứng trên mu bàn chân dưới lớp da bụng suốt mùa đông Nam Cực', habitatEn: 'Antarctic sea-ice shelves', habitatVi: 'Thềm băng ven biển châu Nam Cực', superEn: 'Dives deeper than 500 meters on a single breath', superVi: 'Lặn sâu hơn 500 mét dưới biển băng chỉ với một hơi thở' },
  { animalEn: 'Monarch Butterfly', animalVi: 'Bướm chúa Monarch', traitEn: 'Completes a multi-generation 4,000-km migration from Canada to central Mexico', traitVi: 'Thực hiện hành trình di cư 4.000 km qua nhiều thế hệ từ Bắc Mỹ tới Mexico', habitatEn: 'Milkweed meadows & high oyamel fir forests', habitatVi: 'Đồng hoa bông tai và rừng linh sam trên núi cao', superEn: 'Navigates using a time-compensated sun compass in its antennae', superVi: 'Định hướng đường bay nhờ la bàn mặt trời tích hợp ở râu' },
  { animalEn: 'Hummingbird', animalVi: 'Chim ruồi', traitEn: 'Figure-eight wingbeats at 50+ strokes per second let it hover and fly backwards', traitVi: 'Đập cánh hình số 8 hơn 50 lần/giây giúp bay lơ lửng và bay lùi duy nhất trong loài chim', habitatEn: 'Flowering gardens of the Americas', habitatVi: 'Các khu vườn hoa mật khắp châu Mỹ', superEn: 'Gorget throat feathers flash neon ruby or emerald at exact angles', superVi: 'Lông cổ họng ánh lên sắc hồng ngọc hoặc lục bảo rực rỡ theo góc nắng' },
  { animalEn: 'Platypus', animalVi: 'Thú mỏ vịt', traitEn: 'Egg-laying mammal that detects underwater prey via electroreceptors in its bill', traitVi: 'Thú đẻ trứng dò tìm con mồi dưới nước bằng cảm biến điện trường trên chiếc mỏ', habitatEn: 'Eastern Australian rivers & creeks', habitatVi: 'Sông suối miền Đông nước Úc', superEn: 'Its fur biofluoresces cyan-green under ultraviolet light!', superVi: 'Bộ lông phát huỳnh quang xanh lục lam dưới tia cực tím UV!' },
  { animalEn: 'Merino Sheep', animalVi: 'Cừu lông mịn Merino', traitEn: 'Grows breathable crimped wool fibers that regulate body warmth without itchiness', traitVi: 'Cho sợi len xoăn mảnh thoáng khí, điều hòa thân nhiệt êm ái không gây ngứa', habitatEn: 'Iberian origins & New Zealand/Australian highlands', habitatVi: 'Nguồn gốc Tây Ban Nha & thảo nguyên Úc, New Zealand', superEn: 'Absorbs up to 30% of its weight in moisture vapor while feeling dry', superVi: 'Hút tới 30% hơi ẩm mà bề mặt vải vẫn khô thoáng' },
  { animalEn: 'Snow Leopard', animalVi: 'Báo tuyết', traitEn: 'Uses its meter-long plush tail for cliff balance and as a warm nose muffler in blizzards', traitVi: 'Dùng chiếc đuôi xù dài cả mét giữ thăng bằng trên vách núi và quấn ấm mũi khi bão tuyết', habitatEn: 'Central Asian mountain crags up to 5,500m', habitatVi: 'Đỉnh núi đá Trung Á cao tới 5.500 mét', superEn: 'Leaps horizontal chasms up to 15 meters wide in a single bound', superVi: 'Tung mình nhảy qua khe vực rộng tới 15 mét chỉ trong một cú bật' },
  { animalEn: 'Cuttlefish', animalVi: 'Mực nang', traitEn: 'Possesses W-shaped pupils and mesmerizing rippling skin waves ("passing clouds")', traitVi: 'Có đồng tử hình chữ W độc đáo và tạo sóng màu chạy dọc thân thể', habitatEn: 'Temperate & tropical coastal seagrass beds', habitatVi: 'Thảm cỏ biển ven bờ ôn đới và nhiệt đới', superEn: 'Uses internal porous cuttlebone chambers to control buoyancy cleanly', superVi: 'Điều chỉnh lực nổi chính xác nhờ nang mai xốp bên trong cơ thể' },
  { animalEn: 'Honeybee', animalVi: 'Ong mật', traitEn: 'Performs a figure-eight "waggle dance" encoding exact direction and distance to flowers', traitVi: 'Nhảy điệu lắc bụng hình số 8 truyền tọa độ góc và khoảng cách chính xác tới nguồn hoa', habitatEn: 'Hexagonal beeswax hives & flowering orchards', habitatVi: 'Tổ sáp lục giác và các cánh đồng hoa', superEn: 'Hexagonal wax cells maximize storage volume using the minimum possible wax', superVi: 'Ô sáp hình lục giác tối đa hóa thể tích chứa với lượng sáp tiết kiệm nhất' },
];

// 7. SCIENCE ELEMENTS, CONSTANTS & BALATRO CSC/CSN MATH
const SCIENCE_FACTS: Array<{
  subjectEn: string;
  subjectVi: string;
  codeEn: string;
  codeVi: string;
  roleEn: string;
  roleVi: string;
  detailEn: string;
  detailVi: string;
}> = [
  { subjectEn: 'Neon (Atomic #10)', subjectVi: 'Khí hiếm Neon (Số hiệu 10)', codeEn: 'Ne', codeVi: 'Ne', roleEn: 'Glows brilliant reddish-orange inside high-voltage glass sign tubes', roleVi: 'Phát ánh sáng đỏ cam rực rỡ trong ống thủy tinh phóng điện biển hiệu', detailEn: 'Inert noble gas discovered in 1898 from liquefied air', detailVi: 'Khí trơ được tìm thấy năm 1898 từ không khí hóa lỏng' },
  { subjectEn: 'Gold (Atomic #79)', subjectVi: 'Vàng nguyên chất (Số hiệu 79)', codeEn: 'Au (from Latin Aurum)', codeVi: 'Au (từ tiếng Latin Aurum)', roleEn: 'Never tarnishes in air and stretches into leaf 0.1 microns thin', roleVi: 'Không bị xỉn oxy hóa ngoài không khí và dát mỏng tới 0,1 micron', detailEn: 'Used on astronaut helmet visors to reflect infrared solar heat', detailVi: 'Phủ mỏng trên kính mũ phi hành gia để phản xạ bức xạ nhiệt Mặt Trời' },
  { subjectEn: 'Titanium (Atomic #22)', subjectVi: 'Kim loại Titan (Số hiệu 22)', codeEn: 'Ti', codeVi: 'Ti', roleEn: 'Combines steel-grade strength with ~45% lighter weight & corrosion immunity', roleVi: 'Bền ngang thép nhưng nhẹ hơn ~45% và hoàn toàn chống ăn mòn', detailEn: 'Anodized oxide films create vivid rainbow eyewear frames without dye', detailVi: 'Lớp oxit điện phân tạo gọng kính ánh cầu vồng không cần thuốc nhuộm' },
  { subjectEn: 'Carbon Diamond & Graphene', subjectVi: 'Nguyên tố Carbon (Kim cương & Graphene)', codeEn: 'C (Atomic #6)', codeVi: 'C (Số hiệu 6)', roleEn: 'Forms both ultra-hard 3D tetrahedral diamond and 1-atom-thick conductive sheets', roleVi: 'Tạo thành cả kim cương siêu cứng lẫn màng dẫn điện Graphene dày 1 nguyên tử', detailEn: 'Backbone element of all organic fibers from cotton to silk', detailVi: 'Nguyên tố khung xương của mọi sợi hữu cơ từ bông tới lụa tơ tằm' },
  { subjectEn: 'Copper (Atomic #29)', subjectVi: 'Kim loại Đồng (Số hiệu 29)', codeEn: 'Cu (from Cuprum)', codeVi: 'Cu (từ Cuprum)', roleEn: 'Weathers outdoors into a protective mint-turquoise patina (like the Statue of Liberty)', roleVi: 'Oxy hóa ngoài trời tạo lớp gỉ xanh ngọc bảo vệ như Tượng Nữ thần Tự do', detailEn: 'Second-highest electrical conductivity among pure metals after silver', detailVi: 'Độ dẫn điện đứng thứ hai trong các kim loại nguyên chất, chỉ sau bạc' },
  { subjectEn: 'Silver (Atomic #47)', subjectVi: 'Kim loại Bạc (Số hiệu 47)', codeEn: 'Ag (from Argentum)', codeVi: 'Ag (từ Argentum)', roleEn: 'Highest electrical conductivity and highest visible-light reflectivity of any metal', roleVi: 'Kim loại dẫn điện tốt nhất và phản xạ ánh sáng làm gương sáng nhất', detailEn: 'Traditional backing metal of luxury boutique dressing mirrors', detailVi: 'Kim loại tráng gương truyền thống cho độ phản chiếu trung thực nhất' },
  { subjectEn: 'Silicon (Atomic #14)', subjectVi: 'Bán dẫn Silic (Số hiệu 14)', codeEn: 'Si', codeVi: 'Si', roleEn: 'Purified crystal wafers power modern microprocessors and solar cells', roleVi: 'Tinh thể bán dẫn chế tạo vi xử lý máy tính và pin năng lượng mặt trời', detailEn: 'Second most abundant element in Earth’s crust after oxygen', detailVi: 'Nguyên tố phổ biến thứ hai trong lớp vỏ Trái Đất sau oxy' },
  { subjectEn: 'Tungsten (Atomic #74)', subjectVi: 'Kim loại Vonfram (Số hiệu 74)', codeEn: 'W (from Wolfram)', codeVi: 'W (từ Wolfram)', roleEn: 'Holds the highest melting point of all pure metals (3,422°C)', roleVi: 'Có nhiệt độ nóng chảy cao nhất trong mọi kim loại nguyên chất (3.422°C)', detailEn: 'Used in classic incandescent stage spotlight filaments', detailVi: 'Dùng làm dây tóc bóng đèn sân khấu chịu nhiệt cực cao' },
  { subjectEn: 'Helium (Atomic #2)', subjectVi: 'Khí Heli (Số hiệu 2)', codeEn: 'He', codeVi: 'He', roleEn: 'Remains liquid even near absolute zero at normal atmospheric pressure', roleVi: 'Không đông đặc ở áp suất thường ngay cả khi sát độ không tuyệt đối', detailEn: 'First detected in the Sun’s yellow spectral lines in 1868 before Earth!', detailVi: 'Được phát hiện qua quang phổ Mặt Trời năm 1868 trước cả trên Trái Đất!' },
  { subjectEn: 'Rayleigh Scattering', subjectVi: 'Tán xạ ánh sáng Rayleigh', codeEn: 'λ⁻⁴ short-wavelength scatter', codeVi: 'Tán xạ mạnh bước sóng ngắn λ⁻⁴', roleEn: 'Explains why daytime skies look blue while low sunsets blaze crimson-gold', roleVi: 'Giải thích vì sao bầu trời ban ngày xanh biếc còn hoàng hôn lại rực đỏ cam', detailEn: 'Shorter blue wavelengths scatter ~5x more strongly than red light in air', detailVi: 'Ánh sáng xanh bước sóng ngắn tán xạ trong khí quyển mạnh gấp nhiều lần ánh đỏ' },
  { subjectEn: 'Speed of Light in Vacuum', subjectVi: 'Tốc độ ánh sáng trong chân không', codeEn: 'c ≈ 299,792 km/s', codeVi: 'c ≈ 299.792 km/giây', roleEn: 'Sunlight takes ~8 minutes 20 seconds to reach Earth across 150 million km', roleVi: 'Ánh nắng Mặt Trời mất khoảng 8 phút 20 giây để bay tới Trái Đất', detailEn: 'Exact universal constant defining the modern SI meter', detailVi: 'Hằng số vũ trụ chuẩn dùng để định nghĩa đơn vị mét quốc tế' },
  { subjectEn: 'Absolute Zero (0 Kelvin)', subjectVi: 'Độ không tuyệt đối (0 Kelvin)', codeEn: '-273.15°C', codeVi: '-273,15°C', roleEn: 'Theoretical lower limit where classical thermal atomic motion reaches minimum', roleVi: 'Giới hạn nhiệt độ thấp nhất nơi chuyển động nhiệt nguyên tử đạt cực tiểu', detailEn: 'Room temperature (20°C) equals 293.15 K on the Kelvin scale', detailVi: 'Nhiệt độ phòng 20°C tương ứng với 293,15 K trên thang Kelvin' },
  { subjectEn: 'Fibonacci Golden Spiral', subjectVi: 'Dãy số Fibonacci & Xoắn ốc Tỷ lệ Vàng', codeEn: '1, 1, 2, 3, 5, 8, 13, 21… (φ ≈ 1.618)', codeVi: '1, 1, 2, 3, 5, 8, 13, 21… (φ ≈ 1,618)', roleEn: 'Governs sunflower seed spirals, pinecone scales, and pleasing garment proportions', roleVi: 'Xuất hiện trong xoắn hạt hướng dương, quả thông và tỷ lệ cắt may hài hòa', detailEn: 'Consecutive ratios converge rapidly toward the Golden Ratio φ ≈ 1.618', detailVi: 'Tỷ số hai số liên tiếp hội tụ dần về Tỷ lệ Vàng φ ≈ 1,618' },
  { subjectEn: 'Doppler Effect', subjectVi: 'Hiệu ứng sóng Doppler', codeEn: 'Δf frequency shift', codeVi: 'Độ lệch tần số Δf', roleEn: 'Raises siren pitch approaching you and drops pitch as it speeds away', roleVi: 'Khiến tiếng còi xe tiến lại gần nghe cao hơn và trầm xuống khi lùi xa', detailEn: 'Astronomers use light redshift to measure distant galaxies moving away', detailVi: 'Thiên văn học dùng dịch chuyển đỏ để đo tốc độ giãn nở của các thiên hà' },
  { subjectEn: 'Total Internal Reflection', subjectVi: 'Phản xạ toàn phần ánh sáng', codeEn: 'Optical fiber & diamond brilliance', codeVi: 'Cáp quang & độ lấp lánh của kim cương', roleEn: 'Traps light beams inside glass fibers and bounces light back out a diamond’s crown', roleVi: 'Giữ tia sáng truyền đi xa trong sợi cáp quang và phản chiếu lửa kim cương', detailEn: 'Occurs when light hits a lower-index boundary beyond the critical angle', detailVi: 'Xảy ra khi góc tới vượt quá góc giới hạn giữa hai môi trường chiết suất' },
  { subjectEn: 'Saturn’s Ice Rings', subjectVi: 'Vành đai băng của Sao Thổ', codeEn: '6th planet from the Sun', codeVi: 'Hành tinh thứ 6 tính từ Mặt Trời', roleEn: 'Made of billions of reflective water-ice chunks and rocky dust particles', roleVi: 'Cấu tạo từ hàng tỷ mảnh băng nước phản chiếu ánh sáng và bụi đá', detailEn: 'Saturn’s mean density (0.69 g/cm³) is lower than liquid water!', detailVi: 'Khối lượng riêng trung bình của Sao Thổ (0,69 g/cm³) nhẹ hơn cả nước!' },
];

// ==============================================================================
// DETERMINISTIC O(1) VARIATION GENERATORS (> 5,500 BILINGUAL VARIANTS)
// ==============================================================================

/**
 * Count of generated 4-choice Fact variations per `(topic, difficulty)`:
 * - Each of the 21 `(topic, difficulty)` buckets exposes 240 distinct deterministic variants
 *   => 21 * 240 = 5,040 generated 4-choice Fact variants!
 * - Plus 7 * 120 = 840 generated True/False variants!
 * - Plus 7 * 56 = 392 generated Open-Vibe scenarios!
 * - Plus 161 hand-crafted curated questions in `quizBank.ts`!
 * => GRAND TOTAL = 6,433 distinct bilingual (EN + VI) question variations!
 */
export const VAULT_FACT_PER_BUCKET = 240;
export const VAULT_TF_PER_TOPIC = 120;
export const VAULT_OV_PER_TOPIC = 56;

export const getTotalQuestionVariationCount = (curatedTotal = 161): number =>
  7 * 4 * VAULT_FACT_PER_BUCKET + 7 * VAULT_TF_PER_TOPIC + 7 * VAULT_OV_PER_TOPIC + curatedTotal;

const buildTableFact = (
  id: string,
  topic: QuizTopic,
  difficulty: QuizDifficulty,
  idx: number
): BilingualFactQuad => {
  if (topic === 'lifestyle') {
    const n = CAFE_ITEMS.length; // 24
    const itemIdx = idx % n;
    const angle = Math.floor(idx / n); // 0..9 (10 angles per difficulty = 30 angles total!)
    const entry = CAFE_ITEMS[itemIdx]!;
    const namesEn = CAFE_ITEMS.map((x) => x.nameEn);
    const namesVi = CAFE_ITEMS.map((x) => x.nameVi);
    const originsEn = CAFE_ITEMS.map((x) => x.originEn);
    const originsVi = CAFE_ITEMS.map((x) => x.originVi);
    const keysEn = CAFE_ITEMS.map((x) => x.keyEn);
    const keysVi = CAFE_ITEMS.map((x) => x.keyVi);
    const craftsEn = CAFE_ITEMS.map((x) => x.craftEn);
    const craftsVi = CAFE_ITEMS.map((x) => x.craftVi);

    const mode =
      (difficulty === 'easy' ? 0 : difficulty === 'medium' ? 3 : difficulty === 'hard' ? 6 : 9) +
      (angle % 4);
    if (mode % 4 === 0) {
      const p = placeOptions(entry.keyEn, entry.keyVi, keysEn, keysVi, itemIdx, angle + 1);
      return {
        en: {
          id,
          topic,
          difficulty,
          prompt:
            angle >= 4
              ? `At Milo’s espresso bar, what defines ${entry.nameEn}?`
              : `Which key preparation best describes ${entry.nameEn}?`,
          options: p.optionsEn,
          correctIndex: p.correctIndex,
          funFact: `${entry.nameEn} (${entry.originEn}): ${entry.craftEn}.`,
        },
        vi: {
          prompt:
            angle >= 4
              ? `Tại quầy pha chế của Milo, điểm đặc trưng tạo nên món ${entry.nameVi} là gì?`
              : `Thành phần/cách chế biến chuẩn xác nhất của món ${entry.nameVi} là gì?`,
          options: p.optionsVi,
          funFact: `${entry.nameVi} (${entry.originVi}): ${entry.craftVi}.`,
        },
      };
    }
    if (mode % 4 === 1) {
      const p = placeOptions(entry.nameEn, entry.nameVi, namesEn, namesVi, itemIdx, angle + 5);
      return {
        en: {
          id,
          topic,
          difficulty,
          prompt:
            angle >= 4
              ? `A customer orders: "${entry.keyEn}." Which café classic should Milo serve?`
              : `Which drink or pastry matches "${entry.keyEn}"?`,
          options: p.optionsEn,
          correctIndex: p.correctIndex,
          funFact: `${entry.nameEn} hails from ${entry.originEn}.`,
        },
        vi: {
          prompt:
            angle >= 4
              ? `Khách gọi món có đặc điểm: "${entry.keyVi}". Milo nên phục vụ món nào?`
              : `Món đồ uống hoặc bánh nào khớp với mô tả: "${entry.keyVi}"?`,
          options: p.optionsVi,
          funFact: `${entry.nameVi} gắn liền với vùng ${entry.originVi}.`,
        },
      };
    }
    if (mode % 4 === 2) {
      const p = placeOptions(entry.originEn, entry.originVi, originsEn, originsVi, itemIdx, angle + 9);
      return {
        en: {
          id,
          topic,
          difficulty,
          prompt: `Which culinary region or origin is most famously linked to ${entry.nameEn}?`,
          options: p.optionsEn,
          correctIndex: p.correctIndex,
          funFact: `${entry.nameEn} — ${entry.craftEn}.`,
        },
        vi: {
          prompt: `Món ${entry.nameVi} có nguồn gốc hoặc gắn liền nổi tiếng nhất với nơi nào?`,
          options: p.optionsVi,
          funFact: `${entry.nameVi} — ${entry.craftVi}.`,
        },
      };
    }
    const p = placeOptions(entry.craftEn, entry.craftVi, craftsEn, craftsVi, itemIdx, angle + 13);
    return {
      en: {
        id,
        topic,
        difficulty,
        prompt: `Which barista craft note applies specifically to ${entry.nameEn}?`,
        options: p.optionsEn,
        correctIndex: p.correctIndex,
        funFact: `${entry.nameEn} (${entry.originEn}) uses ${entry.keyEn.toLowerCase()}.`,
      },
      vi: {
        prompt: `Bí quyết hoặc dấu ấn thủ công nào dưới đây đúng với món ${entry.nameVi}?`,
        options: p.optionsVi,
        funFact: `${entry.nameVi} (${entry.originVi}): ${entry.keyVi}.`,
      },
    };
  }

  if (topic === 'language') {
    const n = LANG_TERMS.length; // 24
    const itemIdx = idx % n;
    const angle = Math.floor(idx / n);
    const entry = LANG_TERMS[itemIdx]!;
    const terms = LANG_TERMS.map((x) => x.term);
    const meaningsEn = LANG_TERMS.map((x) => x.meaningEn);
    const meaningsVi = LANG_TERMS.map((x) => x.meaningVi);
    const originsEn = LANG_TERMS.map((x) => x.originEn);
    const originsVi = LANG_TERMS.map((x) => x.originVi);

    const sub =
      (angle +
        (difficulty === 'easy' ? 0 : difficulty === 'medium' ? 1 : difficulty === 'hard' ? 2 : 3)) %
      4;
    if (sub === 0) {
      const p = placeOptions(entry.meaningEn, entry.meaningVi, meaningsEn, meaningsVi, itemIdx, angle + 2);
      return {
        en: {
          id,
          topic,
          difficulty,
          prompt: `What does the term "${entry.term}" mean in culture and street conversation?`,
          options: p.optionsEn,
          correctIndex: p.correctIndex,
          funFact: `"${entry.term}" (${entry.originEn}): ${entry.usageEn}.`,
        },
        vi: {
          prompt: `Thuật ngữ "${entry.term}" mang ý nghĩa chuẩn xác nào trong văn hóa & giao tiếp?`,
          options: p.optionsVi,
          funFact: `"${entry.term}" (${entry.originVi}): ${entry.usageVi}.`,
        },
      };
    }
    if (sub === 1) {
      const p = placeOptions(entry.term, entry.term, terms, terms, itemIdx, angle + 7);
      return {
        en: {
          id,
          topic,
          difficulty,
          prompt: `Which expression best captures: "${entry.meaningEn}"?`,
          options: p.optionsEn,
          correctIndex: p.correctIndex,
          funFact: `Origin: ${entry.originEn} — e.g. ${entry.usageEn.toLowerCase()}.`,
        },
        vi: {
          prompt: `Thuật ngữ nào diễn tả đúng khái niệm: "${entry.meaningVi}"?`,
          options: p.optionsVi,
          funFact: `Nguồn gốc: ${entry.originVi} — ví dụ: ${entry.usageVi}.`,
        },
      };
    }
    if (sub === 2) {
      const p = placeOptions(entry.term, entry.term, terms, terms, itemIdx, angle + 11);
      return {
        en: {
          id,
          topic,
          difficulty,
          prompt: `Spot the right word for this street scenario: "${entry.usageEn}."`,
          options: p.optionsEn,
          correctIndex: p.correctIndex,
          funFact: `"${entry.term}" means: ${entry.meaningEn.toLowerCase()}.`,
        },
        vi: {
          prompt: `Tình huống sau ứng với thuật ngữ nào nhất: "${entry.usageVi}"?`,
          options: p.optionsVi,
          funFact: `"${entry.term}": ${entry.meaningVi}.`,
        },
      };
    }
    const p = placeOptions(entry.originEn, entry.originVi, originsEn, originsVi, itemIdx, angle + 15);
    return {
      en: {
        id,
        topic,
        difficulty,
        prompt: `From which linguistic or cultural root does "${entry.term}" originate?`,
        options: p.optionsEn,
        correctIndex: p.correctIndex,
        funFact: `"${entry.term}" — ${entry.meaningEn}.`,
      },
      vi: {
        prompt: `Thuật ngữ "${entry.term}" xuất phát từ gốc ngôn ngữ hay văn hóa nào?`,
        options: p.optionsVi,
        funFact: `"${entry.term}" — ${entry.meaningVi}.`,
      },
    };
  }

  if (topic === 'fashion') {
    const n = FASHION_ENTRIES.length; // 20
    const itemIdx = idx % n;
    const angle = Math.floor(idx / n); // 0..11
    const entry = FASHION_ENTRIES[itemIdx]!;
    const itemsEn = FASHION_ENTRIES.map((x) => x.itemEn);
    const itemsVi = FASHION_ENTRIES.map((x) => x.itemVi);
    const featsEn = FASHION_ENTRIES.map((x) => x.featureEn);
    const featsVi = FASHION_ENTRIES.map((x) => x.featureVi);
    const erasEn = FASHION_ENTRIES.map((x) => x.eraEn);
    const erasVi = FASHION_ENTRIES.map((x) => x.eraVi);
    const pairsEn = FASHION_ENTRIES.map((x) => x.pairEn);
    const pairsVi = FASHION_ENTRIES.map((x) => x.pairVi);

    const sub =
      (angle +
        (difficulty === 'easy' ? 0 : difficulty === 'medium' ? 1 : difficulty === 'hard' ? 2 : 3)) %
      4;
    if (sub === 0) {
      const p = placeOptions(entry.featureEn, entry.featureVi, featsEn, featsVi, itemIdx, angle + 3);
      return {
        en: {
          id,
          topic,
          difficulty,
          prompt: `Zara zooms in on ${entry.itemEn}. What is its signature design trait?`,
          options: p.optionsEn,
          correctIndex: p.correctIndex,
          funFact: `${entry.itemEn} (${entry.eraEn}) pairs naturally with ${entry.pairEn.toLowerCase()}.`,
        },
        vi: {
          prompt: `Ống kính của Zara lia cận cảnh vào ${entry.itemVi}. Đặc trưng cốt lõi của nó là gì?`,
          options: p.optionsVi,
          funFact: `${entry.itemVi} (${entry.eraVi}) rất hợp khi phối cùng: ${entry.pairVi}.`,
        },
      };
    }
    if (sub === 1) {
      const p = placeOptions(entry.itemEn, entry.itemVi, itemsEn, itemsVi, itemIdx, angle + 6);
      return {
        en: {
          id,
          topic,
          difficulty,
          prompt: `Which textile, cut, or color technique is defined by: "${entry.featureEn}"?`,
          options: p.optionsEn,
          correctIndex: p.correctIndex,
          funFact: `Signature of ${entry.eraEn}.`,
        },
        vi: {
          prompt: `Chất liệu, phom cắt hay nguyên lý phối màu nào có đặc điểm: "${entry.featureVi}"?`,
          options: p.optionsVi,
          funFact: `Dấu ấn nổi bật của ${entry.eraVi}.`,
        },
      };
    }
    if (sub === 2) {
      const p = placeOptions(entry.pairEn, entry.pairVi, pairsEn, pairsVi, itemIdx, angle + 10);
      return {
        en: {
          id,
          topic,
          difficulty,
          prompt: `For a cohesive street-to-runway look, how is ${entry.itemEn} classically styled?`,
          options: p.optionsEn,
          correctIndex: p.correctIndex,
          funFact: `${entry.itemEn}: ${entry.featureEn}.`,
        },
        vi: {
          prompt: `Để lên phom chuẩn thời trang, ${entry.itemVi} thường được phối ăn ý nhất với gì?`,
          options: p.optionsVi,
          funFact: `${entry.itemVi}: ${entry.featureVi}.`,
        },
      };
    }
    const p = placeOptions(entry.eraEn, entry.eraVi, erasEn, erasVi, itemIdx, angle + 14);
    return {
      en: {
        id,
        topic,
        difficulty,
        prompt: `Which fashion lineage or historical root is most associated with ${entry.itemEn}?`,
        options: p.optionsEn,
        correctIndex: p.correctIndex,
        funFact: `${entry.itemEn} — ${entry.featureEn}.`,
      },
      vi: {
        prompt: `${entry.itemVi} gắn liền sâu sắc nhất với dòng chảy hay dấu mốc thời trang nào?`,
        options: p.optionsVi,
        funFact: `${entry.itemVi} — ${entry.featureVi}.`,
      },
    };
  }

  if (topic === 'pop') {
    const n = POP_ENTRIES.length; // 20
    const itemIdx = idx % n;
    const angle = Math.floor(idx / n); // 0..11
    const entry = POP_ENTRIES[itemIdx]!;
    const titlesEn = POP_ENTRIES.map((x) => x.titleEn);
    const titlesVi = POP_ENTRIES.map((x) => x.titleVi);
    const sigsEn = POP_ENTRIES.map((x) => x.signatureEn);
    const sigsVi = POP_ENTRIES.map((x) => x.signatureVi);
    const milesEn = POP_ENTRIES.map((x) => x.milestoneEn);
    const milesVi = POP_ENTRIES.map((x) => x.milestoneVi);
    const domsEn = POP_ENTRIES.map((x) => x.domainEn);
    const domsVi = POP_ENTRIES.map((x) => x.domainVi);

    const sub =
      (angle +
        (difficulty === 'easy' ? 0 : difficulty === 'medium' ? 1 : difficulty === 'hard' ? 2 : 3)) %
      4;
    if (sub === 0) {
      const p = placeOptions(entry.titleEn, entry.titleVi, titlesEn, titlesVi, itemIdx, angle + 4);
      return {
        en: {
          id,
          topic,
          difficulty,
          prompt: `Which pop-culture icon matches this clue: "${entry.signatureEn}"?`,
          options: p.optionsEn,
          correctIndex: p.correctIndex,
          funFact: `${entry.titleEn}: ${entry.milestoneEn}.`,
        },
        vi: {
          prompt: `Biểu tượng văn hóa đại chúng nào khớp với dấu hiệu: "${entry.signatureVi}"?`,
          options: p.optionsVi,
          funFact: `${entry.titleVi}: ${entry.milestoneVi}.`,
        },
      };
    }
    if (sub === 1) {
      const p = placeOptions(entry.signatureEn, entry.signatureVi, sigsEn, sigsVi, itemIdx, angle + 8);
      return {
        en: {
          id,
          topic,
          difficulty,
          prompt: `What is the defining trademark of ${entry.titleEn}?`,
          options: p.optionsEn,
          correctIndex: p.correctIndex,
          funFact: `${entry.milestoneEn}.`,
        },
        vi: {
          prompt: `Đặc trưng nổi tiếng nhất của ${entry.titleVi} là gì?`,
          options: p.optionsVi,
          funFact: `${entry.milestoneVi}.`,
        },
      };
    }
    if (sub === 2) {
      const p = placeOptions(entry.milestoneEn, entry.milestoneVi, milesEn, milesVi, itemIdx, angle + 12);
      return {
        en: {
          id,
          topic,
          difficulty,
          prompt: `Which milestone or cultural legacy belongs to ${entry.titleEn}?`,
          options: p.optionsEn,
          correctIndex: p.correctIndex,
          funFact: `${entry.titleEn} (${entry.domainEn}).`,
        },
        vi: {
          prompt: `Cột mốc hay dấu ấn lịch sử nào dưới đây thuộc về ${entry.titleVi}?`,
          options: p.optionsVi,
          funFact: `${entry.titleVi} (${entry.domainVi}).`,
        },
      };
    }
    const p = placeOptions(entry.domainEn, entry.domainVi, domsEn, domsVi, itemIdx, angle + 17);
    return {
      en: {
        id,
        topic,
        difficulty,
        prompt: `In which creative arena does ${entry.titleEn} shine?`,
        options: p.optionsEn,
        correctIndex: p.correctIndex,
        funFact: `${entry.signatureEn}.`,
      },
      vi: {
        prompt: `${entry.titleVi} là biểu tượng nổi bật thuộc lĩnh vực nghệ thuật - giải trí nào?`,
        options: p.optionsVi,
        funFact: `${entry.signatureVi}.`,
      },
    };
  }

  if (topic === 'culture') {
    const n = CULTURE_ENTRIES.length; // 24
    const itemIdx = idx % n;
    const angle = Math.floor(idx / n); // 0..9
    const entry = CULTURE_ENTRIES[itemIdx]!;
    const countriesEn = CULTURE_ENTRIES.map((x) => x.countryEn);
    const countriesVi = CULTURE_ENTRIES.map((x) => x.countryVi);
    const capsEn = CULTURE_ENTRIES.map((x) => x.capitalEn);
    const capsVi = CULTURE_ENTRIES.map((x) => x.capitalVi);
    const heritEn = CULTURE_ENTRIES.map((x) => x.heritageEn);
    const heritVi = CULTURE_ENTRIES.map((x) => x.heritageVi);

    const sub =
      (angle +
        (difficulty === 'easy' ? 0 : difficulty === 'medium' ? 1 : difficulty === 'hard' ? 2 : 3)) %
      4;
    if (sub === 0) {
      const p = placeOptions(entry.capitalEn, entry.capitalVi, capsEn, capsVi, itemIdx, angle + 2);
      return {
        en: {
          id,
          topic,
          difficulty,
          prompt: `Prof. Hoot opens his atlas: which historic city serves as the capital of ${entry.countryEn}?`,
          options: p.optionsEn,
          correctIndex: p.correctIndex,
          funFact: `${entry.countryEn} is also celebrated for ${entry.landmarkEn} and ${entry.heritageEn}.`,
        },
        vi: {
          prompt: `Giáo sư Hoot lật tập bản đồ: thành phố nào là thủ đô của ${entry.countryVi}?`,
          options: p.optionsVi,
          funFact: `${entry.countryVi} còn nổi tiếng với ${entry.landmarkVi} và ${entry.heritageVi}.`,
        },
      };
    }
    if (sub === 1) {
      const p = placeOptions(entry.countryEn, entry.countryVi, countriesEn, countriesVi, itemIdx, angle + 6);
      return {
        en: {
          id,
          topic,
          difficulty,
          prompt: `Where would a cultural traveler visit ${entry.landmarkEn}?`,
          options: p.optionsEn,
          correctIndex: p.correctIndex,
          funFact: `Capital: ${entry.capitalEn} — famed for ${entry.heritageEn}.`,
        },
        vi: {
          prompt: `Danh thắng ${entry.landmarkVi} nằm tại quốc gia/vùng lãnh thổ nào?`,
          options: p.optionsVi,
          funFact: `Thủ đô: ${entry.capitalVi} — nổi danh với ${entry.heritageVi}.`,
        },
      };
    }
    if (sub === 2) {
      const p = placeOptions(entry.heritageEn, entry.heritageVi, heritEn, heritVi, itemIdx, angle + 9);
      return {
        en: {
          id,
          topic,
          difficulty,
          prompt: `Which traditional craft or living heritage is an emblem of ${entry.countryEn}?`,
          options: p.optionsEn,
          correctIndex: p.correctIndex,
          funFact: `${entry.countryEn} (${entry.capitalEn}) is home to ${entry.landmarkEn}.`,
        },
        vi: {
          prompt: `Di sản thủ công hay trang phục truyền thống nào là niềm tự hào của ${entry.countryVi}?`,
          options: p.optionsVi,
          funFact: `${entry.countryVi} (${entry.capitalVi}) nổi tiếng với ${entry.landmarkVi}.`,
        },
      };
    }
    const p = placeOptions(entry.countryEn, entry.countryVi, countriesEn, countriesVi, itemIdx, angle + 13);
    return {
      en: {
        id,
        topic,
        difficulty,
        prompt: `Which nation’s cultural heritage features "${entry.heritageEn}"?`,
        options: p.optionsEn,
        correctIndex: p.correctIndex,
        funFact: `Landmark highlight: ${entry.landmarkEn} (${entry.capitalEn}).`,
      },
      vi: {
        prompt: `Di sản "${entry.heritageVi}" thuộc truyền thống văn hóa của nơi nào?`,
        options: p.optionsVi,
        funFact: `Danh thắng tiêu biểu: ${entry.landmarkVi} (${entry.capitalVi}).`,
      },
    };
  }

  if (topic === 'animals') {
    const n = ANIMAL_ENTRIES.length; // 20
    const itemIdx = idx % n;
    const angle = Math.floor(idx / n); // 0..11
    const entry = ANIMAL_ENTRIES[itemIdx]!;
    const animalsEn = ANIMAL_ENTRIES.map((x) => x.animalEn);
    const animalsVi = ANIMAL_ENTRIES.map((x) => x.animalVi);
    const traitsEn = ANIMAL_ENTRIES.map((x) => x.traitEn);
    const traitsVi = ANIMAL_ENTRIES.map((x) => x.traitVi);
    const habsEn = ANIMAL_ENTRIES.map((x) => x.habitatEn);
    const habsVi = ANIMAL_ENTRIES.map((x) => x.habitatVi);

    const sub =
      (angle +
        (difficulty === 'easy' ? 0 : difficulty === 'medium' ? 1 : difficulty === 'hard' ? 2 : 3)) %
      4;
    if (sub === 0) {
      const p = placeOptions(entry.animalEn, entry.animalVi, animalsEn, animalsVi, itemIdx, angle + 3);
      return {
        en: {
          id,
          topic,
          difficulty,
          prompt: `Which remarkable creature fits Prof. Hoot’s field note: "${entry.traitEn}"?`,
          options: p.optionsEn,
          correctIndex: p.correctIndex,
          funFact: `${entry.animalEn}: ${entry.superEn}`,
        },
        vi: {
          prompt: `Loài sinh vật kỳ thú nào khớp với ghi chú của Giáo sư Hoot: "${entry.traitVi}"?`,
          options: p.optionsVi,
          funFact: `${entry.animalVi}: ${entry.superVi}`,
        },
      };
    }
    if (sub === 1) {
      const p = placeOptions(entry.traitEn, entry.traitVi, traitsEn, traitsVi, itemIdx, angle + 7);
      return {
        en: {
          id,
          topic,
          difficulty,
          prompt: `What biological marvel makes the ${entry.animalEn} stand out in nature?`,
          options: p.optionsEn,
          correctIndex: p.correctIndex,
          funFact: `Habitat: ${entry.habitatEn}.`,
        },
        vi: {
          prompt: `Đặc điểm sinh học đáng kinh ngạc nào giúp ${entry.animalVi} nổi bật trong tự nhiên?`,
          options: p.optionsVi,
          funFact: `Môi trường sống: ${entry.habitatVi}.`,
        },
      };
    }
    if (sub === 2) {
      const p = placeOptions(entry.animalEn, entry.animalVi, animalsEn, animalsVi, itemIdx, angle + 11);
      return {
        en: {
          id,
          topic,
          difficulty,
          prompt: `Identify the species behind this superpower: "${entry.superEn}"`,
          options: p.optionsEn,
          correctIndex: p.correctIndex,
          funFact: `${entry.animalEn} — ${entry.traitEn.toLowerCase()}.`,
        },
        vi: {
          prompt: `Loài vật nào sở hữu siêu năng lực tự nhiên: "${entry.superVi}"?`,
          options: p.optionsVi,
          funFact: `${entry.animalVi} — ${entry.traitVi}.`,
        },
      };
    }
    const p = placeOptions(entry.habitatEn, entry.habitatVi, habsEn, habsVi, itemIdx, angle + 15);
    return {
      en: {
        id,
        topic,
        difficulty,
        prompt: `Where is the natural home or origin habitat of the ${entry.animalEn}?`,
        options: p.optionsEn,
        correctIndex: p.correctIndex,
        funFact: `${entry.animalEn}: ${entry.traitEn}.`,
      },
      vi: {
        prompt: `Đâu là môi trường sống hoặc vùng phân bố đặc trưng của ${entry.animalVi}?`,
        options: p.optionsVi,
        funFact: `${entry.animalVi}: ${entry.traitVi}.`,
      },
    };
  }

  // TOPIC: SCIENCE (Combines 16 verified physics/chemistry entries + exact integer CSC/CSN/Physics math variants!)
  if (idx < 64) {
    const n = SCIENCE_FACTS.length; // 16
    const itemIdx = idx % n;
    const angle = Math.floor(idx / n); // 0..3
    const entry = SCIENCE_FACTS[itemIdx]!;
    const subsEn = SCIENCE_FACTS.map((x) => x.subjectEn);
    const subsVi = SCIENCE_FACTS.map((x) => x.subjectVi);
    const rolesEn = SCIENCE_FACTS.map((x) => x.roleEn);
    const rolesVi = SCIENCE_FACTS.map((x) => x.roleVi);
    const codesEn = SCIENCE_FACTS.map((x) => x.codeEn);
    const codesVi = SCIENCE_FACTS.map((x) => x.codeVi);
    const detsEn = SCIENCE_FACTS.map((x) => x.detailEn);
    const detsVi = SCIENCE_FACTS.map((x) => x.detailVi);

    if (angle === 0) {
      const p = placeOptions(entry.subjectEn, entry.subjectVi, subsEn, subsVi, itemIdx, idx + 3);
      return {
        en: {
          id,
          topic,
          difficulty,
          prompt: `Which scientific element or physical principle explains: "${entry.roleEn}"?`,
          options: p.optionsEn,
          correctIndex: p.correctIndex,
          funFact: `${entry.subjectEn} (${entry.codeEn}): ${entry.detailEn}.`,
        },
        vi: {
          prompt: `Nguyên tố hoặc hiện tượng vật lý nào giải thích cho việc: "${entry.roleVi}"?`,
          options: p.optionsVi,
          funFact: `${entry.subjectVi} (${entry.codeVi}): ${entry.detailVi}.`,
        },
      };
    }
    if (angle === 1) {
      const p = placeOptions(entry.roleEn, entry.roleVi, rolesEn, rolesVi, itemIdx, idx + 7);
      return {
        en: {
          id,
          topic,
          difficulty,
          prompt: `What real-world property is ${entry.subjectEn} famous for?`,
          options: p.optionsEn,
          correctIndex: p.correctIndex,
          funFact: `${entry.detailEn}.`,
        },
        vi: {
          prompt: `${entry.subjectVi} nổi tiếng với tính chất ứng dụng thực tế nào?`,
          options: p.optionsVi,
          funFact: `${entry.detailVi}.`,
        },
      };
    }
    if (angle === 2) {
      const p = placeOptions(entry.codeEn, entry.codeVi, codesEn, codesVi, itemIdx, idx + 11);
      return {
        en: {
          id,
          topic,
          difficulty,
          prompt: `Which symbol, constant, or notation corresponds to ${entry.subjectEn}?`,
          options: p.optionsEn,
          correctIndex: p.correctIndex,
          funFact: `${entry.roleEn}.`,
        },
        vi: {
          prompt: `Ký hiệu, hằng số hay biểu thức nào tương ứng chính xác với ${entry.subjectVi}?`,
          options: p.optionsVi,
          funFact: `${entry.roleVi}.`,
        },
      };
    }
    const p = placeOptions(entry.detailEn, entry.detailVi, detsEn, detsVi, itemIdx, idx + 15);
    return {
      en: {
        id,
        topic,
        difficulty,
        prompt: `Prof. Hoot checks your lab notes—which statement is true about ${entry.subjectEn}?`,
        options: p.optionsEn,
        correctIndex: p.correctIndex,
        funFact: `${entry.subjectEn} (${entry.codeEn}).`,
      },
      vi: {
        prompt: `Giáo sư Hoot kiểm tra sổ tay khoa học: nhận định nào đúng về ${entry.subjectVi}?`,
        options: p.optionsVi,
        funFact: `${entry.subjectVi} (${entry.codeVi}).`,
      },
    };
  }

  // Parameterized exact Science / Logic / CSC / CSN problems (idx = 64..239 -> 176 distinct numeric puzzles per difficulty!)
  const mIdx = idx - 64; // 0..175
  const correctIndex = ((mIdx * 5 + (difficulty === 'easy' ? 1 : difficulty === 'medium' ? 2 : 3)) & 3) as 0 | 1 | 2 | 3;

  const makeNumOpts = (ans: number, stepA: number, stepB: number, unitEn = '', unitVi = ''): { en: Quad<string>; vi: Quad<string> } => {
    const wrongs = [ans + stepA, Math.max(1, ans - stepA), ans + stepB];
    if (wrongs[1] === ans) wrongs[1] = ans + stepA + stepB;
    const outEn: string[] = [];
    const outVi: string[] = [];
    let wi = 0;
    for (let i = 0; i < 4; i += 1) {
      const v = i === correctIndex ? ans : wrongs[wi++]!;
      outEn.push(`${v}${unitEn}`);
      outVi.push(`${v}${unitVi}`);
    }
    return { en: outEn as Quad<string>, vi: outVi as Quad<string> };
  };

  if (difficulty === 'easy') {
    // Easy: Arithmetic sequence u_n = u_1 + (n-1)*d (Aura CSC!) & Celsius->Kelvin / Speed*Time
    if (mIdx % 2 === 0) {
      const k = Math.floor(mIdx / 2); // 0..87
      const u1 = 10 + (k % 11) * 5;
      const d = 4 + (Math.floor(k / 11) + 1) * 3;
      const termN = 4 + (k % 3); // 4th, 5th, or 6th term
      const ans = u1 + (termN - 1) * d;
      const opts = makeNumOpts(ans, d, d * 2, ' pts', ' điểm');
      return {
        en: {
          id,
          topic,
          difficulty,
          prompt: `An arithmetic Aura sequence (+CSC) starts at u₁ = ${u1} and adds d = +${d} each step. What is term u_${termN}?`,
          options: opts.en,
          correctIndex,
          funFact: `Using uₙ = u₁ + (n − 1)d: ${u1} + ${termN - 1} × ${d} = ${ans} pts.`,
        },
        vi: {
          prompt: `Một cấp số cộng Aura (+CSC) có số hạng đầu u₁ = ${u1} và công sai d = +${d}. Số hạng thứ ${termN} (u_${termN}) bằng bao nhiêu?`,
          options: opts.vi,
          funFact: `Áp dụng uₙ = u₁ + (n − 1)d: ${u1} + ${termN - 1} × ${d} = ${ans} điểm.`,
        },
      };
    }
    const k = Math.floor(mIdx / 2); // 0..87
    const speed = 12 + (k % 9) * 4; // m/s
    const secs = 5 + (Math.floor(k / 9) % 10);
    const ans = speed * secs;
    const opts = makeNumOpts(ans, speed, secs * 2, ' m', ' m');
    return {
      en: {
        id,
        topic,
        difficulty,
        prompt: `A spotlight drone glides smoothly at ${speed} m/s for ${secs} seconds. How far does it travel?`,
        options: opts.en,
        correctIndex,
        funFact: `Distance s = v × t = ${speed} × ${secs} = ${ans} meters.`,
      },
      vi: {
        prompt: `Một drone đèn sân khấu bay đều với vận tốc ${speed} m/giây trong ${secs} giây. Quãng đường bay được là bao nhiêu?`,
        options: opts.vi,
        funFact: `Quãng đường s = v × t = ${speed} × ${secs} = ${ans} m.`,
      },
    };
  }

  if (difficulty === 'medium') {
    // Medium: Balatro Chips x Mult & Ohm's Law P = V * I / Sum of first N CSC terms
    if (mIdx % 2 === 0) {
      const k = Math.floor(mIdx / 2); // 0..87
      const chips = 25 + (k % 11) * 5;
      const mult = 3 + (Math.floor(k / 11) % 8);
      const bonus = 10 + (k % 4) * 5;
      const ans = (chips + bonus) * mult;
      const opts = makeNumOpts(ans, mult * 5, chips, ' SM', ' SM');
      return {
        en: {
          id,
          topic,
          difficulty,
          prompt: `Your outfit has ${chips} Base Chips, gains +${bonus} Speed Chips, then multiplies by ×${mult} Mult. Total Aura SM?`,
          options: opts.en,
          correctIndex,
          funFact: `(${chips} + ${bonus}) × ${mult} = ${chips + bonus} × ${mult} = ${ans} SM!`,
        },
        vi: {
          prompt: `Bộ đồ có ${chips} điểm gốc (+CSC), cộng thêm +${bonus} điểm tốc độ, rồi nhân hệ số ×${mult} (×CSN). Tổng SM nhận được là?`,
          options: opts.vi,
          funFact: `(${chips} + ${bonus}) × ${mult} = ${chips + bonus} × ${mult} = ${ans} SM!`,
        },
      };
    }
    const k = Math.floor(mIdx / 2); // 0..87
    const volts = 12 + (k % 8) * 6;
    const amps = 2 + (Math.floor(k / 8) % 9);
    const watts = volts * amps;
    const opts = makeNumOpts(watts, volts, amps * 4, ' W', ' W');
    return {
      en: {
        id,
        topic,
        difficulty,
        prompt: `A stage LED rig draws ${amps} A of current at ${volts} V. What is its electrical power P?`,
        options: opts.en,
        correctIndex,
        funFact: `Electrical power P = V × I = ${volts} V × ${amps} A = ${watts} Watts.`,
      },
      vi: {
        prompt: `Dàn đèn LED sân khấu hoạt động ở hiệu điện thế ${volts} V với dòng điện ${amps} A. Công suất tiêu thụ P bằng bao nhiêu?`,
        options: opts.vi,
        funFact: `Công suất điện P = U × I = ${volts} × ${amps} = ${watts} W.`,
      },
    };
  }

  if (difficulty === 'super_hard') {
    // Super-Hard: Exponential Power (a^n + b^m) & Sum of Geometric Series S_n = u_1*(q^n - 1)/(q - 1)!
    if (mIdx % 2 === 0) {
      const k = Math.floor(mIdx / 2); // 0..87
      const baseA = 2 + (k % 4); // 2, 3, 4, 5
      const expA = baseA <= 3 ? 4 + (k % 3) : 3 + (k % 2);
      const baseB = 2 + ((k + 1) % 3);
      const expB = 2 + (Math.floor(k / 4) % 3);
      const ans = Math.pow(baseA, expA) + Math.pow(baseB, expB);
      const opts = makeNumOpts(ans, Math.pow(baseB, expB), baseA * expA, '', '');
      return {
        en: {
          id,
          topic,
          difficulty,
          prompt: `[SUPER HARD] Evaluate the exponential Aura Surge: ${baseA}^${expA} + ${baseB}^${expB} = ?`,
          options: opts.en,
          correctIndex,
          funFact: `${baseA}^${expA} = ${Math.pow(baseA, expA)} and ${baseB}^${expB} = ${Math.pow(baseB, expB)}, summing to ${ans}!`,
        },
        vi: {
          prompt: `[SIÊU KHÓ] Tính biểu thức Cấp Số Mũ: ${baseA}^${expA} + ${baseB}^${expB} bằng bao nhiêu?`,
          options: opts.vi,
          funFact: `${baseA}^${expA} = ${Math.pow(baseA, expA)} cộng ${baseB}^${expB} = ${Math.pow(baseB, expB)}, tổng bằng ${ans}!`,
        },
      };
    }
    const k = Math.floor(mIdx / 2); // 0..87
    const u1 = 2 + (k % 7);
    const q = 2 + (Math.floor(k / 7) % 3); // 2, 3, 4
    const nTerms = 4 + (k % 2); // 4 or 5 terms
    const sumG = Math.round((u1 * (Math.pow(q, nTerms) - 1)) / (q - 1));
    const opts = makeNumOpts(sumG, u1 * Math.pow(q, nTerms - 1), u1 * q * 2, '', '');
    return {
      en: {
        id,
        topic,
        difficulty,
        prompt: `[SUPER HARD] Find the sum S_${nTerms} of the first ${nTerms} terms of the geometric series with u₁ = ${u1}, q = ${q}:`,
        options: opts.en,
        correctIndex,
        funFact: `Sₙ = u₁(qⁿ − 1)/(q − 1) = ${u1}×(${q}^${nTerms} − 1)/(${q} − 1) = ${sumG}.`,
      },
      vi: {
        prompt: `[SIÊU KHÓ] Tính tổng S_${nTerms} của ${nTerms} số hạng đầu trong cấp số nhân có u₁ = ${u1}, công bội q = ${q}:`,
        options: opts.vi,
        funFact: `Sₙ = u₁(qⁿ − 1)/(q − 1) = ${u1}×(${q}^${nTerms} − 1)/(${q} − 1) = ${sumG}.`,
      },
    };
  }

  // Hard: Geometric progression CSN (u_n = u_1 * q^(n-1)) & Sum of Arithmetic Series S_n!
  if (mIdx % 2 === 0) {
    const k = Math.floor(mIdx / 2); // 0..87
    const u1 = 3 + (k % 11) * 2;
    const q = 2 + (Math.floor(k / 11) % 3); // ratio 2, 3, or 4
    const nTerm = q === 4 ? 4 : 4 + (k % 2); // 4th or 5th term
    const ans = u1 * Math.pow(q, nTerm - 1);
    const opts = makeNumOpts(ans, u1 * q, u1 * (q + 1), '', '');
    return {
      en: {
        id,
        topic,
        difficulty,
        prompt: `In a geometric progression (×CSN) with first term u₁ = ${u1} and ratio q = ${q}, what is term u_${nTerm}?`,
        options: opts.en,
        correctIndex,
        funFact: `Geometric formula uₙ = u₁ × qⁿ⁻¹ = ${u1} × ${q}^${nTerm - 1} = ${ans}.`,
      },
      vi: {
        prompt: `Cho cấp số nhân (×CSN) có số hạng đầu u₁ = ${u1} và công bội q = ${q}. Giá trị của số hạng u_${nTerm} là bao nhiêu?`,
        options: opts.vi,
        funFact: `Công thức cấp số nhân uₙ = u₁ × qⁿ⁻¹ = ${u1} × ${q}^${nTerm - 1} = ${ans}.`,
      },
    };
  }
  const k = Math.floor(mIdx / 2); // 0..87
  const a1 = 4 + (k % 9) * 2;
  const diff = 2 + (Math.floor(k / 9) % 5) * 2;
  const countN = 5 + (k % 4); // sum of 5..8 terms
  const an = a1 + (countN - 1) * diff;
  const sum = ((a1 + an) * countN) / 2;
  const opts = makeNumOpts(sum, an, a1 * 2, '', '');
  return {
    en: {
      id,
      topic,
      difficulty,
      prompt: `Find the sum of the first ${countN} terms of the arithmetic series starting at ${a1} with step +${diff}:`,
      options: opts.en,
      correctIndex,
      funFact: `Last term u_${countN} = ${an}; sum S = ${countN} × (${a1} + ${an}) / 2 = ${sum}.`,
    },
    vi: {
      prompt: `Tính tổng S của ${countN} số hạng đầu tiên trong cấp số cộng có u₁ = ${a1} và công sai d = +${diff}:`,
      options: opts.vi,
      funFact: `Số hạng thứ ${countN} là ${an}; tổng S = ${countN} × (${a1} + ${an}) / 2 = ${sum}.`,
    },
  };
};

const DIFF_CODE: Record<QuizDifficulty, string> = {
  easy: 'e',
  medium: 'm',
  hard: 'h',
  super_hard: 's',
};
const CODE_DIFF: Record<string, QuizDifficulty> = {
  e: 'easy',
  m: 'medium',
  h: 'hard',
  s: 'super_hard',
};

export const getVaultFactQuestion = (
  topic: QuizTopic,
  difficulty: QuizDifficulty,
  variantIdx: number
): BilingualFactQuad => {
  const safeIdx = ((variantIdx % VAULT_FACT_PER_BUCKET) + VAULT_FACT_PER_BUCKET) % VAULT_FACT_PER_BUCKET;
  const id = `qv_f_${topic}_${DIFF_CODE[difficulty]}_${safeIdx}`;
  return buildTableFact(id, topic, difficulty, safeIdx);
};

export const resolveVaultFactVi = (
  id: string
): { prompt: string; options: Quad<string>; funFact: string } | null => {
  if (!id.startsWith('qv_f_')) return null;
  const parts = id.split('_');
  if (parts.length !== 5) return null;
  const topic = parts[2] as QuizTopic;
  const diff = CODE_DIFF[parts[3] ?? ''];
  const idx = Number.parseInt(parts[4] ?? '0', 10);
  if (!diff || Number.isNaN(idx)) return null;
  return getVaultFactQuestion(topic, diff, idx).vi;
};

// ==============================================================================
// DETERMINISTIC TRUE / FALSE GENERATOR (7 * 120 = 840 BILINGUAL VARIANTS)
// ==============================================================================
export const getVaultTrueFalseQuestion = (topic: QuizTopic, variantIdx: number): BilingualTf => {
  const safeIdx = ((variantIdx % VAULT_TF_PER_TOPIC) + VAULT_TF_PER_TOPIC) % VAULT_TF_PER_TOPIC;
  const id = `qv_tf_${topic}_${safeIdx}`;
  const isTrue = safeIdx % 2 === 0;
  const pairIdx = Math.floor(safeIdx / 2); // 0..59

  if (topic === 'lifestyle') {
    const n = CAFE_ITEMS.length;
    const a = CAFE_ITEMS[pairIdx % n]!;
    const b = CAFE_ITEMS[(pairIdx + 5 + Math.floor(pairIdx / n)) % n]!;
    const shownOriginEn = isTrue ? a.originEn : b.originEn;
    const shownOriginVi = isTrue ? a.originVi : b.originVi;
    const shownKeyEn = isTrue ? a.keyEn : b.keyEn;
    const shownKeyVi = isTrue ? a.keyVi : b.keyVi;
    const useOriginClaim = pairIdx >= n;
    return {
      en: {
        id,
        topic,
        statement: useOriginClaim
          ? `${a.nameEn} is a classic specialty famously associated with ${shownOriginEn}.`
          : `${a.nameEn} is traditionally prepared as: ${shownKeyEn.toLowerCase()}.`,
        answer: isTrue,
        funFact: `${a.nameEn} (${a.originEn}): ${a.keyEn}.`,
      },
      vi: {
        statement: useOriginClaim
          ? `Món ${a.nameVi} nổi tiếng gắn liền với ẩm thực vùng ${shownOriginVi}.`
          : `Món ${a.nameVi} có đặc trưng chế biến là: ${shownKeyVi.toLowerCase()}.`,
        funFact: `${a.nameVi} (${a.originVi}): ${a.keyVi}.`,
      },
    };
  }

  if (topic === 'language') {
    const n = LANG_TERMS.length;
    const a = LANG_TERMS[pairIdx % n]!;
    const b = LANG_TERMS[(pairIdx + 7) % n]!;
    const mEn = isTrue ? a.meaningEn : b.meaningEn;
    const mVi = isTrue ? a.meaningVi : b.meaningVi;
    return {
      en: {
        id,
        topic,
        statement: `The term "${a.term}" refers to: ${mEn.toLowerCase()}.`,
        answer: isTrue,
        funFact: `"${a.term}" (${a.originEn}): ${a.meaningEn}.`,
      },
      vi: {
        statement: `Thuật ngữ "${a.term}" dùng để chỉ: ${mVi.toLowerCase()}.`,
        funFact: `"${a.term}" (${a.originVi}): ${a.meaningVi}.`,
      },
    };
  }

  if (topic === 'fashion') {
    const n = FASHION_ENTRIES.length;
    const a = FASHION_ENTRIES[pairIdx % n]!;
    const b = FASHION_ENTRIES[(pairIdx + 6) % n]!;
    const fEn = isTrue ? a.featureEn : b.featureEn;
    const fVi = isTrue ? a.featureVi : b.featureVi;
    return {
      en: {
        id,
        topic,
        statement: `In fashion design, ${a.itemEn} is characterized by: ${fEn.toLowerCase()}.`,
        answer: isTrue,
        funFact: `${a.itemEn}: ${a.featureEn}.`,
      },
      vi: {
        statement: `Trong thiết kế thời trang, ${a.itemVi} có đặc điểm: ${fVi.toLowerCase()}.`,
        funFact: `${a.itemVi}: ${a.featureVi}.`,
      },
    };
  }

  if (topic === 'pop') {
    const n = POP_ENTRIES.length;
    const a = POP_ENTRIES[pairIdx % n]!;
    const b = POP_ENTRIES[(pairIdx + 5) % n]!;
    const sEn = isTrue ? a.signatureEn : b.signatureEn;
    const sVi = isTrue ? a.signatureVi : b.signatureVi;
    return {
      en: {
        id,
        topic,
        statement: `${a.titleEn} is famous for: ${sEn.toLowerCase()}.`,
        answer: isTrue,
        funFact: `${a.titleEn} — ${a.milestoneEn}.`,
      },
      vi: {
        statement: `${a.titleVi} được biết đến với đặc trưng: ${sVi.toLowerCase()}.`,
        funFact: `${a.titleVi} — ${a.milestoneVi}.`,
      },
    };
  }

  if (topic === 'culture') {
    const n = CULTURE_ENTRIES.length;
    const a = CULTURE_ENTRIES[pairIdx % n]!;
    const b = CULTURE_ENTRIES[(pairIdx + 7) % n]!;
    const useCap = pairIdx < n;
    const cEn = isTrue ? a.capitalEn : b.capitalEn;
    const cVi = isTrue ? a.capitalVi : b.capitalVi;
    const lEn = isTrue ? a.landmarkEn : b.landmarkEn;
    const lVi = isTrue ? a.landmarkVi : b.landmarkVi;
    return {
      en: {
        id,
        topic,
        statement: useCap
          ? `${cEn} is the capital city of ${a.countryEn}.`
          : `${lEn} is a celebrated landmark located in ${a.countryEn}.`,
        answer: isTrue,
        funFact: `${a.countryEn} (capital: ${a.capitalEn}) is home to ${a.landmarkEn}.`,
      },
      vi: {
        statement: useCap
          ? `${cVi} là thủ đô của ${a.countryVi}.`
          : `Danh thắng ${lVi} tọa lạc tại ${a.countryVi}.`,
        funFact: `${a.countryVi} (thủ đô ${a.capitalVi}) nổi tiếng với ${a.landmarkVi}.`,
      },
    };
  }

  if (topic === 'animals') {
    const n = ANIMAL_ENTRIES.length;
    const a = ANIMAL_ENTRIES[pairIdx % n]!;
    const b = ANIMAL_ENTRIES[(pairIdx + 5) % n]!;
    const tEn = isTrue ? a.traitEn : b.traitEn;
    const tVi = isTrue ? a.traitVi : b.traitVi;
    return {
      en: {
        id,
        topic,
        statement: `In the natural world, the ${a.animalEn} ${tEn.charAt(0).toLowerCase()}${tEn.slice(1)}.`,
        answer: isTrue,
        funFact: `${a.animalEn}: ${a.traitEn}.`,
      },
      vi: {
        statement: `Trong tự nhiên, loài ${a.animalVi} ${tVi.charAt(0).toLowerCase()}${tVi.slice(1)}.`,
        funFact: `${a.animalVi}: ${a.traitVi}.`,
      },
    };
  }

  // Science True/False
  if (pairIdx < SCIENCE_FACTS.length) {
    const a = SCIENCE_FACTS[pairIdx]!;
    const b = SCIENCE_FACTS[(pairIdx + 5) % SCIENCE_FACTS.length]!;
    const rEn = isTrue ? a.roleEn : b.roleEn;
    const rVi = isTrue ? a.roleVi : b.roleVi;
    return {
      en: {
        id,
        topic,
        statement: `${a.subjectEn}: ${rEn.charAt(0).toLowerCase()}${rEn.slice(1)}.`,
        answer: isTrue,
        funFact: `${a.subjectEn} (${a.codeEn}) — ${a.detailEn}.`,
      },
      vi: {
        statement: `${a.subjectVi}: ${rVi.charAt(0).toLowerCase()}${rVi.slice(1)}.`,
        funFact: `${a.subjectVi} (${a.codeVi}) — ${a.detailVi}.`,
      },
    };
  }
  const u1 = 6 + (pairIdx % 10) * 3;
  const d = 4 + (pairIdx % 6) * 2;
  const term5 = u1 + 4 * d;
  const shown = isTrue ? term5 : term5 + d;
  return {
    en: {
      id,
      topic,
      statement: `In an arithmetic sequence (+CSC) with u₁ = ${u1} and step d = +${d}, the 5th term u₅ equals ${shown}.`,
      answer: isTrue,
      funFact: `Exact calculation: u₅ = ${u1} + 4 × ${d} = ${term5}.`,
    },
    vi: {
      statement: `Trong cấp số cộng (+CSC) có u₁ = ${u1} và công sai d = +${d}, số hạng thứ 5 (u₅) bằng ${shown}.`,
      funFact: `Tính chính xác: u₅ = ${u1} + 4 × ${d} = ${term5}.`,
    },
  };
};

export const resolveVaultTrueFalseVi = (
  id: string
): { statement: string; funFact: string } | null => {
  if (!id.startsWith('qv_tf_')) return null;
  const parts = id.split('_');
  if (parts.length !== 4) return null;
  const topic = parts[2] as QuizTopic;
  const idx = Number.parseInt(parts[3] ?? '0', 10);
  if (Number.isNaN(idx)) return null;
  return getVaultTrueFalseQuestion(topic, idx).vi;
};

// ==============================================================================
// DETERMINISTIC OPEN-VIBE STYLING ENCOUNTERS (7 * 56 = 392 BILINGUAL SCENARIOS)
// ==============================================================================
const OV_SETTINGS: Array<{ en: string; vi: string }> = [
  { en: 'outside the corner espresso patio', vi: 'trước hiên quán cà phê góc phố' },
  { en: 'under glowing paper lanterns down the alley', vi: 'dưới dãy đèn lồng lung linh cuối con hẻm' },
  { en: 'at the sunlit boutique crosswalk', vi: 'ngay vạch qua đường ngập nắng trước dãy boutique' },
  { en: 'beside the vintage vinyl record window', vi: 'cạnh khung cửa kính tiệm đĩa than cổ điển' },
  { en: 'in front of the neon arcade marquee', vi: 'trước bảng hiệu đèn neon rực rỡ khu trò chơi' },
  { en: 'near the marble museum courtyard fountain', vi: 'bên đài phun nước sân bảo tàng cẩm thạch' },
  { en: 'under fluttering sakura petals on the avenue', vi: 'dưới tán hoa rơi nhẹ dọc đại lộ thời trang' },
  { en: 'right outside the backstage velvet rope', vi: 'ngay trước dây nhung đỏ lối vào hậu trường sàn diễn' },
];

const OV_MOMENTS: Array<{ en: string; vi: string }> = [
  { en: 'a sudden golden sunset beam lights up your silhouette', vi: 'một vệt nắng chiều vàng rực chiếu thẳng vào phom đồ của bạn' },
  { en: 'a passing crowd pauses to admire your color coordination', vi: 'đám đông đi ngang dừng lại trầm trồ cách phối màu của bạn' },
  { en: 'a cool evening breeze catches the edge of your outfit', vi: 'cơn gió chiều mát rượi khẽ thổi bay tà áo của bạn' },
  { en: 'a street camera lens turns toward you for a candid shot', vi: 'một ống kính săn ảnh đường phố bất ngờ hướng về phía bạn' },
  { en: 'lo-fi jazz drifts out from an open upstairs balcony', vi: 'tiếng nhạc jazz du dương vọng xuống từ ban công tầng trên' },
  { en: 'neon reflections shimmer across the freshly washed pavement', vi: 'ánh đèn phản chiếu lấp lánh trên mặt vỉa hè vừa tưới mát' },
  { en: 'a fellow stylist gives your footwear an approving nod', vi: 'một stylist đi ngược chiều gật đầu tán thưởng đôi giày của bạn' },
];

const OV_STYLE_POOL: Array<{
  tag: StyleTag;
  sm: number;
  enText: string;
  viText: string;
  enNote: string;
  viNote: string;
}> = [
  { tag: 'daily', sm: 17, enText: 'Keep a relaxed, effortless stride with hands loose', viText: 'Giữ nhịp bước tự nhiên, phóng khoáng đầy thoải mái', enNote: 'Clean everyday main-character poise!', viNote: 'Thần thái đời thường tự nhiên cực cuốn!' },
  { tag: 'cozy', sm: 18, enText: 'Offer a warm café smile that softens the whole block', viText: 'Nở nụ cười ấm áp dịu dàng làm bừng sáng cả góc phố', enNote: 'Wholesome cozy aura radiates outward!', viNote: 'Năng lượng ấm áp lan tỏa khắp con phố!' },
  { tag: 'vintage', sm: 19, enText: 'Pause in a timeless three-quarter film-poster stance', viText: 'Dừng nhịp tạo góc nghiêng 3/4 đậm chất áp phích phim cổ điển', enNote: 'Pure nostalgic cinema magic!', viNote: 'Đậm chất điện ảnh hoài cổ vượt thời gian!' },
  { tag: 'hiphop', sm: 19, enText: 'Drop a crisp beat-synced shoulder bounce mid-step', viText: 'Nhún vai bắt nhịp đầy tự tin đậm chất đường phố', enNote: 'Undeniable street swagger!', viNote: 'Chất ngầu đường phố không thể trộn lẫn!' },
  { tag: 'elegant', sm: 20, enText: 'Glide upright with poised chin and red-carpet composure', viText: 'Lướt đi thanh lịch với dáng lưng thẳng chuẩn thảm đỏ', enNote: 'Regal gala presence!', viNote: 'Khí chất quý phái chuẩn dạ tiệc cao cấp!' },
  { tag: 'avant_garde', sm: 20, enText: 'Freeze into an unexpected sculptural gallery angle', viText: 'Đóng băng khoảnh khắc bằng một góc tạo dáng điêu khắc độc lạ', enNote: 'Art critics take frantic notes!', viNote: 'Giới phê bình nghệ thuật phải trầm trồ ghi chép!' },
  { tag: 'cyber', sm: 19, enText: 'Pivot sharply so neon highlights trace your rim outline', viText: 'Xoay góc sắc gọn để ánh đèn viền nổi bật phom trang phục', enNote: 'Futuristic photon framing!', viNote: 'Hiệu ứng viền sáng vị lai sắc lẹm!' },
  { tag: 'y2k', sm: 18, enText: 'Flash a playful pop-idol wink right at the lens', viText: 'Nháy mắt tinh nghịch chuẩn thần tượng Y2K thẳng vào ống kính', enNote: 'Instant viral fan-cam moment!', viNote: 'Khoảnh khắc fan-cam triệu lượt xem!' },
];

export const getVaultOpenVibeQuestion = (topic: QuizTopic, variantIdx: number): BilingualOpenVibe => {
  const safeIdx = ((variantIdx % VAULT_OV_PER_TOPIC) + VAULT_OV_PER_TOPIC) % VAULT_OV_PER_TOPIC;
  const id = `qv_ov_${topic}_${safeIdx}`;
  const setObj = OV_SETTINGS[safeIdx % OV_SETTINGS.length]!;
  const momObj = OV_MOMENTS[Math.floor(safeIdx / OV_SETTINGS.length) % OV_MOMENTS.length]!;

  const optsEn: OpenVibeOption[] = [];
  const optsVi: Array<{ text: string; note: string }> = [];
  for (let i = 0; i < 4; i += 1) {
    const pick = OV_STYLE_POOL[(safeIdx * 3 + i * 2) % OV_STYLE_POOL.length]!;
    optsEn.push({
      text: pick.enText,
      styleTag: pick.tag,
      smGain: pick.sm,
      note: pick.enNote,
    });
    optsVi.push({
      text: pick.viText,
      note: pick.viNote,
    });
  }

  return {
    en: {
      id,
      topic,
      prompt: `Right ${setObj.en}, ${momObj.en}. How do you channel the vibe?`,
      options: optsEn as Quad<OpenVibeOption>,
    },
    vi: {
      prompt: `Ngay ${setObj.vi}, ${momObj.vi}. Bạn xử lý thần thái thế nào?`,
      options: optsVi as Quad<{ text: string; note: string }>,
    },
  };
};

export const resolveVaultOpenVibeVi = (
  id: string
): { prompt: string; options: Quad<{ text: string; note: string }> } | null => {
  if (!id.startsWith('qv_ov_')) return null;
  const parts = id.split('_');
  if (parts.length !== 4) return null;
  const topic = parts[2] as QuizTopic;
  const idx = Number.parseInt(parts[3] ?? '0', 10);
  if (Number.isNaN(idx)) return null;
  return getVaultOpenVibeQuestion(topic, idx).vi;
};
