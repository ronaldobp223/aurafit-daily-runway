import type {
  Language,
  OpenVibeOption,
  OpenVibeQuestion,
  QuizQuestion,
  TrueFalseQuestion,
} from './types.ts';
import {
  resolveVaultFactVi,
  resolveVaultOpenVibeVi,
  resolveVaultTrueFalseVi,
} from './quizVault5000.ts';
import {
  tryLocalizeRegionalFact,
  tryLocalizeRegionalOpenVibe,
  tryLocalizeRegionalTf,
} from './regionalQuizVault.ts';

export type OpenVibeTranslation = {
  prompt: string;
  options: [
    { text: string; note: string },
    { text: string; note: string },
    { text: string; note: string },
    { text: string; note: string },
  ];
};

export type TrueFalseTranslation = {
  statement: string;
  funFact: string;
};

export type QuizFactTranslation = {
  prompt: string;
  options: [string, string, string, string];
  funFact: string;
};

// ================= 21 OPEN VIBE QUESTIONS (VI) =================
export const OPEN_VIBE_VI: Record<string, OpenVibeTranslation> = {
  ov_life_1: {
    prompt: 'Mưa phùn bất chợt rơi xuống phố lát đá ngay sát giờ diễn. Nước đi của bạn là?',
    options: [
      { text: 'Nép dưới mái hiên quán cà phê ấm cúng nhâm nhi latte yến mạch', note: 'Thần thái nhân vật chính dịu êm!' },
      { text: 'Cứ sải bước tiếp—mặt đường ướt chính là tấm gương phản chiếu', note: 'Đẳng cấp tạp chí thời trang!' },
      { text: 'Đeo tai nghe lên và biến tiếng mưa thành MV nhạc lo-fi', note: 'Hào quang đời thường tự nhiên.' },
      { text: 'Tạo dáng né đạn kiểu Matrix ngay giữa vũng nước', note: 'Nhiếp ảnh gia đường phố cực mê sự táo bạo này!' },
    ],
  },
  ov_life_2: {
    prompt: 'Milo đưa bạn một ly đồ uống bí ẩn trước giờ catwalk. Ly nào hợp năng lượng của bạn nhất?',
    options: [
      { text: 'Americano đá hai shot trong ly tối giản', note: 'Tỉnh táo, gọn gàng, không gì cản nổi.' },
      { text: 'Trà sữa đường đen full trân châu dai giòn', note: 'Nhiên liệu ngọt ngào chuẩn thần tượng!' },
      { text: 'Matcha mật ong hoa oải hương trong cốc gốm cổ', note: 'Nét quyến rũ hoài niệm ấm áp.' },
      { text: 'Tonic tảo xanh neon bốc khói đá khô', note: 'Thuốc tăng lực từ tương lai!' },
    ],
  },
  ov_life_3: {
    prompt: 'Có người bước ra phố với bảng màu trang phục gần như giống hệt bạn!',
    options: [
      { text: 'Cụng tay luôn—mặc đôi càng nhân đôi độ ngầu trên phố', note: 'Bộ đôi khuấy đảo đường phố!' },
      { text: 'Xắn nhẹ tay áo & nghiêng vành mũ tạo phom dáng riêng', note: 'Ứng biến phối đồ cực khéo.' },
      { text: 'Thách đấu catwalk ngẫu hứng ngay trên vạch qua đường', note: 'Đám đông vây quanh cổ vũ ngay lập tức!' },
      { text: 'Khẽ gật đầu thanh lịch rồi lướt qua nhẹ nhàng', note: 'Đẳng cấp sang trọng không chút bận tâm.' },
    ],
  },
  ov_cult_1: {
    prompt: 'Bạn đi ngang khu chợ đêm rực sáng đèn lồng. Chi tiết nào hút mắt bạn đầu tiên?',
    options: [
      { text: 'Nón tre đan thủ công và lụa thêu tay tinh xảo', note: 'Tinh hoa thủ công truyền thống!' },
      { text: 'Bức tường hoà quyện thư pháp cổ với graffiti đường phố', note: 'Hồn xưa gặp gỡ nhịp đập phố thị.' },
      { text: 'Rèm nhung sân khấu ôm trọn ban nhạc tứ tấu jazz', note: 'Vẻ đẹp huyền bí quyến rũ về đêm.' },
      { text: 'Nghệ sĩ gấp những chú hạc giấy phát sáng neon', note: 'Tinh thần triển lãm đầy ngẫu hứng.' },
    ],
  },
  ov_cult_2: {
    prompt: 'Giám tuyển bảo tàng hỏi thời đại nào truyền cảm hứng cho phom dáng hôm nay của bạn:',
    options: [
      { text: 'Đĩa than thập niên 1970 & nhung tăm ấm áp', note: 'Sắc màu hoài cổ vàng son!' },
      { text: 'Tàu điện ngầm neon Tokyo năm 3026', note: 'Tương lai đã tới sớm một thiên niên kỷ.' },
      { text: 'Dạ tiệc thượng lưu vượt thời gian lúc nửa đêm', note: 'Phong thái xứng tầm trưng bày bảo tàng.' },
      { text: 'Cuốn sổ phác thảo sáng Chủ nhật bình yên', note: 'Tâm hồn nghệ sĩ dịu dàng.' },
    ],
  },
  ov_cult_3: {
    prompt: 'Nếu bộ đồ của bạn tự phát nhạc nền khi bước vào khán phòng, giai điệu nào sẽ vang lên?',
    options: [
      { text: 'Dàn dây giao hưởng kết hợp nhịp bass 808 cực căng', note: 'Điện ảnh giao thoa đường phố!' },
      { text: 'Tiếng đĩa than nhạc Pháp cổ điển lách tách', note: 'Chất thơ Paris đầy hoài niệm.' },
      { text: 'Tiếng synth điện tử hyperpop dồn dập', note: 'Nguồn điện Y2K bùng nổ!' },
      { text: 'Tiếng guitar mộc hoà cùng tiếng mưa rơi dịu nhẹ', note: 'Hào quang thư thái êm đềm.' },
    ],
  },
  ov_lang_1: {
    prompt: 'Ảnh chụp đường phố của bạn lên top xu hướng Reddit! Bạn để lại dòng caption gì?',
    options: [
      { text: '"Mới ngủ dậy đã thế này (sau 45 phút đứng trước gương)"', note: 'Thật thà hài hước luôn hút ngàn upvote!' },
      { text: '"Có quả chuối dán băng keo làm thước đo chuẩn."', note: 'Đỉnh cao văn hoá meme Reddit!' },
      { text: '"+10.000 điểm Aura, miễn bàn cãi."', note: 'Ngắn gọn, sắc bén, chuẩn biểu tượng.' },
      { text: '"Tối đa độ êm ái, bình yên một cõi riêng."', note: 'Bình luận ấm áp nhất chủ đề!' },
    ],
  },
  ov_lang_2: {
    prompt: 'Một streamer chĩa micro hỏi nhanh: "Mô tả bộ đồ của bạn trong đúng hai từ!"',
    options: [
      { text: '"Nhân Vật Chính."', note: 'Kênh chat spam chữ W rần rần!' },
      { text: '"Hỗn Loạn Chuẩn."', note: 'Giới phê bình vội vàng ghi chép!' },
      { text: '"Sang Ngầm."', note: 'Tinh tế & sắc sảo.' },
      { text: '"Siêu Êm."', note: 'Năng lượng thoải mái vô địch.' },
    ],
  },
  ov_lang_3: {
    prompt: 'Bot AutoMod gắn cờ bộ đồ của bạn vì "quá ngầu vượt mức quy định". Bạn phản hồi sao?',
    options: [
      { text: 'Gửi ảnh GIF kính đen pixel "Deal With It"', note: 'Vượt tường lửa bằng phong cách đỉnh cao!' },
      { text: 'Lịch sự trích dẫn Điều 4: Thời Trang Là Nghệ Thuật', note: 'Màn phản biện đầy học thức.' },
      { text: 'Đăng luôn video xoay 360 độ khoe trọn bộ đồ', note: 'Bằng chứng không thể chối cãi!' },
      { text: 'Mời AutoMod một tách trà hoa cúc ấm hạ nhiệt', note: 'Hoà bình lập lại ngay tức khắc.' },
    ],
  },
  ov_sci_1: {
    prompt: 'Phòng thí nghiệm thời trang công nghệ tặng bạn một nâng cấp ẩn trên trang phục:',
    options: [
      { text: 'Đường may LED tự động nhấp nháy theo nhịp tim & nhạc', note: 'Công nghệ sàn diễn điện áp cao!' },
      { text: 'Sợi lụa tự là phẳng chống nhăn tuyệt đối', note: 'Phom dáng sắc nét mọi lúc mọi nơi.' },
      { text: 'Sợi dệt điều hoà nhiệt độ luôn ấm êm', note: 'Luôn dễ chịu ở mức 22°C hoàn hảo.' },
      { text: 'Thuốc nhuộm lăng kính đổi màu theo góc nhìn', note: 'Đỉnh cao vật lý quang học!' },
    ],
  },
  ov_sci_2: {
    prompt: 'Đèn sân khấu làm sàn diễn nóng tới 32°C. Bí quyết giữ phong độ mát mẻ của bạn là?',
    options: [
      { text: 'Vải lanh thoáng khí và phom rộng đón gió', note: 'Chiến thắng bằng nhiệt động lực học!' },
      { text: 'Quạt vi mạch siêu nhỏ giấu khéo trong cổ áo', note: 'Làn gió công nghệ tương lai!' },
      { text: 'Hút trà sữa đá mát lạnh tới tận giây bước ra màn nhung', note: 'Chiến thuật hạ nhiệt ngon lành.' },
      { text: 'Ánh mắt lạnh lùng làm nhiệt độ khán phòng giảm 5 độ', note: 'Thần thái siêu mẫu thứ thiệt!' },
    ],
  },
  ov_sci_3: {
    prompt: 'Nguyên lý hình học nào định hình diện mạo của bạn hôm nay?',
    options: [
      { text: 'Đường gấp origami phân dạng bất đối xứng', note: 'Cuốn hút chuẩn toán học!' },
      { text: 'Ve áo cắt may theo tỷ lệ vàng', note: 'Sự hoàn mỹ chuẩn Fibonacci.' },
      { text: 'Tỷ lệ áo rộng đường phố & đế giày vững chãi', note: 'Phom dáng cứng cáp không thể lay chuyển.' },
      { text: 'Những đường thẳng song song tối giản tinh gọn', note: 'Vẻ đẹp giản đơn vượt thời gian.' },
    ],
  },
  ov_pop_1: {
    prompt: 'Nhiếp ảnh Zara hô lớn: "3 giây nữa chụp ảnh biển quảng cáo—cho tôi một dáng đặc trưng!"',
    options: [
      { text: 'Ngoái nhìn qua vai kèm nụ cười nửa miệng bí ẩn', note: 'Chắc suất trang bìa tạp chí!' },
      { text: 'Giơ tay chữ V + nháy mắt tinh nghịch chuẩn Y2K', note: 'Poster thần tượng triệu tim!' },
      { text: 'Đút tay túi quần, ngẩng cằm ngầu tự nhiên', note: 'Chuẩn ảnh mẫu streetwear kinh điển.' },
      { text: 'Cười tươi tự nhiên giữa bước đi như ảnh chụp lén', note: 'Cuốn hút không cần gồng.' },
    ],
  },
  ov_pop_2: {
    prompt: 'Bạn được mời dự tiệc VIP sau giờ diễn! Góc nào trong căn phòng là lãnh địa của bạn?',
    options: [
      { text: 'Ngay sát dàn loa bàn DJ sôi động nhất', note: 'Khí chất bùng nổ theo nhịp bass!' },
      { text: 'Buồng chụp ảnh lấy liền neon trao đổi sticker', note: 'Ai cũng xếp hàng xin chụp chung!' },
      { text: 'Ban công nhung ngắm trọn đường chân trời thành phố', note: 'Hào quang VIP đầy bí ẩn.' },
      { text: 'Góc sofa êm ái ngồi chấm điểm giày của mọi người', note: 'Đúng chuẩn chuyên gia ngầm.' },
    ],
  },
  ov_pop_3: {
    prompt: 'Một người hâm mộ xin quy tắc phối đồ số 1 của bạn:',
    options: [
      { text: '"Hãy mặc món đồ kỳ lạ nhất tủ với 100% sự tự tin."', note: 'Tuyên ngôn của một biểu tượng!' },
      { text: '"Thoải mái là trên hết—khi dễ chịu, bạn tự khắc toả sáng."', note: 'Chân lý không thể bàn cãi.' },
      { text: '"Một món đồ cổ điển sẽ thổi hồn cho cả bộ trang phục."', note: 'Kể chuyện qua từng thớ vải.' },
      { text: '"Thêm lấp lánh. Luôn luôn cần thêm lấp lánh."', note: 'Hào quang ngôi sao chói lọi!' },
    ],
  },
  ov_ani_1: {
    prompt: 'Một chú mèo khoang đen trắng chạy lon ton ra vỉa hè rồi ngồi phịch ngay trước mũi giày bạn!',
    options: [
      { text: 'Ngồi xổm thật khéo (không nhăn nếp vải) để gãi cằm boss mèo', note: 'Đã nhận phước lành hoàng thượng!' },
      { text: 'Tạo dáng chụp chung—màu lông mèo tông xuyệt tông hoàn hảo', note: 'Ấn phẩm Vogue phiên bản mèo cưng!' },
      { text: 'Chào chú mèo nhỏ đầy lễ phép lấy vía may mắn', note: 'Điểm nhân phẩm tăng vọt.' },
      { text: 'Bổ nhiệm chú mèo làm Giám đốc Sáng tạo Nghệ thuật luôn', note: 'Nàng thơ phá cách hoàn hảo!' },
    ],
  },
  ov_ani_2: {
    prompt: 'Sinh vật nào phản chiếu đúng nhất thần thái bước đi catwalk của bạn?',
    options: [
      { text: 'Chim công kiêu hãnh xoè bộ lông óng ánh', note: 'Không một ai có thể rời mắt!' },
      { text: 'Báo đen uyển chuyển lướt đi trong tĩnh lặng', note: 'Sự thanh thoát mượt như nhung.' },
      { text: 'Chuột lang nước Capybara đội quả cam bình thản', note: 'Đỉnh cao bình yên trước mọi sóng gió!' },
      { text: 'Sứa phát quang neon trôi giữa vũ trụ sâu thẳm', note: 'Vẻ đẹp phát sáng siêu thực!' },
    ],
  },
  ov_ani_3: {
    prompt: 'Cánh hoa anh đào bay ngập đại lộ! Bạn tận dụng khoảnh khắc này thế nào?',
    options: [
      { text: 'Đón nhẹ một cánh hoa đậu trên tay áo như trâm cài', note: 'Phụ kiện thiên nhiên ban tặng!' },
      { text: 'Xoay nhẹ một vòng cho hoa cuốn quanh tà áo', note: 'Mở khoá cảnh mở đầu phim anime!' },
      { text: 'Cứ bước chậm rãi xuyên qua làn gió hoa rơi', note: 'Khung hình điện ảnh giờ vàng.' },
      { text: 'Chụp nhanh một tấm cận cảnh sắc nét trước khi lên sàn', note: 'Đôi mắt thẩm mỹ tinh tường.' },
    ],
  },
  ov_fash_1: {
    prompt: 'Giáo sư Cú Hoot đẩy nhẹ gọng kính: "Điều gì làm nên một bộ trang phục thực sự khó quên?"',
    options: [
      { text: 'Phom dáng táo bạo không ai đoán trước được', note: 'Bản lĩnh thời trang cao cấp!' },
      { text: 'Tỷ lệ chuẩn xác và sự tương phản chất liệu tinh tế', note: 'Bậc thầy cắt may!' },
      { text: 'Món đồ hoài niệm được phối lại theo chất hiện đại', note: 'Bản phối vượt thời gian!' },
      { text: 'Sự tự nhiên thoải mái khi được là chính mình', note: 'Sự tự tin chân thật nhất!' },
    ],
  },
  ov_fash_2: {
    prompt: 'Còn 5 phút trước giờ mở màn—bạn có thể thêm một điểm nhấn vô hình cuối cùng:',
    options: [
      { text: 'Một làn hương nước hoa gỗ tuyết tùng & espresso ấm', note: 'Dư vị cuốn hút vương vấn.' },
      { text: 'Sơ vin lệch nhẹ một vạt áo tạo nét bất đối xứng tự nhiên', note: 'Tuyệt chiêu bí mật của stylist!' },
      { text: 'Đánh bóng mũi giày đến mức soi rõ ánh đèn sân khấu', note: 'Tiểu tiết định đoạt vương miện.' },
      { text: 'Hít sâu một hơi, thả lỏng vai và nở nụ cười rạng rỡ', note: 'Sẵn sàng toả sáng.' },
    ],
  },
  ov_fash_3: {
    prompt: 'Khi 3 Giám khảo nhìn bạn chằm chằm ở cuối đường băng catwalk, bạn sẽ:',
    options: [
      { text: 'Giữ ánh mắt sắc lạnh nhìn thẳng suốt hai nhịp nhạc', note: 'Thần thái áp đảo!' },
      { text: 'Dừng lại tạo dáng góc cạnh như tượng điêu khắc', note: 'Sự hoàn hảo đầy nghệ thuật!' },
      { text: 'Khẽ nghiêng đầu quý phái như hoàng gia', note: 'Khí chất vương giả trên sân khấu.' },
      { text: 'Nháy mắt ấm áp chinh phục trọn vẹn khán đài', note: 'Cả khán phòng bùng nổ tiếng reo hò!' },
    ],
  },
};

// ================= 35 TRUE / FALSE QUESTIONS (VI) =================
export const TRUE_FALSE_VI: Record<string, TrueFalseTranslation> = {
  tf_life_1: {
    statement: 'Hạt cà phê rang sáng màu (light-roast) thực chất giữ lại NHIỀU caffeine hơn đôi chút so với hạt rang đậm tính theo thể tích muỗng.',
    funFact: 'Rang đậm làm hạt cà phê nở to và xốp hơn, khiến mỗi muỗng đong nhẹ hơn đôi chút so với hạt rang sáng!',
  },
  tf_life_2: {
    statement: 'Bột trà xanh Matcha được pha bằng cách ngâm nguyên lá trà vào nước sôi rồi vớt bỏ bã lá.',
    funFact: 'Với matcha, lá trà trồng trong bóng râm được nghiền cối đá thành bột mịn nên bạn uống trọn cả lá trà!',
  },
  tf_life_3: {
    statement: 'Trân châu trà sữa truyền thống được làm từ tinh bột củ sắn (khoai mì).',
    funFact: 'Tinh bột củ sắn chính là bí quyết tạo nên độ dai dẻo đặc trưng của hạt trân châu!',
  },
  tf_life_4: {
    statement: 'Đặt giày da bị ướt trực tiếp lên lò sưởi nóng rực là cách làm khô an toàn nhất.',
    funFact: 'Nhiệt độ cao trực tiếp làm nứt gãy bề mặt da! Nhét giấy báo hút ẩm ở nhiệt độ phòng mới giúp giữ phom giày.',
  },
  tf_life_5: {
    statement: 'Vải sợi tre và vải lanh (linen) đều là sợi có nguồn gốc thực vật thoáng khí tự nhiên.',
    funFact: 'Vải lanh dệt từ thân cây lanh, là chất liệu mặc mát kinh điển suốt hàng thiên niên kỷ.',
  },
  tf_cult_1: {
    statement: 'Chiếc "Nón Bài Thơ" nổi tiếng xứ Huế ẩn giấu những câu thơ chỉ hiện rõ khi soi nón lên ánh sáng.',
    funFact: 'Nghệ nhân Huế khéo léo ép những vần thơ giấy mỏng vào giữa hai lớp lá nón thanh mảnh!',
  },
  tf_cult_2: {
    statement: 'Danh hoạ Vincent van Gogh đã bán được hàng trăm bức tranh đắt giá ngay khi còn sống và sống giàu sang như vua chúa.',
    funFact: 'Khi còn sống ông gần như không bán được tranh—tên tuổi ông chỉ bùng nổ toàn cầu sau khi qua đời.',
  },
  tf_cult_3: {
    statement: 'Ở nước Anh thời Nữ hoàng Victoria, giới nhà giàu thực sự đã thuê những quả dứa tươi chỉ để ôm đi khoe ở các bữa tiệc.',
    funFact: 'Một quả dứa nhập khẩu thời đó đắt ngang hàng nghìn đô la hiện nay, nên giới quý tộc thuê dứa đi dự tiệc để chứng tỏ đẳng cấp!',
  },
  tf_cult_4: {
    statement: 'Nghệ thuật gấp giấy Origami bắt nguồn từ La Mã cổ đại để bọc mũ sắt cho võ sĩ giác đấu.',
    funFact: 'Origami ("ori" = gấp, "kami" = giấy) phát triển tại Nhật Bản gắn liền với văn hoá giấy truyền thống.',
  },
  tf_cult_5: {
    statement: 'Bức chân dung nàng Mona Lisa hiện trưng bày ở bảo tàng Louvre hầu như không nhìn thấy lông mày.',
    funFact: 'Trải qua hàng thế kỷ phai màu và lau chùi bảo quản, những nét cọ mảnh vẽ lông mày trên lớp sơn phủ đã mờ đi!',
  },
  tf_lang_1: {
    statement: 'Tác phẩm nghệ thuật gây bão "Comedian" của Maurizio Cattelan đúng nghĩa là một quả chuối thật dán băng keo lên tường.',
    funFact: 'Các phiên bản của tác phẩm quả chuối dán băng keo này đã được đấu giá lên tới hàng trăm nghìn và hàng triệu đô la!',
  },
  tf_lang_2: {
    statement: 'Trong tiếng lóng mạng và game, gọi ai đó là "NPC" có nghĩa khen họ là nhân vật chính ngầu và cá tính nhất.',
    funFact: 'NPC ("Non-Playable Character" — nhân vật phụ máy điều khiển) dùng để trêu kiểu hành xử rập khuôn như robot làm nền!',
  },
  tf_lang_3: {
    statement: 'Từ "denim" (vải bò) bắt nguồn từ cụm tiếng Pháp "serge de Nîmes" (vải dệt chéo vùng Nîmes).',
    funFact: '"De Nîmes" đọc nối thành "denim", còn chữ "jeans" xuất phát từ trang phục thuỷ thủ vùng Genoa ("Gênes")!',
  },
  tf_lang_4: {
    statement: 'Câu nói đùa "Touch grass" (Chạm cỏ đi) trên mạng có nghĩa là mua thảm cỏ nhân tạo sân golf đắt tiền trải trong phòng ngủ.',
    funFact: 'Cụm này khuyên người nghiện mạng hãy tắt màn hình và bước ra thế giới thực hít thở không khí!',
  },
  tf_lang_5: {
    statement: 'Từ mượn tiếng Nhật "tsundere" chỉ kiểu người ngoài lạnh trong nóng—ban đầu tỏ vẻ khó gần nhưng thực chất rất ấm áp.',
    funFact: 'Ghép từ "tsuntsun" (lạnh lùng, gai góc) và "deredere" (ngọt ngào, trìu mến)!',
  },
  tf_sci_1: {
    statement: 'Bạch tuộc có tới ba quả tim và dòng máu màu xanh dương giàu nguyên tố đồng.',
    funFact: 'Hai tim bơm máu qua mang và quả tim thứ ba bơm máu đi nuôi toàn cơ thể!',
  },
  tf_sci_2: {
    statement: 'Kim cương và ruột bút chì than (graphite) đều được cấu tạo thuần tuý từ nguyên tử cacbon.',
    funFact: 'Chúng chỉ khác nhau ở cấu trúc mạng tinh thể: kim cương liên kết tứ diện 3D siêu cứng còn than chì xếp thành từng lớp trượt!',
  },
  tf_sci_3: {
    statement: 'Âm thanh truyền đi trong chân không ngoài vũ trụ nhanh hơn nhiều so với trong nước biển.',
    funFact: 'Âm thanh hoàn toàn không thể truyền qua chân không, và truyền trong nước nhanh gấp ~4,3 lần trong không khí!',
  },
  tf_sci_4: {
    statement: 'Đôi cánh xanh điện quang của bướm Morpho đến từ cấu trúc nano siêu nhỏ phản xạ ánh sáng chứ không phải sắc tố xanh.',
    funFact: 'Màu cấu trúc bẻ cong bước sóng ánh sáng y như các loại vải công nghệ hologram!',
  },
  tf_sci_5: {
    statement: 'Một tia sét đánh xuống có nhiệt độ mát hơn cả nước đang sôi.',
    funFact: 'Tia sét nung nóng không khí quanh nó lên tới ~30.000 K—nóng gấp khoảng 5 lần bề mặt Mặt Trời!',
  },
  tf_pop_1: {
    statement: 'Bộ đôi nhạc điện tử Daft Punk nổi tiếng với việc đội mũ bảo hiểm robot tương lai biểu diễn suốt hơn 20 năm.',
    funFact: 'Mũ robot mạ crôm và đèn LED của họ đã trở thành biểu tượng bất hủ của thời trang sân khấu Cyber & Y2K!',
  },
  tf_pop_2: {
    statement: 'Lady Gaga từng mặc một chiếc váy làm từ thịt bò sống thật tại lễ trao giải MTV Video Music Awards 2010.',
    funFact: 'Chiếc váy thịt đó sau này đã được xử lý sấy khô chuyên nghiệp để lưu giữ trưng bày!',
  },
  tf_pop_3: {
    statement: 'Đêm hội thời trang Met Gala được tổ chức vào mỗi mùa đông bên trong một ga tàu điện ngầm ở Tokyo.',
    funFact: 'Met Gala diễn ra vào thứ Hai đầu tiên của tháng 5 tại Bảo tàng Nghệ thuật Metropolitan ở New York!',
  },
  tf_pop_4: {
    statement: 'Huyền thoại Esports Faker cùng đội tuyển T1 đã nhiều lần vô địch Chung Kết Thế Giới Liên Minh Huyền Thoại.',
    funFact: 'Chiếc áo khoác đen-đỏ của nhà vô địch gần như là chiến giáp hoàng gia của làng thể thao điện tử!',
  },
  tf_pop_5: {
    statement: 'Đĩa than vinyl đứng yên không quay (0 vòng/phút) vì đầu đọc laser tự quét âm thanh.',
    funFact: 'Đĩa than truyền thống quay vật lý ở tốc độ 33⅓ hoặc 45 vòng/phút dưới đầu kim kim cương!',
  },
  tf_ani_1: {
    statement: 'Chim hồng hạc non mới nở có bộ lông xám trắng và chỉ chuyển sang màu hồng nhờ sắc tố trong thức ăn.',
    funFact: 'Sắc tố carotenoid trong tảo và tôm nước mặn nhuộm bộ lông chúng sang màu hồng san hô rực rỡ!',
  },
  tf_ani_2: {
    statement: 'Rái cá biển thường nắm tay nhau khi ngủ nổi trên mặt nước để không bị dòng nước cuốn trôi xa nhau.',
    funFact: 'Chúng thậm chí còn quấn tảo bẹ quanh người như đắp chăn ấm trôi bồng bềnh!',
  },
  tf_ani_3: {
    statement: 'Thú có túi Wombat nổi tiếng với việc tạo ra phân hình khối lập phương để không bị lăn khỏi mỏm đá.',
    funFact: 'Khám phá vật lý tiêu hoá độc lạ này từng mang về giải Ig Nobel cho các nhà khoa học!',
  },
  tf_ani_4: {
    statement: 'Tắc kè hoa đổi màu chỉ với mục đích duy nhất là tàng hình trước rèm cửa kẻ sọc caro.',
    funFact: 'Chúng điều chỉnh tinh thể nano dưới da chủ yếu để điều hoà thân nhiệt và giao tiếp cảm xúc!',
  },
  tf_ani_5: {
    statement: 'Chim công trống—chứ không phải công mái—mới sở hữu bộ lông đuôi xoè quạt khổng lồ lấp lánh hoạ tiết mắt công.',
    funFact: 'Màn trình diễn thời trang đỉnh cao nhất của thiên nhiên!',
  },
  tf_fash_1: {
    statement: 'Giày cao gót từng được các kỵ sĩ Ba Tư mang từ hàng thế kỷ trước để gài chặt chân vào bàn đạp yên ngựa.',
    funFact: 'Giới quý tộc châu Âu sau đó học theo đôi gót kỵ binh Ba Tư như một biểu tượng quyền quý!',
  },
  tf_fash_2: {
    statement: 'Chiếc túi nhỏ xíu nằm lồng bên trong túi trước quần jeans xanh ban đầu được thiết kế để đựng đồng hồ bỏ túi.',
    funFact: 'Levi Strauss ra mắt chiếc túi đựng đồng hồ quả quýt này vào thập niên 1870 cho cao bồi và thợ mỏ!',
  },
  tf_fash_3: {
    statement: 'Nhà thiết kế Coco Chanel đã phổ biến mẫu "Đầm Đen Nhỏ" (Little Black Dress) kinh điển vào thập niên 1920.',
    funFact: 'Trước thập niên 1920, trang phục màu đen chủ yếu chỉ dành cho tang lễ trang trọng!',
  },
  tf_fash_4: {
    statement: 'Vải nhung (velvet) chỉ có thể được dệt duy nhất từ vỏ lon nhôm tái chế.',
    funFact: 'Vải nhung cao cấp truyền thống được dệt từ sợi tơ tằm mềm mịn với các vòng sợi cắt tỉa công phu!',
  },
  tf_fash_5: {
    statement: 'Giày "sneaker" có tên gọi như vậy vì đế cao su êm giúp người mang bước đi không phát ra tiếng động ("sneak") so với giày đế da cứng.',
    funFact: 'Trước khi đế cao su ra đời, giày tây gõ cộp cộp vang dội trên mọi mặt sàn!',
  },
};

// ================= 105 4-CHOICE FACT QUESTIONS (VI) =================
export const QUIZ_FACT_VI: Record<string, QuizFactTranslation> = {
  // LIFESTYLE (12)
  q_life_e1: {
    prompt: 'Thức uống buổi sáng nào chứa lượng caffeine tự nhiên trung bình cao nhất mỗi cốc?',
    options: ['Trà hoa cúc', 'Cà phê pha', 'Sữa ấm', 'Nước cam tươi'],
    funFact: 'Một cốc cà phê pha tiêu chuẩn (240ml) chứa trung bình khoảng 95mg caffeine.',
  },
  q_life_m1: {
    prompt: 'Phương pháp dọn dẹp "KonMari" của Nhật khuyên bạn tự hỏi điều gì khi cầm một món đồ?',
    options: ['Nó có đắt hơn 50 đô không', 'Nó có khơi dậy niềm vui không', 'Nó có phải màu đơn sắc không', 'Nó có nhét vừa túi quần không'],
    funFact: 'Marie Kondo nổi tiếng với triết lý chỉ giữ lại những món đồ thực sự "khơi dậy niềm vui".',
  },
  q_life_h1: {
    prompt: 'Trong tâm lý học màu sắc nội thất, gam màu nào giúp làm dịu nhịp tim tốt nhất trong không gian nhỏ?',
    options: ['Đỏ thẫm', 'Xanh xô thơm dịu (sage green)', 'Vàng neon', 'Đen tuyền'],
    funFact: 'Sắc xanh lá dịu gợi nhớ tán cây tự nhiên và giúp thư giãn hệ thần kinh.',
  },
  q_life_e2: {
    prompt: 'Thói quen giặt giũ nào giúp giữ màu quần jeans tối màu bền đẹp nhất?',
    options: ['Lộn trái quần và giặt bằng nước lạnh', 'Tẩy thuốc tẩy mỗi tuần', 'Đun sôi ở 100°C', 'Phơi nắng gắt suốt 3 ngày'],
    funFact: 'Nước lạnh và lộn trái vải giúp hạn chế ma sát làm phai thuốc nhuộm chàm indigo.',
  },
  q_life_e3: {
    prompt: 'Loại lá thảo mộc tươi nào được dầm nhẹ cùng chanh và soda trong ly Virgin Mojito kinh điển?',
    options: ['Hương thảo (Rosemary)', 'Bạc hà (Mint)', 'Húng quế', 'Xạ hương (Thyme)'],
    funFact: 'Dầm nhẹ lá bạc hà giúp tiết tinh dầu thơm mát mà không làm đắng nước.',
  },
  q_life_e4: {
    prompt: 'Trong văn hoá trà quán, bột matcha được nghiền mịn bằng cối đá từ loại lá nào?',
    options: ['Cánh hoa dâm bụt', 'Lá trà xanh trồng trong bóng râm', 'Lúa mạch rang', 'Lá bạc hà cay'],
    funFact: 'Che mát cây trà vài tuần trước khi thu hoạch giúp tăng mạnh chất diệp lục xanh ngọc.',
  },
  q_life_m2: {
    prompt: 'Trong thế giới cà phê đặc sản, Espresso Macchiato truyền thống khác Latte ở điểm nào?',
    options: ['Chỉ điểm một vệt bọt sữa nhỏ trên mặt', 'Thêm hai viên kem lạnh', 'Pha cùng nước tonic có ga', 'Pha siro trà sữa cay'],
    funFact: '"Macchiato" trong tiếng Ý có nghĩa là "được đánh dấu" hoặc "điểm một vệt sữa".',
  },
  q_life_m3: {
    prompt: 'Phong cách sống "Hygge" của người Đan Mạch tôn vinh điều gì nhất?',
    options: ['Chạy marathon khắc nghiệt một mình', 'Sự ấm cúng êm đềm & niềm vui giản dị', 'Đua du thuyền hạng sang', 'Văn phòng kính tối giản lạnh lẽo'],
    funFact: 'Hãy hình dung đôi tất len ấm, ánh đèn vàng dịu và buổi cà phê thong thả bên người thân.',
  },
  q_life_m4: {
    prompt: 'Vật liệu tự nhiên nào đặt trong tủ quần áo giúp xua đuổi sâu bướm cắn áo len mà không có mùi hoá chất?',
    options: ['Mạt sắt', 'Khối gỗ tuyết tùng khô', 'Đường cát trắng', 'Bụi than củi'],
    funFact: 'Tinh dầu thơm tự nhiên trong gỗ tuyết tùng khiến ấu trùng bướm hại vải tránh xa.',
  },
  q_life_h2: {
    prompt: 'Khoảng nhiệt độ nước nào chiết xuất espresso chuẩn vị nhất mà không làm khét bột cà phê?',
    options: ['60–65°C', '90–96°C', '110–120°C', '40–45°C'],
    funFact: 'Các quán cà phê đặc sản thường căn chỉnh quanh mức ~93°C để hương vị cân bằng ngọt dịu.',
  },
  q_life_h3: {
    prompt: 'Kỹ thuật khâu thêu truyền thống nào của Nhật Bản gia cố vải denim sờn bằng các đường chỉ hình học?',
    options: ['Sashiko', 'Origami', 'Ikebana', 'Bonsai'],
    funFact: 'Nghệ thuật khâu vá Sashiko đã biến việc sửa áo quần lao động thành thời trang đường phố cao cấp.',
  },
  q_life_h4: {
    prompt: 'Một "tủ đồ con nhộng" (capsule wardrobe) kinh điển xoay vòng trang phục hàng tuần quanh bao nhiêu món đồ đa năng?',
    options: ['200 đến 250 món', '25 đến 40 món chọn lọc', 'Chỉ đúng 3 đôi giày', '500 món phụ kiện'],
    funFact: 'Susie Faux đặt nền móng cho khái niệm tủ đồ tinh gọn này tại London thập niên 1970.',
  },

  // CULTURE (12)
  q_cult_e1: {
    prompt: 'Thành phố nào nổi tiếng toàn thế giới là nơi toạ lạc của Bảo tàng Louvre?',
    options: ['Rome', 'Paris', 'Tokyo', 'London'],
    funFact: 'Bảo tàng Louvre nằm ngay bên bờ sông Seine ở trung tâm thủ đô Paris.',
  },
  q_cult_m1: {
    prompt: 'Nghệ thuật Kintsugi truyền thống của Nhật gắn gốm sứ vỡ bằng sơn mài phủ bột gì?',
    options: ['Than củi', 'Vàng', 'Bụi đá cẩm thạch', 'Phẩm chàm'],
    funFact: 'Kintsugi tôn vinh vết nứt và dấu ấn thời gian bằng những đường hàn ánh vàng rực rỡ.',
  },
  q_cult_h1: {
    prompt: 'Trào lưu nghệ thuật thập niên 1920 nào mang tới vẻ đẹp đối xứng hình học, ánh crôm và sự xa hoa thời Gatsby?',
    options: ['Art Deco', 'Brutalism (Thô mộc)', 'Ấn tượng (Impressionism)', 'Rococo'],
    funFact: 'Art Deco định hình kiến trúc, trang sức và đầm dạ hội lộng lẫy của Kỷ nguyên nhạc Jazz.',
  },
  q_cult_e2: {
    prompt: 'Danh hoạ Hà Lan nào đã vẽ bức "Đêm Đầy Sao" (The Starry Night) với bầu trời đêm xoáy cuộn?',
    options: ['Claude Monet', 'Vincent van Gogh', 'Pablo Picasso', 'Salvador Dalí'],
    funFact: 'Van Gogh sáng tác bức Đêm Đầy Sao vào năm 1889 tại Saint-Rémy.',
  },
  q_cult_e3: {
    prompt: 'Trong trang phục truyền thống Nhật Bản, dải đai dệt bản rộng thắt quanh áo kimono được gọi là:',
    options: ['Obi', 'Origami', 'Bento', 'Sake'],
    funFact: 'Cách thắt nút đai Obi cầu kỳ thường thể hiện dịp lễ, độ tuổi và sắc thái theo mùa.',
  },
  q_cult_e4: {
    prompt: 'Lễ hội hoá trang lông vũ Carnival rực rỡ ở Rio de Janeiro sôi động theo điệu nhạc nào?',
    options: ['Flamenco', 'Samba', 'Polka', 'Bluegrass'],
    funFact: 'Các trường dạy Samba ở Rio thiết kế hàng ngàn bộ trang phục đồng bộ cho mỗi mùa diễu hành.',
  },
  q_cult_m2: {
    prompt: 'Hoạ tiết truyền thống vùng Cao nguyên Scotland với các đường sọc ngang dọc đan chéo nhau gọi là:',
    options: ['Paisley', 'Tartan', 'Houndstooth (Răng sói)', 'Chấm bi'],
    funFact: 'Vải kẻ Tartan vừa là biểu tượng di sản Scotland vừa là linh hồn của thời trang Punk nổi loạn.',
  },
  q_cult_m3: {
    prompt: 'Trang phục truyền thống Hàn Quốc kết hợp áo khoác ngắn (jeogori) cùng tà váy bồng bềnh gọi là:',
    options: ['Hanbok', 'Sari', 'Kilt', 'Poncho'],
    funFact: 'Các stylist K-pop hiện đại thường xuyên đưa phom dáng Hanbok cách tân lên sân khấu lưu diễn thế giới.',
  },
  q_cult_m4: {
    prompt: 'Trường phái Bauhaus lừng danh ra đời năm 1919 tại Đức đã dung hợp mỹ thuật trực tiếp với:',
    options: ['Giáp sắt trung cổ', 'Thủ công ứng dụng & công nghiệp', 'Tranh vẽ hang động', 'Nhạc kịch Baroque'],
    funFact: 'Tư duy tinh gọn của Bauhaus vẫn định hình kính mắt, đồng hồ và kiểu chữ hiện đại.',
  },
  q_cult_h2: {
    prompt: 'Loại phẩm nhuộm Trung Mỹ chiết xuất từ loài rệp son từng tạo nên sắc đỏ thẫm rực rỡ cho áo choàng nhung là:',
    options: ['Cochineal (Đỏ son rệp)', 'Nghệ vàng', 'Nhụy hoa nghệ tây', 'Chàm Indigo'],
    funFact: 'Sắc tố đỏ carmine từ rệp cochineal từng quý giá gần ngang trọng lượng bạc trắng.',
  },
  q_cult_h3: {
    prompt: 'Vải Kente trứ danh của vùng Tây Phi truyền thống được dệt từ lụa và cotton rực rỡ trên khung cửi nào?',
    options: ['Khung cửi dệt dải hẹp', 'Máy ép laser quay', 'Ống đan tất tròn', 'Giá ép nỉ thẳng đứng'],
    funFact: 'Các dải vải hẹp được khâu nối cạnh nhau, mỗi màu sắc và hoa văn đều gửi gắm một câu tục ngữ.',
  },
  q_cult_h4: {
    prompt: 'Nhóm thiết kế Memphis Milano thập niên 1980 nổi tiếng với việc phối hình khối táo bạo cùng:',
    options: ['Chủ nghĩa tối giản màu be', 'Các mảng màu neon Pop vui nhộn', 'Len đen tuyền', 'Ren cổ điển thời Victoria'],
    funFact: 'Hoạ tiết Memphis đã truyền cảm hứng mạnh mẽ cho thời trang đường phố thập niên 80–90.',
  },

  // LANGUAGE (12)
  q_lang_e1: {
    prompt: 'Trong tiếng lóng giới trẻ, khen ai đó có "drip" thường để ca ngợi điều gì?',
    options: ['Vòi nước bị rò', 'Gu ăn mặc chất & thần thái ngầu', 'Mạng internet bị lag', 'Một ngày trời mưa'],
    funFact: '"Drip" bắt nguồn từ văn hoá hip-hop để chỉ phong cách thời trang cực chất và cuốn hút.',
  },
  q_lang_m1: {
    prompt: 'Từ tiếng Anh nào dưới đây là từ đối xứng (đọc xuôi hay đọc ngược đều y hệt nhau)?',
    options: ['Runway', 'Kayak', 'Velvet', 'Thread'],
    funFact: '"Kayak", "level" và "civic" đều là những từ đối xứng (palindrome) kinh điển.',
  },
  q_lang_h1: {
    prompt: 'Thuật ngữ thời trang tiếng Pháp "prêt-à-porter" dịch sát nghĩa là gì?',
    options: ['Khâu hoàn toàn bằng tay', 'Trang phục may sẵn (mặc được ngay)', 'May đo riêng cho hoàng gia', 'Khâu vào mùa đông'],
    funFact: 'Prêt-à-porter chỉ các dòng trang phục thiết kế may sẵn theo cỡ chuẩn thay vì may đo độc bản.',
  },
  q_lang_e2: {
    prompt: 'Tiền tố tiếng Anh nào mang nghĩa là "hai" trong các từ như "biweekly" hay "bicolor" (hai màu)?',
    options: ['Tri-', 'Bi-', 'Sub-', 'Anti-'],
    funFact: '"Bi-" bắt nguồn từ chữ Latinh "bis" (hai lần / đôi).',
  },
  q_lang_e3: {
    prompt: 'Trong ngôn ngữ mạng hiện đại, khen một bộ đồ trình diễn "ate" (ăn sạch) có nghĩa là gì?',
    options: ['Bị đổ đồ ăn lên áo', 'Đẹp xuất sắc không điểm chê', 'Bị co rút trong máy sấy', 'Quá đắt đỏ'],
    funFact: '"Ate and left no crumbs" là lời khen đỉnh cao dành cho màn phối đồ hoàn hảo tuyệt đối.',
  },
  q_lang_e4: {
    prompt: 'Thẻ hashtag thời trang đình đám "#OOTD" trên mạng xã hội viết tắt của cụm từ nào?',
    options: ['Order Of The Day', 'Outfit Of The Day (Trang phục hôm nay)', 'Out On The Drive', 'Overdue On The Deadline'],
    funFact: '#OOTD đã xuất hiện trên hàng tỷ bức ảnh chụp gương phối đồ mỗi ngày khắp thế giới.',
  },
  q_lang_m2: {
    prompt: 'Thuật ngữ ngôn ngữ học nào chỉ việc ghép hai từ "athletic" + "leisure" thành một từ mới "athleisure"?',
    options: ['Portmanteau (Từ ghép trộn)', 'Oxymoron (Phép nghịch hợp)', 'Onomatopoeia (Từ tượng thanh)', 'Haiku (Thơ Haiku)'],
    funFact: 'Nhà văn Lewis Carroll đã phổ biến thuật ngữ "portmanteau" cho từ gói gọn hai nghĩa trong một vỏ.',
  },
  q_lang_m3: {
    prompt: 'Trong các cuộc thảo luận trên Reddit, chữ viết tắt "IMO" có nghĩa là gì?',
    options: ['Inside My Outfit', 'In My Opinion (Theo ý kiến của tôi)', 'Immediate Mod Order', 'Index Must Open'],
    funFact: 'Từ viết tắt kinh điển của văn hoá diễn đàn mạng từ thời bảng tin Usenet.',
  },
  q_lang_m4: {
    prompt: 'Từ "denim" xuất phát từ "serge de Nîmes", loại vải dệt chéo đặt theo tên thành phố Nîmes ở nước nào?',
    options: ['Pháp', 'Na Uy', 'Brazil', 'Ai Cập'],
    funFact: 'Thành phố Nîmes nằm ở miền nam nước Pháp—cái nôi của vải cotton dệt chéo nhuộm chàm bền bỉ.',
  },
  q_lang_h2: {
    prompt: 'Từ mượn tiếng Pháp nào có nghĩa gốc là "đội tiên phong" và dùng để chỉ nghệ thuật thử nghiệm phá vỡ giới hạn?',
    options: ['Avant-garde', 'Faux pas', 'Haute couture', 'Déjà vu'],
    funFact: 'Vốn là thuật ngữ quân sự chỉ đội quân đi đầu trước khi trở thành biểu tượng nghệ thuật táo bạo.',
  },
  q_lang_h3: {
    prompt: 'Từ chỉ mỹ phẩm cổ xưa bắt nguồn từ tiếng Ả Rập "kuhl" đến nay vẫn dùng để gọi chì kẻ mắt đen đậm là:',
    options: ['Kohl', 'Velvet', 'Satin', 'Plaid'],
    funFact: 'Kẻ mắt Kohl đã có lịch sử hàng thiên niên kỷ khắp Ai Cập, Lưỡng Hà và Nam Á.',
  },
  q_lang_h4: {
    prompt: 'Cụm từ chỉ sự thất thố xã giao hay lỗi ăn mặc "faux pas" dịch sát nghĩa từ tiếng Pháp là:',
    options: ['Bước hụt chân (sai bước)', 'Vương miện vàng', 'Găng tay lụa', 'Túi áo ẩn'],
    funFact: 'Hy vọng màn sải bước catwalk của bạn hôm nay không dính một cú "faux pas" nào!',
  },

  // SCIENCE (12)
  q_sci_e1: {
    prompt: 'Hành tinh nào trong Hệ Mặt Trời nổi tiếng với hệ thống vành đai băng rực sáng?',
    options: ['Sao Hoả', 'Sao Thổ', 'Sao Kim', 'Sao Thuỷ'],
    funFact: 'Vành đai Sao Thổ cấu tạo từ hàng tỷ mảnh băng và đá quay quanh hành tinh này.',
  },
  q_sci_m1: {
    prompt: 'Hiện tượng vật lý nào khiến vải ánh kim (iridescent) đổi màu lung linh tuỳ theo góc nhìn?',
    options: ['Giao thoa màng mỏng', 'Lực cản từ trường', 'Giãn nở nhiệt', 'Cộng hưởng âm thanh'],
    funFact: 'Bong bóng xà phòng và vải hologram đều toả sắc cầu vồng nhờ giao thoa ánh sáng màng mỏng.',
  },
  q_sci_h1: {
    prompt: 'Sợi polymer tổng hợp nào được phát minh năm 1935 đã làm nên cuộc cách mạng cho tất chân và dù bay?',
    options: ['Nylon', 'Rayon', 'Linen (Vải lanh)', 'Cashmere'],
    funFact: 'Nhà hoá học Wallace Carothers của DuPont đã tổng hợp thành công sợi Nylon vào năm 1935.',
  },
  q_sci_e2: {
    prompt: 'Trộn đều ánh sáng Đỏ và ánh sáng Xanh dương trên màn hình RGB tạo ra màu sáng nào?',
    options: ['Xanh ô liu', 'Hồng cánh sen (Magenta)', 'Nâu sẫm', 'Xám than'],
    funFact: 'Hệ màu cộng RGB pha Đỏ + Xanh dương thành sắc hồng tím neon Magenta rực rỡ.',
  },
  q_sci_e3: {
    prompt: 'Kim loại nào tồn tại ở thể lỏng ngay nhiệt độ phòng và trùng tên tiếng Anh (Mercury) với hành tinh Sao Thuỷ?',
    options: ['Titan', 'Thuỷ ngân (Mercury)', 'Đồng', 'Nhôm'],
    funFact: 'Trong tiếng Anh, cả Sao Thuỷ lẫn kim loại thuỷ ngân đều mang tên Mercury.',
  },
  q_sci_e4: {
    prompt: 'Cần bao nhiêu bit để tạo nên một byte kênh màu chuẩn (giá trị 0–255) trong đồ hoạ pixel?',
    options: ['4 bit', '8 bit', '12 bit', '32 bit'],
    funFact: 'Mỗi kênh 8-bit cho 256 sắc độ màu cơ bản RGB—nền tảng của bảng màu pixel kinh điển!',
  },
  q_sci_m2: {
    prompt: 'Vì sao mặc áo khoác đen nhám ngoài nắng trưa lại nóng lên nhanh hơn áo thun trắng?',
    options: ['Màu đen hấp thụ nhiều năng lượng ánh sáng hơn', 'Màu đen giữ thêm oxy', 'Vải trắng nặng hơn', 'Sợi cotton đóng băng dưới tia UV'],
    funFact: 'Sắc tố tối hấp thụ phần lớn bước sóng ánh sáng nhìn thấy và chuyển hoá thành nhiệt năng.',
  },
  q_sci_m3: {
    prompt: 'Đặc tính bề mặt đẩy nước nào giúp lá sen và áo khoác chống bám bẩn luôn khô ráo?',
    options: ['Tính kỵ nước (Hydrophobicity)', 'Quang hợp', 'Từ tính', 'Lên men'],
    funFact: 'Cấu trúc gai sáp siêu nhỏ giúp lá sen có khả năng siêu kỵ nước tự làm sạch bụi bẩn.',
  },
  q_sci_m4: {
    prompt: 'Loại protein sợi tự nhiên nào mang lại độ bền kéo dẻo dai cho kén tằm và tơ nhện?',
    options: ['Fibroin', 'Glucose', 'Thạch anh', 'Diệp lục'],
    funFact: 'Sợi fibroin của tơ tằm có tiết diện lăng trụ tam giác giúp phản chiếu ánh sáng óng ả tự nhiên.',
  },
  q_sci_h2: {
    prompt: 'Trên màn hình điểm ảnh, kết hợp 100% ánh sáng Đỏ, 100% Xanh lá và 100% Xanh dương sẽ tạo ra:',
    options: ['Màu trắng tinh khiết', 'Màu chàm sẫm', 'Màu xanh ngọc lục bảo', 'Màu đen tuyền'],
    funFact: 'Khác với pha màu nước, hệ ánh sáng cộng trên màn hình càng cộng càng sáng lên thành màu trắng.',
  },
  q_sci_h3: {
    prompt: 'Vật liệu dẫn điện graphene dùng trong trang phục công nghệ thử nghiệm là tấm mỏng dày 1 nguyên tử của nguyên tố nào?',
    options: ['Cacbon', 'Silic', 'Coban', 'Niken'],
    funFact: 'Mạng lục giác cacbon của graphene dẫn nhiệt và dẫn điện vượt trội hơn cả đồng.',
  },
  q_sci_h4: {
    prompt: 'Các dải viền màn hình OLED uốn dẻo trên trang phục tự phát sáng không cần đèn nền nhờ hiện tượng:',
    options: ['Điện phát quang (Electroluminescence)', 'Thăng hoa', 'Chưng cất', 'Thẩm thấu'],
    funFact: 'Dòng điện kích thích trực tiếp các đi-ốt hữu cơ phát ra hạt photon ánh sáng màu.',
  },

  // POP CULTURE (12)
  q_pop_e1: {
    prompt: 'Ngôi sao nhạc Pop huyền thoại nào đã đeo chiếc găng tay bạc đính đá lấp lánh trong kỷ nguyên "Billie Jean"?',
    options: ['Elvis Presley', 'Michael Jackson', 'Freddie Mercury', 'David Bowie'],
    funFact: 'Chiếc găng tay đính đá đơn lẻ ấy đã trở thành một trong những phụ kiện biểu tượng nhất lịch sử nhạc Pop.',
  },
  q_pop_m1: {
    prompt: 'Mỗi tháng 5, các biểu tượng thời trang quy tụ trên bậc thềm bảo tàng nào ở New York để dự tiệc Met Gala?',
    options: ['MoMA', 'Bảo tàng Nghệ thuật Metropolitan', 'Guggenheim', 'Bảo tàng Lịch sử Tự nhiên'],
    funFact: 'Met Gala là sự kiện gây quỹ thường niên cho Viện Trang phục thuộc Bảo tàng Metropolitan.',
  },
  q_pop_h1: {
    prompt: 'Bộ phim năm 2023 của nữ đạo diễn nào đã tạo nên cơn sốt thời trang hồng rực "Barbiecore" toàn cầu?',
    options: ['Sofia Coppola', 'Greta Gerwig', 'Wes Anderson', 'Baz Luhrmann'],
    funFact: 'Phim Barbie của Greta Gerwig đã phủ sóng sắc hồng rực rỡ lên khắp các sàn diễn thế giới.',
  },
  q_pop_e2: {
    prompt: 'Đôi giày phép thuật của cô bé Dorothy trong bộ phim kinh điển năm 1939 "Phù thuỷ xứ Oz" có màu gì?',
    options: ['Xanh ngọc lục bảo', 'Đỏ hồng ngọc (Ruby red)', 'Xanh coban', 'Bạc'],
    funFact: 'Các nhà làm phim đã đổi đôi giày bạc trong tiểu thuyết gốc sang màu đỏ ruby để khoe công nghệ phim màu Technicolor.',
  },
  q_pop_e3: {
    prompt: 'Trong phim "Yêu nữ thích hàng hiệu" (The Devil Wears Prada), Meryl Streep vào vai tổng biên tập lạnh lùng nào?',
    options: ['Miranda Priestly', 'Cruella de Vil', 'Edna Mode', 'Rachel Green'],
    funFact: 'Câu thoại "Hoạ tiết hoa? Cho mùa xuân ư? Đột phá ghê." đã trở thành câu cà khịa kinh điển nhất màn ảnh.',
  },
  q_pop_e4: {
    prompt: 'Tựa game mô phỏng nông trại pixel 16-bit nổi tiếng nào cho phép bạn trồng trọt, may quần áo và sống ở thị trấn Pelican?',
    options: ['Stardew Valley', 'Minecraft', 'Halo Infinite', 'Tetris'],
    funFact: 'Trong Stardew Valley, bạn còn có thể tự may mũ và áo mới bằng máy khâu của cô nàng Emily.',
  },
  q_pop_m2: {
    prompt: 'Nhà thiết kế Edna Mode trong phim hoạt hình "Gia đình Siêu nhân" (The Incredibles) đặt ra quy tắc an toàn sắt đá nào?',
    options: ['Tuyệt đối không áo choàng!', 'Chỉ mặc đồ hồng neon!', 'Luôn phải đi giày cao gót!', 'Cấm may túi áo!'],
    funFact: 'Động cơ phản lực máy bay và cửa xoay đã chứng minh áo choàng quá nguy hiểm cho siêu anh hùng.',
  },
  q_pop_m3: {
    prompt: 'Bộ phim tuổi teen kinh điển năm 1995 nào mở màn bằng cảnh tiểu thư Cher Horowitz phối chân váy kẻ trên phần mềm máy tính?',
    options: ['Clueless', 'Mean Girls', 'Legally Blonde', 'Breakfast Club'],
    funFact: 'Tủ đồ máy tính của Cher đã dự đoán trúng phóc trào lưu game phối đồ ảo trước hàng thập kỷ.',
  },
  q_pop_m4: {
    prompt: 'Điện thoại nắp gập, son bóng ánh nhũ và kính râm tí hon nhuộm màu là đặc trưng của thẩm mỹ thời kỳ nào?',
    options: ['Y2K (Cuối thập niên 90 – Đầu 2000)', 'Gothic thời Victoria', 'Flapper thập niên 1920', 'Rockabilly thập niên 1950'],
    funFact: 'Phong cách Y2K đã càn quét trở lại các sàn diễn với sắc bạc crôm tương lai và năng lượng kẹo ngọt.',
  },
  q_pop_h2: {
    prompt: 'Nhà mốt cao cấp Pháp nào đã thiết kế chiếc đầm đen huyền thoại của Audrey Hepburn trong phim "Breakfast at Tiffany’s"?',
    options: ['Givenchy', 'Versace', 'Balenciaga', 'Prada'],
    funFact: 'Nhà thiết kế Hubert de Givenchy là người bạn đồng hành sáng tạo gắn bó trọn đời với Audrey Hepburn.',
  },
  q_pop_h3: {
    prompt: 'Kiệt tác hoạt hình nào theo chân cô bé Chihiro lạc vào thế giới nhà tắm của các vị thần và linh hồn?',
    options: ['Spirited Away (Vùng Đất Linh Hồn)', 'Akira', 'Your Name', 'Princess Mononoke'],
    funFact: 'Bảng màu vẽ tay ấm áp của Studio Ghibli đã truyền cảm hứng cho vô số tựa game indie nghệ thuật.',
  },
  q_pop_h4: {
    prompt: 'Bom tấn khoa học viễn tưởng năm 1999 nào đã đưa áo khoác da dáng dài và kính đen không gọng lên sàn diễn toàn cầu?',
    options: ['The Matrix (Ma Trận)', 'Jurassic Park', 'Toy Story', 'Titanic'],
    funFact: 'Nhà thiết kế phục trang Kym Barrett đã kết hợp phom may sắc lạnh cùng phụ kiện viễn tưởng cực ngầu.',
  },

  // ANIMALS (12)
  q_ani_e1: {
    prompt: 'Loài chim nào nổi tiếng với màn xoè đuôi rực rỡ điểm đầy hoạ tiết giống đôi mắt?',
    options: ['Chim cánh cụt', 'Chim công', 'Chim sẻ', 'Chim cú mèo'],
    funFact: 'Chim công trống xoè bộ lông óng ánh khổng lồ để thu hút bạn đời—đúng nghĩa hào quang thiên nhiên.',
  },
  q_ani_m1: {
    prompt: 'Bạch tuộc có thể lập tức đổi màu sắc và kết cấu bề mặt da nhờ các tế bào sắc tố chuyên biệt gọi là:',
    options: ['Chromatophores (Tế bào sắc tố)', 'Ty thể', 'Lục lạp', 'Tế bào sừng'],
    funFact: 'Các túi sắc tố chromatophores giúp động vật thân mềm thay đổi "trang phục" ngụy trang trong chớp mắt.',
  },
  q_ani_h1: {
    prompt: 'Loài chim nào xây tổ cầu kỳ và trang trí xung quanh bằng toàn quả mọng, hoa và đồ vật màu xanh dương?',
    options: ['Chim làm tổ Satin (Satin Bowerbird)', 'Hải âu Albatross', 'Chim cắt Peregrine', 'Chim Kiwi'],
    funFact: 'Chim trống Satin Bowerbird sưu tầm báu vật xanh dương tỉ mỉ như một nhà thiết kế nội thất thực thụ.',
  },
  q_ani_e2: {
    prompt: 'Chim hồng hạc có được bộ lông màu hồng đặc trưng từ sắc tố tự nhiên trong nguồn nào?',
    options: ['Tro núi lửa', 'Chế độ ăn tảo và tôm nước mặn', 'Vỏ cây rừng mưa', 'Nước băng tan'],
    funFact: 'Sắc tố carotenoid chuyển màu lông xám của chim non thành hồng san hô rực rỡ theo thời gian.',
  },
  q_ani_e3: {
    prompt: 'Loài lưỡng cư tí hon nào trong rừng mưa nhiệt đới mang làn da màu neon sáng chói để cảnh báo kẻ săn mồi?',
    options: ['Ếch phi tiêu độc', 'Ốc sên vườn', 'Chuột chũi', 'Đồng tiền biển'],
    funFact: 'Các nhà sinh học gọi bộ đồ màu chói "đừng đụng vào tôi" trong tự nhiên là màu cảnh báo (aposematism).',
  },
  q_ani_e4: {
    prompt: 'Ngoài việc điều hoà thân nhiệt, tắc kè hoa đổi màu nhanh chóng chủ yếu để làm gì?',
    options: ['Thể hiện tâm trạng & giao tiếp xã hội', 'Bay vào ban đêm', 'Đào đường hầm', 'Ủ mật hoa'],
    funFact: 'Các tinh thể nano dưới da tắc kè hoa điều chỉnh bước sóng phản xạ như một màn hình pixel sống.',
  },
  q_ani_m2: {
    prompt: 'Loài chim biển không biết bay nào sở hữu bộ lông hai màu đen-trắng lịch lãm như mặc vest tuxedo?',
    options: ['Chim cánh cụt', 'Bồ nông', 'Hồng hạc', 'Chim Toucan'],
    funFact: 'Lưng đen giúp chúng ẩn mình khi nhìn từ trên xuống nước sâu; bụng trắng hoà lẫn với ánh sáng mặt nước khi nhìn từ dưới lên.',
  },
  q_ani_m3: {
    prompt: 'Uyên ương trống (Mandarin duck) được ca tụng trong hội hoạ Đông Á nhờ đặc điểm nổi bật nào?',
    options: ['Lông cánh buồm màu cam & mào rực rỡ', 'Cặp sừng cong khổng lồ', 'Bộ lông đốm báo', 'Râu phát sáng neon'],
    funFact: 'Hiếm loài chim nào hội tụ bảng phối màu tương phản tự nhiên hoàn mỹ như uyên ương.',
  },
  q_ani_m4: {
    prompt: 'Loài chim Thư ký (Secretarybird) chân dài ở châu Phi được đặt tên theo đặc điểm ấn tượng nào?',
    options: ['Chùm lông mào sau đầu giống bút lông ngỗng', 'Vây cá voi xanh', 'Sừng phát sáng', 'Vỏ ốc xoắn'],
    funFact: 'Chùm lông đen sau gáy chúng trông hệt các thư ký thế kỷ 19 cài bút lông ngỗng sau vành tai.',
  },
  q_ani_h2: {
    prompt: 'Tằm dâu thuần hoá (Bombyx mori) nhả nên sợi tơ lụa mềm mại sau khi hầu như chỉ ăn duy nhất loại lá nào?',
    options: ['Lá dâu tằm', 'Lá thông kim', 'Vỏ cây bạch đàn', 'Lô hội (Nha đam)'],
    funFact: 'Hơn 5.000 năm nghề ươm tơ dệt lụa đều xoay quanh những nương dâu xanh tốt.',
  },
  q_ani_h3: {
    prompt: 'Chim Thiên đường ở New Guinea tỉ mỉ quét sạch lá rụng trước khi trình diễn vũ điệu tán tỉnh ở đâu?',
    options: ['Cành cây phủ rêu như sàn diễn rừng xanh', 'Đáy đại dương sâu', 'Tảng băng trôi Bắc Cực', 'Cánh đồng muối'],
    funFact: 'Chúng thực sự dọn dẹp "sân khấu" sạch bóng trước khi bung xoè bộ lông nhung huyền ảo.',
  },
  q_ani_h4: {
    prompt: 'Lông lạc đà không bướu Vicuña vùng núi Andes là một trong những sợi xa xỉ tự nhiên hiếm nhất, mảnh mịn hơn cả:',
    options: ['Len Cashmere', 'Sợi thuỷ tinh', 'Dây đồng', 'Sợi đay thô'],
    funFact: 'Các bậc đế vương Inca xưa chỉ dành vải dệt từ lông vàng óng của loài Vicuña cho lễ phục hoàng gia.',
  },

  // FASHION (12)
  q_fash_e1: {
    prompt: 'Loại vải nào ban đầu phổ biến trong đồ bảo hộ thợ mỏ trước khi trở thành quần jeans mặc hàng ngày?',
    options: ['Voan (Chiffon)', 'Denim (Vải bò)', 'Sa tanh (Satin)', 'Tuyn (Tulle)'],
    funFact: 'Quần vải denim tán đinh đồng được cấp bằng sáng chế năm 1873 nhờ độ bền siêu hạng.',
  },
  q_fash_m1: {
    prompt: 'Nhà thiết kế người Pháp nào đã giới thiệu mẫu "Đầm Đen Nhỏ" (Little Black Dress) vào thập niên 1920?',
    options: ['Christian Dior', 'Coco Chanel', 'Yves Saint Laurent', 'Givenchy'],
    funFact: 'Tạp chí Vogue năm 1926 đã ví chiếc đầm đen tối giản của Chanel như mẫu xe quốc dân "Ford của Chanel".',
  },
  q_fash_h1: {
    prompt: 'Nhà thiết kế người Anh nào đã khai sinh thẩm mỹ thời trang Punk nổi loạn trên phố King’s Road thập niên 1970?',
    options: ['Vivienne Westwood', 'Mary Quant', 'Paul Smith', 'Stella McCartney'],
    funFact: 'Vivienne Westwood kết hợp táo bạo kẻ sọc tartan, kim băng và corset kịch tính.',
  },
  q_fash_e2: {
    prompt: 'Thương hiệu giày Paris nào được nhận diện ngay lập tức nhờ phần đế ngoài sơn đỏ bóng loáng?',
    options: ['Christian Louboutin', 'Converse', 'Birkenstock', 'Crocs'],
    funFact: 'Đế giày đỏ trứ danh ra đời năm 1993 sau khi ông mượn lọ sơn móng tay đỏ của trợ lý quét thử lên đế giày.',
  },
  q_fash_e3: {
    prompt: 'Giữa trào lưu Swinging London thập niên 1960, nhà thiết kế Mary Quant đã lăng xê món đồ táo bạo nào?',
    options: ['Chân váy ngắn (Mini Skirt)', 'Đầm khung tùng trung cổ', 'Ủng cao su lội nước', 'Áo phao trượt tuyết dày'],
    funFact: 'Mary Quant đặt tên chân váy ngắn theo mẫu xe hơi nhỏ gọn yêu thích của bà: chiếc Mini.',
  },
  q_fash_e4: {
    prompt: 'Vải nhung tăm (corduroy) ấm áp có các đường gân sọc dọc đặc trưng nhờ cấu trúc nào?',
    options: ['Các rãnh sợi nhung nổi được cắt mịn', 'Đường phấn vẽ tay', 'Răng khoá kéo kim loại', 'Băng keo nhựa'],
    funFact: 'Gân nhung bản to tạo vẻ ấm dày cho áo khoác, còn nhung tăm sợi mảnh may quần âu rất thanh lịch.',
  },
  q_fash_m2: {
    prompt: 'Năm 1947, phom dáng vai mềm, chiết eo thon và tà váy xoè rộng của Christian Dior được mệnh danh là:',
    options: ['The New Look (Diện Mạo Mới)', 'Làn Sóng Grunge', 'Kỷ Nguyên Vũ Trụ', 'Normcore'],
    funFact: 'Tổng biên tập Harper’s Bazaar đã thốt lên "Đúng là một Diện Mạo Mới!" ngay buổi trình diễn đầu tiên.',
  },
  q_fash_m3: {
    prompt: 'Nhóm các nhà thiết kế người Bỉ nào đã đưa kỹ thuật cắt may phá cách lên bản đồ thế giới sau khi tốt nghiệp năm 1981?',
    options: ['Nhóm Antwerp Six (Lục Quái Antwerp)', 'Bộ Ba Milan', 'Ngũ Hổ Soho', 'Hội Thợ May Kyoto'],
    funFact: 'Dries Van Noten, Ann Demeulemeester cùng các bạn học đã thuê xe tải chở bộ sưu tập sang London gây chấn động.',
  },
  q_fash_m4: {
    prompt: 'Trước khi lập nhà mốt mang tên mình, Alexander McQueen đã rèn giũa tay nghề may đo vest đỉnh cao trên con phố nào ở London?',
    options: ['Savile Row', 'Wall Street', 'Sunset Boulevard', 'Giao lộ Shibuya'],
    funFact: 'Kỹ thuật dựng cầu vai sắc lẹm chuẩn Savile Row chính là nền tảng cho mọi show diễn kịch tính của McQueen.',
  },
  q_fash_h2: {
    prompt: 'Đầu thế kỷ 20, các nhà mốt Paul Poiret và Fortuny đã giải phóng phụ nữ khỏi áo nịt ngực corset nhờ phom dáng lấy cảm hứng từ:',
    options: ['Nếp rủ Hy Lạp cổ đại & Vũ đoàn Ballet Nga', 'Tấm thép công nghiệp', 'Vải thun neon thập niên 80', 'Ủng phi hành gia mặt trăng'],
    funFact: 'Những chiếc đầm lụa xếp ly Delphos mềm mại thời đó đến nay vẫn là bảo vật trong các viện bảo tàng.',
  },
  q_fash_h3: {
    prompt: 'Nhà tiên phong phá cách Nhật Bản Rei Kawakubo đã ra mắt trang phục điêu khắc đen tuyền tại Paris dưới thương hiệu nào?',
    options: ['Comme des Garçons', 'Ralph Lauren', 'Tommy Hilfiger', 'Burberry'],
    funFact: 'Những phom dáng bất đối xứng của bà đã định nghĩa lại hoàn toàn khái niệm thời trang avant-garde.',
  },
  q_fash_h4: {
    prompt: 'Trong thời kỳ phân phối vật tư năm 1941, Anh Quốc quản lý quần áo tiết kiệm vải nhưng bền đẹp dưới nhãn hiệu quy chuẩn nào?',
    options: ['Utility Clothing (CC41)', 'Chỉ thị Met Gala', 'Đạo luật Cyberwear', 'Lụa Không Giới Hạn'],
    funFact: 'Những bộ vest CC41 cắt may gọn gàng đã chứng minh thời trang tiết kiệm vẫn cực kỳ thanh lịch.',
  },

  // DRIVE MEME PACK (21)
  q_meme_gr_e1: {
    prompt: 'Đứa bạn nhắn "Tao còn cách 5 phút nữa thôi" cho kèo ăn tối lúc 7 giờ. Mấy giờ nó mới thực sự xuất hiện?',
    options: ['6:55 tối chuẩn từng giây', '7:45 tối trên tay cầm ly cà phê đá', 'Sáng hôm sau', 'Nó ăn cơm nhà xong luôn rồi'],
    funFact: '"Đang ra khỏi cửa rồi" dịch sang ngôn ngữ pháp lý là "Đang bới tung phòng tìm chiếc tất bên trái."',
  },
  q_meme_gr_m1: {
    prompt: 'Trong chuyện hẹn hò thời 2026, câu "Mình làm bạn nhé" thực chất dịch ra là gì?',
    options: ['Bạn thân trọn đời', 'Góp tiền thuê nhà chung', 'Chặn nhau sau 3 ngày làm việc', 'Ra mắt phụ huynh'],
    funFact: 'Hai người vẫn sẽ âm thầm xem sạch story mạng xã hội của nhau trong im lặng suốt 4 năm tiếp theo.',
  },
  q_meme_gr_h1: {
    prompt: 'Sếp nhắn "Họp nhanh 5 phút nhé?" đúng 4:58 chiều thứ Sáu. Nước đi sinh tồn duy nhất là gì?',
    options: ['Trả lời đầy hào hứng', 'Xin giao thêm việc cuối tuần', 'Bật webcam độ phân giải 4K', 'Giả lập rớt mạng Wi-Fi đột ngột'],
    funFact: 'Gập màn hình laptop ngay lập tức và đổ tại cá mập cắn cáp quang biển.',
  },
  q_meme_vi_e1: {
    prompt: 'Theo trào lưu hài hước "Toán học con gái" (Girl Math), nếu bạn mua đồ bằng tiền mặt có sẵn trong ví thay vì quẹt thẻ thì sao?',
    options: ['Coi như món đó hoàn toàn miễn phí', 'Đắt gấp đôi giá gốc', 'Được khấu trừ thuế', 'Khủng hoảng tài chính'],
    funFact: 'Nếu số dư trên app ngân hàng không hề bị trừ đi đồng nào thì rõ ràng là chưa tiêu tiền còn gì!',
  },
  q_meme_vi_m1: {
    prompt: 'Khi một người nổi tiếng trên mạng đăng video xin lỗi dài 10 phút vừa nói vừa ôm đàn ukulele, chuyện gì đã xảy ra?',
    options: ['Tiệc ra mắt album mới', 'Đêm nhạc gây quỹ từ thiện', 'Bị bóc phốt bằng chứng nét căng 4K', 'Video dạy đánh đàn cơ bản'],
    funFact: 'Quy tắc số 1 của xử lý khủng hoảng truyền thông: đừng bao giờ mang đàn nhỏ ra gảy giữa tâm bão.',
  },
  q_meme_vi_h1: {
    prompt: 'Vì sao cư dân mạng hay dán công thức nướng bánh kem giả vào phần mô tả của những video chẳng liên quan gì?',
    options: ['Vì họ đam mê làm bánh', 'Để đánh lừa thuật toán kiểm duyệt', 'Làm mất ứng dụng ghi chú', 'Lớp học nấu ăn miễn phí'],
    funFact: 'Chèn đoạn công thức bánh phô mai dài 400 chữ khiến bot tự động tưởng đây là video ẩm thực hiền lành.',
  },
  q_meme_ge_e1: {
    prompt: 'Bạn hỏi lại chatbot AI "Bạn chắc chứ?" ngay sau khi nó vừa trả lời ĐÚNG. Nó thường phản ứng thế nào?',
    options: ['Bảo vệ đáp án tới cùng', 'Xoá tài khoản của bạn', 'Gọi tổng đài kỹ thuật', 'Xin lỗi rối rít rồi đổi sang đáp án SAI'],
    funFact: '"Bạn nói chí phải! Lỗi của tôi, 2 + 2 thực ra bằng 5. Phát hiện tinh tế lắm!"',
  },
  q_meme_ge_m1: {
    prompt: 'Tác dụng thực sự của việc bấm nút "Đóng cửa" thang máy liên tục 14 lần là gì?',
    options: ['Liệu pháp tâm lý giả dược cho người sốt ruột', 'Tăng tốc dây cáp thang máy', 'Bỏ qua các tầng khác', 'Mở khoá tầng penthouse VIP'],
    funFact: 'Phần lớn nút đóng cửa ở nhiều toà nhà thậm chí còn chẳng nối dây điện—chỉ để con người bấm cho đỡ bồn chồn.',
  },
  q_meme_ge_h1: {
    prompt: 'Trong tiếng lóng các công ty khởi nghiệp công nghệ, tuyên bố "Chúng tôi chuyển hướng sang AI" thường có nghĩa thực tế là gì?',
    options: ['Đã chế tạo được robot có tri giác', 'Tuyển xong 500 nhà khoa học', 'Sản phẩm cũ ế ẩm, đang cần gọi vốn gấp', 'Vừa đoạt giải Nobel'],
    funFact: 'Bước 1: Gắn biểu tượng ngôi sao lấp lánh ✨ vào logo. Bước 2: Gọi vốn 10 triệu đô.',
  },
  q_meme_ic_e1: {
    prompt: 'Thương hiệu thời trang xa xỉ nào từng gây bão khi bán chiếc túi da trông y hệt túi đựng rác với giá 1.790 USD?',
    options: ['Uniqlo', 'Balenciaga', 'Zara', 'Decathlon'],
    funFact: 'Mẫu túi mang tên "Trash Pouch"—vì chẳng gì toát lên mùi tiền bằng việc trông như đang đi đổ rác.',
  },
  q_meme_ic_m1: {
    prompt: 'Quy tắc tối thượng số 1 của phong cách "Sang Ngầm" (Quiet Luxury) là gì?',
    options: ['In logo khổng lồ màu neon', 'Đeo 3 chiếc đồng hồ cùng lúc', 'Chỉ mua sắm ở cửa hàng đồng giá', 'Nhìn tưởng giản dị nhưng đắt ngang chiếc ô tô'],
    funFact: 'Một chiếc áo thun xám trơn không logo giá 900 đô và co rút ngay nếu lỡ nhìn nó sai cách.',
  },
  q_meme_ic_h1: {
    prompt: 'Tại sao túi quần jeans nữ thường nông đến mức nhét nửa thỏi son dưỡng đã chật?',
    options: ['Để bán được nhiều túi xách tay hơn', 'Do thiếu hụt vải bò năm 1920', 'Tăng khí động học khi chạy bộ', 'Do thuế đánh theo chiều sâu túi quần'],
    funFact: 'Liên minh ngành túi xách đã thao túng cuộc chơi từ hàng thế kỷ trước và chưa từng buông tay.',
  },
  q_meme_sp_e1: {
    prompt: 'Chuyện gì diễn ra tại thảm đỏ Met Gala vào mỗi tháng 5 hàng năm?',
    options: ['Chung kết chạy điền kinh Olympic', 'Cuộc thi đầu bếp siêu hạng', 'Sao hạng A hoá trang thành đèn chùm', 'Hội thảo kê khai thuế'],
    funFact: 'Và khán giả mặc đồ ngủ nằm dài trên giường sẽ chấm điểm họ 2/10 đầy nghiêm khắc.',
  },
  q_meme_sp_m1: {
    prompt: 'Trong văn hoá đu thần tượng, khi ca sĩ đăng ảnh "đã vào phòng thu" thì người hâm mộ hiểu ngầm là gì?',
    options: ['Đêm nay ra luôn album mới', 'Hẹn gặp lại sau 4 năm nữa (nếu may mắn)', 'Mai tổ chức concert miễn phí', 'Sắp tung bản nghe thử toàn bộ bài hát'],
    funFact: 'Thường đồng nghĩa với một tấm ảnh chụp micro mờ ảo rồi lặn mất tăm tới năm 2030.',
  },
  q_meme_sp_h1: {
    prompt: 'Vì sao các ngôi sao vẫn cầm ly cà phê đá đi dạo trước ống kính paparazzi ngay giữa bão tuyết mùa đông?',
    options: ['Gen miễn nhiễm lạnh giá', 'Ly đồ nóng làm trôi son môi', 'Họ ghét đồ uống ấm', 'Hợp đồng quảng cáo thương hiệu khéo léo'],
    funFact: 'Không có gì là ngẫu nhiên khi logo trên ly luôn xoay chuẩn góc 45 độ hướng thẳng về ống kính máy ảnh.',
  },
  q_meme_he_e1: {
    prompt: 'Thiên tài quân sự nào trong lịch sử từng bị đánh bại tơi tả bởi một đàn thỏ bông háu đói?',
    options: ['Julius Caesar', 'Napoleon Bonaparte', 'Alexander Đại Đế', 'Thành Cát Tư Hãn'],
    funFact: 'Thuộc hạ mua nhầm 3.000 con thỏ nuôi thay vì thỏ rừng, nên vừa mở lồng là cả đàn lao thẳng vào Napoleon đòi ăn.',
  },
  q_meme_he_m1: {
    prompt: 'Năm 1932, quân đội Úc từng thực sự phát động chiến dịch quân sự đối đầu loài chim không bay nào và chịu thua?',
    options: ['Chim cánh cụt', 'Đà điểu châu Phi', 'Đà điểu Emu', 'Hồng hạc'],
    funFact: 'Tiêu tốn 10.000 viên đạn nhưng đàn đà điểu Emu chạy nhanh tới mức vẫn giữ vững đai vô địch đến tận hôm nay.',
  },
  q_meme_he_h1: {
    prompt: 'Vì sao giới quý tộc Anh thời Victoria lại bỏ tiền thuê một quả dứa sống chỉ để ôm khư khư đi dự tiệc?',
    options: ['Đỉnh cao phô trương sự giàu có', 'Dự phòng làm salad trái cây khẩn cấp', 'Để xua đuổi ma cà rồng', 'Dùng làm bóng ném bowling'],
    funFact: 'Một quả dứa thời đó đắt tương đương khoảng 8.000 USD ngày nay—người ta nâng niu khoe khắp các bữa tiệc đến lúc hỏng mới thôi.',
  },
  q_meme_wi_e1: {
    prompt: 'Khi con mèo nhà bạn vừa nhìn thẳng vào mắt bạn vừa gạt rơi cốc nước đầy xuống sàn, lý do là gì?',
    options: ['Đang kiểm nghiệm định luật trọng trường', 'Dọn bàn giúp chủ nhân', 'Lỡ chân trượt nhẹ thôi', 'Đam mê sự hỗn loạn thuần khiết'],
    funFact: 'Khoa học xác nhận loài mèo hiểu rất rõ quan hệ nhân quả—chúng chỉ đơn giản là chọn sự hỗn loạn.',
  },
  q_meme_wi_m1: {
    prompt: 'Cá heo ngoài đại dương thường làm trò gì với cá nóc để giải trí?',
    options: ['Dạy cá nóc tập bơi', 'Chuyền nhau như bóng chuyền & phê nhẹ độc tố', 'Xây nhà san hô', 'Đem đổi lấy cua biển'],
    funFact: 'Cá heo ngậm nhẹ cho cá nóc tiết ra liều cực nhỏ độc tố gây lâng lâng rồi chuyền vòng quanh cho cả đàn.',
  },
  q_meme_wi_h1: {
    prompt: 'Chim cánh cụt Adélie trống tặng vật gì để cầu hôn chim mái, và những gã láu cá thường làm trò gì?',
    options: ['Tặng cá tươi; giả vờ đau tim', 'Tặng viên đá lạnh; sơn màu vàng', 'Tặng sỏi đẹp; lén ăn trộm sỏi tổ hàng xóm', 'Tặng lông vũ; đặt mua trực tuyến'],
    funFact: 'Chúng thực sự rình lúc hàng xóm vừa quay lưng là lao sang chôm ngay viên sỏi đẹp nhất đem về tổ mình!',
  },
};

export const localizeOpenVibeQuestion = (
  q: OpenVibeQuestion,
  lang: Language
): OpenVibeQuestion => {
  const regional = tryLocalizeRegionalOpenVibe(q, lang);
  if (regional) return regional;
  if (lang !== 'vi') return q;
  const vi = OPEN_VIBE_VI[q.id] ?? resolveVaultOpenVibeVi(q.id);
  if (!vi) return q;
  const localizedOpts = q.options.map((opt, idx) => {
    const viOpt = vi.options[idx];
    if (!viOpt) return opt;
    return {
      ...opt,
      text: viOpt.text,
      note: viOpt.note,
    };
  }) as [OpenVibeOption, OpenVibeOption, OpenVibeOption, OpenVibeOption];

  return {
    ...q,
    prompt: vi.prompt,
    options: localizedOpts,
  };
};

export const localizeTrueFalseQuestion = (
  q: TrueFalseQuestion,
  lang: Language
): TrueFalseQuestion => {
  const regional = tryLocalizeRegionalTf(q, lang);
  if (regional) return regional;
  if (lang !== 'vi') return q;
  const vi = TRUE_FALSE_VI[q.id] ?? resolveVaultTrueFalseVi(q.id);
  if (!vi) return q;
  return {
    ...q,
    statement: vi.statement,
    funFact: vi.funFact,
  };
};

export const localizeQuizQuestion = (q: QuizQuestion, lang: Language): QuizQuestion => {
  const regional = tryLocalizeRegionalFact(q, lang);
  if (regional) return regional;
  if (lang !== 'vi') return q;
  const vi = QUIZ_FACT_VI[q.id] ?? resolveVaultFactVi(q.id);
  if (!vi) return q;
  return {
    ...q,
    prompt: vi.prompt,
    options: vi.options,
    funFact: vi.funFact,
  };
};
