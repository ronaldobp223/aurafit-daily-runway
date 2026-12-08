import type {
  Language,
  OpenVibeOption,
  OpenVibeQuestion,
  QuizDifficulty,
  QuizQuestion,
  QuizRegion,
  QuizTopic,
  StyleTag,
  TrueFalseQuestion,
} from './types.ts';

type Quad<T> = [T, T, T, T];

type RegionalCulturalEntry = {
  /** Iconic regional item / landmark / idiom / scientist / star / animal / garment (native language of region) */
  subject: string;
  subjectEn: string;
  /** Defining signature trait / meaning / achievement (native language of region) */
  signature: string;
  signatureEn: string;
  /** Origin city, sub-region, era, or community hub (native language of region) */
  origin: string;
  originEn: string;
  /** Fun cultural fact shown after answering (native language of region) */
  fact: string;
  factEn: string;
};

type RegionDataset = {
  nativeLang: Language;
  regionTagNative: string;
  regionTagEn: string;
  streetSpotNative: string;
  streetSpotEn: string;
  topics: Record<QuizTopic, ReadonlyArray<RegionalCulturalEntry>>;
};

// ============================================================================
// 7 REGIONAL CULTURAL ENCYCLOPEDIAS (7 Regions x 7 Topics x 6 Entries = 294 core facts
// -> x4 Fact Angles + x2 True/False + x3 Open Vibe = 1,911+ Regional Questions!)
// ============================================================================

const REGIONAL_DATASETS: Record<QuizRegion, RegionDataset> = {
  vn: {
    nativeLang: 'vi',
    regionTagNative: 'Việt Nam',
    regionTagEn: 'Vietnam',
    streetSpotNative: 'phố đi bộ Hồ Gươm & đại lộ Sài Gòn',
    streetSpotEn: 'Hoan Kiem promenade & Saigon boulevard',
    topics: {
      lifestyle: [
        {
          subject: 'Cà phê phin sữa đá Sài Gòn',
          subjectEn: 'Saigon iced phin milk coffee',
          signature: 'Pha nhỏ giọt từ hạt Robusta đậm vị hoà sữa đặc có đường',
          signatureEn: 'Slow-dripped dark Robusta over sweetened condensed milk',
          origin: 'TP. Hồ Chí Minh & Tây Nguyên',
          originEn: 'Ho Chi Minh City & Central Highlands',
          fact: 'Việt Nam là quốc gia xuất khẩu cà phê Robusta lớn nhất thế giới!',
          factEn: 'Vietnam is the world’s #1 exporter of Robusta coffee!',
        },
        {
          subject: 'Cà phê trứng Giảng',
          subjectEn: 'Hanoi Egg Coffee (Ca phe trung)',
          signature: 'Lớp kem lòng đỏ trứng gà đánh bông béo mịn phủ trên cà phê nóng',
          signatureEn: 'Velvety whipped egg-yolk custard crowning hot espresso-strong coffee',
          origin: 'Phố cổ Hà Nội (1946)',
          originEn: 'Hanoi Old Quarter (1946)',
          fact: 'Cụ Nguyễn Văn Giảng sáng tạo món này năm 1946 khi sữa tươi khan hiếm tại Hà Nội.',
          factEn: 'Created in 1946 in Hanoi when fresh milk was scarce!',
        },
        {
          subject: 'Bánh mì vỏ giòn Việt Nam',
          subjectEn: 'Vietnamese crispy Banh Mi',
          signature: 'Ổ bánh vỏ mỏng ruột xốp kẹp pate, thịt nguội, đồ chua và ngò rí',
          signatureEn: 'Airy crackly baguette layered with pate, cold cuts, pickled carrots, and cilantro',
          origin: 'Sài Gòn & Hội An',
          originEn: 'Saigon & Hoi An',
          fact: 'Từ "banh mi" đã chính thức được đưa vào từ điển Oxford English Dictionary từ năm 2011!',
          factEn: '"Banh mi" entered the Oxford English Dictionary in 2011!',
        },
        {
          subject: 'Phở bò nước trong truyền thống',
          subjectEn: 'Traditional Vietnamese Beef Pho',
          signature: 'Nước dùng ninh xương bò trong veo thơm quế, hồi, thảo quả và gừng nướng',
          signatureEn: 'Clear beef-bone broth perfumed with charred ginger, star anise, and cinnamon',
          origin: 'Nam Định & Hà Nội',
          originEn: 'Nam Dinh & Hanoi',
          fact: 'Gừng và hành tím nướng cháy cạnh là bí quyết tạo mùi thơm thanh đặc trưng của nồi phở Bắc.',
          factEn: 'Charred ginger and shallots give Northern pho its unmistakable aroma.',
        },
        {
          subject: 'Trà sen Hồ Tây',
          subjectEn: 'West Lake Lotus Tea',
          signature: 'Ướp tỉ mỉ hàng ngàn gạo sen Bách Diệp suốt nhiều đêm liền',
          signatureEn: 'Green tea scented over multiple nights with plucked hundred-petal lotus anthers',
          origin: 'Quảng An, Tây Hồ (Hà Nội)',
          originEn: 'West Lake, Hanoi',
          fact: 'Cần tới khoảng 1.000–1.500 bông sen Bách Diệp mới ướp được 1 kg trà sen thượng hạng!',
          factEn: 'Up to 1,500 West Lake lotus blossoms are needed to scent 1 kg of tea!',
        },
        {
          subject: 'Cơm tấm sườn bì chả',
          subjectEn: 'Saigon Broken Rice (Com Tam)',
          signature: 'Hạt gạo tấm dẻo ăn kèm sườn nướng than, bì thính, chả trứng và mỡ hành',
          signatureEn: 'Steamed broken rice grains topped with charcoal-grilled pork chop and scallion oil',
          origin: 'Sài Gòn – Nam Bộ',
          originEn: 'Saigon & Mekong Delta',
          fact: 'Từ món ăn bình dân của thợ thuyền Nam Bộ, cơm tấm đã thành biểu tượng ẩm thực đêm lẫn sáng Sài Gòn.',
          factEn: 'Once a humble Mekong rice-millers’ meal, Com Tam is now Saigon culinary royalty.',
        },
      ],
      culture: [
        {
          subject: 'Nhã nhạc cung đình Huế',
          subjectEn: 'Hue Royal Court Music (Nha Nhac)',
          signature: 'Di sản văn hoá phi vật thể đầu tiên của Việt Nam được UNESCO vinh danh',
          signatureEn: 'Vietnam’s first UNESCO-recognized Intangible Cultural Heritage of Humanity',
          origin: 'Cố đô Huế (2003)',
          originEn: 'Imperial City of Hue (2003)',
          fact: 'Nhã nhạc vang lên trong các đại lễ triều Nguyễn với biên chế dàn nhạc lễ trang nghiêm.',
          factEn: 'Performed at Nguyen Dynasty imperial ceremonies and inscribed by UNESCO in 2003.',
        },
        {
          subject: 'Múa rối nước dân gian',
          subjectEn: 'Vietnamese Water Puppetry',
          signature: 'Nghệ nhân đứng sau mành tre điều khiển quân rối gỗ sung trên mặt nước',
          signatureEn: 'Artisans hidden behind bamboo screens steer lacquered fig-wood puppets across water',
          origin: 'Châu thổ sông Hồng (Thế kỷ XI)',
          originEn: 'Red River Delta (11th Century)',
          fact: 'Quân rối làm từ gỗ sung nhẹ nổi trên nước và phủ sơn ta chống thấm bền bỉ.',
          factEn: 'Carved from buoyant fig wood and sealed with traditional Vietnamese lacquer.',
        },
        {
          subject: 'Phố cổ Hội An đêm rằm đèn lồng',
          subjectEn: 'Hoi An Ancient Town Lantern Night',
          signature: 'Thương cảng cổ thế kỷ XVI–XVII tắt đèn điện thắp sáng hàng vạn đèn lồng lụa',
          signatureEn: 'Historic trading port glowing with silk lanterns every 14th lunar night',
          origin: 'Quảng Nam – Đà Nẵng',
          originEn: 'Quang Nam, Central Vietnam',
          fact: 'Đêm 14 âm lịch hằng tháng, phố cổ Hội An lung linh ánh đèn lồng và hoa đăng trên sông Hoài.',
          factEn: 'Every full-moon eve, electric lights dim along the Hoai River for silk lanterns.',
        },
        {
          subject: 'Tranh dân gian Đông Hồ',
          subjectEn: 'Dong Ho Folk Woodblock Prints',
          signature: 'In mộc bản trên giấy dó quét điệp óng ánh từ vỏ sò điệp tự nhiên',
          signatureEn: 'Woodblock prints pressed onto Do paper coated with crushed iridescent mother-of-pearl',
          origin: 'Thuận Thành, Bắc Ninh',
          originEn: 'Bac Ninh Province',
          fact: 'Màu đen từ than lá tre, màu vàng từ hoa hoè, màu đỏ từ sỏi son đồi tự nhiên!',
          factEn: 'All pigments come from nature: bamboo-leaf ash, pagoda flowers, and crushed shells!',
        },
        {
          subject: 'Trống đồng Đông Sơn',
          subjectEn: 'Dong Son Bronze Drum',
          signature: 'Hoạ tiết ngôi sao nhiều cánh ở mặt trống cùng chim Lạc và thuyền chiến',
          signatureEn: 'Central multi-ray sun star surrounded by flying Lac birds and ceremonial boats',
          origin: 'Văn hoá Đông Sơn (2.500+ năm trước)',
          originEn: 'Northern Vietnam Bronze Age',
          fact: 'Kỹ thuật đúc đồng tinh xảo của cư dân Việt cổ vẫn khiến giới khảo cổ thế giới kinh ngạc.',
          factEn: 'Masterpieces of ancient Southeast Asian lost-wax bronze casting.',
        },
        {
          subject: 'Không gian văn hoá Cồng chiêng Tây Nguyên',
          subjectEn: 'Central Highlands Gong Culture',
          signature: 'Mỗi chiếc chiêng mang hồn thiêng núi rừng, ngân vang quanh bếp lửa nhà rông',
          signatureEn: 'Polyphonic bronze gongs played in communal circle dances across highland villages',
          origin: '5 tỉnh Tây Nguyên',
          originEn: 'Vietnam Central Highlands',
          fact: 'Nghệ nhân chỉnh âm chiêng hoàn toàn bằng đôi tai nhạy bén và chiếc búa gõ thủ công!',
          factEn: 'Master tuners hammer each bronze gong entirely by ear!',
        },
      ],
      language: [
        {
          subject: 'Câu cửa miệng Gen Z "Đỉnh nóc, kịch trần, bay phấp phới"',
          subjectEn: 'Vietnamese Gen Z catchphrase "Dinh noc, kich tran, bay phap phoi"',
          signature: 'Lời khen bộ đồ hoặc màn trình diễn xuất sắc tới mức tối đa không đối thủ',
          signatureEn: 'Hyper-enthusiastic praise meaning absolute peak perfection beyond the roof',
          origin: 'Cộng đồng mạng Việt Nam & r/vozforums',
          originEn: 'Vietnamese social media & Reddit communities',
          fact: 'Cụm từ phủ sóng khắp mạng xã hội Việt Nam để tán thưởng những pha lên đồ quá xuất thần!',
          factEn: 'Used everywhere in Vietnam to hype an outfit or performance at 100/10 level!',
        },
        {
          subject: 'Thành ngữ "Ăn chắc mặc bền" sang "Ăn ngon mặc đẹp"',
          subjectEn: 'Vietnamese proverb shift to "An ngon mac dep"',
          signature: 'Phản ánh bước chuyển từ tiết kiệm thời khó khăn sang thưởng thức thẩm mỹ hiện đại',
          signatureEn: 'Cultural evolution from frugal durability toward culinary and sartorial artistry',
          origin: 'Kho tàng tục ngữ Việt Nam',
          originEn: 'Vietnamese folk proverbs',
          fact: 'Ngôn ngữ đời sống Việt luôn đặt chuyện ăn và mặc song hành để tả phong thái con người.',
          factEn: 'Vietnamese idioms pair cuisine and dress together to describe lifestyle harmony.',
        },
        {
          subject: 'Từ lóng "Keo lỳ tái châu" trong giới thời trang Việt',
          subjectEn: 'Vietnamese fashion slang "Keo ly"',
          signature: 'Khen thần thái cuốn hút, sắc sảo và phối đồ cực dính mắt trên sàn catwalk',
          signatureEn: 'Slang praising fierce, magnetic runway charisma and razor-sharp styling',
          origin: 'Cộng đồng Beauty & Fashion Việt',
          originEn: 'Vietnamese Runway & Pop fandoms',
          fact: 'Mỗi khi thí sinh tạo dáng cuối sàn diễn cực bén, khung bình luận sẽ ngập chữ "quá keo!"',
          factEn: 'Vietnamese runway chats erupt with "qua keo!" whenever a pose hits perfection.',
        },
        {
          subject: 'Hệ chữ Quốc ngữ La-tinh có dấu thanh điệu',
          subjectEn: 'Vietnamese Quoc Ngu Latin script with 6 tones',
          signature: 'Dùng bảng chữ cái La-tinh kết hợp hệ dấu mũ và 5 dấu thanh ghi trọn 6 thanh điệu',
          signatureEn: 'Latin alphabet enriched with diacritics to encode six distinct lexical tones',
          origin: 'Phát triển từ thế kỷ XVII – phổ cập thế kỷ XX',
          originEn: '17th–20th Century Vietnam',
          fact: 'Chỉ đổi một dấu thanh (như "ma, má, mà, mả, mã, mạ") là nghĩa từ đã thay đổi hoàn toàn!',
          factEn: 'Changing just the tone mark turns one syllable into six completely different words!',
        },
        {
          subject: 'Văn hoá xưng hô "Điểm 10 không có nhưng" trên Reddit/Mạng Việt',
          subjectEn: 'Vietnamese meme "10 points with zero buts"',
          signature: 'Khẳng định sự hoàn hảo tuyệt đối không tìm ra bất kỳ điểm trừ nào để bắt bẻ',
          signatureEn: 'Internet stamp of flawless approval leaving zero room for critique',
          origin: 'Meme học đường & thời trang Việt',
          originEn: 'Vietnamese meme culture',
          fact: 'Cực hợp để đóng dấu cho một bộ phối đồ vừa đúng chủ đề ngày vừa nổ chuỗi CSN!',
          factEn: 'The ultimate compliment when an outfit nails the daily theme!',
        },
        {
          subject: 'Chơi chữ nói lái tiếng Việt (như "hiện đại → hại điện")',
          subjectEn: 'Vietnamese spoonerism wordplay ("hien dai -> hai dien")',
          signature: 'Đảo âm đầu hoặc vần/thanh giữa hai tiếng để tạo nét dí dỏm thông minh',
          signatureEn: 'Swapping tones or finals between syllables for witty comedic irony',
          origin: 'Nghệ thuật ngôn từ dân gian & giới trẻ Việt',
          originEn: 'Vietnamese folk & youth wordplay',
          fact: 'Đồ Cyber gắn đầy đèn LED trên sàn diễn hay được fan Việt trêu vui là "hiện đại nên hơi hại điện"!',
          factEn: 'LED-packed cyber outfits are jokingly teased as "modern—and power-hungry!"',
        },
      ],
      science: [
        {
          subject: 'Hang Sơn Đoòng (Vườn quốc gia Phong Nha – Kẻ Bàng)',
          subjectEn: 'Son Doong Cave in Phong Nha-Ke Bang',
          signature: 'Hang động tự nhiên có thể tích lớn nhất thế giới với rừng nguyên sinh và mây riêng bên trong',
          signatureEn: 'World’s largest natural cave by volume, complete with its own underground jungle and clouds',
          origin: 'Quảng Bình, Việt Nam',
          originEn: 'Quang Binh, Vietnam',
          fact: 'Hang Sơn Đoòng rộng tới mức có thể chứa lọt cả một toà nhà chọc trời 40 tầng!',
          factEn: 'Its chambers are tall enough to fit a 40-story Manhattan skyscraper inside!',
        },
        {
          subject: 'Giáo sư Ngô Bảo Châu và Bổ đề cơ bản Langlands',
          subjectEn: 'Prof. Ngo Bao Chau & the Fundamental Lemma',
          signature: 'Nhà toán học Việt Nam đầu tiên giành Huy chương Fields danh giá năm 2010',
          signatureEn: 'First Vietnamese mathematician to win the prestigious Fields Medal in 2010',
          origin: 'Hà Nội • Giải Fields 2010',
          originEn: 'Hanoi • 2010 Fields Medal',
          fact: 'Chứng minh Bổ đề cơ bản của ông được tạp chí Time bình chọn vào Top 10 phát hiện khoa học năm 2009.',
          factEn: 'Time Magazine named his proof one of the Top 10 Scientific Discoveries of 2009.',
        },
        {
          subject: 'Giống gạo thơm ST25 của Kỹ sư Hồ Quang Cua',
          subjectEn: 'ST25 Fragrant Rice bred by Ho Quang Cua',
          signature: 'Giống lúa thơm Sóc Trăng đoạt danh hiệu "Gạo ngon nhất thế giới"',
          signatureEn: 'Soc Trang aromatic rice cultivar crowned World’s Best Rice',
          origin: 'Sóc Trăng – Đồng bằng sông Cửu Long',
          originEn: 'Soc Trang, Mekong Delta',
          fact: 'Hạt gạo ST25 thon dài, trắng trong, khi nấu toả hương lá dứa và cốm non tự nhiên.',
          factEn: 'Famous for its natural pandan-and-young-rice aroma and resilient Mekong genetics.',
        },
        {
          subject: 'Vệ tinh viễn thám VNREDSat-1 & NanoDragon',
          subjectEn: 'Vietnam’s NanoDragon & VNREDSat-1 satellites',
          signature: 'Bước tiến nghiên cứu chế tạo vệ tinh quan sát Trái Đất của các kỹ sư vũ trụ Việt Nam',
          signatureEn: 'Earth-observation and CubeSat engineering developed by Vietnam’s Space Center',
          origin: 'Trung tâm Vũ trụ Việt Nam (VNSC)',
          originEn: 'Vietnam National Space Center',
          fact: 'Vệ tinh hỗ trợ giám sát rừng ngập mặn, biến đổi khí hậu và bờ biển dài hơn 3.260 km.',
          factEn: 'Helps monitor Vietnam’s 3,260 km coastline and mangrove ecosystems.',
        },
        {
          subject: 'Địa hình Karst đá vôi cổ Vịnh Hạ Long',
          subjectEn: 'Ha Long Bay Mature Marine Karst Geology',
          signature: 'Gần 2.000 đảo đá vôi kiến tạo qua hàng trăm triệu năm ngập biển nhiệt đới',
          signatureEn: 'Nearly 2,000 limestone towers sculpted over 500 million years of marine karst evolution',
          origin: 'Quảng Ninh, Việt Nam',
          originEn: 'Quang Ninh, Vietnam',
          fact: 'UNESCO công nhận Vịnh Hạ Long – Quần đảo Cát Bà là Di sản Thiên nhiên Thế giới về địa chất địa mạo.',
          factEn: 'A textbook example of fengcong and fenglin marine tower karst.',
        },
        {
          subject: 'Tơ sen dệt thủ công từ cuống sen Việt Nam',
          subjectEn: 'Vietnamese Lotus-Stem Silk Fiber',
          signature: 'Rút từng sợi cellulose mảnh từ cuống sen tươi trong vòng 24 giờ để xe sợi dệt khăn',
          signatureEn: 'Micro-filaments hand-drawn from fresh lotus stems within 24 hours of harvest',
          origin: 'Mỹ Đức, Hà Nội (Nghệ nhân Phan Thị Thuận)',
          originEn: 'My Duc, Hanoi',
          fact: 'Vải tơ sen nhẹ thoáng, thoảng hương sen tự nhiên và thuộc nhóm sợi sinh học quý hiếm nhất thế giới!',
          factEn: 'One of the rarest biodegradable luxury plant fibers on Earth!',
        },
      ],
      pop: [
        {
          subject: 'Làn sóng V-Pop "See Tình" viral toàn cầu',
          subjectEn: 'Hoang Thuy Linh’s global viral V-Pop hit "See Tinh"',
          signature: 'Kết hợp giai điệu ngũ cung miền Tây Nam Bộ với dance-pop hiện đại khuấy đảo thế giới',
          signatureEn: 'Blends Mekong Delta pentatonic folk motifs with infectious modern synth-pop',
          origin: 'V-Pop Việt Nam',
          originEn: 'Vietnamese Pop Music',
          fact: 'Vũ điệu "See Tình" được hàng loạt ngôi sao thể thao và thần tượng quốc tế nhảy theo trên sân đấu!',
          factEn: 'Athletes and pop idols from Seoul to California danced to its chorus!',
        },
        {
          subject: 'Đội tuyển VCS & tinh thần cổ vũ Esports Việt Nam',
          subjectEn: 'VCS League & Vietnamese Esports Fandom',
          signature: 'Lối đánh giao tranh cống hiến máu lửa từng nhiều lần tạo địa chấn trước các ông lớn quốc tế',
          signatureEn: 'Fearless aggressive teamfighting style famous for pulling upsets at Worlds and MSI',
          origin: 'Cộng đồng Esports Việt Nam',
          originEn: 'Vietnam Esports Scene',
          fact: 'Pha Levi và GAM khuấy đảo sân khấu quốc tế đã đưa khu vực VCS thành cái tên ai cũng dè chừng!',
          factEn: 'Vietnam’s fearless jungle pathing earned global respect on the Worlds stage!',
        },
        {
          subject: 'Trò chơi Flappy Bird của Nguyễn Hà Đông',
          subjectEn: 'Flappy Bird by Hanoi indie developer Dong Nguyen',
          signature: 'Tựa game pixel tối giản từ Hà Nội từng đứng số 1 bảng xếp hạng App Store toàn cầu',
          signatureEn: 'Minimalist pixel-art mobile phenomenon coded in Hanoi that topped global charts',
          origin: 'Hà Nội (2013–2014)',
          originEn: 'Hanoi Indie Game Scene',
          fact: 'Chứng minh sức hút bất tận của đồ hoạ pixel art sắc nét và cơ chế gameplay thử thách!',
          factEn: 'Proved a solo pixel-art game from Vietnam could captivate the entire planet!',
        },
        {
          subject: 'Sân khấu concert "Anh Trai" & làn sóng thời trang biểu diễn Việt',
          subjectEn: 'Modern Vietnamese Stadium Pop Concerts',
          signature: 'Hàng vạn khán giả phối dresscode theo tông màu fandom phủ kín sân vận động',
          signatureEn: 'Tens of thousands of fans coordinating themed streetwear outfits at sold-out shows',
          origin: 'TP.HCM & Hà Nội',
          originEn: 'Ho Chi Minh City & Hanoi',
          fact: 'Văn hoá mặc dresscode đi xem concert đang bùng nổ mạnh mẽ trong giới trẻ Việt Nam!',
          factEn: 'Themed concert outfit coordination has become a massive youth fashion ritual in Vietnam.',
        },
        {
          subject: 'Điện ảnh Việt tại các Liên hoan phim Quốc tế (Cannes, Berlin)',
          subjectEn: 'Vietnamese Art Cinema at Cannes',
          signature: 'Thẩm mỹ khung hình giàu chất thơ ánh sáng nhiệt đới giành giải Camera d’Or danh giá',
          signatureEn: 'Poetic tropical cinematography winning the prestigious Caméra d’Or at Cannes',
          origin: 'Điện ảnh đương đại Việt Nam',
          originEn: 'Contemporary Vietnamese Cinema',
          fact: 'Phim nghệ thuật Việt Nam liên tục ghi dấu ấn tại Cannes, Venice và Berlin những năm gần đây!',
          factEn: 'Vietnamese directors have earned major acclaim at Cannes and Berlin.',
        },
        {
          subject: 'Nhạc Indie & Rock Việt đêm nhạc sinh viên',
          subjectEn: 'Vietnamese Indie Band Culture',
          signature: 'Giai điệu tự sự đời thường kết hợp phong cách retro-vintage bụi bặm gần gũi',
          signatureEn: 'Storytelling acoustic-synth indie paired with thrifted vintage streetwear',
          origin: 'Hà Nội & Đà Lạt & Sài Gòn',
          originEn: 'Hanoi, Da Lat & Saigon',
          fact: 'Áo khoác denim đồ si, túi tote vải bố và giày sneaker là combo kinh điển của đêm nhạc Indie Việt.',
          factEn: 'Thrifted denim jackets and canvas totes define Vietnam’s cozy indie gig aesthetic.',
        },
      ],
      animals: [
        {
          subject: 'Sao la — "Kỳ lân châu Á" của dãy Trường Sơn',
          subjectEn: 'Saola — the "Asian Unicorn" of the Annamite Range',
          signature: 'Loài thú sừng dài cực kỳ quý hiếm chỉ sinh sống tại rừng già Trường Sơn',
          signatureEn: 'Critically rare two-horned forest bovid discovered in 1992 in the Annamite Mountains',
          origin: 'Vườn quốc gia Vũ Quang & Bắc Trường Sơn',
          originEn: 'Vu Quang & Annamite Mountains, Vietnam',
          fact: 'Việc phát hiện Sao la năm 1992 là một trong những chấn động sinh học lớn nhất thế kỷ XX!',
          factEn: 'Its 1992 discovery stunned zoologists worldwide as a brand-new large mammal genus!',
        },
        {
          subject: 'Voọc mũi hếch Đông Bắc & Voọc chà vá chân nâu',
          subjectEn: 'Red-shanked Douc Langur ("Queen of Primates")',
          signature: 'Bộ lông 5 sắc màu rực rỡ như mặc áo gấm và tất đỏ cam giữa rừng Sơn Trà',
          signatureEn: 'Five-colored plumage resembling an embroidered silk jacket and crimson stockings',
          origin: 'Bán đảo Sơn Trà (Đà Nẵng)',
          originEn: 'Son Tra Peninsula, Da Nang',
          fact: 'Giới bảo tồn quốc tế mệnh danh Voọc chà vá chân nâu ở Sơn Trà là "Nữ hoàng của các loài linh trưởng"!',
          factEn: 'Often called the most colorfully dressed primate on Earth!',
        },
        {
          subject: 'Sếu đầu đỏ Vườn quốc gia Tràm Chim',
          subjectEn: 'Sarus Crane of Tram Chim National Park',
          signature: 'Loài chim cao nhất biết bay với vương miện đỏ thắm vũ điệu mùa nước nổi',
          signatureEn: 'Tallest flying bird species, famous for graceful courtship dances in Mekong wetlands',
          origin: 'Tam Nông, Đồng Tháp',
          originEn: 'Dong Thap, Mekong Delta',
          fact: 'Hình ảnh sếu đầu đỏ sải cánh truyền cảm hứng cho nhiều hoạ tiết gấm và áo dài Việt.',
          factEn: 'Its silhouette inspires countless Vietnamese silk paintings and Ao Dai motifs.',
        },
        {
          subject: 'Chó Phú Quốc xoáy lưng thông minh',
          subjectEn: 'Phu Quoc Ridgeback Dog',
          signature: 'Dải lông mọc xoáy ngược dọc sống lưng cùng bàn chân có màng bơi biển cực giỏi',
          signatureEn: 'Native island dog breed sporting a dorsal hair ridge and webbed paws for ocean swimming',
          origin: 'Đảo Phú Quốc, Kiên Giang',
          originEn: 'Phu Quoc Island, Vietnam',
          fact: 'Một trong ba giống chó có xoáy lưng tự nhiên hiếm hoi được biết đến trên thế giới!',
          factEn: 'One of only three natural ridgeback dog breeds in the world!',
        },
        {
          subject: 'Trâu nước đồng quê Việt Nam',
          subjectEn: 'Vietnamese Water Buffalo',
          signature: 'Người bạn hiền lành gắn liền với ruộng bậc thang và biểu tượng SEA Games 22',
          signatureEn: 'Iconic companion of terraced rice paddies and inspiration for the Golden Buffalo mascot',
          origin: 'Đồng bằng & Ruộng bậc thang Tây Bắc',
          originEn: 'Vietnamese Countryside & Terraced Highlands',
          fact: 'Chú Trâu Vàng từng là linh vật biểu tượng thân thương của thể thao Việt Nam!',
          factEn: 'Celebrated in folk flutes, lacquer paintings, and Dong Ho woodblock prints.',
        },
        {
          subject: 'Bướm phượng hoàng rừng Cúc Phương',
          subjectEn: 'Cuc Phuong Birdwing & Swallowtail Butterflies',
          signature: 'Hàng vạn cánh bướm vàng trắng bay rợp lối rừng già mỗi độ cuối xuân đầu hạ',
          signatureEn: 'Tens of thousands of golden-white butterflies swirling throughVietnam’s oldest national park',
          origin: 'Vườn quốc gia Cúc Phương (Ninh Bình)',
          originEn: 'Cuc Phuong National Park, Ninh Binh',
          fact: 'Mùa bướm Cúc Phương tháng 4–5 tạo nên khung cảnh thần tiên có thật ngoài đời!',
          factEn: 'Every April–May, forest trails transform into a living ribbon of butterflies.',
        },
      ],
      fashion: [
        {
          subject: 'Áo dài truyền thống tôn dáng Việt Nam',
          subjectEn: 'Vietnamese Ao Dai tunic & silk trousers',
          signature: 'Tà áo xẻ tà mềm mại từ eo phối cùng quần lụa ống rộng thanh thoát',
          signatureEn: 'Form-skimming split silk tunic flowing gracefully over wide-leg silk trousers',
          origin: 'Di sản trang phục Việt Nam',
          originEn: 'Vietnam National Sartorial Heritage',
          fact: 'Từ Áo ngũ thân Huế đến Áo dài tân thời, tà áo Việt vừa kín đáo vừa bay bổng trong từng bước đi!',
          factEn: 'Evolved from five-panel court robes into an international icon of fluid tailoring.',
        },
        {
          subject: 'Nón lá bài thơ xứ Huế',
          subjectEn: 'Hue Poem Conical Hat (Non Bai Tho)',
          signature: 'Soi dưới nắng mới hiện lên hình cầu Trường Tiền và vần thơ ẩn giữa hai lớp lá cọ mỏng',
          signatureEn: 'Hand-stitched palm-leaf hat revealing hidden poetry silhouettes when held to sunlight',
          origin: 'Làng nghề Tây Hồ, Huế',
          originEn: 'Hue Craft Villages',
          fact: 'Trong AuraFit, "Nón Lá Cyber LED" chính là bản biến tấu tương lai từ chiếc nón lá Việt!',
          factEn: 'AuraFit’s Cyber LED Non La pays futuristic tribute to this timeless silhouette!',
        },
        {
          subject: 'Hoạ tiết Chăn Con Công đỏ xanh huyền thoại',
          subjectEn: 'Iconic Vintage Peacock Floral Brocade ("Chan Con Cong")',
          signature: 'Sắc đỏ thắm phối hoa mẫu đơn và chim công xanh ngọc bùng nổ trào lưu streetwear Việt',
          signatureEn: 'Vibrant crimson cotton-brocade with emerald peacocks and peonies reborn in modern streetwear',
          origin: 'Ký ức thập niên 80–90 & Streetwear Việt đương đại',
          originEn: 'Vietnamese Retro Pop & Streetwear',
          fact: 'Quần Chăn Con Công trong tủ đồ AuraFit lấy cảm hứng trực tiếp từ biểu tượng hoài niệm này!',
          factEn: 'AuraFit’s Peacock Pants celebrate this beloved Vietnamese retro fabric!',
        },
        {
          subject: 'Lụa Vạn Phúc (Hà Đông) dệt hoa văn chìm',
          subjectEn: 'Van Phuc (Ha Dong) Woven Silk',
          signature: 'Mặt lụa mịn mát mùa hè, ấm mùa đông với hoa văn vân mây dệt nổi tinh tế',
          signatureEn: '千年-old silk village weaving luminous cloud-patterned satin by handloom',
          origin: 'Làng lụa Vạn Phúc, Hà Nội (1.000+ năm)',
          originEn: 'Van Phuc Silk Village, Hanoi',
          fact: 'Làng lụa Vạn Phúc đã đỏ khung cửi suốt hơn mười thế kỷ bên bờ sông Nhuệ!',
          factEn: 'Looms in Van Phuc have woven finest Vietnamese silk for over a millennium.',
        },
        {
          subject: 'Thổ cẩm dệt tay & nhuộm chàm của các dân tộc vùng cao',
          subjectEn: 'Vietnamese Highland Indigo & Brocade Weaving',
          signature: 'Sợi lanh se tay, vẽ sáp ong và nhuộm lá chàm tự nhiên tạo hoa văn hình học độc bản',
          signatureEn: 'Hand-spun hemp batik-patterned with beeswax and dyed deep midnight blue in natural indigo',
          origin: 'Tây Bắc & Tây Nguyên Việt Nam',
          originEn: 'Northwest Highlands & Central Highlands',
          fact: 'Nhiều nhà mốt quốc tế tìm đến vải lanh nhuộm chàm thủ công vùng cao Việt Nam vì độ bền sinh thái.',
          factEn: 'Beeswax resist-dyeing on hand-loomed hemp creates one-of-a-kind geometric art.',
        },
        {
          subject: 'Huyền thoại "Dép tổ ong huyền thoại" trăm lỗ',
          subjectEn: 'Vietnam’s Legendary Honeycomb PVC Sandals ("Dep To Ong")',
          signature: 'Đôi dép nhựa trắng ngà đục lỗ thoáng khí bền bỉ đi vào meme văn hoá đại chúng Việt',
          signatureEn: 'Indestructible ivory perforated slip-on sandals beloved across generations of Vietnamese meme lore',
          origin: 'Đời sống thường nhật Việt Nam từ thập niên 1980',
          originEn: '1980s–Present Vietnamese Street Icon',
          fact: 'Từ góc sân nhà tới sàn catwalk phá cách "3 giờ sáng", dép tổ ong là bảo vật bất tử!',
          factEn: 'An immortal everyday icon that even inspired high-fashion runway parodies!',
        },
      ],
    },
  },

  us_uk: {
    nativeLang: 'en',
    regionTagNative: 'US & UK',
    regionTagEn: 'US & UK',
    streetSpotNative: 'SoHo NYC & Shoreditch London',
    streetSpotEn: 'SoHo NYC & Shoreditch London',
    topics: {
      lifestyle: [
        {
          subject: 'New York Bodega Bacon, Egg & Cheese + Coffee',
          subjectEn: 'New York Bodega Bacon, Egg & Cheese + Coffee',
          signature: 'Served on a Kaiser roll wrapped in foil alongside a blue Greek-cup coffee',
          signatureEn: 'Served on a Kaiser roll wrapped in foil alongside a blue Greek-cup coffee',
          origin: 'New York City, USA',
          originEn: 'New York City, USA',
          fact: 'NYC’s blue-and-white "Anthora" paper coffee cup became a MoMA design classic!',
          factEn: 'NYC’s blue-and-white "Anthora" paper coffee cup became a MoMA design classic!',
        },
        {
          subject: 'British Afternoon Builder’s Tea & Scones',
          subjectEn: 'British Afternoon Builder’s Tea & Scones',
          signature: 'Strong black Assam/Kenya blend steeped briskly with a splash of milk',
          signatureEn: 'Strong black Assam/Kenya blend steeped briskly with a splash of milk',
          origin: 'London & Devon/Cornwall, UK',
          originEn: 'London & Devon/Cornwall, UK',
          fact: 'Devon spreads clotted cream before jam on scones, while Cornwall insists on jam first!',
          factEn: 'Devon spreads clotted cream before jam on scones, while Cornwall insists on jam first!',
        },
        {
          subject: 'Pacific Northwest Third-Wave Espresso Roasting',
          subjectEn: 'Pacific Northwest Third-Wave Espresso Roasting',
          signature: 'Single-origin pour-overs and velvety microfoam latte art on rainy mornings',
          signatureEn: 'Single-origin pour-overs and velvety microfoam latte art on rainy mornings',
          origin: 'Seattle & Portland, USA',
          originEn: 'Seattle & Portland, USA',
          fact: 'Rainy Cascadia helped ignite the modern specialty coffeehouse boom across North America.',
          factEn: 'Rainy Cascadia helped ignite the modern specialty coffeehouse boom across North America.',
        },
        {
          subject: 'London Borough Market Artisanal Brunch',
          subjectEn: 'London Borough Market Artisanal Brunch',
          signature: 'Historic Victorian railway arches filled with sourdough bakeries and specialty roasters',
          signatureEn: 'Historic Victorian railway arches filled with sourdough bakeries and specialty roasters',
          origin: 'Southwark, London (1,000+ years)',
          originEn: 'Southwark, London (1,000+ years)',
          fact: 'Traders have sold fresh food near London Bridge since at least the 11th century!',
          factEn: 'Traders have sold fresh food near London Bridge since at least the 11th century!',
        },
      ],
      culture: [
        {
          subject: 'Harlem Renaissance Jazz & Literary Boom',
          subjectEn: 'Harlem Renaissance Jazz & Literary Boom',
          signature: '1920s explosion of swing jazz, poetry, zoot tailoring, and modernist visual art',
          signatureEn: '1920s explosion of swing jazz, poetry, zoot tailoring, and modernist visual art',
          origin: 'Harlem, New York City',
          originEn: 'Harlem, New York City',
          fact: 'Duke Ellington and Langston Hughes reshaped global music, literature, and eveningwear!',
          factEn: 'Duke Ellington and Langston Hughes reshaped global music, literature, and eveningwear!',
        },
        {
          subject: 'Shakespeare’s Globe Open-Air Wooden O Theater',
          subjectEn: 'Shakespeare’s Globe Open-Air Wooden O Theater',
          signature: 'Standing "groundlings" watch Elizabethan drama inches from an oak thrust stage',
          signatureEn: 'Standing "groundlings" watch Elizabethan drama inches from an oak thrust stage',
          origin: 'Bankside, London (1599)',
          originEn: 'Bankside, London (1599)',
          fact: 'Rebuilt on the Thames with traditional oak timber pegs and Norfolk reed thatch!',
          factEn: 'Rebuilt on the Thames with traditional oak timber pegs and Norfolk reed thatch!',
        },
        {
          subject: 'Broadway Theater District Marquee Tradition',
          subjectEn: 'Broadway Theater District Marquee Tradition',
          signature: 'Dazzling incandescent bulb marquees along 42nd Street earning the nickname "The Great White Way"',
          signatureEn: 'Dazzling incandescent bulb marquees along 42nd Street earning the nickname "The Great White Way"',
          origin: 'Midtown Manhattan, USA',
          originEn: 'Midtown Manhattan, USA',
          fact: 'Broadway was one of the first streets in the world lit by electric theater signs in the 1890s!',
          factEn: 'Broadway was one of the first streets in the world lit by electric theater signs in the 1890s!',
        },
        {
          subject: 'Notting Hill Carnival Caribbean-London Parade',
          subjectEn: 'Notting Hill Carnival Caribbean-London Parade',
          signature: 'Feathered mas costumes, steelpan bands, and sound systems filling West London streets',
          signatureEn: 'Feathered mas costumes, steelpan bands, and sound systems filling West London streets',
          origin: 'West London, UK (since 1966)',
          originEn: 'West London, UK (since 1966)',
          fact: 'One of the largest street festivals in Europe, celebrating British-Caribbean heritage!',
          factEn: 'One of the largest street festivals in Europe, celebrating British-Caribbean heritage!',
        },
      ],
      language: [
        {
          subject: 'Classic Reddit "Banana for Scale" Unit of Measurement',
          subjectEn: 'Classic Reddit "Banana for Scale" Unit of Measurement',
          signature: 'Placing a yellow banana beside any mysterious object to prove its true dimensions',
          signatureEn: 'Placing a yellow banana beside any mysterious object to prove its true dimensions',
          origin: 'Reddit Front Page Lore (2013)',
          originEn: 'Reddit Front Page Lore (2013)',
          fact: 'AuraFit’s Duct-Tape Banana & Boba prop nods directly to art-world and Reddit banana lore!',
          factEn: 'AuraFit’s Duct-Tape Banana & Boba prop nods directly to art-world and Reddit banana lore!',
        },
        {
          subject: 'NYC & Hip-Hop Slang "Drip" & "Fit Check"',
          subjectEn: 'NYC & Hip-Hop Slang "Drip" & "Fit Check"',
          signature: 'Effortless head-to-toe swagger and showcasing every layered garment piece on camera',
          signatureEn: 'Effortless head-to-toe swagger and showcasing every layered garment piece on camera',
          origin: 'US Hip-Hop & r/streetwear',
          originEn: 'US Hip-Hop & r/streetwear',
          fact: 'r/streetwear popularized mirror and rooftop fit-check breakdowns across Reddit!',
          factEn: 'r/streetwear popularized mirror and rooftop fit-check breakdowns across Reddit!',
        },
        {
          subject: 'Cockney Rhyming Slang ("Apples and Pears" = Stairs)',
          subjectEn: 'Cockney Rhyming Slang ("Apples and Pears" = Stairs)',
          signature: 'Replacing an everyday word with a two-word rhyming phrase, then dropping the rhyme',
          signatureEn: 'Replacing an everyday word with a two-word rhyming phrase, then dropping the rhyme',
          origin: 'East End of London, UK',
          originEn: 'East End of London, UK',
          fact: '"Dog and bone" means phone, and "whistle and flute" means a sharp tailored suit!',
          factEn: '"Dog and bone" means phone, and "whistle and flute" means a sharp tailored suit!',
        },
        {
          subject: 'Reddit Acronym "TIL" (Today I Learned)',
          subjectEn: 'Reddit Acronym "TIL" (Today I Learned)',
          signature: 'Sharing surprising verified historical or scientific trivia discoveries with the community',
          signatureEn: 'Sharing surprising verified historical or scientific trivia discoveries with the community',
          origin: 'r/todayilearned (35M+ subscribers)',
          originEn: 'r/todayilearned (35M+ subscribers)',
          fact: 'One of Reddit’s longest-running knowledge communities since 2008!',
          factEn: 'One of Reddit’s longest-running knowledge communities since 2008!',
        },
      ],
      science: [
        {
          subject: 'NASA James Webb Space Telescope Golden Mirrors',
          subjectEn: 'NASA James Webb Space Telescope Golden Mirrors',
          signature: '18 hexagonal beryllium segments coated in microscopic pure gold to reflect infrared starlight',
          signatureEn: '18 hexagonal beryllium segments coated in microscopic pure gold to reflect infrared starlight',
          origin: 'NASA / ESA / CSA (L2 Orbit)',
          originEn: 'NASA / ESA / CSA (L2 Orbit)',
          fact: 'Across all 18 mirror segments, JWST uses less than 50 grams of ultra-thin vapor-deposited gold!',
          factEn: 'Across all 18 mirror segments, JWST uses less than 50 grams of ultra-thin vapor-deposited gold!',
        },
        {
          subject: 'Rosalind Franklin’s Photo 51 X-Ray Diffraction of DNA',
          subjectEn: 'Rosalind Franklin’s Photo 51 X-Ray Diffraction of DNA',
          signature: 'Crystallography X-pattern at King’s College London revealing DNA’s double-helix geometry',
          signatureEn: 'Crystallography X-pattern at King’s College London revealing DNA’s double-helix geometry',
          origin: 'King’s College London (1952)',
          originEn: 'King’s College London (1952)',
          fact: 'Photo 51 took 62 hours of X-ray exposure on a single hydrated DNA fiber!',
          factEn: 'Photo 51 took 62 hours of X-ray exposure on a single hydrated DNA fiber!',
        },
        {
          subject: 'Alan Turing & the Bletchley Park Bombe Machine',
          subjectEn: 'Alan Turing & the Bletchley Park Bombe Machine',
          signature: 'Foundational computer science pioneer who formalized algorithms and the Turing Test',
          signatureEn: 'Foundational computer science pioneer who formalized algorithms and the Turing Test',
          origin: 'Cambridge & Bletchley Park, UK',
          originEn: 'Cambridge & Bletchley Park, UK',
          fact: 'Turing’s portrait now appears on the Bank of England £50 polymer banknote!',
          factEn: 'Turing’s portrait now appears on the Bank of England £50 polymer banknote!',
        },
        {
          subject: 'Bell Labs Invention of the Silicon Transistor',
          subjectEn: 'Bell Labs Invention of the Silicon Transistor',
          signature: 'Replaced bulky vacuum tubes and sparked every modern smartphone and wearable LED',
          signatureEn: 'Replaced bulky vacuum tubes and sparked every modern smartphone and wearable LED',
          origin: 'Murray Hill, New Jersey (1947)',
          originEn: 'Murray Hill, New Jersey (1947)',
          fact: 'Modern chips pack billions of nano-transistors smaller than a single wavelength of visible light!',
          factEn: 'Modern chips pack billions of nano-transistors smaller than a single wavelength of visible light!',
        },
      ],
      pop: [
        {
          subject: 'The Met Gala First-Monday-in-May Red Carpet',
          subjectEn: 'The Met Gala First-Monday-in-May Red Carpet',
          signature: 'Annual Costume Institute benefit turning museum steps into theatrical avant-garde couture',
          signatureEn: 'Annual Costume Institute benefit turning museum steps into theatrical avant-garde couture',
          origin: 'Metropolitan Museum of Art, NYC',
          originEn: 'Metropolitan Museum of Art, NYC',
          fact: 'Founded by fashion publicist Eleanor Lambert in 1948 as a $50-ticket midnight supper!',
          factEn: 'Founded by fashion publicist Eleanor Lambert in 1948 as a $50-ticket midnight supper!',
        },
        {
          subject: 'Glastonbury Festival Muddy Wellies & Sequins Look',
          subjectEn: 'Glastonbury Festival Muddy Wellies & Sequins Look',
          signature: 'Pairing practical Hunter rain boots with vintage festival glitter and Britpop parkas',
          signatureEn: 'Pairing practical Hunter rain boots with vintage festival glitter and Britpop parkas',
          origin: 'Somerset, England',
          originEn: 'Somerset, England',
          fact: 'Kate Moss’s 2005 muddy Wellington boots + waistcoat look became iconic UK festival fashion!',
          factEn: 'Kate Moss’s 2005 muddy Wellington boots + waistcoat look became iconic UK festival fashion!',
        },
        {
          subject: '1973 Bronx Block Party Birth of Hip-Hop',
          subjectEn: '1973 Bronx Block Party Birth of Hip-Hop',
          signature: 'DJ Kool Herc isolating funk drum breaks at 1520 Sedgwick Avenue, sparking global streetwear',
          signatureEn: 'DJ Kool Herc isolating funk drum breaks at 1520 Sedgwick Avenue, sparking global streetwear',
          origin: 'The Bronx, New York (1973)',
          originEn: 'The Bronx, New York (1973)',
          fact: 'Tracksuits, shell-toe sneakers, and bucket hats rode hip-hop from Bronx parks to Paris runways!',
          factEn: 'Tracksuits, shell-toe sneakers, and bucket hats rode hip-hop from Bronx parks to Paris runways!',
        },
        {
          subject: 'Abbey Road Zebra Crossing Album Cover',
          subjectEn: 'Abbey Road Zebra Crossing Album Cover',
          signature: 'Four tailored 1969 suits striding single-file across a North London crosswalk',
          signatureEn: 'Four tailored 1969 suits striding single-file across a North London crosswalk',
          origin: 'St John’s Wood, London (1969)',
          originEn: 'St John’s Wood, London (1969)',
          fact: 'Photographer Iain Macmillan stood on a stepladder in the street for just 10 minutes to shoot it!',
          factEn: 'Photographer Iain Macmillan stood on a stepladder in the street for just 10 minutes to shoot it!',
        },
      ],
      animals: [
        {
          subject: 'North American Bald Eagle Conservation Comeback',
          subjectEn: 'North American Bald Eagle Conservation Comeback',
          signature: 'Snowy white-headed raptor building massive stick nests weighing over a metric ton',
          signatureEn: 'Snowy white-headed raptor building massive stick nests weighing over a metric ton',
          origin: 'North American Rivers & Coasts',
          originEn: 'North American Rivers & Coasts',
          fact: 'One record Bald Eagle nest in Ohio weighed nearly 2 tons after 34 years of renovations!',
          factEn: 'One record Bald Eagle nest in Ohio weighed nearly 2 tons after 34 years of renovations!',
        },
        {
          subject: 'Scottish Highland Cattle ("Hairy Coo")',
          subjectEn: 'Scottish Highland Cattle ("Hairy Coo")',
          signature: 'Double-layered wavy ginger bangs built to shrug off sideways Scottish gale rain',
          signatureEn: 'Double-layered wavy ginger bangs built to shrug off sideways Scottish gale rain',
          origin: 'Scottish Highlands, UK',
          originEn: 'Scottish Highlands, UK',
          fact: 'Their shaggy outer coat sheds rain while a downy undercoat insulates better than heavy wool!',
          factEn: 'Their shaggy outer coat sheds rain while a downy undercoat insulates better than heavy wool!',
        },
        {
          subject: 'California Sea Otter Kelp-Forest Keystone',
          subjectEn: 'California Sea Otter Kelp-Forest Keystone',
          signature: 'Densest fur in the animal kingdom—up to 150,000 hairs per square centimeter!',
          signatureEn: 'Densest fur in the animal kingdom—up to 150,000 hairs per square centimeter!',
          origin: 'Monterey Bay & Pacific Coast',
          originEn: 'Monterey Bay & Pacific Coast',
          fact: 'Sea otters keep a favorite rock tucked inside an underarm skin pocket to crack shellfish!',
          factEn: 'Sea otters keep a favorite rock tucked inside an underarm skin pocket to crack shellfish!',
        },
        {
          subject: 'Atlantic Puffin ("Sea Parrot" of UK Isles)',
          subjectEn: 'Atlantic Puffin ("Sea Parrot" of UK Isles)',
          signature: 'Tuxedo plumage paired with a bright orange-striped beak that glows under UV light',
          signatureEn: 'Tuxedo plumage paired with a bright orange-striped beak that glows under UV light',
          origin: 'Skomer Island & Scottish Coasts',
          originEn: 'Skomer Island & Scottish Coasts',
          fact: 'A puffin can carry over 60 small sand eels crosswise in its beak in a single dive!',
          factEn: 'A puffin can carry over 60 small sand eels crosswise in its beak in a single dive!',
        },
      ],
      fashion: [
        {
          subject: 'Savile Row Bespoke Tailoring Tradition',
          subjectEn: 'Savile Row Bespoke Tailoring Tradition',
          signature: 'Hand-cut wool suits requiring 50+ hours of hand-stitching and floating horsehair canvas',
          signatureEn: 'Hand-cut wool suits requiring 50+ hours of hand-stitching and floating horsehair canvas',
          origin: 'Mayfair, London (since 1803)',
          originEn: 'Mayfair, London (since 1803)',
          fact: 'The word "bespoke" originated on Savile Row when fabric was said to "be spoken for" by a client!',
          factEn: 'The word "bespoke" originated on Savile Row when fabric was said to "be spoken for" by a client!',
        },
        {
          subject: '1873 Copper-Riveted Indigo Denim Blue Jeans',
          subjectEn: '1873 Copper-Riveted Indigo Denim Blue Jeans',
          signature: 'Reinforced workwear trousers patented by Jacob Davis and Levi Strauss in San Francisco',
          signatureEn: 'Reinforced workwear trousers patented by Jacob Davis and Levi Strauss in San Francisco',
          origin: 'San Francisco, California (1873)',
          originEn: 'San Francisco, California (1873)',
          fact: 'Copper rivets stopped gold-miners’ pockets from ripping under heavy ore samples!',
          factEn: 'Copper rivets stopped gold-miners’ pockets from ripping under heavy ore samples!',
        },
        {
          subject: 'Vivienne Westwood Punk Tartan & Safety-Pin Couture',
          subjectEn: 'Vivienne Westwood Punk Tartan & Safety-Pin Couture',
          signature: 'Fused rebellious 1970s King’s Road punk DIY hardware with historical British tartans',
          signatureEn: 'Fused rebellious 1970s King’s Road punk DIY hardware with historical British tartans',
          origin: '430 King’s Road, London',
          originEn: '430 King’s Road, London',
          fact: 'Westwood turned Scottish tartan and corsetry into fearless anti-establishment high fashion!',
          factEn: 'Westwood turned Scottish tartan and corsetry into fearless anti-establishment high fashion!',
        },
        {
          subject: '1985 Air Jordan 1 "Banned" Sneaker Revolution',
          subjectEn: '1985 Air Jordan 1 "Banned" Sneaker Revolution',
          signature: 'Black-and-red leather high-tops that defied uniform rules and launched sneakerhead culture',
          signatureEn: 'Black-and-red leather high-tops that defied uniform rules and launched sneakerhead culture',
          origin: 'Chicago, USA (1985)',
          originEn: 'Chicago, USA (1985)',
          fact: 'Changed sneakers forever from gym equipment into collectible runway statement pieces!',
          factEn: 'Changed sneakers forever from gym equipment into collectible runway statement pieces!',
        },
      ],
    },
  },

  es_latam: {
    nativeLang: 'es',
    regionTagNative: 'España y Latinoamérica',
    regionTagEn: 'Spain & Latin America',
    streetSpotNative: 'Malasaña (Madrid) y Roma Norte (CDMX)',
    streetSpotEn: 'Malasaña Madrid & Roma Norte CDMX',
    topics: {
      lifestyle: [
        {
          subject: 'Café de Olla mexicano con canela y piloncillo',
          subjectEn: 'Mexican Cafe de Olla with cinnamon and piloncillo',
          signature: 'Café infusionado lentamente en olla de barro con canela, clavo y panela oscura',
          signatureEn: 'Clay-pot brewed coffee spiced with cinnamon bark and unrefined piloncillo cane sugar',
          origin: 'México',
          originEn: 'Mexico',
          fact: 'El barro cocido aporta un matiz mineral cálido imposible de replicar en acero inoxidable.',
          factEn: 'Earthenware clay pots lend a warm mineral sweetness unique to Mexican mornings.',
        },
        {
          subject: 'Ritual del Mate compartido con bombilla',
          subjectEn: 'Shared Yerba Mate gourd ritual',
          signature: 'Infusión de yerba mate cebada en calabaza a ~75–80 °C sin hervir el agua',
          signatureEn: 'Herbal yerba mate steeped in a gourd at ~75–80 °C and sipped through a metal bombilla',
          origin: 'Argentina, Uruguay y Paraguay',
          originEn: 'Argentina, Uruguay & Paraguay',
          fact: '¡Mover la bombilla después de cebar se considera pecado capital entre materos expertos!',
          factEn: 'Stirring the metal bombilla straw is jokingly forbidden by mate etiquette!',
        },
        {
          subject: 'Chocolate caliente espeso con churros madrileños',
          subjectEn: 'Madrid thick hot chocolate with crispy churros',
          signature: 'Taza de cacao denso al estilo español ideal tras una noche de gala o mañana fría',
          signatureEn: 'Velvety pudding-thick hot chocolate paired with ridged fried dough loops',
          origin: 'Madrid, España (siglo XIX)',
          originEn: 'Madrid, Spain (19th Century)',
          fact: 'Chocolaterías históricas como San Ginés sirven churros desde 1894 junto a la Puerta del Sol.',
          factEn: 'Historic Madrid chocolaterías have served dawn revellers nonstop since 1894!',
        },
        {
          subject: 'Sobremesa mediterránea y latinoamericana',
          subjectEn: 'Hispanic "Sobremesa" table conversation tradition',
          signature: 'El arte de quedarse charlando sin prisa en la mesa mucho después de terminar el postre',
          signatureEn: 'Lingering in warm conversation around the table long after the meal has finished',
          origin: 'España y toda Hispanoamérica',
          originEn: 'Spain & Latin America',
          fact: 'Pocos idiomas tienen una sola palabra tan precisa para celebrar la amistad sin mirar el reloj.',
          factEn: 'An untranslatable Hispanic word celebrating unhurried human connection.',
        },
      ],
      culture: [
        {
          subject: 'Ofrendas y flor de cempasúchil del Día de Muertos',
          subjectEn: 'Day of the Dead Marigold (Cempasuchil) Altars',
          signature: 'Pétalos naranjas luminosos, papel picado y calaveras de azúcar declarados Patrimonio UNESCO',
          signatureEn: 'Vibrant orange marigold petal paths, papel picado, and sugar skulls honored by UNESCO',
          origin: 'México',
          originEn: 'Mexico',
          fact: 'La tradición cree que el aroma y color brillante del cempasúchil guían a las almas de regreso.',
          factEn: 'Bright marigold petals are believed to light the path home for cherished ancestors.',
        },
        {
          subject: 'La Alhambra de Granada y sus mocárabes geométricos',
          subjectEn: 'The Alhambra of Granada & geometric tilework',
          signature: 'Palacio nazarí famoso por sus azulejos matemáticos infinitos y patios de agua',
          signatureEn: 'Nasrid palace famous for tessellated ceramic mosaics and tranquil courtyard fountains',
          origin: 'Granada, Andalucía (España)',
          originEn: 'Granada, Spain',
          fact: '¡Los artesanos de la Alhambra plasmaron los 17 grupos cristalográficos planos siglos antes que la matemática moderna!',
          factEn: 'Its tile artisans mastered all 17 wallpaper symmetry groups centuries ago!',
        },
        {
          subject: 'Ciudadela inca de Machu Picchu en piedra seca',
          subjectEn: 'Inca Citadel of Machu Picchu ashlar masonry',
          signature: 'Bloques de granito tallados al milímetro sin mortero capaces de resistir sismos andinos',
          signatureEn: 'Precision-cut granite stones fitted without mortar so tightly a knife blade cannot pass',
          origin: 'Cusco, Perú (siglo XV)',
          originEn: 'Cusco, Peru (15th Century)',
          fact: 'Durante un terremoto, las piedras incas "bailan" levemente y vuelven a encajar sin derrumbarse.',
          factEn: 'Engineered to absorb Andean earthquakes without mortar cracking!',
        },
        {
          subject: 'Realismo mágico literario de Gabriel García Márquez',
          subjectEn: 'Latin American Magical Realism Literature',
          signature: 'Entrelazar lo maravilloso y mítico como parte cotidiana de la vida latinoamericana',
          signatureEn: 'Weaving mythical wonder seamlessly into everyday Latin American reality',
          origin: 'Aracataca, Colombia • Premio Nobel 1982',
          originEn: 'Colombia • 1982 Nobel Prize',
          fact: 'García Márquez acudió a recibir el Nobel en Estocolmo vistiendo un liqui-liqui blanco caribeño en vez de frac europeo.',
          factEn: 'He famously accepted the Nobel Prize wearing a white Caribbean liqui-liqui instead of a tailcoat!',
        },
      ],
      language: [
        {
          subject: 'Signos de apertura invertidos (¿ y ¡) exclusivos del español',
          subjectEn: 'Inverted opening punctuation marks (¿ and ¡) unique to Spanish',
          signature: 'Anuncian desde la primera sílaba la entonación interrogativa o exclamativa de la frase',
          signatureEn: 'Signals question or exclamation pitch right from the very first word of a long sentence',
          origin: 'Real Academia Española (1754)',
          originEn: 'Royal Spanish Academy (1754)',
          fact: '¡El español es el único gran idioma global que abre y cierra preguntas con signos simétricos!',
          factEn: 'Spanish is the only major world language to frame sentences with opening ¿ and ¡ marks!',
        },
        {
          subject: 'Jerga hispana en Reddit: "¡Qué fachero / Qué pintaza!"',
          subjectEn: 'Hispanic fashion slang "¡Qué fachero!" / "¡Qué pintaza!"',
          signature: 'Elogio callejero en Argentina, España y LatAm para quien lleva un conjunto impecable',
          signatureEn: 'Beloved Rioplatense and Spanish praise for an effortlessly sharp outfit ("facha")',
          origin: 'r/argentina • r/es • r/mexico',
          originEn: 'Hispanic Reddit Communities',
          fact: '"Tirar facha" nació del italiano "faccia" y hoy corona cualquier look ganador en redes hispanas.',
          factEn: '"Tirar facha" is the ultimate compliment for an iconic street outfit across LatAm!',
        },
        {
          subject: 'Polisemia de la palabra mexicana "¡Chido / Padre!" y española "¡Mola!"',
          subjectEn: 'Regional Spanish cool-slang ("¡Qué chido!" vs "¡Cómo mola!")',
          signature: 'Cada país hispanohablante tiene su sello propio para decir que algo tiene estilo brutal',
          signatureEn: 'Every Spanish-speaking nation boasts its own signature word for pure coolness',
          origin: 'México, Colombia ("bacano"), Chile ("bacán"), España ("mola")',
          originEn: 'Pan-Hispanic Slang',
          fact: 'En un mismo hilo de Reddit en español verás "chido", "chévere", "bacán", "copado" y "guay" conviviendo.',
          factEn: 'One Hispanic Reddit thread can unite "chido", "chévere", "bacán", and "guay" in harmony!',
        },
        {
          subject: 'Trabalenguas clásico "Tres tristes tigres tragaban trigo"',
          subjectEn: 'Classic Spanish tongue-twister "Tres tristes tigres"',
          signature: 'Prueba maestra de dicción para la vibrante múltiple "tr" y "rr" del español',
          signatureEn: 'Iconic rolled-R articulation challenge known across the Spanish-speaking world',
          origin: 'Tradición oral hispana',
          originEn: 'Hispanic Oral Tradition',
          fact: 'Los presentadores de pasarela y teatro lo usan para calentar la voz antes de salir a escena.',
          factEn: 'Stage hosts use it backstage to warm up crisp diction before live shows!',
        },
      ],
      science: [
        {
          subject: 'Santiago Ramón y Cajal y la Doctrina de la Neurona',
          subjectEn: 'Santiago Ramon y Cajal — Father of Modern Neuroscience',
          signature: 'Dibujó al microscopio las redes neuronales demostrando que las neuronas son células individuales',
          signatureEn: 'Proved the nervous system is made of discrete neurons and drew breathtaking ink brain maps',
          origin: 'España • Premio Nobel de Medicina 1906',
          originEn: 'Spain • 1906 Nobel Prize',
          fact: 'Sus dibujos científicos a tinta son tan bellos que hoy se exhiben en museos de arte contemporáneo.',
          factEn: 'His scientific ink drawings of neurons are exhibited in art museums worldwide!',
        },
        {
          subject: 'Mario Molina y la protección de la capa de ozono',
          subjectEn: 'Mexican Nobel chemist Mario Molina & the Ozone Layer',
          signature: 'Descubrió cómo los gases CFC destruían el ozono estratosférico, impulsando el Protocolo de Montreal',
          signatureEn: 'Discovered CFC depletion of Earth’s ozone shield, leading to the Montreal Protocol',
          origin: 'Ciudad de México • Premio Nobel de Química 1995',
          originEn: 'Mexico City • 1995 Nobel Prize in Chemistry',
          fact: 'Gracias a su hallazgo, la capa de ozono que protege nuestra piel de rayos UV se está recuperando.',
          factEn: 'His atmospheric research helped save Earth’s UV-protective ozone layer!',
        },
        {
          subject: 'Observatorio ALMA en el Desierto de Atacama',
          subjectEn: 'ALMA Radio Telescope Array in the Atacama Desert',
          signature: '66 antenas a 5.000 metros de altitud bajo el cielo más seco y limpio del planeta',
          signatureEn: '66 precision antennas at 5,000m altitude under Earth’s clearest, driest night skies',
          origin: 'Atacama, Chile',
          originEn: 'Atacama Desert, Chile',
          fact: 'ALMA participó en capturar la primera imagen histórica de un agujero negro supermasivo.',
          factEn: 'ALMA helped capture humanity’s first direct image of a black hole shadow!',
        },
        {
          subject: 'Invención de la televisión a color por Guillermo González Camarena',
          subjectEn: 'Guillermo Gonzalez Camarena’s Chromoscopic Color TV System',
          signature: 'Patentó con solo 23 años el sistema tricromático secuencial de campos para TV en color',
          signatureEn: 'Patented an early trichromatic color television adapter at just 23 years old',
          origin: 'Guadalajara / CDMX, México (1940)',
          originEn: 'Mexico (1940)',
          fact: '¡La NASA usó una versión de su sistema cromoscópico en las misiones Voyager para fotografiar Júpiter!',
          factEn: 'NASA used his compact color camera design aboard Voyager 1 to photograph Jupiter!',
        },
      ],
      pop: [
        {
          subject: 'Explosión global de la música urbana latina y el Flamenco fusión',
          subjectEn: 'Global rise of Latin Urban Pop & Flamenco Fusion',
          signature: 'Mezclar palmas flamencas o ritmos caribeños con estética futurista de motos y neón',
          signatureEn: 'Fusing traditional flamenco handclaps and Caribbean rhythms with neon biker couture',
          origin: 'Barcelona, San Juan, Medellín y CDMX',
          originEn: 'Spain, Puerto Rico, Colombia & Mexico',
          fact: 'Álbumes en español encabezan hoy las listas globales de streaming sin cambiar una sola palabra al inglés.',
          factEn: 'Spanish-language albums now top global charts without translating a single lyric!',
        },
        {
          subject: 'Cine de Guillermo del Toro y sus criaturas artesanales',
          subjectEn: 'Guillermo del Toro’s Gothic Fairy-Tale Cinema',
          signature: 'Vestuario barroco, paletas ámbar-turquesa y efectos prácticos premiados con el Óscar',
          signatureEn: 'Oscar-winning stop-motion and dark fairy-tale costume artistry',
          origin: 'Guadalajara, México',
          originEn: 'Guadalajara, Mexico',
          fact: 'Su estética demuestra que lo extraño y monstruoso puede vestir con elegancia poética.',
          factEn: 'Proves eccentric monster-inspired silhouettes belong in high art!',
        },
        {
          subject: 'La Velada del Año y el récord mundial de streaming hispano',
          subjectEn: 'Hispanic Twitch/Streaming Stadium Phenomena ("La Velada")',
          signature: 'Eventos creados por streamers hispanos que llenan estadios enteros con alfombra roja propia',
          signatureEn: 'Spanish-speaking creators selling out 80,000-seat stadiums and breaking global live-view records',
          origin: 'Comunidad hispana de internet (Madrid / LatAm)',
          originEn: 'Hispanic Creator Scene',
          fact: 'Superó más de 3,8 millones de espectadores simultáneos en directo con pasarela de invitados.',
          factEn: 'Shattered world livestream concurrency records past 3.8 million simultaneous viewers!',
        },
        {
          subject: 'Lucha Libre mexicana y sus máscaras sagradas de lentejuelas',
          subjectEn: 'Mexican Lucha Libre sequined masks',
          signature: 'Máscaras bordadas a mano donde cada luchador defiende su identidad mítica sobre el ring',
          signatureEn: 'Hand-stitched metallic masks carrying heroic folklore and vibrant arena showmanship',
          origin: 'Arena México, CDMX',
          originEn: 'Mexico City',
          fact: 'El Santo jamás se quitó su máscara plateada en público, llevando el misterio a nivel legendario.',
          factEn: 'Legendary luchador El Santo wore his silver mask even at formal galas!',
        },
      ],
      animals: [
        {
          subject: 'Ajolote mexicano (Ambystoma mexicanum)',
          subjectEn: 'Mexican Axolotl salamander',
          signature: 'Anfibio sonriente con branquias plumosas rosas capaz de regenerar extremidades y órganos enteros',
          signatureEn: 'Smiling pink-gilled salamander capable of regenerating limbs, heart, and spinal tissue',
          origin: 'Canales de Xochimilco, Ciudad de México',
          originEn: 'Xochimilco, Mexico City',
          fact: 'Es tan querido en México que protagoniza el billete morado de 50 pesos que muchos coleccionan sin gastar.',
          factEn: 'So beloved in Mexico that citizens hoard the 50-peso axolotl banknote as good luck!',
        },
        {
          subject: 'Cóndor Andino de los cielos sudamericanos',
          subjectEn: 'Andean Condor',
          signature: 'Una de las aves voladoras más grandes del planeta con más de 3 metros de envergadura y collar blanco',
          signatureEn: 'Soaring over 3 meters in wingspan with a crisp white feather ruff around its neck',
          origin: 'Cordillera de los Andes',
          originEn: 'Andes Mountains',
          fact: 'Puede planear más de 160 km aprovechando corrientes térmicas sin batir las alas casi ni una vez.',
          factEn: 'Can glide over 160 km on mountain thermals while flapping for less than 1% of its flight!',
        },
        {
          subject: 'Lince ibérico de Sierra Morena y Doñana',
          subjectEn: 'Iberian Lynx conservation triumph',
          signature: 'Felino de orejas pinceladas negras que protagonizó la mayor recuperación de fauna en Europa',
          signatureEn: 'Tufted-ear wildcat that bounced back from fewer than 100 individuals to over 2,000',
          origin: 'Península Ibérica (España y Portugal)',
          originEn: 'Iberian Peninsula',
          fact: 'Pasó de menos de 100 ejemplares en 2002 a superar los 2.000 gracias a la conservación ibérica.',
          factEn: 'One of the greatest wild feline conservation recoveries of the 21st century!',
        },
        {
          subject: 'Quetzal resplandeciente de los bosques nubosos',
          subjectEn: 'Resplendent Quetzal of cloud forests',
          signature: 'Plumaje verde esmeralda iridiscente y cola gemela de casi un metro venerada por mayas y aztecas',
          signatureEn: 'Iridescent emerald plumage and twin tail streamers revered in Mesoamerican art',
          origin: 'Chiapas, Guatemala y Costa Rica',
          originEn: 'Mesoamerican Cloud Forests',
          fact: 'Sus plumas cambian de verde esmeralda a azul zafiro según el ángulo de la luz solar.',
          factEn: 'Optical feather barbules shift from emerald green to sapphire blue in sunlight!',
        },
      ],
      fashion: [
        {
          subject: 'Cristóbal Balenciaga — "El Arquitecto de la Alta Costura"',
          subjectEn: 'Cristobal Balenciaga — Architect of Haute Couture',
          signature: 'Revolucionó la silueta del siglo XX con volúmenes escultóricos como el vestido globo y saco',
          signatureEn: 'Reinvented 20th-century silhouettes with sculptural cocoon coats and balloon hems',
          origin: 'Getaria, País Vasco (España)',
          originEn: 'Getaria, Spain',
          fact: 'Christian Dior dijo: "La alta costura es una orquesta cuyo único director es Balenciaga".',
          factEn: 'Christian Dior called Balenciaga "the master of us all"!',
        },
        {
          subject: 'Indumentaria Tehuana inmortalizada por Frida Kahlo',
          subjectEn: 'Zapotec Tehuana floral huipil worn by Frida Kahlo',
          signature: 'Huipil de terciopelo bordado con flores vibrantes, falda con holán de encaje y trenzas con flores',
          signatureEn: 'Hand-embroidered floral velvet huipil tunic, lace-trimmed skirt, and braided flower crown',
          origin: 'Istmo de Tehuantepec, Oaxaca (México)',
          originEn: 'Oaxaca, Mexico',
          fact: 'Convirtió el bordado indígena mexicano en símbolo universal de identidad y vanguardia artística.',
          factEn: 'Turned indigenous Oaxacan embroidery into an international icon of fearless self-expression.',
        },
        {
          subject: 'Fibra de Vicuña y Alpaca de los Andes',
          subjectEn: 'Andean Vicuna & Baby Alpaca luxury wool',
          signature: 'Una de las fibras naturales más finas y cálidas del mundo (~12 micras), tejida de forma sostenible',
          signatureEn: 'Ultra-fine 12-micron golden fleece shorn sustainably from wild high-altitude camelids',
          origin: 'Altiplano de Perú, Bolivia, Chile y Argentina',
          originEn: 'Andean Highlands',
          fact: 'En tiempos incas, las prendas de lana de vicuña estaban reservadas exclusivamente a la realeza.',
          factEn: 'In Inca law, golden vicuña cloth was reserved strictly for royal garments!',
        },
        {
          subject: 'Volantes flamencos y mantón de Manila bordado en seda',
          subjectEn: 'Andalusian Flamenco ruffles & embroidered silk shawl',
          signature: 'Flecos de seda anudados a mano y lunares que cobran vida cinética con cada giro de baile',
          signatureEn: 'Hand-knotted silk fringes and cascading polka-dot flounces engineered for dramatic movement',
          origin: 'Sevilla y Jerez, España',
          originEn: 'Seville, Spain',
          fact: 'El traje de flamenca es el único traje regional europeo que evoluciona cada año en sus propias pasarelas.',
          factEn: 'Flamenco dress is the only traditional European costume with annual seasonal runway collections!',
        },
      ],
    },
  },

  de_dach: {
    nativeLang: 'de',
    regionTagNative: 'DACH (DE•AT•CH)',
    regionTagEn: 'DACH (Germany • Austria • Switzerland)',
    streetSpotNative: 'Berlin-Mitte, Wiener Ringstraße & Zürich',
    streetSpotEn: 'Berlin-Mitte, Vienna Ringstraße & Zurich',
    topics: {
      lifestyle: [
        {
          subject: 'Wiener Kaffeehauskultur & Melange auf dem Silbertablett',
          subjectEn: 'Viennese Coffeehouse Melange with a glass of tap water',
          signature: 'Espresso mit heißer Milch und Milchschaumhaube, traditionell mit einem Glas Wasser serviert',
          signatureEn: 'Velvety espresso-milk Melange served unhurriedly on a silver tray with a glass of water',
          origin: 'Wien, Österreich (UNESCO-Kulturerbe)',
          originEn: 'Vienna, Austria (UNESCO Heritage)',
          fact: 'Das Glas Wasser zeigt Gastfreundschaft — man darf stundenlang Zeitung lesen, ohne nachzubestellen!',
          factEn: 'In Vienna’s historic cafés, one Melange buys you hours of quiet reading!',
        },
        {
          subject: 'Sonntägliches "Kaffee und Kuchen" um 15:30 Uhr',
          subjectEn: 'German Sunday "Kaffee und Kuchen" afternoon ritual',
          signature: 'Gemütliche Nachmittagsrunde mit Filterkaffee, Schwarzwälder Kirschtorte oder Streuselkuchen',
          signatureEn: 'Cozy afternoon pause pairing fresh filter coffee with Black Forest or plum crumble cake',
          origin: 'Deutschland, Österreich & Schweiz',
          originEn: 'Germany, Austria & Switzerland',
          fact: 'Seit dem 17. Jahrhundert der heilige gemütliche Ankerpunkt jedes deutschen Wochenendes!',
          factEn: 'A cherished afternoon social anchor across Germany since the 17th century.',
        },
        {
          subject: 'Apfelschorle & Paulaner Spezi Kultgetränke',
          subjectEn: 'German Apfelschorle & Spezi sparkling drinks',
          signature: 'Spritzige Mischung aus Apfelsaft und Mineralwasser bzw. Cola-Orangenlimonade',
          signatureEn: 'Crisp sparkling apple spritzer and cola-orange Spezi beloved across r/de & r/SpeziVerbrechenDE',
          origin: 'Deutschland (r/de Kult)',
          originEn: 'Germany',
          fact: 'Auf deutschem Reddit gibt es sogar eigene Subreddits, die leidenschaftlich über das beste Spezi debattieren!',
          factEn: 'German Reddit hosts entire subreddits fiercely rating cola-orange Spezi mixes!',
        },
        {
          subject: ' Pfandsystem & Mehrwegkultur im Alltag',
          subjectEn: 'German Pfand bottle-return sustainability system',
          signature: 'Bis zu 98 % Rückgabequote für Pfandflaschen — Nachhaltigkeit als tägliche Routine',
          signatureEn: 'World-leading 98% bottle deposit recycling loop built into every supermarket visit',
          origin: 'Deutschland',
          originEn: 'Germany',
          fact: '"Pfand gehört daneben" ist ein ungeschriebenes Gesetz sozialer Solidarität in deutschen Städten.',
          factEn: 'Achieves one of the highest beverage container recycling rates on Earth!',
        },
      ],
      culture: [
        {
          subject: 'Staatliches Bauhaus (Weimar & Dessau, 1919)',
          subjectEn: 'Bauhaus Modernist School of Design (1919)',
          signature: '"Form folgt Funktion" — klare Geometrie, Primärfarben und Stahlrohr-Design',
          signatureEn: '"Form follows function" — clean geometric lines, primary colors, and tubular steel',
          origin: 'Weimar, Dessau & Berlin',
          originEn: 'Weimar & Dessau, Germany',
          fact: 'Obwohl das Bauhaus nur 14 Jahre bestand, prägte es moderne Architektur, Typografie und Mode weltweit!',
          factEn: 'Active for just 14 years, Bauhaus reshaped modern design across the entire globe!',
        },
        {
          subject: 'Wiener Sezession & Gustav Klimts "Goldene Periode"',
          subjectEn: 'Vienna Secession & Gustav Klimt’s Gold-Leaf Art',
          signature: 'Echtes Blattgold verschmolzen mit geometrischen Spiralen und fließenden Roben in "Der Kuss"',
          signatureEn: 'Real gold leaf fused with shimmering mosaic robes in "The Kiss" (1908)',
          origin: 'Wien, Österreich',
          originEn: 'Vienna, Austria',
          fact: 'Über dem Eingang der Wiener Sezession glänzt das Motto: "Der Zeit ihre Kunst, der Kunst ihre Freiheit".',
          factEn: 'Its golden dome bears the motto: "To every age its art, to art its freedom."',
        },
        {
          subject: 'Schweizer Typografie (International Typographic Style)',
          subjectEn: 'Swiss Grid System & Helvetica Typography',
          signature: 'Mathematische Rasterlayouts und zeitlose serifenlose Klarheit aus Zürich und Basel',
          signatureEn: 'Asymmetric mathematical grids and Helvetica sans-serif clarity born in 1950s Switzerland',
          origin: 'Zürich & Münchenstein, Schweiz (1957)',
          originEn: 'Zurich & Basel, Switzerland',
          fact: 'Von U-Bahn-Schildern in New York bis zu Mode-Magazinen nutzt die halbe Welt Schweizer Schriftdesign!',
          factEn: 'Helvetica ("Swiss" in Latin) guides commuters and fashion mastheads worldwide!',
        },
        {
          subject: 'Kölner Dom & UNESCO-Museumsinsel Berlin',
          subjectEn: 'Cologne Cathedral & Berlin Museum Island',
          signature: '632 Jahre Bauzeit für gotische Zwillingstürme und fünf Weltklasse-Museen mitten in der Spree',
          signatureEn: '632 years of Gothic stonework alongside five neoclassical museums on the Spree river',
          origin: 'Köln & Berlin, Deutschland',
          originEn: 'Cologne & Berlin, Germany',
          fact: 'Die mittelalterlichen Baupläne aus dem Jahr 1248 wurden im 19. Jahrhundert auf einem Dachboden wiederentdeckt!',
          factEn: 'Original medieval parchment blueprints were rediscovered in an attic to finish its 157m spires!',
        },
      ],
      language: [
        {
          subject: '"Es ist Mittwoch, meine Kerle!" — Der r/de Mittwochsfrosch',
          subjectEn: 'German Reddit’s beloved "Mittwochsfrosch" (Wednesday Frog)',
          signature: 'Jeden Mittwoch feiert das deutschsprachige Reddit handgezeichnete Kunstwerke eines gemütlichen Frosches',
          signatureEn: 'Weekly artistic frog illustrations celebrating Wednesday hump-day across r/de and r/ich_iel',
          origin: 'r/de & r/ich_iel Tradition',
          originEn: 'German Reddit Lore',
          fact: 'AuraFits gemütlicher Frosch-Anglerhut ("Cozy Frog Bucket") passt perfekt zum heiligen Mittwochsfrosch!',
          factEn: 'AuraFit’s Cozy Frog Bucket Hat is practically official Wednesday Frog couture!',
        },
        {
          subject: 'Deutsche Bandwurmwörter & "Fingerspitzengefühl"',
          subjectEn: 'Untranslatable German compound words like "Fingerspitzengefühl"',
          signature: 'Feines intuitives Gespür in den Fingerspitzen — unverzichtbar beim Schneidern und Stylen',
          signatureEn: 'Literally "fingertip feeling" — intuitive tact, precision, and flair exported straight into English',
          origin: 'Deutscher Sprachschatz',
          originEn: 'German Language',
          fact: 'Auch Wörter wie "Zeitgeist", "Wanderlust" und "Doppelgänger" wurden weltweit übernommen!',
          factEn: 'Along with "Zeitgeist", German compound words describe style moods with surgical precision!',
        },
        {
          subject: 'Jugendwort & Street-Slang "Wild / Wyld" & "Stabiler Fit"',
          subjectEn: 'DACH Streetwear praise "Stabiler Fit!" & "Ehrenmann"',
          signature: 'Höchstes Lob auf der Straße, wenn Sneaker, Schnitt und Haltung absolut sitzen',
          signatureEn: 'Streetwear compliment certifying a rock-solid, respect-commanding outfit',
          origin: 'DACH-Jugendsprache',
          originEn: 'DACH Youth Slang',
          fact: 'Wenn jemand deinen Look "stabil" nennt, hast du die inoffizielle Straßen-Jury bereits gewonnen.',
          factEn: 'Being told "stabiler Fit!" on a Berlin sidewalk means instant street-cred.',
        },
        {
          subject: 'Redewendung "Alles in Butter" aus dem Mittelalter',
          subjectEn: 'German idiom "Alles in Butter" (Everything is great)',
          signature: 'Zerbrechliche venezianische Gläser wurden zum Schutz in Fässer voller geschmolzener Butter gegossen',
          signatureEn: 'Fragile Venetian glassware was packed inside barrels of solidified butter so nothing broke over the Alps',
          origin: 'Mittelalterlicher Alpenhandel',
          originEn: 'Medieval Alpine Trade Routes',
          fact: 'Kam die Ware im Butterfass heil über die Alpen, war buchstäblich "alles in Butter"!',
          factEn: 'When fragile glass survived Alpine mule trails unscathed, everything was literally "in butter"!',
        },
      ],
      science: [
        {
          subject: 'Max Planck & die Geburt der Quantenphysik (1900)',
          subjectEn: 'Max Planck & the Birth of Quantum Theory',
          signature: 'Entdeckte, dass Lichtenergie in kleinsten Paketen ("Quanten", h) abgegeben wird',
          signatureEn: 'Introduced Planck’s constant h, launching modern quantum physics and laser optics',
          origin: 'Berlin • Nobelpreis für Physik 1918',
          originEn: 'Berlin • 1918 Nobel Prize in Physics',
          fact: 'Ohne Quantenphysik gäbe es heute weder LEDs noch Glasfasernetze oder Solarzellen!',
          factEn: 'Every glowing LED visor on AuraFit’s runway owes its existence to quantum mechanics!',
        },
        {
          subject: 'Fraunhofer-Institut & die Erfindung des MP3-Audioformats',
          subjectEn: 'Fraunhofer Institute’s invention of the MP3 audio format',
          signature: 'Psychoakustische Audiokompression aus Erlangen, die digitale Musik für alle Taschen tragbar machte',
          signatureEn: 'Psychoacoustic audio compression developed in Erlangen that revolutionized digital music',
          origin: 'Erlangen, Deutschland (Karlheinz Brandenburg)',
          originEn: 'Erlangen, Germany',
          fact: 'Als Referenz-Testlied beim Feinschliff des MP3-Codecs diente Suzanne Vegas A-cappella-Hit "Tom’s Diner"!',
          factEn: 'Suzanne Vega’s "Tom’s Diner" was played thousands of times to tune the MP3 algorithm!',
        },
        {
          subject: 'CERN & der Large Hadron Collider bei Genf',
          subjectEn: 'CERN & the Large Hadron Collider on the Swiss border',
          signature: '27 Kilometer langer supraleitender Teilchenbeschleuniger, an dem auch das World Wide Web entstand',
          signatureEn: '27 km superconducting particle ring where the Higgs boson was found and the Web was born',
          origin: 'Genf, Schweiz',
          originEn: 'Geneva, Switzerland',
          fact: 'Im Inneren der LHC-Magnete ist es mit −271,3 °C kälter als im tiefen Weltraum!',
          factEn: 'LHC electromagnets operate at −271.3 °C — colder than deep interstellar space!',
        },
        {
          subject: 'Wilhelm Conrad Röntgens Entdeckung der X-Strahlen',
          subjectEn: 'Wilhelm Röntgen’s discovery of X-rays (1895)',
          signature: 'Machte erstmals das Innere des menschlichen Körpers sichtbar und erhielt den allerersten Physik-Nobelpreis',
          signatureEn: 'Revealed human bones non-invasively and earned history’s very first Nobel Prize in Physics',
          origin: 'Würzburg, Deutschland (1895)',
          originEn: 'Würzburg, Germany (1895)',
          fact: 'Röntgen verzichtete bewusst auf ein Patent, damit die Medizin weltweit sofort Leben retten konnte!',
          factEn: 'He refused to patent X-rays so hospitals worldwide could adopt them freely!',
        },
      ],
      pop: [
        {
          subject: 'Kraftwerk — Pioniere elektronischer Synthesizermusik',
          subjectEn: 'Kraftwerk — Electronic Synth & Robot-Pop Pioneers',
          signature: 'Minimalistische Mensch-Maschine-Ästhetik aus Düsseldorf, die Techno, Synth-Pop und Electro-Hip-Hop prägte',
          signatureEn: 'Düsseldorf synth pioneers whose "Man-Machine" aesthetic shaped techno, synth-pop, and hip-hop',
          origin: 'Kling-Klang-Studio, Düsseldorf (1970)',
          originEn: 'Düsseldorf, Germany',
          fact: 'Von Daft Punk bis Afrika Bambaataa berufen sich Legenden weltweit auf Kraftwerks Roboter-Beats!',
          factEn: 'Sampled by early Bronx hip-hop and revered as godfathers of electronic stage style!',
        },
        {
          subject: 'Berliner Techno-Kultur (UNESCO-Kulturerbe 2024)',
          subjectEn: 'Berlin Techno Club Culture (UNESCO Heritage 2024)',
          signature: 'Industrielle Kraftwerke, minimalistisches Schwarz-Mesh-Styling und kompromisslose Klangfreiheit',
          signatureEn: 'Converted power-plant clubs, monochrome cyber-mesh attire, and UNESCO-recognized sonic subculture',
          origin: 'Berlin, Deutschland',
          originEn: 'Berlin, Germany',
          fact: '2024 wurde die Berliner Technokultur offiziell ins immaterielle Kulturerbe aufgenommen!',
          factEn: 'Officially inscribed into Germany’s Intangible Cultural Heritage list in 2024!',
        },
        {
          subject: 'Internationale Filmfestspiele Berlin (Berlinale) & Goldener Bär',
          subjectEn: 'Berlinale International Film Festival & the Golden Bear',
          signature: 'Eines der größten Publikums-Filmfestivals der Welt mit glanzvollem Winter-Roten-Teppich',
          signatureEn: 'World-renowned public cinema festival awarding the Golden Bear statue every February',
          origin: 'Berlin (seit 1951)',
          originEn: 'Berlin (since 1951)',
          fact: 'Die Bären-Skulptur wurde 1932 von der Bildhauerin Renée Sintenis entworfen!',
          factEn: 'Sculptor Renée Sintenis created the iconic Berlin Bear statuette design!',
        },
        {
          subject: 'Gamescom Köln — Europas größtes Gaming- & Cosplay-Festival',
          subjectEn: 'Gamescom Cologne — Giant Gaming & Cosplay Expo',
          signature: 'Hunderttausende Gamer und handgefertigte Pixel- & Cyber-Cosplays verwandeln Köln in eine Bühne',
          signatureEn: 'Hundreds of thousands of players and LED-crafted cosplayers converging on the Rhine',
          origin: 'Köln, Deutschland',
          originEn: 'Cologne, Germany',
          fact: 'Das Cosplay-Village der Gamescom gleicht jedes Jahr einem echten Cyber-Runway!',
          factEn: 'Gamescom’s Cosplay Village rivals couture runways for LED engineering!',
        },
      ],
      animals: [
        {
          subject: 'Alpensteinbock (Capra ibex) der Hochalpen',
          subjectEn: 'Alpine Ibex mountain climber',
          signature: 'Klettert mit gummiartigen gespaltenen Hufen fast senkrechte Felswände und Staumauern hinauf',
          signatureEn: 'Scales near-vertical Alpine rock walls using concave, suction-like split hooves',
          origin: 'Schweizer, Österreichische & Bayerische Alpen',
          originEn: 'DACH Alps',
          fact: 'Steinböcke waren im 19. Jahrhundert fast ausgestorben — heute klettern wieder über 50.000 durch die Alpen!',
          factEn: 'Rescued from fewer than 100 individuals in the 1800s to over 50,000 across the Alps today!',
        },
        {
          subject: 'Eurasischer Luchs im Bayerischen Wald & Harz',
          subjectEn: 'Eurasian Lynx in Central European forests',
          signature: 'Größte Wildkatze Europas mit charakteristischen schwarzen Ohrpinseln und lautlosen Samtpfoten',
          signatureEn: 'Europe’s largest wildcat, sporting black ear tufts and wide snowshoe-like paws',
          origin: 'Harz, Schwarzwald & Alpenraum',
          originEn: 'Harz, Black Forest & Alps',
          fact: 'Ein Luchs hört eine Maus selbst unter einer dicken Schneedecke aus 50 Metern Entfernung rascheln!',
          factEn: 'Can hear a mouse rustling beneath deep winter snow from 50 meters away!',
        },
        {
          subject: 'Alpenmurmeltier mit seinem schrillen Warnpfiff',
          subjectEn: 'Whistling Alpine Marmot',
          signature: 'Gesellige Hochgebirgsbewohner, die Wanderer mit lauten Pfiffen vor Steinadlern warnen',
          signatureEn: 'Sociable Alpine burrowers whose sharp sentry whistles echo across mountain valleys',
          origin: 'Alpenwiesen über 1.500 m',
          originEn: 'High Alpine Meadows',
          fact: 'Im Winterschlaf senkt das Murmeltier seinen Herzschlag auf nur 3 bis 5 Schläge pro Minute!',
          factEn: 'During winter hibernation, its heart slows to as few as 4 beats per minute!',
        },
        {
          subject: 'Weißstorch als Frühlingsbote auf Fachwerkdächern',
          subjectEn: 'European White Stork nesting on timbered rooftops',
          signature: 'Kehrt nach tausenden Flugkilometern jedes Frühjahr punktgenau ins selbe Dachnest zurück',
          signatureEn: 'Migrates thousands of kilometers to reunite in the exact same rooftop nest every spring',
          origin: 'Mitteleuropa',
          originEn: 'Central Europe',
          fact: 'Störche haben keine Stimmbänder — sie begrüßen sich mit lautem Schnabelklappern!',
          factEn: 'Lacking vocal cords, storks greet their partners with rhythmic bill-clattering!',
        },
      ],
      fashion: [
        {
          subject: 'Herzogenaurach — Die fränkische Welthauptstadt der Sportschuhe',
          subjectEn: 'Herzogenaurach — Birthplace of both Adidas and Puma',
          signature: 'Zwei Brüder gründeten in einer kleinen Kleinstadt zwei Weltmarken der Sneaker-Geschichte',
          signatureEn: 'Small Bavarian town where two brothers founded rival global sneaker empires in 1948–1949',
          origin: 'Herzogenaurach, Bayern',
          originEn: 'Herzogenaurach, Bavaria',
          fact: 'Jahrzehntelang schauten die Einwohner zuerst auf die Schuhe ihres Gegenübers ("Stadt der gesenkten Blicke")!',
          factEn: 'Locals nicknamed it "the town of bent necks" because everyone checked which sneakers you wore!',
        },
        {
          subject: 'Karl Lagerfeld & neoklassizistische Haute-Couture-Schärfe',
          subjectEn: 'Karl Lagerfeld’s high-collar monochrome signature',
          signature: 'Hoher gestärkter weißer Hemdkragen, dunkle Sonnenbrille, Fächer und messerscharfe Silhouetten',
          signatureEn: 'Crisp high white collars, dark shades, and architectural reinvention of Parisian couture houses',
          origin: 'Hamburg • Paris • Rom',
          originEn: 'Hamburg, Germany',
          fact: 'Lagerfeld zeichnete seine Modeentwürfe oft mit Lidschatten-Pigmenten statt normalen Buntstiften!',
          factEn: 'He famously sketched runway designs using colorful eyeshadow pigments on paper!',
        },
        {
          subject: 'Berliner All-Black Techwear & Acronym-Funktionsästhetik',
          subjectEn: 'Munich/Berlin High-Tech Functional Techwear (Acronym)',
          signature: 'Wetterfeste Gore-Tex-Jacken mit modularen Tragegurten ("Jacket Sling") und magnetischen Verschlüssen',
          signatureEn: 'Modular waterproof technical jackets with internal carry slings and cybernetic tailoring',
          origin: 'München & Berlin',
          originEn: 'Munich & Berlin, Germany',
          fact: 'Deutsche Ingenieurskunst im Bekleidungsdesign machte Techwear zum weltweiten Streetwear-Kult!',
          factEn: 'Pioneered the futuristic sling-jacket look seen in AuraFit’s Cyber gear!',
        },
        {
          subject: 'Alpenländischer Lodenstoff & Trachtenhandwerk',
          subjectEn: 'Traditional Alpine Loden Wool Fabric',
          signature: 'Durch stundenlanges Walken natürlich wasserabweisend und winddicht gewebte Schurwolle',
          signatureEn: 'Felted mountain sheep’s wool shrunk in warm water until naturally rainproof and windproof',
          origin: 'Tirol, Bayern & Südtirol',
          originEn: 'Tyrol & Bavaria',
          fact: 'Echter Loden war das "Gore-Tex des Mittelalters" für Hirten und Reisende in den Alpen!',
          factEn: 'Essentially medieval Alpine weatherproof techwear made from pure felted wool!',
        },
      ],
    },
  },

  fr_franco: {
    nativeLang: 'fr',
    regionTagNative: 'France & Francophonie',
    regionTagEn: 'France & Francophonie',
    streetSpotNative: 'Le Marais (Paris) & le Vieux-Montréal',
    streetSpotEn: 'Le Marais Paris & Old Montreal',
    topics: {
      lifestyle: [
        {
          subject: 'L’art des terrasses parisiennes tournées vers le trottoir',
          subjectEn: 'Parisian sidewalk café chairs facing the street',
          signature: 'Chaises en rotin alignées face aux passants pour savourer un espresso en observant le défilé urbain',
          signatureEn: 'Woven rattan bistro chairs arranged side-by-side facing outward so every sidewalk becomes a runway',
          origin: 'Paris, France',
          originEn: 'Paris, France',
          fact: 'En 2024, la course des garçons de café avec plateau chargé a même fait son grand retour dans les rues de Paris !',
          factEn: 'Every Parisian café terrace turns daily pedestrians into a live street-style show!',
        },
        {
          subject: 'La baguette de tradition française (Patrimoine UNESCO)',
          subjectEn: 'French Artisanal Baguette Tradition (UNESCO Heritage)',
          signature: 'Composée strictement de quatre ingrédients : farine, eau, sel et levain/levure, à croûte dorée croustillante',
          signatureEn: 'Legally crafted from only four ingredients—flour, water, salt, and yeast/sourdough',
          origin: 'Boulangeries de France (UNESCO 2022)',
          originEn: 'France (UNESCO 2022)',
          fact: 'Un décret français de 1993 interdit tout additif ou congélation dans une vraie "baguette de tradition" !',
          factEn: 'A 1993 French decree strictly bans additives in an official "baguette de tradition"!',
        },
        {
          subject: 'Cabane à sucre et sirop d’érable du Québec au printemps',
          subjectEn: 'Quebec Spring Sugar-Shack Maple Taffy on Snow',
          signature: 'Tire d’érable chaude versée directement sur la neige fraîche et enroulée autour d’un bâtonnet',
          signatureEn: 'Boiling golden maple sap poured onto clean snow to roll chewy maple taffy sticks',
          origin: 'Québec, Canada',
          originEn: 'Quebec, Canada',
          fact: 'Le Québec produit à lui seul plus de 70 % du sirop d’érable consommé dans le monde entier !',
          factEn: 'Quebec produces over 70% of the entire world’s pure maple syrup supply!',
        },
        {
          subject: 'La gaufre croustillante & l’art chocolatier belge',
          subjectEn: 'Belgian Liege Pearl-Sugar Waffle & Pralines',
          signature: 'Pâte briochée caramélisée au sucre perlé qui crépite sous la dent dans les galeries bruxelloises',
          signatureEn: 'Brioche dough studded with crunchy caramelized pearl sugar invented in Liège',
          origin: 'Liège & Bruxelles, Belgique',
          originEn: 'Liège & Brussels, Belgium',
          fact: 'La praline belge fourrée fut inventée en 1912 dans les Galeries Royales Saint-Hubert à Bruxelles !',
          factEn: 'Filled chocolate pralines were invented in Brussels’ covered royal arcades in 1912!',
        },
      ],
      culture: [
        {
          subject: 'Le mouvement Impressionniste ("Impression, soleil levant")',
          subjectEn: 'French Impressionism ("Impression, Sunrise")',
          signature: 'Peindre en plein air les vibrations fugaces de la lumière naturelle par touches vives',
          signatureEn: 'Painting outdoors with broken brushstrokes to capture fleeting daylight on water and boulevards',
          origin: 'Paris & Giverny (Claude Monet, 1872)',
          originEn: 'Paris & Giverny, France',
          fact: 'Le mot "Impressionnisme" était au départ une moquerie d’un critique que les peintres ont adoptée avec fierté !',
          factEn: 'Coined as an insult by a critic in 1874, the painters proudly wore the name as a badge of honor!',
        },
        {
          subject: 'La Pyramide de verre du Musée du Louvre',
          subjectEn: 'The Glass Pyramid of the Louvre Museum',
          signature: 'Dialogue audacieux entre l’architecture classique d’un ancien palais royal et 673 losanges de verre',
          signatureEn: 'Modernist glass-and-steel geometry by I. M. Pei rising inside a Renaissance royal courtyard',
          origin: 'Cour Napoléon, Paris (1989)',
          originEn: 'Louvre, Paris (1989)',
          fact: 'Une légende urbaine prétendait qu’elle comptait 666 vitres, mais le Louvre en compte officiellement 673 !',
          factEn: 'Contrary to famous urban myth, the Louvre Pyramid actually has 673 glass panes!',
        },
        {
          subject: 'La Bande Dessinée franco-belge ("le Neuvième Art")',
          subjectEn: 'Franco-Belgian Bande Dessinée ("The Ninth Art")',
          signature: 'La "ligne claire" d’Hergé, Astérix et le festival international d’Angoulême',
          signatureEn: 'Crisp "ligne claire" ink storytelling elevated alongside cinema and painting as the 9th Art',
          origin: 'Bruxelles, Paris & Angoulême',
          originEn: 'Belgium & France',
          fact: 'À Bruxelles, des fresques géantes de BD décorent des dizaines de façades entières au coin des rues !',
          factEn: 'Brussels features over 60 giant comic-book murals painted right across historic building walls!',
        },
        {
          subject: 'L’invention du Cinématographe par les frères Lumière',
          subjectEn: 'The Lumière Brothers’ 1895 Cinématographe',
          signature: 'Première projection publique payante de cinéma au Salon Indien du Grand Café à Paris',
          signatureEn: 'World’s first commercial public movie screening held in Paris on December 28, 1895',
          origin: 'Lyon & Paris (1895)',
          originEn: 'Lyon & Paris, France',
          fact: 'En voyant un train arriver à l’écran, les premiers spectateurs de 1895 ont sursauté sur leur chaise !',
          factEn: 'Their 50-second film of a train pulling into La Ciotat station astonished 1895 audiences!',
        },
      ],
      language: [
        {
          subject: 'Le Verlan — l’argot français qui inverse les syllabes',
          subjectEn: 'French "Verlan" syllable-flipping street slang',
          signature: 'Retourner les syllabes ("l’envers → verlan", "fou → ouf", "louche → chelou", "femme → meuf")',
          signatureEn: 'Inverting syllables backward ("l’envers" -> "verlan", "fou" -> "ouf", "bizarre" -> "zarbi")',
          origin: 'Argot urbain français',
          originEn: 'French Urban Slang',
          fact: 'Quand un look est "de ouf", même les dictionnaires Le Robert et Larousse valident aujourd’hui le verlan !',
          factEn: 'Even the word "verlan" itself is "l’envers" ("the reverse") flipped inside out!',
        },
        {
          subject: 'Humour r/france & r/rance : la "trouduction" littérale en français',
          subjectEn: 'French Reddit r/rance literal-translation meme ("Trouduction")',
          signature: 'Traduire mot à mot tous les anglicismes d’internet ("haut-vote", "sous-jlailu", " divulgâcher")',
          signatureEn: 'Playfully translating every English internet term literally ("haut-vote" for upvote, "divulgâcher" for spoiler)',
          origin: 'Communauté Reddit francophone',
          originEn: 'Francophone Reddit Lore',
          fact: 'Le mot québécois "divulgâcher" (divulguer + gâcher) pour "spoiler" est devenu un chef-d’œuvre francophone !',
          factEn: 'Quebec’s "divulgâcher" (divulge + spoil) became a beloved official French word for "spoiler"!',
        },
        {
          subject: 'L’expression "Avoir du chic / Je-ne-sais-quoi"',
          subjectEn: 'French fashion idiom "Je-ne-sais-quoi"',
          signature: 'Cette touche d’élégance indéfinissable qui distingue une silhouette naturelle d’un déguisement forcé',
          signatureEn: 'An effortless, indescribable spark of grace borrowed verbatim into languages around the globe',
          origin: 'Langue française classique',
          originEn: 'French Sartorial Vocabulary',
          fact: 'Même les critiques de mode à New York ou Tokyo utilisent le français pour décrire ce charme subtil !',
          factEn: 'Fashion editors worldwide borrow French whenever English runs out of nuance!',
        },
        {
          subject: 'Expressions québécoises colorées ("Avoir de la jasette" / "C’est tiguidou")',
          subjectEn: 'Colorful Quebec French idioms ("C’est tiguidou!")',
          signature: 'Dire que tout est impeccable, réglé au quart de tour et prêt pour le grand spectacle',
          signatureEn: 'Joyful Québécois expression meaning everything is shipshape, stylish, and ready to roll',
          origin: 'Québec & Francophonie nord-américaine',
          originEn: 'Quebec, Canada',
          fact: 'La vitalité des expressions québécoises enrichit toute la francophonie avec humour et chaleur !',
          factEn: 'Adds unmistakable warmth and musicality across Francophone communities!',
        },
      ],
      science: [
        {
          subject: 'Marie Skłodowska-Curie — Double Prix Nobel en deux sciences',
          subjectEn: 'Marie Curie — First person to win Nobel Prizes in two sciences',
          signature: 'Découverte du polonium et du radium à Paris, pionnière de la radioactivité en physique et chimie',
          signatureEn: 'Pioneered radioactivity research in Paris, winning Nobel Prizes in both Physics and Chemistry',
          origin: 'Varsovie & Institut du Radium, Paris',
          originEn: 'Sorbonne & Radium Institute, Paris',
          fact: 'Elle reste la seule personne de l’histoire couronnée du Nobel dans deux disciplines scientifiques distinctes !',
          factEn: 'Still the only scientist in history awarded Nobels in two different natural sciences!',
        },
        {
          subject: 'Louis Pasteur, la pasteurisation et les vaccins modernes',
          subjectEn: 'Louis Pasteur’s germ theory & pasteurization',
          signature: 'Démontra le rôle des micro-organismes et sauva des millions de vies grâce à l’hygiène et la vaccination',
          signatureEn: 'Disproved spontaneous generation and developed life-saving pasteurization and vaccines',
          origin: 'Jura & Institut Pasteur, Paris',
          originEn: 'Paris, France',
          fact: 'Chaque brique de lait au café du matin porte encore aujourd’hui le nom de Pasteur sur son étiquette !',
          factEn: 'Every carton of café milk still bears Pasteur’s name over 150 years later!',
        },
        {
          subject: 'Le métier Jacquard à cartes perforées (ancêtre de l’informatique !)',
          subjectEn: 'Joseph Marie Jacquard’s 1804 Punch-Card Silk Loom',
          signature: 'Métier à tisser lyonnais utilisant des cartes perforées binaires pour programmer des motifs de soie',
          signatureEn: 'Lyon silk loom programmed by binary punched cards—directly inspiring Charles Babbage and Ada Lovelace',
          origin: 'Lyon, France (1804)',
          originEn: 'Lyon, France (1804)',
          fact: 'L’informatique moderne est littéralement née dans les ateliers de tissage de soie de Lyon !',
          factEn: 'Computer programming literally traces its binary punch-card roots to French silk weaving!',
        },
        {
          subject: 'Le record mondial de vitesse sur rail du TGV français (574,8 km/h)',
          subjectEn: 'French TGV High-Speed Rail World Record (574.8 km/h)',
          signature: 'Ingénierie aérodynamique électrique filant à près de la moitié de la vitesse du son sur rails classiques',
          signatureEn: 'Conventional wheeled electric train reaching 574.8 km/h between Paris and Strasbourg in 2007',
          origin: 'Ligne Est européenne, France (2007)',
          originEn: 'France (2007)',
          fact: 'À 574,8 km/h, la rame V150 parcourait la longueur d’un terrain de football toutes les 0,65 seconde !',
          factEn: 'At 574.8 km/h, the train covered an entire football pitch every two-thirds of a second!',
        },
      ],
      pop: [
        {
          subject: 'La "French Touch" électronique & les casques chromés de Daft Punk',
          subjectEn: 'Daft Punk & the "French Touch" Electronic Wave',
          signature: 'Funk filtré, vocodeurs futuristes et armures cybernétiques devenus icônes mondiales de la scène',
          signatureEn: 'Filtered disco-house beats and LED robot helmets born in Paris bedrooms in the 1990s',
          origin: 'Paris & Versailles, France',
          originEn: 'Paris, France',
          fact: 'Leurs casques LED ont redéfini pour toujours l’esthétique Cyber-Pop sur scène et sur les podiums !',
          factEn: 'Directly inspired a generation of cyber-visor and holographic runway fashion!',
        },
        {
          subject: 'La montée des marches du Festival de Cannes & la Palme d’Or',
          subjectEn: 'Cannes Film Festival Red-Carpet Steps & Palme d’Or',
          signature: 'Les 24 marches mythiques au bord de la Méditerranée où cinéma d’auteur et haute couture se rencontrent',
          signatureEn: '24 crimson steps overlooking the Riviera where cinema legends showcase breathtaking eveningwear',
          origin: 'Cannes, Côte d’Azur (depuis 1946)',
          originEn: 'Cannes, French Riviera',
          fact: 'La Palme d’Or est façonnée à la main en or éthique 18 carats posé sur un coussin de cristal de roche !',
          factEn: 'Each Palme d’Or trophy features 19 sculpted 18-karat gold palm leaves on cut rock crystal!',
        },
        {
          subject: 'Stromae & la fusion chanson francophone, hip-hop et mode graphique',
          subjectEn: 'Stromae’s geometric fashion & Francophone electro-chanson',
          signature: 'Noeuds papillon géométriques, chaussettes hautes colorées et textes poétiques dansés dans le monde entier',
          signatureEn: 'Bold isometric knitwear, bowties, and poetic beats bridging Brussels, Paris, and Coachella',
          origin: 'Bruxelles, Belgique (Label Mosaert)',
          originEn: 'Brussels, Belgium',
          fact: 'Stromae a même fondé sa propre maison créative de vêtements capsules unisexe, Mosaert !',
          factEn: 'Co-founded his own geometric capsule fashion label, Mosaert, alongside his music!',
        },
        {
          subject: 'Le studio français Fortiche & le triomphe visuel d’Arcane',
          subjectEn: 'Paris animation studio Fortiche ("Arcane" painterly 3D style)',
          signature: 'Mariage révolutionnaire d’animation 3D et de textures peintes à la main façon illustration steampunk',
          signatureEn: 'Hand-painted 2D brushstroke textures mapped onto expressive 3D steampunk-cyber characters',
          origin: 'Paris, France',
          originEn: 'Paris, France',
          fact: 'Ce savoir-faire français de l’animation a raflé tous les Annie Awards et inspiré des milliers de looks !',
          factEn: 'Swept global animation awards and sparked a massive wave of painterly fashion design!',
        },
      ],
      animals: [
        {
          subject: 'Les chevaux blancs sauvages et flamants roses de Camargue',
          subjectEn: 'Wild White Horses & Pink Flamingos of Camargue',
          signature: 'Chevaux gris-blanc anciens galopant librement dans les marais salants du delta du Rhône',
          signatureEn: 'Ancient white marsh horses galloping beside flocks of coral-pink flamingos in southern France',
          origin: 'Delta du Rhône, Camargue (France)',
          originEn: 'Camargue, Southern France',
          fact: 'Les poulains de Camargue naissent bruns ou noirs et blanchissent progressivement en devenant adultes !',
          factEn: 'Camargue foals are born dark brown or black before their coats turn snow-white with age!',
        },
        {
          subject: 'Le harfang des neiges, emblème aviaire du Québec',
          subjectEn: 'Snowy Owl (Harfang des neiges) of Quebec',
          signature: 'Plumage blanc immaculé silencieux aux yeux jaune d’or adapté aux hivers arctiques',
          signatureEn: 'Silent snow-white plumage and golden eyes adapted to hunt across bright northern winters',
          origin: 'Québec & Grand Nord',
          originEn: 'Quebec & Arctic Tundra',
          fact: 'Ses plumes dentelées étouffent totalement le bruit de l’air pour un vol 100 % furtif !',
          factEn: 'Comb-like feather edges muffle air turbulence for completely silent flight!',
        },
        {
          subject: 'La marmotte et le chamois du massif du Mont-Blanc',
          subjectEn: 'Mont-Blanc Chamois & Alpine Marmot',
          signature: 'Acrobates agiles bondissant sur les crêtes rocheuses du toit de l’Europe occidentale (4 806 m)',
          signatureEn: 'Sure-footed mountain antelopes leaping across granite ridges beneath Western Europe’s highest peak',
          origin: 'Alpes françaises, Savoie',
          originEn: 'French Alps',
          fact: 'Un chamois peut franchir d’un seul bond près de 6 mètres de long au-dessus d’un précipice rocheux !',
          factEn: 'A chamois can leap up to 6 meters horizontally across sheer mountain rock!',
        },
        {
          subject: 'Le Coq gaulois, symbole historique de fierté et d’aube',
          subjectEn: 'The Gallic Rooster (Coq Gaulois)',
          signature: 'Né d’un jeu de mots latin entre "Gallus" (le Gaulois) et "gallus" (le coq) au plumage flamboyant',
          signatureEn: 'Born from the Latin wordplay "gallus" meaning both inhabitant of Gaul and proud rooster',
          origin: 'Histoire de France',
          originEn: 'France',
          fact: 'Il trône aussi bien au sommet des clochers de village que sur les maillots des équipes de France !',
          factEn: 'Crowns both French village weathervanes and national championship jerseys!',
        },
      ],
      fashion: [
        {
          subject: 'L’appellation protégée "Haute Couture" à Paris (depuis 1868)',
          subjectEn: 'Legally Protected "Haute Couture" Designation in Paris',
          signature: 'Terme protégé par la loi française réservé aux maisons réalisant du sur-mesure cousu main en atelier parisien',
          signatureEn: 'Legally protected title in France granted annually only to houses meeting strict hand-sewing criteria',
          origin: 'Chambre Syndicale, Paris',
          originEn: 'Paris, France',
          fact: 'Aucun créateur au monde ne peut s’appeler "Haute Couture" à Paris sans décret officiel du ministère !',
          factEn: 'In France, "Haute Couture" is protected by law just like Champagne!',
        },
        {
          subject: 'Le "New Look" de Christian Dior du 12 février 1947',
          subjectEn: 'Christian Dior’s 1947 "New Look" Bar Suit',
          signature: 'Veste "Bar" ivoire à taille de guêpe et jupe corolle plissée redonnant rêve et volume après-guerre',
          signatureEn: 'Sculpted ivory Bar jacket and voluminous pleated skirt that revolutionized post-war fashion overnight',
          origin: '30 Avenue Montaigne, Paris (1947)',
          originEn: 'Avenue Montaigne, Paris (1947)',
          fact: 'C’est Carmel Snow, rédactrice en chef d’Harper’s Bazaar, qui s’exclama : "It’s quite a revolution, dear Christian, your dresses have such a new look !"',
          factEn: 'Harper’s Bazaar editor Carmel Snow coined "New Look" on the spot after the show!',
        },
        {
          subject: 'La Marinière bretonne à 21 rayures indigo',
          subjectEn: 'Breton Striped Marinière Jersey (21 stripes)',
          signature: 'Tricot marin à rayures blanches et bleu indigo adopté par la marine en 1858 puis sublimé par Chanel et Gaultier',
          signatureEn: '1858 French Navy striped cotton jersey transformed into timeless chic by Coco Chanel and Jean Paul Gaultier',
          origin: 'Bretagne, France (1858)',
          originEn: 'Brittany, France (1858)',
          fact: 'Le décret officiel de 1858 fixait exactement 21 rayures blanches — dit-on pour chacune des victoires napoléoniennes !',
          factEn: 'The 1858 naval decree specified exactly 21 white stripes so sailors could be spotted against ocean waves!',
        },
        {
          subject: 'Le smoking féminin ("Le Smoking") d’Yves Saint Laurent (1966)',
          subjectEn: 'Yves Saint Laurent’s 1966 "Le Smoking" Tuxedo for Women',
          signature: 'Premier smoking noir tailleur créé pour les femmes, bousculant tous les codes des soirées mondaines',
          signatureEn: 'Androgynous satin-lapel tuxedo tailored for women that shattered 1960s formal dress codes',
          origin: 'Rive Gauche, Paris (1966)',
          originEn: 'Paris, France (1966)',
          fact: 'YSL disait : "Les modes passent, le style est éternel" — et Le Smoking reste un pilier des tapis rouges !',
          factEn: 'Remains one of the sharpest power silhouettes on red carpets sixty years later!',
        },
      ],
    },
  },

  pt_br: {
    nativeLang: 'pt',
    regionTagNative: 'Brasil & Portugal',
    regionTagEn: 'Brazil & Portugal',
    streetSpotNative: 'Avenida Paulista (SP) & Chiado (Lisboa)',
    streetSpotEn: 'Avenida Paulista Sao Paulo & Chiado Lisbon',
    topics: {
      lifestyle: [
        {
          subject: 'Cafezinho coado na hora com Pão de Queijo mineiro',
          subjectEn: 'Brazilian Cafezinho & warm Pão de Queijo cheese bread',
          signature: 'Café fresco passado no coador acompanhado de pãozinho de polvilho crocante por fora e macio por dentro',
          signatureEn: 'Fresh cloth-filtered coffee paired with cassava-flour cheese puffs crispy outside and chewy inside',
          origin: 'Minas Gerais & todo o Brasil',
          originEn: 'Minas Gerais, Brazil',
          fact: 'O Brasil é o maior produtor mundial de café há mais de 150 anos consecutivos!',
          factEn: 'Brazil has been Earth’s #1 coffee-producing nation for over 150 straight years!',
        },
        {
          subject: 'Pastel de Nata (Pastel de Belém) polvilhado com canela',
          subjectEn: 'Lisbon Pastel de Nata custard tart with cinnamon',
          signature: 'Massa folhada estaladiça recheada com creme de gemas dourado no forno de alta temperatura',
          signatureEn: 'Blistered flaky puff-pastry tart cradling silky caramelized egg custard and warm cinnamon',
          origin: 'Belém, Lisboa (Portugal, 1837)',
          originEn: 'Lisbon, Portugal (1837)',
          fact: 'A receita original de 1837 continua guardada a sete chaves pelos mestres pasteleiros em Belém!',
          factEn: 'Monks at Jerónimos Monastery created the recipe in the 1830s using leftover egg yolks!',
        },
        {
          subject: 'Açaí amazônico na tigela pós-praia ou treino',
          subjectEn: 'Amazonian Açaí Bowl lifestyle',
          signature: 'Fruto roxo antioxidante das palmeiras da Amazônia que conquistou calçadões do Rio ao mundo',
          signatureEn: 'Deep-purple antioxidant berry harvested in the Amazon rainforest and served frosty cold',
          origin: 'Pará (Amazônia) & Rio de Janeiro',
          originEn: 'Pará & Rio de Janeiro, Brazil',
          fact: 'No Pará, o açaí tradicional é consumido salgado com peixe frito e farinha d’água!',
          factEn: 'In its native Pará, traditional açaí is eaten savory alongside crispy fish and manioc!',
        },
        {
          subject: 'Calçada portuguesa em mosaico de pedras pretas e brancas',
          subjectEn: 'Portuguese Wave-Patterned Cobblestone Sidewalks',
          signature: 'Pedras de calcário e basalto encaixadas à mão formando ondas nos calçadões de Lisboa e Copacabana',
          signatureEn: 'Hand-laid black basalt and white limestone mosaic waves paving Lisbon squares and Copacabana beach',
          origin: 'Lisboa & Rio de Janeiro',
          originEn: 'Lisbon & Rio de Janeiro',
          fact: 'As ondas sinuosas de Copacabana foram redesenhadas por Roberto Burle Marx como uma obra de arte urbana!',
          factEn: 'Landscape master Roberto Burle Marx turned Rio’s promenade stones into modern graphic art!',
        },
      ],
      culture: [
        {
          subject: 'Azulejos portugueses azuis e brancos nas fachadas históricas',
          subjectEn: 'Portuguese Blue-and-White Glazed Azulejo Tiles',
          signature: 'Painéis cerâmicos esmaltados que contam histórias nas paredes e refrescam os edifícios sob o sol',
          signatureEn: 'Tin-glazed cobalt-and-white ceramic tile facades adorning churches, train stations, and palaces',
          origin: 'Portugal & Brasil Colonial',
          originEn: 'Portugal & Historic Brazil',
          fact: 'A palavra "azulejo" vem do árabe "al-zulayj", que significa "pequena pedra polida"!',
          factEn: 'Derived from Arabic "al-zulayj" ("polished stone"), azulejos keep interiors cool in summer!',
        },
        {
          subject: 'Arquitetura modernista em curvas de Oscar Niemeyer',
          subjectEn: 'Oscar Niemeyer’s sweeping white concrete curves',
          signature: 'Concreto armado leve e sensual inspirado nas montanhas do Rio e nas ondas do mar em Brasília',
          signatureEn: 'Sculptural floating white arches and domes turning Brasília into a UNESCO modernist landmark',
          origin: 'Brasília & Niterói, Brasil',
          originEn: 'Brasília & Rio, Brazil',
          fact: 'O Museu de Arte Contemporânea de Niterói, em forma de disco voador sobre a baía, já sediou desfiles internacionais!',
          factEn: 'Niemeyer’s saucer-shaped Niterói museum overlooking Guanabara Bay hosted iconic cruise runway shows!',
        },
        {
          subject: 'Fado português e a guitarra de 12 cordas',
          subjectEn: 'Portuguese Fado & the pear-shaped 12-string guitar',
          signature: 'Canto poético de emoção profunda e "saudade" reconhecido como Patrimônio Imaterial da UNESCO',
          signatureEn: 'Soulful acoustic balladry accompanied by the silver-toned Portuguese guitar in Alfama taverns',
          origin: 'Alfama & Mouraria, Lisboa',
          originEn: 'Lisbon, Portugal',
          fact: 'Chales negros elegantes nos ombros fazem parte da silhueta clássica das grandes fadistas!',
          factEn: 'Draped black silk shawls remain the timeless stage silhouette of Fado singers!',
        },
        {
          subject: 'Desfiles das Escolas de Samba e alegorias monumentais',
          subjectEn: 'Brazilian Carnival Samba School Couture & Floats',
          signature: 'Meses de engenharia têxtil, bordados e esculturas cinéticas criadas por carnavalescos e artesãos',
          signatureEn: 'Year-round textile engineering, hand-beading, and towering kinetic floats crafted in community ateliers',
          origin: 'Rio de Janeiro, São Paulo & Recife/Olinda',
          originEn: 'Brazil',
          fact: 'Uma única escola de samba mobiliza centenas de costureiras, aderecistas e escultores durante o ano inteiro!',
          factEn: 'Called "the greatest open-air costume opera on Earth" by international stage designers!',
        },
      ],
      language: [
        {
          subject: 'A palavra intraduzível "Saudade" da língua portuguesa',
          subjectEn: 'The untranslatable Portuguese word "Saudade"',
          signature: 'Mistura doce e profunda de nostalgia, carinho e presença viva de alguém ou de um momento querido',
          signatureEn: 'Bittersweet, affectionate longing for a cherished person, place, or golden memory',
          origin: 'Língua Portuguesa (Brasil & Portugal)',
          originEn: 'Portuguese Language',
          fact: 'Linguistas do mundo inteiro citam "saudade" como uma das palavras mais poéticas já criadas!',
          factEn: 'Frequently voted among the top ten most poetic words in world linguistics!',
        },
        {
          subject: 'Gíria brasileira de moda e Reddit: "Entregou tudo / No estilo!"',
          subjectEn: 'Brazilian fashion slang "Entregou tudo!" & "Chave / Estileira"',
          signature: 'Elogio máximo quando o look domina a passarela sem deixar migalhas para a concorrência',
          signatureEn: 'High-energy Brazilian praise meaning an outfit delivered 100% perfection on stage',
          origin: 'r/brasil & Cultura Pop Brasileira',
          originEn: 'Brazilian Internet & Reddit',
          fact: 'O Brasil é considerado uma superpotência mundial na criação instantânea de memes na internet!',
          factEn: 'Brazilian netizens are globally famous for turning any moment into instant meme gold!',
        },
        {
          subject: 'Expressão "Gambiarra criativa" elevada a arte',
          subjectEn: 'Brazilian "Gambiarra" improvisational ingenuity',
          signature: 'Resolver qualquer problema impossível no último minuto com criatividade genial e zero orçamento',
          signatureEn: 'Turning improvised materials into a clever working solution under tight pressure',
          origin: 'Cultura popular brasileira',
          originEn: 'Brazil',
          fact: 'Prender uma banana com fita adesiva e ganhar pontos VIP no desfile é pura engenharia de gambiarra fashion!',
          factEn: 'Turning everyday props into avant-garde runway magic is creative improvisation at its peak!',
        },
        {
          subject: 'Diferenças simpáticas: "Tênis / Sapatilhas" e "Terno / Fato"',
          subjectEn: 'Brazil vs. Portugal fashion vocabulary ("Tênis" vs "Sapatilhas")',
          signature: 'No Brasil calça-se "tênis" e veste-se "terno"; em Portugal calçam-se "sapatilhas" e veste-se "fato"',
          signatureEn: 'Sneakers and suits go by charmingly different names across the Atlantic in Lusophone fashion',
          origin: 'Brasil & Portugal',
          originEn: 'Lusophone World',
          fact: 'Nos fios lusófonos do Reddit, brasileiros e portugueses adoram comparar vocabulário do dia a dia!',
          factEn: 'Comparing everyday wardrobe words is a favorite pastime across r/brasil and r/portugal!',
        },
      ],
      science: [
        {
          subject: 'Alberto Santos-Dumont e o voo do 14-Bis em Paris (1906)',
          subjectEn: 'Alberto Santos-Dumont’s 1906 public flight & Pilot Wristwatch',
          signature: 'Pioneiro da aviação que também pediu a Louis Cartier o primeiro relógio de pulso masculino prático para voar',
          signatureEn: 'Aviation pioneer whose cockpit request inspired Cartier to create the first modern men’s wristwatch in 1904',
          origin: 'Minas Gerais, Brasil • Paris (1904–1906)',
          originEn: 'Brazil & Paris (1904–1906)',
          fact: 'Santos-Dumont uniu ciência aeronáutica e história da moda: antes dele, homens usavam apenas relógios de bolso!',
          factEn: 'Bridged aviation science and fashion history by popularizing the wristwatch so pilots could keep hands on controls!',
        },
        {
          subject: 'Acelerador de partículas Sirius (Luz Síncrotron) em Campinas',
          subjectEn: 'Sirius 4th-Generation Synchrotron Light Source in Brazil',
          signature: 'Uma das fontes de luz síncrotron de quarta geração mais avançadas do mundo para estudar materiais e proteínas',
          signatureEn: 'One of Earth’s few 4th-generation synchrotron accelerators peering into atomic structures',
          origin: 'CNPEM, Campinas (São Paulo, Brasil)',
          originEn: 'Campinas, Brazil',
          fact: 'Mais de 85% dos equipamentos de altíssima precisão do Sirius foram desenvolvidos no próprio Brasil!',
          factEn: 'One of the brightest X-ray research microscopes ever built in the Southern Hemisphere!',
        },
        {
          subject: 'Astrolábio náutico e Pedro Nunes (Nônio de precisão)',
          subjectEn: 'Pedro Nunes & Iberian Celestial Navigation Mathematics',
          signature: 'Matemático português do século XVI que criou o nônio para medir frações de grau e descobriu a curva loxodrômica',
          signatureEn: '16th-century Portuguese mathematician who discovered loxodromic navigation curves and precision vernier scales',
          origin: 'Alcácer do Sal & Coimbra, Portugal',
          originEn: 'Coimbra, Portugal',
          fact: 'Suas curvas matemáticas continuam na base de toda navegação marítima e aérea moderna!',
          factEn: 'His rhumb-line geometry still underpins modern marine and aviation charts!',
        },
        {
          subject: 'Instituto Butantan e a ciência dos soros antiofídicos',
          subjectEn: 'Instituto Butantan Biomedical & Antivenom Research',
          signature: 'Centro científico pioneiro fundado por Vital Brazil que descobriu a especificidade dos soros contra venenos',
          signatureEn: 'World-renowned biomedical institute founded in 1901 that pioneered species-specific antivenom serums',
          origin: 'São Paulo, Brasil (1901)',
          originEn: 'São Paulo, Brazil (1901)',
          fact: 'As descobertas de Vital Brazil salvaram incontáveis vidas em regiões tropicais do mundo todo!',
          factEn: 'Vital Brazil’s serum specificity breakthrough revolutionized toxicology worldwide!',
        },
      ],
      pop: [
        {
          subject: 'Bossa Nova ("Garota de Ipanema") de Tom Jobim e Vinícius',
          subjectEn: 'Bossa Nova & "The Girl from Ipanema"',
          signature: 'Harmonias sofisticadas de violão e voz suave nascidas no Rio de Janeiro no fim dos anos 1950',
          signatureEn: 'Silky jazz-samba guitar chords penned in Ipanema that became the second-most recorded pop song in history',
          origin: 'Ipanema, Rio de Janeiro (1962)',
          originEn: 'Ipanema, Rio de Janeiro',
          fact: 'Inspirou uma estética mundial de linho leve, óculos retrô e elegância solar descomplicada!',
          factEn: 'Defined mid-century resort tailoring, breezy linen, and timeless sunglasses style!',
        },
        {
          subject: 'CBLOL & a paixão gigante dos Esports no Brasil',
          subjectEn: 'Brazilian Esports Fandom (LOUD, FURIA & CBLOL)',
          signature: 'Arenas lotadas com torcida digna de estádio e títulos mundiais em Valorant e Counter-Strike',
          signatureEn: 'Stadium-level roar and world championship runs across Counter-Strike and Valorant',
          origin: 'São Paulo & Rio de Janeiro',
          originEn: 'Brazil Esports Scene',
          fact: 'Jaquetas de equipes brasileiras de Esports viraram uniforme de rua entre milhões de jovens!',
          factEn: 'Pro team bomber jackets have become coveted streetwear staples across Brazil!',
        },
        {
          subject: 'Movimento Tropicália (Caetano, Gil, Gal, Os Mutantes)',
          subjectEn: '1960s Brazilian Tropicália Art & Music Movement',
          signature: 'Fusão psicodélica de guitarras elétricas, ritmos regionais, arte concreta e figurinos multicoloridos',
          signatureEn: '1968 explosion blending psychedelic rock, Bahian percussion, and Hélio Oiticica’s wearable "Parangolé" capes',
          origin: 'Salvador, São Paulo & Rio (1967–1968)',
          originEn: 'Brazil (1967–1968)',
          fact: 'Os "Parangolés" de Hélio Oiticica eram literalmente obras de arte feitas para vestir e dançar!',
          factEn: 'Artist Hélio Oiticica created "Parangolés"—sculptures that only came alive when worn while dancing!',
        },
        {
          subject: 'Rock in Rio — Um dos maiores festivais de música do planeta',
          subjectEn: 'Rock in Rio Mega-Festival',
          signature: 'Criado em 1985 no Rio de Janeiro e expandido também para Lisboa, ditando tendências de looks de festival',
          signatureEn: 'Launched before 1.3 million fans in 1985 in Rio and later expanded across the Atlantic to Lisbon',
          origin: 'Rio de Janeiro & Lisboa',
          originEn: 'Rio de Janeiro & Lisbon',
          fact: 'Une as duas capitais lusófonas em maratonas de música e moda urbana a céu aberto!',
          factEn: 'Connects Rio and Lisbon in massive open-air celebrations of music and street style!',
        },
      ],
      animals: [
        {
          subject: 'Capivara — A rainha da calma e do carisma brasileiro',
          subjectEn: 'Capybara — The Zen Royalty of South American Waters',
          signature: 'Maior roedor do mundo, famoso por relaxar em paz com pássaros, tartarugas e jacarés ao redor',
          signatureEn: 'World’s largest rodent, beloved across global memes for sitting peacefully with birds perched on its head',
          origin: 'Pantanal, Amazônia e parques urbanos do Brasil',
          originEn: 'Pantanal & South America',
          fact: 'A capivara virou ícone supremo da vibe tranquila ("chill aura") em todo o Reddit!',
          factEn: 'Universally crowned the internet’s mascot of unbothered, friendly chill aura!',
        },
        {
          subject: 'Arara-azul-grande (Anodorhynchus hyacinthinus) do Pantanal',
          subjectEn: 'Hyacinth Macaw of the Pantanal',
          signature: 'Maior espécie de arara que voa no mundo, com plumagem azul-cobalto vibrante e anel amarelo nos olhos',
          signatureEn: 'Largest flying parrot species on Earth, dressed in electric cobalt-blue feathers with sunny yellow eye rings',
          origin: 'Pantanal & Cerrado, Brasil',
          originEn: 'Pantanal, Brazil',
          fact: 'Seu bico forte consegue quebrar cocos de palmeira duríssimos com precisão cirúrgica!',
          factEn: 'Its cobalt-and-gold palette looks straight off a high-fashion color wheel!',
        },
        {
          subject: 'Mico-leão-dourado da Mata Atlântica',
          subjectEn: 'Golden Lion Tamarin of the Atlantic Forest',
          signature: 'Pequeno primata de juba dourada-alaranjada brilhante salvo da extinção no Rio de Janeiro',
          signatureEn: 'Radiant copper-gold maned primate brought back from the brink of extinction in coastal Brazil',
          origin: 'Mata Atlântica, Rio de Janeiro',
          originEn: 'Atlantic Forest, Rio de Janeiro',
          fact: 'Estampa com orgulho a cédula brasileira de 20 reais!',
          factEn: 'Stars proudly on Brazil’s golden 20-real banknote!',
        },
        {
          subject: 'Galo de Barcelos colorido da tradição portuguesa',
          subjectEn: 'Rooster of Barcelos (Portuguese folk emblem)',
          signature: 'Galo preto decorado com corações e flores vibrantes, símbolo de boa sorte e justiça em Portugal',
          signatureEn: 'Hand-painted black ceramic rooster covered in bright hearts and florals symbolizing luck and honesty',
          origin: 'Barcelos, Minho (Portugal)',
          originEn: 'Barcelos, Portugal',
          fact: 'Qualquer vitrine de artesanato em Portugal exibe sua paleta alegre de corações vermelhos e amarelos!',
          factEn: 'One of Europe’s most recognizable folk-art color palettes!',
        },
      ],
      fashion: [
        {
          subject: 'São Paulo Fashion Week (SPFW) — Maior semana de moda do Hemisfério Sul',
          subjectEn: 'São Paulo Fashion Week (SPFW)',
          signature: 'Palco de inovação em tecidos sustentáveis, beachwear de luxo e design autoral latino-americano',
          signatureEn: 'The largest fashion week in the Southern Hemisphere, famed for eco-textiles and sculptural resort wear',
          origin: 'Parque Ibirapuera, São Paulo (desde 1995)',
          originEn: 'São Paulo, Brazil',
          fact: 'Revelou supermodelos brasileiras como Gisele Bündchen para as passarelas de todo o planeta!',
          factEn: 'Launched legendary Brazilian supermodels onto every major international runway!',
        },
        {
          subject: 'Sandálias Havaianas (1962) inspiradas nas Zori japonesas',
          subjectEn: 'Iconic 1962 Havaianas Rubber Flip-Flops',
          signature: 'Textura de grãos de arroz na palmilha de borracha que foi da feira livre às semanas de moda de Paris',
          signatureEn: 'Rice-grain textured rubber soles inspired by Japanese zori sandals that conquered beaches and Paris front rows',
          origin: 'Brasil (1962)',
          originEn: 'Brazil (1962)',
          fact: 'Os pontinhos na sola imitam exatamente a palha de arroz das sandálias tradicionais japonesas Zori!',
          factEn: 'Look closely at the footbed: its tiny bumps replicate woven rice-straw Japanese zori!',
        },
        {
          subject: 'Renda Renascença e Renda de Bilros artesanal',
          subjectEn: 'Handcrafted Brazilian & Portuguese Bobbin Lace',
          signature: 'Fios entrelaçados manualmente durante semanas criando tramas dignas de vestidos de alta-costura',
          signatureEn: 'Intricate geometric lacework woven by hand over weeks in Northeast Brazil and coastal Portugal',
          origin: 'Nordeste do Brasil & Vila do Conde (Portugal)',
          originEn: 'Northeast Brazil & Northern Portugal',
          fact: 'Estilistas contemporâneos levam a renda artesanal nordestina diretamente para tapetes vermelhos globais!',
          factEn: 'Contemporary designers pair hand-woven lace with modern streetwear silhouettes!',
        },
        {
          subject: 'Cortiça sustentável portuguesa na moda vegana de luxo',
          subjectEn: 'Portuguese Cork Leather ("Pelica de Cortiça") Eco-Fashion',
          signature: 'Casca do sobreiro colhida sem derrubar nenhuma árvore e transformada em bolsas, sapatos e jaquetas impermeáveis',
          signatureEn: 'Harvested every 9 years without felling a single oak tree to craft supple, waterproof luxury bags and shoes',
          origin: 'Alentejo, Portugal',
          originEn: 'Alentejo, Portugal',
          fact: 'Portugal produz cerca de metade de toda a cortiça ecológica do planeta!',
          factEn: 'Portugal supplies roughly 50% of the world’s renewable cork—a star bio-material in eco-couture!',
        },
      ],
    },
  },

  in_hi: {
    nativeLang: 'hi',
    regionTagNative: 'भारत (India)',
    regionTagEn: 'India',
    streetSpotNative: 'काला घोड़ा (मुंबई) और गुलाबी नगरी जयपुर',
    streetSpotEn: 'Kala Ghoda Mumbai & Pink City Jaipur',
    topics: {
      lifestyle: [
        {
          subject: 'मसाला चाय और कुल्हड़ की सौंधी खुशबू',
          subjectEn: 'Indian Masala Chai served in earthen Kulhad cups',
          signature: 'अदरक, हरी इलायची, दालचीनी और लौंग के साथ उबाली गई कड़क दूध वाली चाय',
          signatureEn: 'Black Assam tea simmered with fresh ginger, green cardamom, cloves, and milk in unglazed clay cups',
          origin: 'संपूर्ण भारत',
          originEn: 'Across India',
          fact: 'मिट्टी के कुल्हड़ में गर्म चाय डालने पर आने वाली सौंधी महक हर नुक्कड़ की पहचान है!',
          factEn: 'Unglazed terracotta kulhad cups add a warm earthy aroma and return cleanly to the soil!',
        },
        {
          subject: 'दक्षिण भारतीय फ़िल्टर कॉफ़ी (फ़िल्टर कापी)',
          subjectEn: 'South Indian Brass-Dabara Filter Kaapi',
          signature: 'पीतल के दबरा-टम्बलर में ऊँचाई से फेंटकर झागदार बनाई गई चिकोरी-मिश्रित कॉफ़ी',
          signatureEn: 'Slow-dripped Malabar coffee poured in high arcs between a brass tumbler and dabara to raise silky foam',
          origin: 'चेन्नई, बेंगलुरु और मैसूर',
          originEn: 'Chennai, Bengaluru & Mysuru, India',
          fact: 'ऊँचाई से कॉफ़ी उछालने को "मीटर कॉफ़ी" भी कहते हैं—इससे कॉफ़ी ठंडी और मखमली हो जाती है!',
          factEn: 'Pouring coffee in a meter-long ribbon aerates the foam without needing a steam wand!',
        },
        {
          subject: 'मुंबई के डब्बावालों की सटीक लंचबॉक्स समय-सारणी',
          subjectEn: 'Mumbai Dabbawala Six-Sigma Lunchbox Network',
          signature: 'रंगीन कोड के ज़रिए रोज़ लाखों घर के बने टिफ़िन बिना तकनीक ग़लती के सही दफ़्तर पहुँचाना',
          signatureEn: 'Color-coded hand-delivered home-cooked tiffin network celebrated by Harvard for 99.9999% accuracy',
          origin: 'मुंबई, महाराष्ट्र (1890 से)',
          originEn: 'Mumbai, India (since 1890)',
          fact: 'हार्वर्ड बिज़नेस स्कूल ने भी मुंबई के डब्बावालों की लॉजिस्टिक्स सटीकता पर शोध किया है!',
          factEn: 'Over 130 years old, their color-coded cotton cap and tiffin system achieves near-zero error!',
        },
        {
          subject: 'अंतरराष्ट्रीय योग परम्परा और सूर्य नमस्कार',
          subjectEn: 'Ancient Yoga & Surya Namaskar Morning Balance',
          signature: 'श्वास, लचीलेपन और मानसिक शांति का हज़ारों वर्ष पुराना संतुलन जो आज विश्वभर में अपनाया गया है',
          signatureEn: 'Mind-body breath and posture practice originating in ancient India and practiced globally every June 21',
          origin: 'ऋषिकेश व प्राचीन भारत',
          originEn: 'India (UNESCO Intangible Heritage)',
          fact: 'रनवे पर सीधा और आत्मविश्वास भरा पोज़ बनाए रखने में योग संतुलन कमाल का काम करता है!',
          factEn: 'Core posture balance from yoga translates straight into effortless runway poise!',
        },
      ],
      culture: [
        {
          subject: 'जयपुर का हवा महल और उसकी 953 नक़्क़ाशीदार झरोखा खिड़कियाँ',
          subjectEn: 'Jaipur’s Hawa Mahal ("Palace of Winds") with 953 Jharokhas',
          signature: 'गुलाबी बलुआ पत्थर की मधुमक्खी-छत्ते जैसी इमारत जो वेंचुरी प्रभाव से प्राकृतिक ठंडी हवा चलाती है',
          signatureEn: '1799 pink-sandstone honeycomb facade whose 953 lattice windows create natural passive air-conditioning',
          origin: 'जयपुर, राजस्थान (1799)',
          originEn: 'Jaipur, Rajasthan (1799)',
          fact: 'तपती गर्मी में भी इसकी जालीदार खिड़कियों से गुज़रती हवा महल को बिना बिजली ठंडा रखती है!',
          factEn: 'Uses the Venturi physics effect to breeze cool air through the palace during desert summers!',
        },
        {
          subject: 'दीपावली के मिट्टी के दीये और रंगोली/कोलम ज्यामिति',
          subjectEn: 'Diwali Lamps & Mathematical Kolam/Rangoli Floor Art',
          signature: 'चावल के आटे और प्राकृतिक रंगों से घर के द्वार पर बनाई जाने वाली सममित ज्यामितीय कलाकृतियाँ',
          signatureEn: 'Intricate symmetrical dot-grid fractals hand-drawn at dawn with rice flour and vibrant petals',
          origin: 'संपूर्ण भारत',
          originEn: 'Across India',
          fact: 'कंप्यूटर वैज्ञानिक दक्षिण भारतीय "कोलम" पैटर्न का अध्ययन एल्गोरिदमिक फ्रैक्टल गणित के रूप में करते हैं!',
          factEn: 'Computer scientists study traditional Kolam loops as real-life recursive graph algorithms!',
        },
        {
          subject: 'शास्त्रीय नृत्य की मुद्राएँ (भरतनाट्यम एवं कथक)',
          subjectEn: 'Classical Indian Dance Mudras & Footwork (Bharatanatyam & Kathak)',
          signature: 'आँखों के भाव, हस्त-मुद्राओं और घुँघरुओं की ताल से बिना शब्द पूरी कहानी कह देना',
          signatureEn: 'Expressive hand mudras, silk pleats, and rhythmic ankle-bell footwork rooted in the Natya Shastra',
          origin: 'तमिलनाडु एवं उत्तर भारत',
          originEn: 'India',
          fact: 'भरतनाट्यम की पंखे जैसी प्लीटेड पोशाक हर छलाँग पर अद्भुत ज्यामितीय आकृति खोलती है!',
          factEn: 'Fan-pleated silk dance costumes unfold into radiant geometric triangles mid-leap!',
        },
        {
          subject: 'अजंता-एलोरा की एकल चट्टान तराशकर बना कैलाश मंदिर',
          subjectEn: 'Ellora’s Monolithic Kailasa Temple carved top-down from one rock',
          signature: 'ऊपर से नीचे की ओर एक ही विशाल बेसाल्ट पहाड़ को काटकर तराशा गया बहुमंज़िला प्राचीन मंदिर',
          signatureEn: 'Entire multi-story temple complex sculpted top-down out of a single living basalt cliff without mortar',
          origin: 'छत्रपति संभाजीनगर, महाराष्ट्र (8वीं शताब्दी)',
          originEn: 'Maharashtra, India (8th Century)',
          fact: 'प्राचीन शिल्पकारों ने बिना आधुनिक मशीन लगभग 2 लाख टन चट्टान तराशकर इसे एक टुकड़े में गढ़ा!',
          factEn: 'Ancient sculptors excavated ~200,000 tons of solid rock from the cliff top downward!',
        },
      ],
      language: [
        {
          subject: 'भारतीय शब्द "जुगाड़" (Jugaad) — कम संसाधन में कमाल का नवाचार',
          subjectEn: 'Indian concept of "Jugaad" frugal creative innovation',
          signature: 'सीमित साधनों में तेज़ दिमाग़ लगाकर तुरंत रचनात्मक और कामयाब समाधान निकाल लेना',
          signatureEn: 'Clever, resourceful improvisation studied even in international management textbooks',
          origin: 'भारतीय जन-भाषा व r/india',
          originEn: 'India',
          fact: 'ऑक्सफ़ोर्ड डिक्शनरी में भी "Jugaad" को रचनात्मक समस्या-समाधान के रूप में शामिल किया गया है!',
          factEn: 'Entered management schools and the Oxford Dictionary as a global word for frugal genius!',
        },
        {
          subject: 'देसी फ़ैशन व रेडिट स्लैंग: "एकदम झकास / जलवा है!"',
          subjectEn: 'Desi fashion hype slang "Ekdam Jhakaas!" & "Jalwa"',
          signature: 'जब किसी का पहनावा और आत्मविश्वास मंच पर सबका दिल जीत ले तो निकलने वाली ज़ोरदार तारीफ़',
          signatureEn: 'Iconic Mumbai/Bollywood exclamation praising a show-stopping, charismatic outfit',
          origin: 'मुंबई स्ट्रीट स्लैंग व r/IndianFashionAddicts',
          originEn: 'Mumbai & Indian Reddit',
          fact: 'अनिल कपूर के मशहूर संवाद से निकला "झकास!" आज भी सुपरहिट लुक की सबसे मज़ेदार मुहर है!',
          factEn: 'Immortalized by Mumbai cinema and used across Indian fashion forums for a 10/10 fit!',
        },
        {
          subject: 'संस्कृत और हिन्दी से अंग्रेज़ी में गए शब्द ("Avatar", "Guru", "Karma")',
          subjectEn: 'Sanskrit/Hindi words at the heart of gaming ("Avatar", "Karma", "Guru")',
          signature: 'गेमिंग का हर "Avatar" और रेडिट का हर "Karma" पॉइंट सीधे प्राचीन भारतीय भाषा से आया है',
          signatureEn: 'Every gaming "Avatar" and every Reddit "Karma" point comes directly from Sanskrit and Hindi!',
          origin: 'संस्कृत • हिन्दी • वैश्विक इंटरनेट',
          originEn: 'Sanskrit & Hindi -> Global Tech',
          fact: 'सोचिए—रेडिट पर आप रोज़ "Karma" कमाते हैं और गेम में अपना "Avatar" सजाते हैं!',
          factEn: 'Reddit’s core "Karma" system and gaming’s "Avatar" both trace directly to India!',
        },
        {
          subject: 'मुहावरा "चार चाँद लगाना"',
          subjectEn: 'Hindi idiom "Chaar Chaand Lagaana" (Adding Four Moons)',
          signature: 'किसी सुंदर चीज़ या पोशाक में एक अनोखा आभूषण जोड़कर उसकी शोभा कई गुना बढ़ा देना',
          signatureEn: 'Poetic idiom meaning to elevate something already beautiful to dazzling perfection',
          origin: 'हिन्दी मुहावरा कोष',
          originEn: 'Hindi Idioms',
          fact: 'सही ऐक्सेसरी चुनना आपके रनवे लुक में सचमुच चार चाँद लगा देता है!',
          factEn: 'Picking the right accessory literally "adds four moons" to your runway score!',
        },
      ],
      science: [
        {
          subject: 'इसरो (ISRO) का चंद्रयान-3 — चंद्रमा के दक्षिणी ध्रुव पर ऐतिहासिक लैंडिंग',
          subjectEn: 'ISRO Chandrayaan-3 Lunar South Pole Touchdown (2023)',
          signature: 'चंद्रमा के दक्षिणी ध्रुवीय क्षेत्र में सफलतापूर्वक उतरने वाला दुनिया का पहला अंतरिक्ष मिशन',
          signatureEn: 'Made India the very first nation on Earth to soft-लैंड near the Moon’s rugged south pole',
          origin: 'श्रीहरिकोटा / बेंगलुरु, भारत (2023)',
          originEn: 'ISRO, India (2023)',
          fact: 'सीमित बजट और अद्भुत इंजीनियरिंग सटीकता की मिसाल बनकर इसने पूरी दुनिया को चकित कर दिया!',
          factEn: 'Achieved historic lunar precision on a remarkably lean engineering budget!',
        },
        {
          subject: 'सी. वी. रमन और प्रकाश का "रमन प्रभाव" (नोबेल पुरस्कार 1930)',
          subjectEn: 'Sir C. V. Raman & the Raman Scattering of Light (1930 Nobel)',
          signature: 'पारदर्शी माध्यम से गुज़रने पर प्रकाश की तरंगदैर्ध्य में बदलाव की खोज, जिससे समुद्र का गहरा नीला रंग समझाया गया',
          signatureEn: 'Discovered inelastic photon scattering inspired by questioning why the sea shines deep blue',
          origin: 'कोलकाता / बेंगलुरु • भौतिकी नोबेल 1930',
          originEn: 'Kolkata & Bengaluru • 1930 Physics Nobel',
          fact: 'आज भी रमन स्पेक्ट्रोस्कोपी से रत्नों, प्राचीन कपड़ों के रंगों और अणुओं की पहचान बिना नुकसान पहुँचाए की जाती है!',
          factEn: 'Museums use Raman spectroscopy today to identify ancient textile dyes non-destructively!',
        },
        {
          subject: 'आर्यभट एवं प्राचीन भारत में शून्य (0) और दशमलव स्थानमान प्रणाली',
          subjectEn: 'Ancient Indian Decimal Place-Value System & Zero (Shunya)',
          signature: 'शून्य को एक पूर्ण संख्या और गणना नियम देने वाली क्रांति, जिस पर आज का सारा कंप्यूटर बाइनरी कोड टिका है',
          signatureEn: 'Formalized zero ("Shunya") and positional decimals—the mathematical bedrock of all computing',
          origin: 'आर्यभट व ब्रह्मगुप्त, प्राचीन भारत',
          originEn: 'Ancient India (5th–7th Century)',
          fact: 'बिना शून्य (0) के न बाइनरी 0-1 होता, न पिक्सल ग्राफ़िक्स और न ही कोई स्कोर गुणक!',
          factEn: 'Without zero, binary 0/1 code and pixel graphics would never exist!',
        },
        {
          subject: 'श्रीनिवास रामानुजन की अनंत श्रेणियाँ और संख्या सिद्धांत',
          subjectEn: 'Srinivasa Ramanujan’s Infinite Series & Partition Formulas',
          signature: 'स्व-अध्ययन से निकले अद्भुत गणितीय सूत्र जो आज ब्लैक होल भौतिकी और क्रिप्टोग्राफ़ी में काम आते हैं',
          signatureEn: 'Self-taught mathematical prodigy whose notebooks now power string theory and modern cryptography',
          origin: 'इरोड / कुंभकोणम, तमिलनाडु',
          originEn: 'Tamil Nadu, India',
          fact: 'टैक्सी नंबर 1729 ("हार्डी-रामानुजन संख्या") दो घनों के योग से दो अलग तरीकों से बनने वाली सबसे छोटी संख्या है!',
          factEn: '1729—the Hardy-Ramanujan taxicab number—is famous among mathematicians everywhere!',
        },
      ],
      pop: [
        {
          subject: 'ऑस्कर विजेता गीत "नाटू नाटू" (RRR) और भारतीय सिनेमा का वैश्विक जलवा',
          subjectEn: 'Oscar-Winning "Naatu Naatu" (RRR) High-Voltage Choreography',
          signature: 'बिजली जैसी तेज़ सिंक्रोनाइज़्ड सस्पेंडर-डांस स्टेप्स जिसने सर्वश्रेष्ठ मूल गीत का अकादमी पुरस्कार जीता',
          signatureEn: 'Synchronized suspender-clad dance explosion that won the Academy Award for Best Original Song',
          origin: 'तेलुगु / भारतीय सिनेमा (2023 ऑस्कर)',
          originEn: 'Indian Cinema (2023 Academy Awards)',
          fact: 'लॉस एंजिल्स के ऑस्कर मंच पर इस गीत की लाइव प्रस्तुति को खड़े होकर तालियाँ मिलीं!',
          factEn: 'Earned a standing ovation live on the Dolby Theatre Academy Awards stage!',
        },
        {
          subject: 'क्रिकेट महाकुंभ (IPL व विश्व कप) और नीली जर्सी का जुनून',
          subjectEn: 'Indian Cricket Fever & Stadium Jersey Streetwear',
          signature: 'करोड़ों प्रशंसकों को एक रंग में जोड़ने वाला त्योहार जहाँ स्टेडियम जर्सी स्ट्रीट फ़ैशन बन जाती है',
          signatureEn: 'Unites hundreds of millions of fans, turning retro and modern cricket jerseys into street staples',
          origin: 'मुंबई, अहमदाबाद, कोलकाता व संपूर्ण भारत',
          originEn: 'Across India',
          fact: 'भारत में बड़े मैच की शाम सड़कों से लेकर रेडिट लाइव थ्रेड तक एक साथ जयकार गूँजती है!',
          factEn: 'Match-night live threads on Indian Reddit rack up tens of thousands of comments!',
        },
        {
          subject: 'ए. आर. रहमान का शास्त्रीय-इलेक्ट्रॉनिक संगीत संगम',
          subjectEn: 'A. R. Rahman’s Classical-Electronic Musical Fusion',
          signature: 'पारंपरिक भारतीय वाद्यों को आधुनिक सिंथेसाइज़र और ऑर्केस्ट्रा के साथ पिरोकर दो ऑस्कर व ग्रैमी जीतना',
          signatureEn: 'Two-time Oscar and Grammy composer blending Carnatic melodies with futuristic electronic production',
          origin: 'चेन्नई, तमिलनाडु',
          originEn: 'Chennai, India',
          fact: 'उन्होंने देर रात की शांत रचनात्मक ऊर्जा में अपने कई अमर धुनें तैयार की हैं!',
          factEn: 'Famed for composing boundary-breaking scores in late-night studio sessions!',
        },
        {
          subject: 'इंडी देसी हिप-हॉप और "गली बॉय" स्ट्रीट मूवमेंट',
          subjectEn: 'Indian Street Hip-Hop & Multilingual Rap Boom',
          signature: 'हिन्दी, मराठी, पंजाबी और तमिल बोलों के साथ ओवरसाइज़्ड स्ट्रीटवियर और स्नीकर संस्कृति का उभार',
          signatureEn: 'Multilingual lyricism propelling homegrown Indian sneaker and streetwear labels nationwide',
          origin: 'मुंबई, दिल्ली और बेंगलुरु',
          originEn: 'Mumbai, Delhi & Bengaluru',
          fact: 'आज भारत के युवा स्वदेशी स्ट्रीटवियर ब्रांड्स में पारंपरिक ब्लॉक-प्रिंट को हुडी के साथ पहन रहे हैं!',
          factEn: 'Young Indian designers fuse hand-block prints onto oversized hoodies and bomber jackets!',
        },
      ],
      animals: [
        {
          subject: 'भारतीय मोर (Pavo cristatus) — इंद्रधनुषी राष्ट्रीय पक्षी',
          subjectEn: 'Indian Peafowl — Iridescent National Bird of India',
          signature: 'नीली मखमली गर्दन और सैकड़ों चमकदार नेत्र-चक्रों वाला पंख फैलाकर मानसून का स्वागत करता है',
          signatureEn: 'Royal cobalt neck and shimmering emerald eye-spotted train dancing before monsoon clouds',
          origin: 'भारतीय उपमहाद्वीप',
          originEn: 'Indian Subcontinent',
          fact: 'मोर के पंखों की चमक रंगद्रव्य से नहीं, बल्कि सूक्ष्म क्रिस्टल जैसी प्रकाश-परावर्तक संरचना से आती है!',
          factEn: 'Peacock feather iridescence comes from microscopic photonic crystal lattices!',
        },
        {
          subject: 'रॉयल बंगाल टाइगर (सुंदरवन एवं मध्य भारत के बाघ अभयारण्य)',
          subjectEn: 'Royal Bengal Tiger conservation leadership',
          signature: 'हर बाघ की काली-नारंगी धारियों का पैटर्न मनुष्य के फ़िंगरप्रिंट की तरह बिल्कुल अनोखा होता है',
          signatureEn: 'Every tiger’s orange-and-black stripe pattern is as unique as a human fingerprint—even on its skin!',
          origin: 'सुंदरवन, जिम कॉर्बेट व रणथंभौर',
          originEn: 'India (home to >70% of world’s wild tigers)',
          fact: 'दुनिया के 70% से अधिक जंगली बाघ आज भारत के संरक्षित वनों में सुरक्षित विचरते हैं!',
          factEn: 'India successfully safeguards over 70% of the entire planet’s wild tiger population!',
        },
        {
          subject: 'काज़ीरंगा का एक सींग वाला भारतीय गैंडा',
          subjectEn: 'Greater One-Horned Rhinoceros of Kaziranga',
          signature: 'प्रागैतिहासिक कवच जैसी त्वचा की परतें जिन्हें देखकर असली बख़्तरबंद योद्धा का आभास होता है',
          signatureEn: 'Armor-plated skin folds guarding river grasslands in Assam’s UNESCO World Heritage sanctuary',
          origin: 'काज़ीरंगा राष्ट्रीय उद्यान, असम',
          originEn: 'Assam, Northeast India',
          fact: 'असम के सफल संरक्षण से इनकी संख्या कुछ दर्जन से बढ़कर हज़ारों में पहुँच गई है!',
          factEn: 'Rebounded from fewer than 200 individuals a century ago to over 4,000 today!',
        },
        {
          subject: 'हिमालयी हिम तेंदुआ ("पहाड़ों का भूत")',
          subjectEn: 'Himalayan Snow Leopard ("Ghost of the Mountains")',
          signature: 'धुएँ जैसे धब्बेदार घने फर और लंबी रोएँदार पूँछ जिसे वह बर्फीली हवा में मफ़लर की तरह लपेटता है',
          signatureEn: 'Smoky rosette coat and ultra-fluffy tail wrapped around its nose like a warm winter scarf',
          origin: 'लद्दाख एवं उच्च हिमालय',
          originEn: 'Ladakh & High Himalayas',
          fact: 'उसकी लंबी मोटी पूँछ छलाँग लगाते समय संतुलन और सोते समय गर्म कंबल दोनों का काम करती है!',
          factEn: 'Uses its thick furry tail both as a high-altitude balance rudder and a cozy face muffler!',
        },
      ],
      fashion: [
        {
          subject: 'बनारसी रेशमी ज़री ब्रोकेड बुनाई',
          subjectEn: 'Banarasi Handloom Silk & Gold Zari Brocade',
          signature: 'सोने-चाँदी के बारीक ज़री धागों से रेशम पर उकेरी गई मुग़ल-प्रेरित बेल-बूटेदार कारीगरी',
          signatureEn: 'Opulent hand-loomed silk interwoven with metallic gold and silver zari floral motifs',
          origin: 'वाराणसी, उत्तर प्रदेश',
          originEn: 'Varanasi, India',
          fact: 'एक जटिल हस्तनिर्मित बनारसी साड़ी या शेरवानी का कपड़ा बुनने में कारीगरों को हफ़्तों से महीनों लगते हैं!',
          factEn: 'A single masterwork Banarasi brocade can take weavers weeks to months on a handloom!',
        },
        {
          subject: 'कश्मीरी पश्मीना और सोज़नी कढ़ाई',
          subjectEn: 'Kashmiri Changthangi Pashmina Shawls',
          signature: 'लद्दाख की ऊँचाई पर रहने वाली चांगथांगी बकरी के अति-सूक्ष्म ऊन से बुना गया काग़ज़ जैसा हल्का पर बेहद गर्म शाल',
          signatureEn: 'Ultra-soft 12–15 micron Himalayan fleece so fine a classic ring-pashmina slips smoothly through a finger ring',
          origin: 'कश्मीर व लद्दाख, भारत',
          originEn: 'Kashmir & Ladakh, India',
          fact: 'असली रिंग-पश्मीना शाल इतना महीन होता है कि अंगूठी के छोटे घेरे से आसानी से निकल जाता है!',
          factEn: 'True fine Pashmina is light enough to glide cleanly through a wedding ring!',
        },
        {
          subject: 'लखनवी चिकनकारी और खादी हथकरघा विरासत',
          subjectEn: 'Lucknowi Chikankari Embroidery & Hand-Spun Khadi',
          signature: 'हवादार सूती और मलमल कपड़े पर 32 प्रकार के महीन सफ़ेद धागों के टाँकों की शीतल नज़ाकत',
          signatureEn: '32 delicate hand-embroidery stitches worked over breathable hand-spun cotton and muslin',
          origin: 'लखनऊ एवं संपूर्ण भारत',
          originEn: 'Lucknow, India',
          fact: 'खादी बिना बिजली हाथ से काता-बुना जाने वाला शून्य-कार्बन इको-फ़ैशन कपड़ा है!',
          factEn: 'Hand-spun Khadi is celebrated today as an original zero-carbon sustainable textile!',
        },
        {
          subject: 'छह गज़ की साड़ी के 100+ क्षेत्रीय ड्रेपिंग अंदाज़',
          subjectEn: '100+ Regional Draping Styles of the Unstitched Indian Sari',
          signature: 'बिना एक भी सिलाई या ज़िपर के केवल प्लीट्स और ड्रेप से हर प्रांत में नया शिल्पकार रूप लेना',
          signatureEn: 'A single unstitched 5-to-9-yard textile draped over 100 distinct architectural ways from Nauvari to Nivi',
          origin: 'भारत के विविध राज्य (कांजीवरम, पैठणी, पटोला)',
          originEn: 'Across India',
          fact: 'अंतरराष्ट्रीय रेड कार्पेट जैसे मेट गाला और कान्स पर आधुनिक साड़ी गाउन ने दुनिया का ध्यान खींचा है!',
          factEn: 'Sabyasachi and Gaurav Gupta sari-gowns regularly steal the spotlight at Cannes and the Met Gala!',
        },
      ],
    },
  },
  zh_cn: {
    nativeLang: 'zh',
    regionTagNative: '中国 / 华语区',
    regionTagEn: 'China & Sinosphere',
    streetSpotNative: '上海外滩与成都太古里潮人街区',
    streetSpotEn: 'Shanghai Bund & Chengdu Taikoo Li promenade',
    topics: {
      lifestyle: [
        {
          subject: '广式早茶“一盅两件”点心文化',
          subjectEn: 'Cantonese Yum Cha Dim Sum Morning Tea',
          signature: '一壶靓茶配虾饺、烧卖、叉烧包等现蒸手工精致茶点',
          signatureEn: 'Fragrant loose-leaf tea paired with bamboo-steamed shrimp har gow and siu mai',
          origin: '广东广州及大湾区茶楼',
          originEn: 'Guangzhou & Lingnan Teahouses',
          fact: '在粤语区，别人倒茶时用手指轻叩桌面行“叩指礼”，是无声表达谢意的传统风俗！',
          factEn: 'Tapping two fingers gently on the table is the classic Cantonese gesture of silent thanks when tea is poured!',
        },
        {
          subject: '重庆与成都九宫格牛油麻辣火锅',
          subjectEn: 'Chongqing & Chengdu Nine-Grid Mala Hotpot',
          signature: '汉源花椒与红辣椒熬制红油锅底，按格子温区精准涮煮不同食材',
          signatureEn: 'Numbing Sichuan peppercorn and chili tallow broth divided into nine heat zones for precise simmering',
          origin: '川渝地区（重庆码头与成都街巷）',
          originEn: 'Chongqing & Sichuan',
          fact: '九宫格中心格火力最旺适合“七上八下”涮毛肚，四角微沸格则适合慢煨入味！',
          factEn: 'The fiery center square is made for 15-second crisp tripe dips while corner cells simmer slowly!',
        },
        {
          subject: '武夷岩茶与闽南潮汕工夫茶道',
          subjectEn: 'Wuyi Rock Oolong & Chaozhou Gongfu Tea Ceremony',
          signature: '使用盖碗或紫砂小壶高冲低斟，讲究“岩骨花香”与多道回甘',
          signatureEn: 'Small Yixing clay or gaiwan brewing unlocking layered mineral "rock-bone floral aroma"',
          origin: '福建武夷山与广东潮汕',
          originEn: 'Fujian Wuyi Mountains & Chaoshan',
          fact: '中国传统制茶技艺及其相关习俗已被联合国教科文组织列入人类非物质文化遗产名录！',
          factEn: 'Traditional Chinese tea processing and social practices are inscribed on UNESCO’s Intangible Heritage list!',
        },
        {
          subject: '兰州牛肉拉面“一清二白三红四绿五黄”',
          subjectEn: 'Lanzhou Hand-Pulled Beef Noodles',
          signature: '清亮牛骨汤、白萝卜片、红辣油、绿香菜蒜苗配现拉筋道黄亮面条',
          signatureEn: 'Clear broth, white radish, crimson chili oil, green herbs, and fresh hand-stretched golden noodles',
          origin: '甘肃兰州黄河沿岸',
          originEn: 'Lanzhou, Gansu Province',
          fact: '拉面师傅在几十秒内把一块面团反复对折拉伸，能分出毛细、二细、宽面乃至荞麦棱等十几种粗细！',
          factEn: 'Master noodle pullers stretch one dough ball into hair-thin strands or wide ribbons in seconds without cutting!',
        },
        {
          subject: '老北京胡同四合院与铜锅涮肉生活',
          subjectEn: 'Beijing Hutong Courtyard Life & Copper-Pot Hotpot',
          signature: '炭火紫铜锅清汤沸水涮鲜切羊肉，蘸醇厚芝麻酱配糖蒜',
          signatureEn: 'Charcoal chimney copper pot poaching thinly sliced lamb in spring water with rich sesame-paste dip',
          origin: '北京老城胡同街巷',
          originEn: 'Historic Beijing Hutongs',
          fact: '清汤铜锅全凭肉质鲜嫩取胜，讲究肉片贴盘立起不掉才算上品刀工！',
          factEn: 'Clear-broth Beijing copper hotpot tests pure meat freshness—freshly sliced lamb clings upright to a tilted plate!',
        },
        {
          subject: '江南苏式早点与评弹水乡茶馆',
          subjectEn: 'Suzhou Canal Teahouses & Pingtan Storytelling',
          signature: '临河听吴侬软语三弦琵琶评弹，佐以枫镇大肉面或蟹粉小笼包',
          signatureEn: 'Canal-side碧螺春 green tea, soup dumplings, and melodic琵琶/lute Pingtan ballad storytelling',
          origin: '江苏苏州平江路与江南古镇',
          originEn: 'Suzhou & Jiangnan Water Towns',
          fact: '苏州人吃面极重时令，“春吃螺蛳夏吃枫镇白汤，秋品蟹粉冬喝焖肉暖汤”！',
          factEn: 'Suzhou noodle culture follows the four seasons with distinct seasonal broths and toppings!',
        },
      ],
      culture: [
        {
          subject: '故宫太和殿传统木构“斗拱榫卯”技艺',
          subjectEn: 'Forbidden City Dou-Gong Mortise-and-Tenon Woodwork',
          signature: '不用一颗铁钉，仅凭上千个木质凹凸构件咬合承重并抵御强震',
          signatureEn: 'Interlocking wooden brackets supporting massive imperial roofs without a single iron nail while absorbing earthquakes',
          origin: '北京故宫（明清皇家古建筑群）',
          originEn: 'Forbidden City, Beijing (Ming–Qing)',
          fact: '斗拱结构像天然减震弹簧一样在地震时柔性卸力，让古木建筑屹立六百余年不倒！',
          factEn: 'Flexible interlocking brackets dissipate seismic energy like wooden shock absorbers across six centuries!',
        },
        {
          subject: '景德镇青花瓷釉下彩千年窑火',
          subjectEn: 'Jingdezhen Underglaze Blue-and-White Porcelain',
          signature: '以钴料在素坯绘制水墨般纹样后施透明釉，经约1300℃高温一次烧成',
          signatureEn: 'Cobalt-oxide brushwork sealed beneath translucent glaze and fired once at ~1300°C into永不褪色 sapphire brilliance',
          origin: '江西景德镇（“千年瓷都”）',
          originEn: 'Jingdezhen, Jiangxi ("Porcelain Capital")',
          fact: '出窑降温时釉面发出清脆悦耳的微裂开片声，在制瓷艺术中被诗意地称为“天籁冰裂”！',
          factEn: 'English named fine ceramics "china" after Jingdezhen’s luminous high-fired porcelain exports!',
        },
        {
          subject: '敦煌莫高窟飞天壁画与矿物彩绘',
          subjectEn: 'Dunhuang Mogao Caves Flying Apsaras Murals',
          signature: '不靠羽翼而凭飘逸长绸迎风凌空飞舞，采用青金石与孔雀石天然矿物颜料',
          signatureEn: 'Ribbon-borne celestial dancers painted across desert cliff caves with crushed lapis lazuli and malachite',
          origin: '甘肃敦煌丝绸之路咽喉（公元4—14世纪）',
          originEn: 'Dunhuang Silk Road Oasis, Gansu',
          fact: '莫高窟保存了735个洞窟与4.5万平方米壁画，串联起跨越千年的丝路服饰与音乐图像史！',
          factEn: 'Mogao’s 735 caves preserve a 1,000-year visual encyclopedia of Silk Road textiles, instruments, and art!',
        },
        {
          subject: '京剧“生旦净丑”四行当与色彩脸谱',
          subjectEn: 'Peking Opera Four Roles & Symbolic Painted Masks',
          signature: '唱念做打融为一体，红脸忠勇、黑脸刚直、白脸多谋的写意色彩符号',
          signatureEn: 'Acrobatic song-dance theater encoding character temperament in bold red, black, gold, and white facial patterns',
          origin: '北京梨园（清乾隆年间徽班进京融合而成）',
          originEn: 'Beijing ( UNESCO Intangible Cultural Heritage )',
          fact: '舞台上只需一根装饰流苏的马鞭与演员身段步伐，就能让观众“看见”千军万马奔腾！',
          factEn: 'A single tasseled riding crop and stylized footwork conjure an entire galloping steed on an empty stage!',
        },
        {
          subject: '苏州古典园林“移步换景”与框景借景艺术',
          subjectEn: 'Classical Gardens of Suzhou Borrowed-Scenery Design',
          signature: '在咫尺院落内叠太湖奇石、凿曲水花窗，将远塔天光巧妙“借”入画框',
          signatureEn: 'Lattice moon-gates, Taihu scholar rocks, and winding pavilions framing distant pagodas like living scroll paintings',
          origin: '江苏苏州（拙政园、留园、网师园）',
          originEn: 'Suzhou, Jiangsu Province',
          fact: '每一扇漏窗花纹绝不重复，一步一景宛如走入立体的中国山水长卷！',
          factEn: 'No two lattice windows share the same geometric pattern, turning every step into a fresh landscape scroll!',
        },
        {
          subject: '秦始皇陵兵马俑“千人千面”雕塑群',
          subjectEn: 'Xi’an Terracotta Army Individually Sculpted Warriors',
          signature: '八千余尊真人大小陶俑发髻、甲胄与神态各异，原本通体施有绚丽矿物彩绘',
          signatureEn: 'Over 8,000 life-sized clay warriors with individualized faces, armor knots, and original mineral polychrome',
          origin: '陕西西安临潼（公元前3世纪）',
          originEn: 'Xi’an, Shaanxi (3rd Century BCE)',
          fact: '考古学家在兵马俑彩绘层中发现了罕见的古代人工合成颜料“中国紫”（硅酸铜钡）！',
          factEn: 'Chemists discovered "Han/Chinese Purple" (barium copper silicate), one of antiquity’s earliest synthetic pigments, on the figures!',
        },
      ],
      language: [
        {
          subject: '时尚与生活高频热词“松弛感”',
          subjectEn: 'Chinese Fashion & Lifestyle Buzzword "Songchi Gan" (松弛感)',
          signature: '形容毫不费力却极具高级质感的从容穿搭与自在心态，绝不用力过猛',
          signatureEn: 'Effortless poise and unhurried confidence—looking runway-ready without ever trying too hard',
          origin: '华语社交媒体与街拍穿搭圈',
          originEn: 'Chinese Street-Style & Social Media',
          fact: '在秀场点评里，真正的“松弛感”往往比堆砌满身昂贵单品更能征服挑剔评委！',
          factEn: 'In Chinese fashion circles, effortless "songchi gan" is considered the highest tier of personal aura!',
        },
        {
          subject: '网络缩写热梗“YYDS（永远的神）”',
          subjectEn: 'Chinese Pinyin Acronym Slang "YYDS" (永远的神)',
          signature: '取自拼音首字母，用来盛赞某套造型、选手或神级表现无人能敌',
          signatureEn: 'First-letter Pinyin acronym for "Eternal God" (equivalent to GOAT), hyping legendary fits or plays',
          origin: '电竞直播弹幕与华语论坛社区',
          originEn: 'Chinese Esports Streams & Reddit r/China_irl',
          fact: '从电竞比赛解说席破圈到日常街拍，只要出现满分造型，弹幕就会刷满“YYDS”！',
          factEn: 'Born in esports commentary, YYDS exploded across Mandopop and fashion communities as the ultimate hype stamp!',
        },
        {
          subject: '成语“画龙点睛”的东方美学寓意',
          subjectEn: 'Chinese Idiom "Hua Long Dian Jing" (画龙点睛 — Dotting the Dragon’s Eyes)',
          signature: '比喻在关键处添上最传神的一笔配饰或亮色，瞬间令整套作品活灵活现',
          signatureEn: 'Adding one decisive finishing accent that brings an entire artwork or outfit vividly to life',
          origin: '南朝画家张僧繇安乐寺画龙典故',
          originEn: '6th-Century Painter Zhang Sengyou Legend',
          fact: '极简穿搭上的一副霓虹墨镜或一枚胸针，正是秀场上最经典的“画龙点睛”之笔！',
          factEn: 'Legend says when painter Zhang Sengyou dotted two painted dragons’ eyes, thunder crashed and they soared into the sky!',
        },
        {
          subject: '汉字“六书”造字智慧（象形、指事、会意、形声）',
          subjectEn: 'Six Principles of Chinese Character Formation (Liushu / 六书)',
          signature: '既保留日月山水的图形意象，又能用“形旁表意、声旁表音”组合出浩瀚词汇',
          signatureEn: 'Combining pictographs with semantic-phonetic compounds where one radical hints meaning and the other hints sound',
          origin: '东汉许慎《说文解字》系统归纳',
          originEn: 'Xu Shen’s Shuowen Jiezi (100 CE)',
          fact: '现代汉字中超过80%都是“形声字”，比如与丝织服饰相关的“绸、缎、绣、纱”都带有绞丝旁（纟）！',
          factEn: 'Silk-and-textile characters like 绸 (silk), 缎 (satin), and 绣 (embroidery) all share the silk-thread radical 纟!',
        },
        {
          subject: '网络幽默热词“显眼包”',
          subjectEn: 'Chinese Viral Meme Term "Xianyan Bao" (显眼包)',
          signature: '亲切调侃人群里造型最吸睛、性格最活泼出彩、让人一眼忘不掉的快乐焦点',
          signatureEn: 'Affectionate slang for an unapologetically eye-catching, scene-stealing main character in any crowd',
          origin: '华语短视频、综艺与潮玩穿搭圈',
          originEn: 'Chinese Youth & Avant-Garde Meme Culture',
          fact: '穿着惨叫小黄鸡拖鞋配赛博斗笠走上T台？你就是今晚全场最快乐的“时尚显眼包”！',
          factEn: 'Rocking screaming chicken slippers with a cyber conical hat makes you the undisputed Xianyan Bao of the runway!',
        },
        {
          subject: '普通话四声声调与平仄音乐美感',
          subjectEn: 'Mandarin Four Lexical Tones & Classical Poetic Cadence',
          signature: '阴平、阳平、上声、去声四种音高曲线区分词义，并赋予诗词抑扬顿挫的韵律',
          signatureEn: 'High-level, rising, dipping, and falling pitch contours distinguishing meaning and powering Tang-poetry rhythm',
          origin: '现代标准汉语与传统音韵学',
          originEn: 'Mandarin Phonology & Classical Prosody',
          fact: '同样是“ma”音节，配合一至四声就能精准区分“妈、麻、马、骂”四个截然不同的字！',
          factEn: 'Four pitch contours turn the single syllable "ma" into mother (妈), hemp (麻), horse (马), or scold (骂)!',
        },
      ],
      science: [
        {
          subject: '屠呦呦团队提取青蒿素与诺贝尔生理学或医学奖',
          subjectEn: 'Tu Youyou’s Artemisinin Discovery & 2015 Nobel Prize',
          signature: '受东晋葛洪《肘后备急方》低温冷萃启发，成功提取高效抗疟新药挽救全球数百万生命',
          signatureEn: 'Inspired by a 4th-century herbal text to use low-temperature ether extraction, saving millions from malaria worldwide',
          origin: '中国中医科学院 • 2015年诺贝尔奖',
          originEn: 'Beijing • 2015 Nobel Prize in Physiology or Medicine',
          fact: '古籍中“青蒿一握，以水二升渍，绞取汁”提示了避开高温煮沸破坏活性成分的关键突破！',
          factEn: 'A 1,600-year-old cold-steeping recipe clued Tu Youyou in to extracting artemisinin without heat damage!',
        },
        {
          subject: '贵州“中国天眼”FAST 500米口径球面射电望远镜',
          subjectEn: 'FAST 500-Meter Aperture Spherical Radio Telescope ("China Sky Eye")',
          signature: '利用喀斯特天然洼地建造的世界最大单口径射电望远镜，已发现逾千颗新脉冲星',
          signatureEn: 'World’s largest filled-aperture radio telescope nestled in a natural karst depression, discovering 1,000+ new pulsars',
          origin: '贵州平塘大窝凼喀斯特天坑',
          originEn: 'Pingtang Karst Basin, Guizhou',
          fact: '它的反射面由4450块可实时变形调节的铝合金面板拼成，面积相当于30个标准足球场！',
          factEn: 'Its active dish spans 4,450 movable triangular panels—an area equal to 30 football pitches!',
        },
        {
          subject: '北宋毕昇发明胶泥活字印刷术',
          subjectEn: 'Bi Sheng’s Movable-Type Printing Invention (1040s CE)',
          signature: '单字烧制胶泥印章按韵排列排版，印毕加热松脂即可拆字重复组版使用',
          signatureEn: 'Reusable baked-clay character types set in resin-wax frames four centuries before European movable type',
          origin: '北宋庆历年间（沈括《梦溪笔谈》记载）',
          originEn: 'Northern Song Dynasty (Recorded in Dream Pool Essays)',
          fact: '活字排版理念成为人类信息大规模复制传播史上的里程碑！',
          factEn: 'Documented in Shen Kuo’s 1088 Dream Pool Essays, pioneering modular information publishing!',
        },
        {
          subject: '袁隆平杂交水稻三系与超级稻育种工程',
          subjectEn: 'Yuan Longping’s Hybrid Rice Breeding Breakthrough',
          signature: '突破水稻自花授粉杂交难题，利用野生败育株大幅提升全球粮食单产',
          signatureEn: 'Harnessed wild male-sterile rice genetics to boost grain yields by 20–30% and feed hundreds of millions globally',
          origin: '湖南安江农校与长沙国家杂交水稻研究中心',
          originEn: 'Hunan Hybrid Rice Research Center',
          fact: '袁隆平一生怀揣“禾下乘凉梦”，杂交水稻技术已推广至亚洲、非洲与美洲数十个国家！',
          factEn: 'Hybrid rice cultivars developed from his team’s research are now grown across dozens of countries worldwide!',
        },
        {
          subject: '“天宫”空间站T字构型与神舟载人航天',
          subjectEn: 'Tiangong Modular Space Station ("Heavenly Palace")',
          signature: '由天和核心舱与问天、梦天实验舱在近地轨道交会对接组成的长期驻留太空实验室',
          signatureEn: 'Three-module T-shaped orbital laboratory hosting continuous microgravity material, plant, and physics experiments',
          origin: '中国载人航天工程（近地轨道约400公里）',
          originEn: 'Low Earth Orbit (~400 km)',
          fact: '宇航员已经在“天宫”太空菜园里成功培育并收获了生菜、樱桃番茄和水稻种子！',
          factEn: 'Astronauts aboard Tiangong have successfully grown seed-to-seed rice, lettuce, and cherry tomatoes in orbit!',
        },
        {
          subject: '东汉张衡候风地动仪的惯性测震原理',
          subjectEn: 'Zhang Heng’s 132 CE Bronze Seismoscope',
          signature: '内部悬垂“都柱”利用惯性感知远方微震，触发对应方位龙口吐铜丸落入蟾蜍口中',
          signatureEn: 'Inverted-pendulum bronze vessel releasing a ball from one of eight dragon mouths toward an earthquake’s direction',
          origin: '东汉阳嘉元年（公元132年，洛阳）',
          originEn: 'Luoyang, Eastern Han Dynasty (132 CE)',
          fact: '它曾成功测出数百公里外陇西方向的地震，比西方同类测震仪器早了一千七百多年！',
          factEn: 'Detected a distant earthquake hundreds of kilometers away in Gansu before couriers even arrived at capital Luoyang!',
        },
      ],
      pop: [
        {
          subject: '《黑神话：悟空》东方神话动作游戏全球热潮',
          subjectEn: 'Black Myth: Wukong Global Action-RPG Phenomenon',
          signature: '以《西游记》为底本，实景扫描山西玉皇庙、大足石刻等数十处中国古建筑雕塑入画',
          signatureEn: 'Unreal-Engine epic 3D-scanning dozens of real Chinese temples, grottoes, and Shaanxi folk headless-lute ballads',
          origin: '杭州/深圳游戏科学团队（2024年全球上线）',
          originEn: 'Game Science Studio (Hangzhou & Shenzhen, 2024)',
          fact: '游戏中的陕北说书配乐与山西古建扫描引发了全球玩家研读《西游记》与古建打卡的热潮！',
          factEn: 'Sparked worldwide fascination with Shanxi ancient wooden temples and traditional Shaanbei storytelling lute music!',
        },
        {
          subject: '刘慈欣《三体》与雨果奖最佳长篇科幻小说',
          subjectEn: 'Liu Cixin’s The Three-Body Problem (Hugo Award Sci-Fi)',
          signature: '从红岸基地射电信号到“黑暗森林法则”、水滴探测器与二向箔的宏大宇宙社会学',
          signatureEn: 'Cosmic-sociology trilogy introducing the Dark Forest hypothesis, sophons, and droplet probes to global sci-fi',
          origin: '山西阳泉创作 • 2015年首位亚洲雨果奖得主',
          originEn: 'First Asian Novel to Win the Hugo Award (2015)',
          fact: '书中金句“给岁月以文明，而不是给文明以岁月”已成为华语科幻最广为人知的名言之一！',
          factEn: 'Translated into over 30 languages, turning "Do not answer!" and Dark Forest theory into global pop-science touchstones!',
        },
        {
          subject: '周杰伦与方文山开创的“中国风”华语R&B浪潮',
          subjectEn: 'Jay Chou & Vincent Fang’s "Zhongguo Feng" Mandopop Wave',
          signature: '将五声音阶、二胡古筝与古典诗词意境融入现代R&B和嘻哈节拍（如《青花瓷》《东风破》）',
          signatureEn: 'Fusing pentatonic guzheng/erhu melodies and classical poetry lyrics with modern R&B and hip-hop grooves',
          origin: '台北与整个华语流行乐坛（2000年代至今）',
          originEn: 'Taipei & Global Mandopop Scene',
          fact: '《青花瓷》歌词“天青色等烟雨，而我在等你”精确化用了宋代汝窑雨过天青才可烧制的美学典故！',
          factEn: '"Blue and White Porcelain" weaves Song-Dynasty Ru-kiln celadon lore straight into a chart-topping R&B chorus!',
        },
        {
          subject: '王家卫电影中的香港霓虹美学与旗袍光影',
          subjectEn: 'Wong Kar-wai’s Neon Cinema & Qipao Color Palette',
          signature: '抽帧慢门残影、浓郁墨绿与绯红霓虹色调，将60年代复古旗袍拍出极致浪漫张力',
          signatureEn: 'Step-printed neon motion blur, emerald-crimson grading, and 20+ bespoke high-collar qipaos in In the Mood for Love',
          origin: '香港电影黄金视觉美学（《花样年华》《重庆森林》）',
          originEn: 'Hong Kong Art-House Cinema',
          fact: '《花样年华》中张曼玉换了二十多套手工旗袍，每一套花纹都暗合人物内心的情绪起伏！',
          factEn: 'Maggie Cheung wore over 20 custom silk qipaos in In the Mood for Love, inspiring global fashion runway collections!',
        },
        {
          subject: 'B站（Bilibili）弹幕互动文化与国风跨年晚会',
          subjectEn: 'Bilibili "Danmaku" Bullet-Chat & Guofeng Symphony Galas',
          signature: '实时飘过屏幕的共鸣评论形成集体观演仪式感，民乐交响与动漫电音同台燃爆',
          signatureEn: 'Synchronized scrolling viewer comments creating shared watch-party energy alongside traditional-orchestra anime concerts',
          origin: '中国年轻世代ACG与创作者社区',
          originEn: 'Chinese Youth ACG & Creator Community',
          fact: '每逢高燃名场面，满屏齐刷“前方高能”“全体起立”已成为独树一帜的互联网观演风景！',
          factEn: 'Synchronized screen-wide "High Energy Ahead!" bullet comments turn solo video watching into a stadium-like crowd wave!',
        },
        {
          subject: 'LPL等华语电竞联赛与全球总决赛万人场馆热潮',
          subjectEn: 'Chinese Esports Arena Culture & Worlds Championship Fever',
          signature: '融合赛博舞台灯光、战队出征战袍与全城高校宿舍齐声欢呼的新世代竞技盛宴',
          signatureEn: 'AR-dragon stadium ceremonies, pro-team bomber jackets, and midnight campus-wide cheers during international finals',
          origin: '上海、北京、成都等国际电竞之都',
          originEn: 'Shanghai, Beijing & Chengdu Esports Arenas',
          fact: '游戏里的“冠军战队夹克”正是致敬电竞总决赛捧杯时刻的荣耀穿搭图腾！',
          factEn: 'AuraFit’s Pro Championship Bomber Jacket pays direct tribute to Worlds MVP trophy-lifting stagewear!',
        },
      ],
      animals: [
        {
          subject: '四川大熊猫与演化出的第六指“伪拇指”',
          subjectEn: 'Sichuan Giant Panda & Its Bamboo-Gripping "Pseudo-Thumb"',
          signature: '黑白撞色天然皮毛配腕部特化籽骨构成的“伪拇指”，能灵巧剥食坚韧高山竹竿',
          signatureEn: 'Iconic black-and-white coat and an enlarged radial sesamoid wrist bone acting as a sixth thumb to strip bamboo',
          origin: '四川、陕西、甘肃大熊猫国家公园',
          originEn: 'Sichuan, Shaanxi & Gansu Bamboo Forests',
          fact: '经过数十年栖息地走廊保护，野生大熊猫数量稳步回升并已从“濒危”成功降级为“易危”！',
          factEn: 'Thanks to bamboo-corridor restoration, Giant Pandas were officially downlisted from Endangered to Vulnerable!',
        },
        {
          subject: '川金丝猴的冰蓝面庞与金色披风长毛',
          subjectEn: 'Golden Snub-Nosed Monkey of Snowy Mountain Forests',
          signature: '淡蓝色精致面孔配灿若云霞的金色背毛，宛如身披高定黄金斗篷穿行雪林',
          signatureEn: 'Sky-blue face framed by flowing golden-orange mantle fur built to brave snowy 3,000-meter mountain winters',
          origin: '秦岭、神农架及川西高山森林',
          originEn: 'Qinling Mountains & Shennongjia',
          fact: '在风雪严寒的高山上，川金丝猴家族会彼此紧紧相拥成团互相取暖，十分温情！',
          factEn: 'During mountain blizzards, families huddle together in warm golden fur clusters and share lichen snacks!',
        },
        {
          subject: '长江江豚——嘴角天生上扬的“微笑天使”',
          subjectEn: 'Yangtze Finless Porpoise ("Smiling Angel of the Yangtze")',
          signature: '浑圆额隆拥有极高灵敏度声呐定位系统，嘴角弧度天生犹如温暖微笑的淡水鲸类',
          signatureEn: 'Freshwater cetacean famous for its curved "smiling" mouthline and ultra-precise biosonar echolocation',
          origin: '长江中下游干流及鄱阳湖、洞庭湖',
          originEn: 'Middle & Lower Yangtze River Basin',
          fact: '随着长江十年禁渔生态修复，成群江豚逐浪跃出水面的景象正在武汉、南京江段频频重现！',
          factEn: 'Following the 10-year Yangtze fishing moratorium, pods of smiling porpoises are leaping near riverfront cities again!',
        },
        {
          subject: '朱鹮从仅存7只到万鸟翔集的生态复活奇迹',
          subjectEn: 'Crested Ibis ("Oriental Gem") Conservation Miracle',
          signature: '飞羽透出柔和粉橘霞光（古称“朱鹭”），曾濒临灭绝后从陕西洋县7只孤羽繁衍破万',
          signatureEn: 'Blush-pink winged wading bird brought back from just 7 wild individuals discovered in 1981 to over 10,000 today',
          origin: '陕西汉中洋县秦岭南麓',
          originEn: 'Yangxian, Shaanxi (Southern Qinling)',
          fact: '1981年科学家翻山越岭找到最后7只野生朱鹮，创下了世界濒危鸟类保护史上的经典奇迹！',
          factEn: 'Rediscovered in 1981 with only two breeding pairs and three chicks, its rebound is a global conservation triumph!',
        },
        {
          subject: '云南西双版纳亚洲象与热带雨林生态走廊',
          subjectEn: 'Yunnan Wild Asian Elephants & Rainforest Corridors',
          signature: '中国陆地上体型最大的野生动物，家族由经验丰富的成年雌象首领带领迁徙觅食',
          signatureEn: 'Matriarch-led rainforest herds famous worldwide after their peaceful 2021 trek across Yunnan',
          origin: '云南西双版纳与普洱热带雨林',
          originEn: 'Xishuangbanna Tropical Rainforest, Yunnan',
          fact: '2021年云南野生象群集体躺地午睡的航拍画面萌翻全球网友，成为人与自然和谐相处的名场面！',
          factEn: 'Drone footage of the 2021 wandering Yunnan elephant herd napping together in a circle enchanted millions around the globe!',
        },
        {
          subject: '青藏高原藏羚羊与可可西里千里迁徙',
          subjectEn: 'Tibetan Antelope (Chiru) High-Altitude Migration',
          signature: '雄羊头顶修长笔直的竹节状黑角，拥有底绒极致细密保暖的防寒皮毛，能在海拔5000米飞驰',
          signatureEn: 'Slender lyre-horned plateau sprinters running up to 80 km/h at 5,000 meters elevation across Hoh Xil',
          origin: '青海可可西里、西藏羌塘与新疆阿尔金山',
          originEn: 'Hoh Xil & Qiangtang Tibetan Plateau',
          fact: '青藏铁路专门架设了野生动物高架通道，每年夏季成千上万只藏羚羊都会从桥下安然穿行迁徙！',
          factEn: 'Elevated wildlife underpasses built along the Qinghai-Tibet Railway let thousands of antelopes migrate safely every summer!',
        },
      ],
      fashion: [
        {
          subject: '南京云锦“寸锦寸金”大花楼木机提花织造',
          subjectEn: 'Nanjing Yunjin Cloud Brocade ("An Inch of Brocade, An Inch of Gold")',
          signature: '由拽花工与织手上下两人配合在5.6米大花楼木织机上，织入金线、真丝与孔雀羽线',
          signatureEn: 'Two-weaver tall wooden drawloom brocade shimmering with real gold thread, mulberry silk, and peacock-feather yarn',
          origin: '江苏南京（人类非物质文化遗产）',
          originEn: 'Nanjing, Jiangsu (UNESCO Intangible Heritage)',
          fact: '云锦采用独特的“通经断纬”挖花绝技，至今仍无法用现代工业机器完全复制，两位熟练织工一天仅能织出5—6厘米！',
          factEn: 'So intricate that modern machines still cannot replicate true Yunjin—two master weavers produce only 5 cm per day!',
        },
        {
          subject: '海派旗袍立体收腰剪裁与手工花式盘扣',
          subjectEn: 'Shanghai Haipai Qipao Tailoring & Hand-Knotted Pankou Buttons',
          signature: '融汇东方连袖立领气韵与西式省道立体塑形，一粒真丝手工琵琶扣或蝴蝶盘扣尽显巧思',
          signatureEn: 'East-meets-West bias tailoring pairing Mandarin collars and side slits with intricate silk-cord floral frog buttons',
          origin: '20世纪20—40年代上海与香港裁缝名坊',
          originEn: '1920s–40s Shanghai & Hong Kong Couture Ateliers',
          fact: '正宗传统旗袍全身须精准测量多达26至36处尺寸，连滚边与盘扣内芯都讲究手工刮浆定型！',
          factEn: 'Master Shanghai qipao tailors take up to 36 precise body measurements for a single custom silk dress!',
        },
        {
          subject: '明制“马面裙”梯形裙门与新中式街头穿搭潮',
          subjectEn: 'Traditional Mamianqun Pleated Skirt & Modern Neo-Chinese Streetwear',
          signature: '前后光洁裙门配两侧挺括百褶与织金“膝襕”纹饰，既可配传统袄衫也能搭白衬衫球鞋出街',
          signatureEn: 'Structured flat front/back panels flanked by deep accordion pleats and gold brocade hems, styled today with blazers or sneakers',
          origin: '宋明传统形制 • 当代华语青年新中式街拍热潮',
          originEn: 'Ming-Dynasty Heritage • Modern Neo-Chinese Street Style',
          fact: '马面裙在当代年轻人衣橱中强势复兴，成为地铁通勤、毕业典礼与海外时装周街拍的国风常客！',
          factEn: 'Mamianqun has become a staple of modern youth streetwear, effortlessly pairing heritage pleats with hoodies and combat boots!',
        },
        {
          subject: '苏绣双面绣“劈丝”绝技——针尖上的芭蕾',
          subjectEn: 'Suzhou Double-Sided Silk Embroidery (Suxiu)',
          signature: '将一根桑蚕丝劈成几十分之一细丝，在一层薄如蝉翼的底料正反两面绣出毫无针脚痕迹的灵动双面画',
          signatureEn: 'Splitting one silk thread into up to 64 gossamer strands to stitch seamless dual-sided imagery on sheer silk gauze',
          origin: '江苏苏州镇湖刺绣艺术街区（四大名绣之首）',
          originEn: 'Suzhou, Jiangsu (Top of China’s Four Famous Embroideries)',
          fact: '最顶尖的“双面异色异样绣”甚至能在同一块透明纱面上，正面绣白猫、背面绣金毛犬而针迹全藏！',
          factEn: 'Master Suxiu artists can embroider two different colors or poses on opposite sides of transparent silk with zero visible knots!',
        },
        {
          subject: '岭南“香云纱”薯莨汁浸染与河泥日晒非遗丝绸',
          subjectEn: 'Xiangyunsha ("Soft Gold" Gambiered Canton Silk)',
          signature: '纯植物薯莨汁数十次浸晒后涂覆珠三角富含铁质河泥发生天然反应，正面乌亮如漆、背面棕褐透气',
          signatureEn: 'Mulberry silk dyed dozens of times in wild yam-tuber juice and cured with iron-rich Pearl River mud under tropical sun',
          origin: '广东佛山顺德伦教（国家级非物质文化遗产）',
          originEn: 'Shunde, Guangdong (Pearl River Delta)',
          fact: '香云纱穿在身上行走时会发出清雅微响（因而原名“响云纱”），越穿越柔软凉爽且天然不易起皱，被誉为“软黄金”！',
          factEn: 'Nicknamed "Soft Gold," Xiangyunsha rustles softly like clouds when walking and stays naturally cool and wrinkle-resistant!',
        },
        {
          subject: '苗族纯银锻造凤冠头饰与“穿在身上的史诗”苗绣',
          subjectEn: 'Miao Hand-Forged Silver Headdress & Ancestral Embroidery',
          signature: '历经熔银、拉丝、錾刻三十余道工序打造的纯银牛角凤羽冠，配合无底稿几何神话刺绣盛装',
          signatureEn: 'Filigree silver horn-and-phoenix crowns forged through 30+ hand steps atop garments embroidered with migration epics',
          origin: '贵州黔东南雷山、台江苗族村寨',
          originEn: 'Qiandongnan, Guizhou Province',
          fact: '一套隆重的苗族节日银衣盛装纯银饰品可重达十余斤，行走间银铃叮当清脆如山泉合奏！',
          factEn: 'A full ceremonial Miao festival ensemble can feature over 5–10 kg of hand-chased silver ornaments chiming with every step!',
        },
      ],
    },
  },
};

// ============================================================================
// 7-LANGUAGE PROMPT TEMPLATES FOR ALL GENERATED REGIONAL QUESTIONS
// ============================================================================

type PromptTemplates = {
  diffQ: Record<
    QuizDifficulty,
    (subject: string, origin: string, regionLabel: string) => string
  >;
  tfTrue: (subject: string, signature: string, origin: string) => string;
  tfFalse: (subject: string, wrongSignature: string) => string;
  tfFactPrefix: (subject: string, trueSig: string, extraFact: string) => string;
  openPrompt: (spot: string, topicLabel: string) => string;
  openOpts: (spot: string) => Quad<{ text: string; note: string; styleTag: StyleTag; smGain: number }>;
};

const TEMPLATES_BY_LANG: Record<Language, PromptTemplates> = {
  en: {
    diffQ: {
      easy: (subj, _orig, reg) => `[${reg}] What best describes "${subj}"?`,
      medium: (subj, _orig, reg) => `[${reg}] Which region or origin is "${subj}" famously linked to?`,
      hard: (_subj, orig, reg) => `[${reg}] Which cultural or technical highlight hails from ${orig}?`,
      super_hard: (_subj, orig, reg) =>
        `[${reg} • Master] Match this authentic specialty from ${orig} to its exact hallmark:`,
    },
    tfTrue: (subj, sig, orig) => `In ${orig}, "${subj}" is renowned for: ${sig}.`,
    tfFalse: (subj, wrongSig) => `"${subj}" is strictly defined as: ${wrongSig}.`,
    tfFactPrefix: (subj, trueSig, fact) => `${subj} → ${trueSig}. ${fact}`,
    openPrompt: (spot, topicLbl) =>
      `Strolling along ${spot}, a street stylist asks for your ${topicLbl} signature move:`,
    openOpts: (spot) => [
      { text: `Blend local heritage craftsmanship with effortless daily layers on ${spot}`, note: 'Authentic local poise!', styleTag: 'vintage', smGain: 9 },
      { text: 'Go bold with high-contrast streetwear and confident eye contact', note: 'Pure street-style magnet!', styleTag: 'hiphop', smGain: 10 },
      { text: 'Keep it breezy, cozy, and warm with a specialty café cup in hand', note: 'Relaxed main-character energy!', styleTag: 'cozy', smGain: 8 },
      { text: 'Add one unexpected futuristic or avant-garde statement piece', note: 'Photographers turn instantly!', styleTag: 'cyber', smGain: 10 },
    ],
  },
  vi: {
    diffQ: {
      easy: (subj, _orig, reg) => `[${reg}] Đặc trưng nổi bật nhất của "${subj}" là gì?`,
      medium: (subj, _orig, reg) => `[${reg}] "${subj}" gắn liền với vùng đất hay cội nguồn nào sau đây?`,
      hard: (_subj, orig, reg) => `[${reg}] Biểu tượng tinh hoa nào dưới đây gắn liền với ${orig}?`,
      super_hard: (_subj, orig, reg) =>
        `[${reg} • Siêu Khó] Ghép đúng dấu ấn chuẩn xác nhất gắn với ${orig}:`,
    },
    tfTrue: (subj, sig, orig) => `Gắn liền với ${orig}, "${subj}" nổi tiếng với đặc trưng: ${sig}.`,
    tfFalse: (subj, wrongSig) => `"${subj}" thực chất có đặc trưng chính là: ${wrongSig}.`,
    tfFactPrefix: (subj, trueSig, fact) => `${subj}: ${trueSig}. ${fact}`,
    openPrompt: (spot, topicLbl) =>
      `Đang dạo bước trên ${spot}, bạn bất ngờ được hỏi dấu ấn ${topicLbl} của bộ đồ hôm nay:`,
    openOpts: (spot) => [
      { text: `Hoà quyện nét thủ công truyền thống bản địa vào phom dáng dạo ${spot}`, note: 'Tinh tế và đậm bản sắc!', styleTag: 'vintage', smGain: 9 },
      { text: 'Phối đồ đường phố tương phản mạnh, thần thái tự tin hút mọi ống kính', note: 'Chuẩn tâm điểm phố thị!', styleTag: 'hiphop', smGain: 10 },
      { text: 'Giữ nhịp bước thư thái ấm áp cùng ly đồ uống quen thuộc trên tay', note: 'Khí chất đời thường cực cuốn!', styleTag: 'cozy', smGain: 8 },
      { text: 'Nhấn một phụ kiện phá cách hoặc ánh đèn công nghệ tạo bất ngờ', note: 'Nhiếp ảnh gia bấm máy liên tục!', styleTag: 'cyber', smGain: 10 },
    ],
  },
  es: {
    diffQ: {
      easy: (subj, _orig, reg) => `[${reg}] ¿Qué caracteriza mejor a «${subj}»?`,
      medium: (subj, _orig, reg) => `[${reg}] ¿Con qué origen o lugar se asocia célebremente «${subj}»?`,
      hard: (_subj, orig, reg) => `[${reg}] ¿Cuál de estos iconos culturales o científicos pertenece a ${orig}?`,
      super_hard: (_subj, orig, reg) =>
        `[${reg} • Experto] Identifica el sello auténtico vinculado a ${orig}:`,
    },
    tfTrue: (subj, sig, orig) => `En la tradición de ${orig}, «${subj}» destaca por: ${sig}.`,
    tfFalse: (subj, wrongSig) => `«${subj}» se define en realidad por lo siguiente: ${wrongSig}.`,
    tfFactPrefix: (subj, trueSig, fact) => `${subj}: ${trueSig}. ${fact}`,
    openPrompt: (spot, topicLbl) =>
      `Paseando por ${spot}, te preguntan cuál es tu sello personal de ${topicLbl} hoy:`,
    openOpts: (spot) => [
      { text: `Combinar artesanía y herencia local con capas modernas por ${spot}`, note: '¡Elegancia con raíz propia!', styleTag: 'vintage', smGain: 9 },
      { text: 'Apostar por streetwear vibrante y actitud segura frente a las cámaras', note: '¡Imán total de miradas!', styleTag: 'hiphop', smGain: 10 },
      { text: 'Mantener un estilo cómodo y cálido disfrutando una bebida local', note: '¡Vibra relajada irresistible!', styleTag: 'cozy', smGain: 8 },
      { text: 'Romper esquemas con un toque futurista o vanguardista inesperado', note: '¡Los flashes no paran!', styleTag: 'cyber', smGain: 10 },
    ],
  },
  de: {
    diffQ: {
      easy: (subj, _orig, reg) => `[${reg}] Was beschreibt „${subj}“ am treffendsten?`,
      medium: (subj, _orig, reg) => `[${reg}] Mit welchem Ursprungsort oder Raum ist „${subj}“ eng verbunden?`,
      hard: (_subj, orig, reg) => `[${reg}] Welches kulturelle oder technische Highlight stammt aus ${orig}?`,
      super_hard: (_subj, orig, reg) =>
        `[${reg} • Meister] Ordne das authentische Merkmal aus ${orig} exakt zu:`,
    },
    tfTrue: (subj, sig, orig) => `Verbunden mit ${orig} steht „${subj}“ für: ${sig}.`,
    tfFalse: (subj, wrongSig) => `„${subj}“ ist in Wahrheit definiert durch: ${wrongSig}.`,
    tfFactPrefix: (subj, trueSig, fact) => `${subj}: ${trueSig}. ${fact}`,
    openPrompt: (spot, topicLbl) =>
      `Beim Flanieren durch ${spot} fragt man dich nach deinem heutigen ${topicLbl}-Statement:`,
    openOpts: (spot) => [
      { text: `Lokale Handwerkstradition stilvoll mit modernem Schnitt in ${spot} verbinden`, note: 'Zeitlose Klasse mit Charakter!', styleTag: 'vintage', smGain: 9 },
      { text: 'Kontrastreicher Streetwear-Look mit selbstbewusstem Schritt', note: 'Sofortiger Blickfang!', styleTag: 'hiphop', smGain: 10 },
      { text: 'Gemütlich-lässige Schichten mit einem heißen Lieblingsgetränk in der Hand', note: 'Entspannte Hauptrollen-Aura!', styleTag: 'cozy', smGain: 8 },
      { text: 'Ein überraschendes Techwear- oder Avantgarde-Detail als Akzent setzen', note: 'Die Kameras klicken sofort!', styleTag: 'cyber', smGain: 10 },
    ],
  },
  fr: {
    diffQ: {
      easy: (subj, _orig, reg) => `[${reg}] Qu’est-ce qui caractérise le mieux « ${subj} » ?`,
      medium: (subj, _orig, reg) => `[${reg}] À quelle origine ou région « ${subj} » est-il étroitement lié ?`,
      hard: (_subj, orig, reg) => `[${reg}] Quel emblème culturel ou scientifique est associé à ${orig} ?`,
      super_hard: (_subj, orig, reg) =>
        `[${reg} • Maître] Identifiez la signature exacte rattachée à ${orig} :`,
    },
    tfTrue: (subj, sig, orig) => `Associé à ${orig}, « ${subj} » se distingue par : ${sig}.`,
    tfFalse: (subj, wrongSig) => `« ${subj} » se définit en réalité uniquement par : ${wrongSig}.`,
    tfFactPrefix: (subj, trueSig, fact) => `${subj} : ${trueSig}. ${fact}`,
    openPrompt: (spot, topicLbl) =>
      `En flânant dans ${spot}, on vous demande votre signature ${topicLbl} du jour :`,
    openOpts: (spot) => [
      { text: `Marier patrimoine artisanal local et coupe contemporaine dans ${spot}`, note: 'Un chic authentique !', styleTag: 'vintage', smGain: 9 },
      { text: 'Oser un streetwear contrasté au pas assuré devant les objectifs', note: 'Charisme urbain immédiat !', styleTag: 'hiphop', smGain: 10 },
      { text: 'Privilégier une allure douce et cosy avec une boisson chaude à la main', note: 'Sérénité irrésistible !', styleTag: 'cozy', smGain: 8 },
      { text: 'Ajouter une pièce futuriste ou avant-gardiste totalement inattendue', note: 'Les photographes adorent !', styleTag: 'cyber', smGain: 10 },
    ],
  },
  pt: {
    diffQ: {
      easy: (subj, _orig, reg) => `[${reg}] O que melhor define "${subj}"?`,
      medium: (subj, _orig, reg) => `[${reg}] A qual origem ou região "${subj}" está famoso por pertencer?`,
      hard: (_subj, orig, reg) => `[${reg}] Qual marco cultural ou científico está ligado a ${orig}?`,
      super_hard: (_subj, orig, reg) =>
        `[${reg} • Mestre] Identifique a marca autêntica associada a ${orig}:`,
    },
    tfTrue: (subj, sig, orig) => `Ligado a ${orig}, "${subj}" é reconhecido por: ${sig}.`,
    tfFalse: (subj, wrongSig) => `"${subj}" na verdade caracteriza-se apenas por: ${wrongSig}.`,
    tfFactPrefix: (subj, trueSig, fact) => `${subj}: ${trueSig}. ${fact}`,
    openPrompt: (spot, topicLbl) =>
      `Caminhando por ${spot}, perguntam qual é a sua marca de ${topicLbl} no visual de hoje:`,
    openOpts: (spot) => [
      { text: `Unir tradição artesanal local a um corte moderno pelas ruas de ${spot}`, note: 'Identidade e elegância pura!', styleTag: 'vintage', smGain: 9 },
      { text: 'Apostar em streetwear marcante e passo firme diante das lentes', note: 'Presença magnética na rua!', styleTag: 'hiphop', smGain: 10 },
      { text: 'Manter uma vibe aconchegante e leve com um cafezinho na mão', note: 'Charme natural sem esforço!', styleTag: 'cozy', smGain: 8 },
      { text: 'Surpreender com um acessório futurista ou de vanguarda', note: 'Flashes garantidos na hora!', styleTag: 'cyber', smGain: 10 },
    ],
  },
  hi: {
    diffQ: {
      easy: (subj, _orig, reg) => `[${reg}] "${subj}" की सबसे प्रमुख पहचान क्या है?`,
      medium: (subj, _orig, reg) => `[${reg}] "${subj}" मुख्य रूप से किस स्थान या मूल से जुड़ा है?`,
      hard: (_subj, orig, reg) => `[${reg}] इनमें से कौन-सी सांस्कृतिक या वैज्ञानिक उपलब्धि ${orig} से जुड़ी है?`,
      super_hard: (_subj, orig, reg) =>
        `[${reg} • अति कठिन] ${orig} से जुड़ी सही और प्रामाणिक विशेषता पहचानें:`,
    },
    tfTrue: (subj, sig, orig) => `${orig} से जुड़ा "${subj}" इस विशेषता के लिए प्रसिद्ध है: ${sig}।`,
    tfFalse: (subj, wrongSig) => `"${subj}" की असली परिभाषा केवल यह है: ${wrongSig}।`,
    tfFactPrefix: (subj, trueSig, fact) => `${subj}: ${trueSig}। ${fact}`,
    openPrompt: (spot, topicLbl) =>
      `${spot} पर टहलते हुए आपसे आज के ${topicLbl} अंदाज़ के बारे में पूछा जाता है:`,
    openOpts: (spot) => [
      { text: `${spot} पर स्थानीय पारंपरिक कारीगरी और आधुनिक कट का संगम दिखाएँगे`, note: 'विरासत और स्टाइल का शानदार मेल!', styleTag: 'vintage', smGain: 9 },
      { text: 'आत्मविश्वास भरी स्ट्रीटवियर चाल से हर कैमरे का ध्यान खींचेंगे', note: 'सड़क पर ज़बरदस्त जलवा!', styleTag: 'hiphop', smGain: 10 },
      { text: 'हाथ में गर्म चाय/कॉफ़ी लिए सुकून और सहज अंदाज़ अपनाएँगे', note: 'सहज और आकर्षक आभा!', styleTag: 'cozy', smGain: 8 },
      { text: 'एक अनोखा फ़्यूचरिस्टिक या अवांट-गार्ड ऐक्सेसरी जोड़कर चौंका देंगे', note: 'फ़ोटोग्राफ़र तुरंत फ़्लैश चमकाते हैं!', styleTag: 'cyber', smGain: 10 },
    ],
  },
  zh: {
    diffQ: {
      easy: (subj, _orig, reg) => `[${reg}] 下列哪一项最准确地描述了“${subj}”的鲜明特色？`,
      medium: (subj, _orig, reg) => `[${reg}] “${subj}”最著名地发源或关联于以下哪个地区与背景？`,
      hard: (_subj, orig, reg) => `[${reg}] 以下哪一项文化、科学或非遗代表作与“${orig}”紧密相连？`,
      super_hard: (_subj, orig, reg) =>
        `[${reg} • 极难大师] 请精准匹配与“${orig}”一脉相承的标志性精髓：`,
    },
    tfTrue: (subj, sig, orig) => `源自或关联于${orig}的“${subj}”，其著名特色是：${sig}。`,
    tfFalse: (subj, wrongSig) => `“${subj}”在定义上的核心特征其实是：${wrongSig}。`,
    tfFactPrefix: (subj, trueSig, fact) => `${subj}：${trueSig}。${fact}`,
    openPrompt: (spot, topicLbl) =>
      `漫步在${spot}时，街拍达人好奇询问你今日穿搭里的“${topicLbl}”灵感主张：`,
    openOpts: (spot) => [
      { text: `将东方传统工艺质感与现代日常剪裁融合，从容走过${spot}`, note: '底蕴与松弛感兼备！', styleTag: 'vintage', smGain: 9 },
      { text: '用高对比度街头潮搭配合自信眼神杀，气场全开迎向镜头', note: '天生街头焦点！', styleTag: 'hiphop', smGain: 10 },
      { text: '手捧一杯暖心现萃饮品，保持温柔舒适的治愈系叠穿', note: '满满主角治愈氛围！', styleTag: 'cozy', smGain: 8 },
      { text: '点缀一件未来感赛博或先锋奇想单品，制造画龙点睛的惊喜', note: '摄影师快门按个不停！', styleTag: 'cyber', smGain: 10 },
    ],
  },
};

const TOPIC_TITLE_BY_LANG: Record<Language, Record<QuizTopic, string>> = {
  en: { lifestyle: 'Lifestyle', culture: 'Culture', language: 'Slang & Memes', science: 'Science', pop: 'Pop Culture', animals: 'Nature', fashion: 'Fashion' },
  vi: { lifestyle: 'Đời sống', culture: 'Văn hoá', language: 'Ngôn ngữ & Meme', science: 'Khoa học', pop: 'Giải trí', animals: 'Tự nhiên', fashion: 'Thời trang' },
  es: { lifestyle: 'Estilo de Vida', culture: 'Cultura', language: 'Jerga y Memes', science: 'Ciencia', pop: 'Cultura Pop', animals: 'Naturaleza', fashion: 'Moda' },
  de: { lifestyle: 'Lifestyle', culture: 'Kultur', language: 'Sprache & Memes', science: 'Wissenschaft', pop: 'Popkultur', animals: 'Natur', fashion: 'Mode' },
  fr: { lifestyle: 'Art de Vivre', culture: 'Culture', language: 'Argot & Mèmes', science: 'Science', pop: 'Culture Pop', animals: 'Nature', fashion: 'Mode' },
  pt: { lifestyle: 'Estilo de Vida', culture: 'Cultura', language: 'Gírias & Memes', science: 'Ciência', pop: 'Cultura Pop', animals: 'Natureza', fashion: 'Moda' },
  hi: { lifestyle: 'जीवनशैली', culture: 'संस्कृति', language: 'भाषा व मीम्स', science: 'विज्ञान', pop: 'पॉप संस्कृति', animals: 'प्रकृति', fashion: 'फ़ैशन' },
  zh: { lifestyle: '生活日常', culture: '文化艺术', language: '语言与热梗', science: '科学科技', pop: '流行娱乐', animals: '自然奇观', fashion: '时尚美学' },
};

const placeFourRegionalOptions = (
  correct: string,
  pool: string[],
  selfIdx: number,
  salt: number
): { options: Quad<string>; correctIndex: 0 | 1 | 2 | 3 } => {
  const n = pool.length;
  const distractors: string[] = [];
  const seen = new Set<string>([correct.toLowerCase()]);

  for (let k = 1; k < n && distractors.length < 3; k += 1) {
    const idx = (selfIdx + k * 2 + salt) % n;
    if (idx === selfIdx) continue;
    const cand = pool[idx]!;
    if (!seen.has(cand.toLowerCase())) {
      seen.add(cand.toLowerCase());
      distractors.push(cand);
    }
  }
  for (let idx = 0; idx < n && distractors.length < 3; idx += 1) {
    if (idx === selfIdx) continue;
    const cand = pool[idx]!;
    if (!seen.has(cand.toLowerCase())) {
      seen.add(cand.toLowerCase());
      distractors.push(cand);
    }
  }
  while (distractors.length < 3) {
    distractors.push(`— (${distractors.length + 1})`);
  }

  const correctIndex = ((selfIdx * 3 + salt * 5) & 3) as 0 | 1 | 2 | 3;
  const out: string[] = [];
  let di = 0;
  for (let pos = 0; pos < 4; pos += 1) {
    if (pos === correctIndex) {
      out.push(correct);
    } else {
      out.push(distractors[di]!);
      di += 1;
    }
  }
  return { options: out as Quad<string>, correctIndex };
};

export const getRegionalFactCountForBucket = (
  region: QuizRegion,
  topic: QuizTopic
): number => REGIONAL_DATASETS[region].topics[topic].length * 2;

export const getRegionalTfCountForTopic = (
  region: QuizRegion,
  topic: QuizTopic
): number => REGIONAL_DATASETS[region].topics[topic].length * 2;

export const getRegionalOpenVibeCountForTopic = (): number => 3;

export const getTotalRegionalQuestionCount = (): number => {
  let total = 0;
  for (const reg of Object.keys(REGIONAL_DATASETS) as QuizRegion[]) {
    for (const top of Object.keys(REGIONAL_DATASETS[reg].topics) as QuizTopic[]) {
      const len = REGIONAL_DATASETS[reg].topics[top].length;
      // 4 difficulties x 2 forward/reverse angles of Fact + 2 True/False + 3 Open Vibe scenarios
      total += len * 8 + len * 2 + 3;
    }
  }
  return total;
};

/**
 * Build a deterministic Regional 4-Choice Fact Question (`reg_f|<region>|<topic>|<diff>|<variantIdx>`)
 * with 2 distinct forward & reverse question angles per cultural entry.
 */
export const buildRegionalFactQuestion = (
  region: QuizRegion,
  topic: QuizTopic,
  difficulty: QuizDifficulty,
  variantIdx: number,
  lang: Language = 'en'
): QuizQuestion => {
  const ds = REGIONAL_DATASETS[region];
  const list = ds.topics[topic];
  const totalVariants = list.length * 2;
  const safeV = ((variantIdx % totalVariants) + totalVariants) % totalVariants;
  const idx = Math.floor(safeV / 2);
  const reverseAngle = safeV % 2 === 1;

  const entry = list[idx]!;
  const useNative = lang === ds.nativeLang;
  const tmpl = TEMPLATES_BY_LANG[lang];

  const subj = useNative ? entry.subject : entry.subjectEn;
  const sig = useNative ? entry.signature : entry.signatureEn;
  const orig = useNative ? entry.origin : entry.originEn;
  const regLabel = useNative ? ds.regionTagNative : ds.regionTagEn;
  const funFact = useNative ? entry.fact : entry.factEn;

  const diffSalt =
    (difficulty === 'easy' ? 1 : difficulty === 'medium' ? 2 : difficulty === 'hard' ? 3 : 4) +
    (reverseAngle ? 5 : 0);

  let promptText: string;
  let correctText: string;
  let pool: string[];

  if (!reverseAngle) {
    promptText = tmpl.diffQ[difficulty](subj, orig, regLabel);
    if (difficulty === 'easy') {
      correctText = sig;
      pool = list.map((e) => (useNative ? e.signature : e.signatureEn));
    } else if (difficulty === 'medium') {
      correctText = orig;
      pool = list.map((e) => (useNative ? e.origin : e.originEn));
    } else if (difficulty === 'hard') {
      correctText = subj;
      pool = list.map((e) => (useNative ? e.subject : e.subjectEn));
    } else {
      correctText = `${subj} — ${sig}`;
      pool = list.map((e) =>
        `${useNative ? e.subject : e.subjectEn} — ${useNative ? e.signature : e.signatureEn}`
      );
    }
  } else {
    // Reverse angle doubles regional variety by testing inverse recognition (hallmark -> subject or subject -> origin+hallmark)
    if (difficulty === 'easy') {
      promptText = tmpl.diffQ.hard(subj, `${orig} (${sig})`, regLabel);
      correctText = subj;
      pool = list.map((e) => (useNative ? e.subject : e.subjectEn));
    } else if (difficulty === 'medium') {
      promptText = tmpl.diffQ.easy(subj, orig, regLabel);
      correctText = sig;
      pool = list.map((e) => (useNative ? e.signature : e.signatureEn));
    } else if (difficulty === 'hard') {
      promptText = tmpl.diffQ.medium(subj, orig, regLabel);
      correctText = `${orig} • ${sig}`;
      pool = list.map((e) =>
        `${useNative ? e.origin : e.originEn} • ${useNative ? e.signature : e.signatureEn}`
      );
    } else {
      promptText = tmpl.diffQ.super_hard(subj, `${subj} (${regLabel})`, regLabel);
      correctText = `${orig} — ${sig}`;
      pool = list.map((e) =>
        `${useNative ? e.origin : e.originEn} — ${useNative ? e.signature : e.signatureEn}`
      );
    }
  }

  const placed = placeFourRegionalOptions(correctText, pool, idx, diffSalt);

  return {
    id: `reg_f|${region}|${topic}|${difficulty}|${safeV}`,
    topic,
    difficulty,
    prompt: promptText,
    options: placed.options,
    correctIndex: placed.correctIndex,
    funFact,
  };
};

export const buildRegionalTrueFalseQuestion = (
  region: QuizRegion,
  topic: QuizTopic,
  variantIdx: number,
  lang: Language = 'en'
): TrueFalseQuestion => {
  const ds = REGIONAL_DATASETS[region];
  const list = ds.topics[topic];
  const total = list.length * 2;
  const v = ((variantIdx % total) + total) % total;
  const idx = Math.floor(v / 2);
  const isTrueCard = v % 2 === 0;

  const entry = list[idx]!;
  const other = list[(idx + 2) % list.length]!;
  const useNative = lang === ds.nativeLang;
  const tmpl = TEMPLATES_BY_LANG[lang];

  const subj = useNative ? entry.subject : entry.subjectEn;
  const sig = useNative ? entry.signature : entry.signatureEn;
  const orig = useNative ? entry.origin : entry.originEn;
  const wrongSig = useNative ? other.signature : other.signatureEn;
  const fact = useNative ? entry.fact : entry.factEn;

  return {
    id: `reg_tf|${region}|${topic}|${v}`,
    topic,
    statement: isTrueCard ? tmpl.tfTrue(subj, sig, orig) : tmpl.tfFalse(subj, wrongSig),
    answer: isTrueCard,
    funFact: tmpl.tfFactPrefix(subj, sig, fact),
  };
};

export const buildRegionalOpenVibeQuestion = (
  region: QuizRegion,
  topic: QuizTopic,
  variantIdx: number,
  lang: Language = 'en'
): OpenVibeQuestion => {
  const ds = REGIONAL_DATASETS[region];
  const list = ds.topics[topic];
  const v = ((variantIdx % 3) + 3) % 3;
  const entry = list[v % list.length]!;
  const useNative = lang === ds.nativeLang;
  const tmpl = TEMPLATES_BY_LANG[lang];

  const spot = useNative ? ds.streetSpotNative : ds.streetSpotEn;
  const subj = useNative ? entry.subject : entry.subjectEn;
  const topicLbl = `${TOPIC_TITLE_BY_LANG[lang][topic]} (${subj})`;
  const rawOpts = tmpl.openOpts(spot);

  const rotated: OpenVibeOption[] = [0, 1, 2, 3].map((i) => {
    const o = rawOpts[(i + v) % 4]!;
    return {
      text: o.text,
      note: o.note,
      styleTag: o.styleTag,
      smGain: o.smGain,
    };
  });

  return {
    id: `reg_ov|${region}|${topic}|${v}`,
    topic,
    prompt: tmpl.openPrompt(spot, topicLbl),
    options: rotated as Quad<OpenVibeOption>,
  };
};

export const tryLocalizeRegionalFact = (
  q: QuizQuestion,
  lang: Language
): QuizQuestion | null => {
  if (!q.id.startsWith('reg_f|')) return null;
  const parts = q.id.split('|');
  const region = parts[1] as QuizRegion | undefined;
  const topic = parts[2] as QuizTopic | undefined;
  const diff = parts[3] as QuizDifficulty | undefined;
  const idx = Number(parts[4] ?? 0);
  if (!region || !topic || !diff || !REGIONAL_DATASETS[region]) return null;
  return buildRegionalFactQuestion(region, topic, diff, idx, lang);
};

export const tryLocalizeRegionalTf = (
  q: TrueFalseQuestion,
  lang: Language
): TrueFalseQuestion | null => {
  if (!q.id.startsWith('reg_tf|')) return null;
  const parts = q.id.split('|');
  const region = parts[1] as QuizRegion | undefined;
  const topic = parts[2] as QuizTopic | undefined;
  const v = Number(parts[3] ?? 0);
  if (!region || !topic || !REGIONAL_DATASETS[region]) return null;
  return buildRegionalTrueFalseQuestion(region, topic, v, lang);
};

export const tryLocalizeRegionalOpenVibe = (
  q: OpenVibeQuestion,
  lang: Language
): OpenVibeQuestion | null => {
  if (!q.id.startsWith('reg_ov|')) return null;
  const parts = q.id.split('|');
  const region = parts[1] as QuizRegion | undefined;
  const topic = parts[2] as QuizTopic | undefined;
  const v = Number(parts[3] ?? 0);
  if (!region || !topic || !REGIONAL_DATASETS[region]) return null;
  return buildRegionalOpenVibeQuestion(region, topic, v, lang);
};
