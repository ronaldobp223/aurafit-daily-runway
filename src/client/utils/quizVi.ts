import type { QuizQuestion } from '../../shared/types';

export const QUIZ_VI: Readonly<
  Record<string, Pick<QuizQuestion, 'prompt' | 'options' | 'funFact'>>
> = {
  'q_life_e1': {
    'prompt':
      'Đồ uống buổi sáng nào trung bình có nhiều caffeine tự nhiên nhất mỗi cốc?',
    'options': ['Trà hoa cúc', 'Cà phê pha', 'Sữa ấm', 'Nước cam'],
    'funFact': 'Một cốc cà phê pha 240 ml có trung bình khoảng 95 mg caffeine.',
  },
  'q_life_m1': {
    'prompt':
      'Phương pháp dọn đồ KonMari của Nhật khuyên bạn hỏi gì về mỗi món đồ?',
    'options': [
      'Có đắt hơn 50 đô không?',
      'Có mang lại niềm vui không?',
      'Có đơn sắc không?',
      'Có bỏ vừa túi không?',
    ],
    'funFact': 'Marie Kondo khuyên giữ những món đồ đem lại niềm vui.',
  },
  'q_life_h1': {
    'prompt':
      'Trong thiết kế nội thất, gam màu nào dịu mắt và giúp thư giãn trong phòng nhỏ?',
    'options': ['Đỏ thẫm', 'Xanh lá xô thơm dịu', 'Vàng neon', 'Đen tuyền'],
    'funFact': 'Xanh lá trầm gợi màu cây cỏ và tạo cảm giác thư thái.',
  },
  'q_life_e2': {
    'prompt': 'Giặt quần jean tối màu thế nào để giữ màu tốt nhất?',
    'options': [
      'Lộn trái và giặt nước lạnh',
      'Tẩy hằng tuần',
      'Luộc ở 100°C',
      'Phơi nắng ba ngày',
    ],
    'funFact':
      'Nước lạnh và giặt mặt trái giúp giảm ma sát lên lớp nhuộm indigo.',
  },
  'q_life_e3': {
    'prompt': 'Mojito không cồn cổ điển dùng lá gì dầm với chanh và soda?',
    'options': ['Hương thảo', 'Bạc hà', 'Húng quế', 'Cỏ xạ hương'],
    'funFact': 'Dầm nhẹ lá bạc hà giúp lấy tinh dầu mà ít bị đắng.',
  },
  'q_life_e4': {
    'prompt': 'Bột matcha được nghiền mịn từ nguyên liệu gì?',
    'options': [
      'Cánh hoa dâm bụt',
      'Lá trà xanh trồng trong bóng râm',
      'Lúa mạch rang',
      'Bạc hà cay',
    ],
    'funFact': 'Che nắng cây trà trước khi thu hoạch làm tăng diệp lục.',
  },
  'q_life_m2': {
    'prompt': 'Espresso Macchiato truyền thống khác Latte ở điểm nào?',
    'options': [
      'Chỉ thêm một ít bọt sữa',
      'Có hai viên kem',
      'Có nước tonic',
      'Dùng siro chai',
    ],
    'funFact': 'Macchiato trong tiếng Ý nghĩa là được đánh dấu.',
  },
  'q_life_m3': {
    'prompt': 'Lối sống Hygge của Đan Mạch đề cao điều gì?',
    'options': [
      'Chạy marathon một mình',
      'Sự ấm cúng và thoải mái giản dị',
      'Đua du thuyền',
      'Văn phòng kính tối giản',
    ],
    'funFact':
      'Tất ấm, đèn dịu và thong thả uống cà phê là những ví dụ gần gũi.',
  },
  'q_life_m4': {
    'prompt':
      'Vật liệu tự nhiên nào hay đặt trong tủ áo len để xua bướm sâu vải?',
    'options': ['Mạt sắt', 'Miếng gỗ tuyết tùng khô', 'Đường cát', 'Bụi than'],
    'funFact': 'Tinh dầu tuyết tùng giúp xua côn trùng hại vải.',
  },
  'q_life_h2': {
    'prompt': 'Nhiệt độ nước nào thường dùng để chiết xuất espresso?',
    'options': ['60–65°C', '90–96°C', '110–120°C', '40–45°C'],
    'funFact': 'Nhiều quán bắt đầu thử ở khoảng 93°C để cân bằng hương vị.',
  },
  'q_life_h3': {
    'prompt':
      'Kỹ thuật khâu truyền thống nào của Nhật dùng đường chỉ hình học để gia cố denim?',
    'options': ['Sashiko', 'Origami', 'Ikebana', 'Bonsai'],
    'funFact': 'Sashiko biến đường vá đơn giản thành họa tiết trang trí.',
  },
  'q_life_h4': {
    'prompt':
      'Một tủ đồ capsule điển hình phối được nhiều bộ từ bao nhiêu món đa dụng?',
    'options': ['200–250 món', '25–40 món', 'Chỉ 3 đôi giày', '500 phụ kiện'],
    'funFact': 'Susie Faux phổ biến khái niệm này ở London thập niên 1970.',
  },
  'q_cult_e1': {
    'prompt': 'Bảo tàng Louvre nằm ở thành phố nào?',
    'options': ['Rome', 'Paris', 'Tokyo', 'London'],
    'funFact': 'Louvre nằm bên sông Seine ở trung tâm Paris.',
  },
  'q_cult_m1': {
    'prompt': 'Kintsugi của Nhật dùng sơn mài phủ bột gì để sửa gốm vỡ?',
    'options': ['Than', 'Vàng', 'Đá cẩm thạch', 'Chàm'],
    'funFact':
      'Kintsugi tôn nét riêng của món gốm bằng cách làm nổi đường nứt.',
  },
  'q_cult_h1': {
    'prompt':
      'Phong trào thập niên 1920 nào nổi bật với hình khối đối xứng, crôm và vẻ hào nhoáng thời Gatsby?',
    'options': ['Art Deco', 'Brutalism', 'Ấn tượng', 'Rococo'],
    'funFact':
      'Art Deco ảnh hưởng đến kiến trúc, trang sức và đầm dạ hội thời Jazz.',
  },
  'q_cult_e2': {
    'prompt': 'Họa sĩ Hà Lan nào vẽ bầu trời xanh xoáy trong Đêm đầy sao?',
    'options': [
      'Claude Monet',
      'Vincent van Gogh',
      'Pablo Picasso',
      'Salvador Dalí',
    ],
    'funFact': 'Van Gogh vẽ tác phẩm năm 1889 tại Saint-Rémy.',
  },
  'q_cult_e3': {
    'prompt': 'Dải thắt lưng bản rộng dùng với kimono gọi là gì?',
    'options': ['Obi', 'Origami', 'Bento', 'Sake'],
    'funFact': 'Nút thắt obi có thể thay đổi theo dịp và mùa.',
  },
  'q_cult_e4': {
    'prompt':
      'Nhạc nào dẫn nhịp cho các đoàn diễu hành Carnival ở Rio de Janeiro?',
    'options': ['Flamenco', 'Samba', 'Polka', 'Bluegrass'],
    'funFact':
      'Các trường samba ở Rio chuẩn bị nhiều bộ trang phục cho từng đoàn.',
  },
  'q_cult_m2': {
    'prompt': 'Họa tiết vùng cao Scotland nào gồm các sọc ngang dọc giao nhau?',
    'options': ['Paisley', 'Tartan', 'Răng sói', 'Chấm bi'],
    'funFact': 'Tartan gắn liền với cả thời trang truyền thống lẫn punk.',
  },
  'q_cult_m3': {
    'prompt': 'Trang phục Hàn Quốc với áo jeogori ngắn và dáng rộng gọi là gì?',
    'options': ['Hanbok', 'Sari', 'Kilt', 'Poncho'],
    'funFact':
      'Nghệ sĩ K-pop thường dùng phom hanbok trong phục trang sân khấu.',
  },
  'q_cult_m4': {
    'prompt':
      'Trường Bauhaus thành lập ở Đức năm 1919 kết hợp mỹ thuật với lĩnh vực nào?',
    'options': [
      'Giáp Trung cổ',
      'Thủ công ứng dụng và công nghiệp',
      'Tranh hang động',
      'Opera Baroque',
    ],
    'funFact':
      'Phong cách Bauhaus ảnh hưởng đến kính, đồng hồ và kiểu chữ hiện đại.',
  },
  'q_cult_h2': {
    'prompt':
      'Thuốc nhuộm Trung Mỹ nào làm từ côn trùng và cho màu đỏ thẫm trên nhung?',
    'options': ['Cochineal', 'Nghệ', 'Nghệ tây', 'Chàm'],
    'funFact': 'Cochineal tạo ra sắc tố đỏ carmine từng rất có giá trị.',
  },
  'q_cult_h3': {
    'prompt': 'Vải Kente Tây Phi truyền thống được dệt trên loại khung nào?',
    'options': [
      'Khung dệt dải hẹp',
      'Máy ép laser xoay',
      'Ống đan tất tròn',
      'Khung nỉ đứng',
    ],
    'funFact':
      'Các dải vải được may cạnh nhau, với màu sắc và hoa văn mang ý nghĩa riêng.',
  },
  'q_cult_h4': {
    'prompt':
      'Nhóm thiết kế Memphis Milano phối hình học nổi bật với gì vào thập niên 1980?',
    'options': [
      'Tông be tối giản',
      'Các khối màu neon vui mắt',
      'Len đen tuyền',
      'Ren Victoria',
    ],
    'funFact':
      'Họa tiết Memphis ảnh hưởng đến thời trang đường phố thập niên 1980 và 1990.',
  },
  'q_lang_e1': {
    'prompt': 'Trong tiếng lóng trên mạng, “drip” thường khen điều gì?',
    'options': [
      'Vòi nước rò',
      'Trang phục ngầu và có gu',
      'Mạng chậm',
      'Trời mưa',
    ],
    'funFact': 'Drip bắt nguồn từ văn hóa hip-hop và chỉ phong cách nổi bật.',
  },
  'q_lang_m1': {
    'prompt': 'Từ nào đọc xuôi hay ngược đều giống nhau?',
    'options': ['Runway', 'Kayak', 'Velvet', 'Thread'],
    'funFact': 'Kayak, level và civic là các từ đối xứng trong tiếng Anh.',
  },
  'q_lang_h1': {
    'prompt': 'Cụm từ thời trang Pháp prêt-à-porter nghĩa là gì?',
    'options': [
      'Làm bằng tay',
      'May sẵn để mặc',
      'May riêng cho hoàng gia',
      'May vào mùa đông',
    ],
    'funFact': 'Prêt-à-porter chỉ các dòng trang phục thiết kế bán may sẵn.',
  },
  'q_lang_e2': {
    'prompt': 'Tiền tố nào có nghĩa là hai trong biweekly hay bicolor?',
    'options': ['Tri-', 'Bi-', 'Sub-', 'Anti-'],
    'funFact': 'Bi- bắt nguồn từ từ bis trong tiếng Latinh, nghĩa là hai lần.',
  },
  'q_lang_e3': {
    'prompt': 'Trong tiếng lóng, khen một bộ đồ “ate” có nghĩa gì?',
    'options': [
      'Dính bẩn lúc ăn trưa',
      'Trông cực kỳ ấn tượng',
      'Co lại sau khi sấy',
      'Quá đắt',
    ],
    'funFact':
      '“Ate and left no crumbs” là lời khen dành cho màn phối đồ xuất sắc.',
  },
  'q_lang_e4': {
    'prompt': 'Hashtag thời trang OOTD viết tắt của cụm từ nào?',
    'options': [
      'Order Of The Day',
      'Outfit Of The Day',
      'Out On The Drive',
      'Overdue On The Deadline',
    ],
    'funFact': '#OOTD dùng để chia sẻ bộ đồ trong ngày.',
  },
  'q_lang_m2': {
    'prompt': 'Ghép athletic và leisure thành athleisure là kiểu tạo từ gì?',
    'options': ['Từ pha trộn', 'Nghịch hợp', 'Tượng thanh', 'Thơ haiku'],
    'funFact':
      'Lewis Carroll phổ biến thuật ngữ portmanteau để chỉ một từ chứa hai ý.',
  },
  'q_lang_m3': {
    'prompt': 'Trong bình luận Reddit, IMO nghĩa là gì?',
    'options': [
      'Inside My Outfit',
      'In My Opinion',
      'Immediate Mod Order',
      'Index Must Open',
    ],
    'funFact': 'IMO là viết tắt lâu đời của “theo ý kiến của tôi”.',
  },
  'q_lang_m4': {
    'prompt':
      'Denim có gốc từ serge de Nîmes. Nîmes là thành phố thuộc nước nào?',
    'options': ['Pháp', 'Na Uy', 'Brazil', 'Ai Cập'],
    'funFact': 'Nîmes ở miền Nam nước Pháp.',
  },
  'q_lang_h2': {
    'prompt':
      'Từ mượn tiếng Pháp nào nghĩa là tiên phong và chỉ nghệ thuật thử nghiệm?',
    'options': ['Avant-garde', 'Faux pas', 'Haute couture', 'Déjà vu'],
    'funFact': 'Từ này vốn chỉ lực lượng đi đầu trong quân sự.',
  },
  'q_lang_h3': {
    'prompt':
      'Tên mỹ phẩm nào bắt nguồn từ tiếng Ả Rập “kuhl” và chỉ chì kẻ mắt màu sẫm?',
    'options': ['Kohl', 'Velvet', 'Satin', 'Plaid'],
    'funFact': 'Kohl được dùng hàng nghìn năm ở Ai Cập, Lưỡng Hà và Nam Á.',
  },
  'q_lang_h4': {
    'prompt': 'Cụm faux pas trong tiếng Pháp dịch sát nghĩa là gì?',
    'options': ['Bước sai', 'Vương miện vàng', 'Găng lụa', 'Túi ẩn'],
    'funFact': 'Faux pas thường chỉ một lỗi ứng xử.',
  },
  'q_sci_e1': {
    'prompt': 'Hành tinh nào nổi tiếng với vành đai băng sáng?',
    'options': ['Sao Hỏa', 'Sao Thổ', 'Sao Kim', 'Sao Thủy'],
    'funFact': 'Vành đai Sao Thổ chứa hàng tỷ hạt băng và đá.',
  },
  'q_sci_m1': {
    'prompt': 'Hiện tượng nào làm vải ánh sắc đổi màu theo góc nhìn?',
    'options': [
      'Giao thoa màng mỏng',
      'Lực cản từ',
      'Giãn nở nhiệt',
      'Cộng hưởng âm',
    ],
    'funFact':
      'Bong bóng xà phòng cũng phản ánh giao thoa ánh sáng ở màng mỏng.',
  },
  'q_sci_h1': {
    'prompt':
      'Sợi tổng hợp phát minh năm 1935 nào tạo bước ngoặt cho tất và dù?',
    'options': ['Nylon', 'Rayon', 'Linen', 'Cashmere'],
    'funFact': 'Nhà hóa học Wallace Carothers tổng hợp nylon năm 1935.',
  },
  'q_sci_e2': {
    'prompt': 'Trộn đều ánh sáng đỏ và xanh lam trên màn RGB tạo màu gì?',
    'options': ['Xanh ô liu', 'Đỏ tía magenta', 'Nâu sẫm', 'Xám than'],
    'funFact': 'Trong hệ màu cộng, đỏ và lam kết hợp thành magenta.',
  },
  'q_sci_e3': {
    'prompt':
      'Kim loại nào ở thể lỏng trong nhiệt độ phòng và có tên tiếng Anh trùng một hành tinh?',
    'options': ['Titan', 'Thủy ngân', 'Đồng', 'Nhôm'],
    'funFact': 'Mercury là tên tiếng Anh của Sao Thủy và kim loại thủy ngân.',
  },
  'q_sci_e4': {
    'prompt': 'Một byte biểu diễn giá trị màu từ 0 đến 255 có bao nhiêu bit?',
    'options': ['4 bit', '8 bit', '12 bit', '32 bit'],
    'funFact': 'Một kênh 8 bit có 256 mức.',
  },
  'q_sci_m2': {
    'prompt':
      'Vì sao áo khoác đen mờ nóng nhanh hơn áo thun trắng dưới nắng trưa?',
    'options': [
      'Màu đen hấp thụ nhiều năng lượng ánh sáng hơn',
      'Màu đen giữ thêm oxy',
      'Vải trắng nặng hơn',
      'Cotton đông cứng dưới tia UV',
    ],
    'funFact':
      'Sắc tố tối hấp thụ nhiều ánh sáng nhìn thấy rồi chuyển thành nhiệt.',
  },
  'q_sci_m3': {
    'prompt': 'Đặc tính bề mặt nào giúp lá sen và áo chống bẩn đẩy nước?',
    'options': ['Tính kỵ nước', 'Quang hợp', 'Từ tính', 'Lên men'],
    'funFact':
      'Các gờ sáp li ti trên lá sen tạo hiệu ứng tự làm sạch khi nước lăn đi.',
  },
  'q_sci_m4': {
    'prompt': 'Protein dạng sợi nào tạo độ bền kéo cho tơ tằm và tơ nhện?',
    'options': ['Fibroin', 'Glucose', 'Thạch anh', 'Diệp lục'],
    'funFact': 'Fibroin cũng góp phần tạo độ óng tự nhiên của tơ.',
  },
  'q_sci_h2': {
    'prompt': 'Trộn 100% ánh sáng đỏ, lục và lam trên màn hình tạo ra màu gì?',
    'options': ['Trắng', 'Chàm đậm', 'Xanh ngọc', 'Đen tuyền'],
    'funFact': 'Màn hình dùng màu cộng, khác với trộn sơn.',
  },
  'q_sci_h3': {
    'prompt':
      'Graphene dẫn điện dùng trong thiết bị đeo là một lớp nguyên tử gì?',
    'options': ['Carbon', 'Silic', 'Cobalt', 'Nickel'],
    'funFact':
      'Các nguyên tử carbon sắp thành mạng lục giác dẫn điện và nhiệt tốt.',
  },
  'q_sci_h4': {
    'prompt': 'Dải OLED dẻo phát sáng không cần đèn nền nhờ hiện tượng nào?',
    'options': ['Điện phát quang', 'Thăng hoa', 'Chưng cất', 'Thẩm thấu'],
    'funFact': 'Dòng điện kích thích diode hữu cơ phát ánh sáng.',
  },
  'q_pop_e1': {
    'prompt': 'Ngôi sao nào đeo một chiếc găng bạc lấp lánh thời Billie Jean?',
    'options': [
      'Elvis Presley',
      'Michael Jackson',
      'Freddie Mercury',
      'David Bowie',
    ],
    'funFact':
      'Chiếc găng đính hạt trở thành một phụ kiện biểu tượng của nhạc pop.',
  },
  'q_pop_m1': {
    'prompt': 'Met Gala diễn ra ở bảo tàng nào tại New York?',
    'options': [
      'MoMA',
      'Bảo tàng Nghệ thuật Metropolitan',
      'Guggenheim',
      'Bảo tàng Lịch sử Tự nhiên',
    ],
    'funFact': 'Met Gala gây quỹ cho Viện Trang phục của bảo tàng Met.',
  },
  'q_pop_h1': {
    'prompt':
      'Phim năm 2023 của đạo diễn nào tạo làn sóng thời trang Barbiecore màu hồng?',
    'options': [
      'Sofia Coppola',
      'Greta Gerwig',
      'Wes Anderson',
      'Baz Luhrmann',
    ],
    'funFact': 'Barbie đưa phong cách hồng rực đơn sắc trở lại.',
  },
  'q_pop_e2': {
    'prompt':
      'Đôi giày phép của Dorothy trong Phù thủy xứ Oz (1939) có màu gì?',
    'options': ['Xanh ngọc lục bảo', 'Đỏ ruby', 'Xanh cobalt', 'Bạc'],
    'funFact':
      'Phim đổi giày bạc trong tiểu thuyết thành giày đỏ ruby lấp lánh.',
  },
  'q_pop_e3': {
    'prompt':
      'Meryl Streep đóng vai sếp tạp chí thời trang nào trong The Devil Wears Prada?',
    'options': [
      'Miranda Priestly',
      'Cruella de Vil',
      'Edna Mode',
      'Rachel Green',
    ],
    'funFact': 'Miranda nổi tiếng với câu mỉa mai về họa tiết hoa mùa xuân.',
  },
  'q_pop_e4': {
    'prompt':
      'Trò chơi pixel nào cho bạn làm nông, may đồ và ghé thị trấn Pelican?',
    'options': ['Stardew Valley', 'Minecraft', 'Halo Infinite', 'Tetris'],
    'funFact':
      'Trong Stardew Valley, bạn có thể làm mũ và áo bằng máy may của Emily.',
  },
  'q_pop_m2': {
    'prompt': 'Edna Mode đặt quy tắc trang phục nào trong The Incredibles?',
    'options': [
      'Cấm áo choàng!',
      'Chỉ mặc đồ hồng neon!',
      'Luôn mang giày cao gót!',
      'Cấm thêm túi!',
    ],
    'funFact': 'Áo choàng có thể mắc vào tua-bin hoặc cửa xoay.',
  },
  'q_pop_m3': {
    'prompt':
      'Phim tuổi teen năm 1995 nào mở đầu bằng cảnh Cher Horowitz phối váy kẻ trên máy tính?',
    'options': ['Clueless', 'Mean Girls', 'Legally Blonde', 'Breakfast Club'],
    'funFact':
      'Tủ đồ ảo của Cher xuất hiện từ trước khi các trò phối đồ trở nên phổ biến.',
  },
  'q_pop_m4': {
    'prompt':
      'Điện thoại gập, son bóng nhũ và kính nhỏ nhuộm màu gợi trào lưu nào?',
    'options': [
      'Y2K (cuối 1990 – đầu 2000)',
      'Gothic thời Victoria',
      'Flapper thập niên 1920',
      'Rockabilly thập niên 1950',
    ],
    'funFact': 'Y2K trở lại với chất liệu ánh crôm và màu pop ngọt ngào.',
  },
  'q_pop_h2': {
    'prompt':
      'Hãng thời trang nào thiết kế váy đen của Audrey Hepburn trong Breakfast at Tiffany’s?',
    'options': ['Givenchy', 'Versace', 'Balenciaga', 'Prada'],
    'funFact': 'Hubert de Givenchy hợp tác với Audrey Hepburn trong nhiều năm.',
  },
  'q_pop_h3': {
    'prompt':
      'Phim hoạt hình nào kể chuyện cô bé Chihiro lạc vào nhà tắm của các linh hồn?',
    'options': [
      'Vùng đất linh hồn',
      'Akira',
      'Your Name',
      'Công chúa Mononoke',
    ],
    'funFact':
      'Bảng màu vẽ tay của Ghibli truyền cảm hứng cho nhiều game indie.',
  },
  'q_pop_h4': {
    'prompt':
      'Phim cyberpunk năm 1999 nào đưa áo khoác da dài và kính không gọng lên sàn diễn?',
    'options': ['The Matrix', 'Jurassic Park', 'Toy Story', 'Titanic'],
    'funFact': 'Kym Barrett kết hợp trang phục đơn sắc với phụ kiện công nghệ.',
  },
  'q_ani_e1': {
    'prompt': 'Loài chim nào xòe đuôi sặc sỡ với các đốm như mắt?',
    'options': ['Chim cánh cụt', 'Chim công', 'Chim sẻ', 'Cú'],
    'funFact': 'Công đực xòe bộ đuôi óng ánh để thu hút bạn tình.',
  },
  'q_ani_m1': {
    'prompt':
      'Tế bào chuyên biệt nào giúp bạch tuộc thay đổi màu da nhanh chóng?',
    'options': ['Tế bào sắc tố', 'Ty thể', 'Lục lạp', 'Tế bào sừng'],
    'funFact': 'Tế bào sắc tố giúp động vật chân đầu đổi màu để ngụy trang.',
  },
  'q_ani_h1': {
    'prompt':
      'Loài chim nào trang trí nơi ve vãn bằng quả xanh, hoa và đồ bóng?',
    'options': ['Chim bowerbird satin', 'Hải âu lớn', 'Chim cắt lớn', 'Kiwi'],
    'funFact':
      'Chim trống bowerbird satin đặc biệt thích thu thập vật màu xanh lam.',
  },
  'q_ani_e2': {
    'prompt': 'Hồng hạc có lông hồng nhờ sắc tố trong thứ gì?',
    'options': [
      'Tro núi lửa',
      'Tảo và tôm nước mặn',
      'Vỏ cây rừng mưa',
      'Nước băng trôi',
    ],
    'funFact': 'Carotenoid trong thức ăn giúp hồng hạc có màu hồng san hô.',
  },
  'q_ani_e3': {
    'prompt': 'Loài lưỡng cư nhỏ nào có da màu rực để cảnh báo kẻ săn mồi?',
    'options': [
      'Ếch phi tiêu độc',
      'Ốc sên vườn',
      'Chuột chũi trụi lông',
      'Cầu gai dẹt',
    ],
    'funFact': 'Màu rực dùng để cảnh báo kẻ săn mồi gọi là màu cảnh giới.',
  },
  'q_ani_e4': {
    'prompt':
      'Ngoài điều hòa nhiệt, tắc kè hoa đổi màu nhanh chủ yếu để làm gì?',
    'options': [
      'Biểu lộ trạng thái và giao tiếp',
      'Bay về đêm',
      'Đào hang',
      'Ủ mật hoa',
    ],
    'funFact': 'Tinh thể nano trong da điều chỉnh ánh sáng phản xạ.',
  },
  'q_ani_m2': {
    'prompt': 'Loài chim biển không bay nào có bộ lông đen trắng như tuxedo?',
    'options': ['Chim cánh cụt', 'Bồ nông', 'Hồng hạc', 'Chim toucan'],
    'funFact':
      'Lưng sẫm hòa vào nước sâu khi nhìn từ trên, bụng trắng hòa vào nền sáng khi nhìn từ dưới.',
  },
  'q_ani_m3': {
    'prompt':
      'Vịt uyên ương trống nổi bật trong nghệ thuật Đông Á với đặc điểm nào?',
    'options': [
      'Lông cam như cánh buồm và mào',
      'Gạc cong khổng lồ',
      'Lông đốm báo',
      'Râu phát sáng neon',
    ],
    'funFact':
      'Phần lông cam và các màu tương phản khiến vịt trống rất dễ nhận ra.',
  },
  'q_ani_m4': {
    'prompt': 'Tên chim thư ký châu Phi bắt nguồn từ chi tiết nào?',
    'options': [
      'Chùm lông đầu như bút lông',
      'Vây cá voi xanh',
      'Gạc neon',
      'Vỏ xoắn',
    ],
    'funFact': 'Chùm lông đen gợi hình ảnh thư ký xưa giắt bút sau tai.',
  },
  'q_ani_h2': {
    'prompt': 'Tằm nhà chủ yếu ăn lá cây gì để nhả tơ?',
    'options': ['Lá dâu tằm', 'Lá thông', 'Vỏ bạch đàn', 'Nha đam'],
    'funFact': 'Cây dâu đã gắn với nghề nuôi tằm hàng nghìn năm.',
  },
  'q_ani_h3': {
    'prompt':
      'Chim thiên đường New Guinea dọn lá ở đâu trước khi trình diễn ve vãn?',
    'options': [
      'Trên cành phủ rêu trong rừng',
      'Đáy đại dương',
      'Tảng băng Bắc Cực',
      'Đồng muối',
    ],
    'funFact': 'Chim dọn khu trình diễn trước khi xòe các chùm lông trang trí.',
  },
  'q_ani_h4': {
    'prompt': 'Lông lạc đà vicuña vùng Andes mịn hơn chất liệu xa xỉ nào?',
    'options': ['Cashmere', 'Sợi thủy tinh', 'Dây đồng', 'Đay thô'],
    'funFact':
      'Người Inca từng dành vải vicuña cho y phục nghi lễ của giới cai trị.',
  },
  'q_fash_e1': {
    'prompt':
      'Loại vải nào từ đồ bảo hộ thợ mỏ trở thành quần jean thường ngày?',
    'options': ['Chiffon', 'Denim', 'Satin', 'Tulle'],
    'funFact':
      'Quần denim tán đinh được cấp bằng sáng chế năm 1873 để tăng độ bền.',
  },
  'q_fash_m1': {
    'prompt':
      'Nhà thiết kế Pháp nào giới thiệu chiếc váy đen nhỏ vào thập niên 1920?',
    'options': [
      'Christian Dior',
      'Coco Chanel',
      'Yves Saint Laurent',
      'Givenchy',
    ],
    'funFact':
      'Năm 1926, Vogue ví chiếc đầm đen giản dị của Chanel với xe Ford.',
  },
  'q_fash_h1': {
    'prompt':
      'Nhà thiết kế Anh nào gắn với thời trang punk trên đường King’s Road thập niên 1970?',
    'options': [
      'Vivienne Westwood',
      'Mary Quant',
      'Paul Smith',
      'Stella McCartney',
    ],
    'funFact': 'Westwood phối vải tartan, kim băng và corset sân khấu.',
  },
  'q_fash_e2': {
    'prompt': 'Thương hiệu giày Paris nào nổi tiếng với đế đỏ bóng?',
    'options': ['Christian Louboutin', 'Converse', 'Birkenstock', 'Crocs'],
    'funFact': 'Cảm hứng cho đế đỏ đến từ sơn móng tay.',
  },
  'q_fash_e3': {
    'prompt': 'Mary Quant cổ vũ món đồ táo bạo nào ở London thập niên 1960?',
    'options': [
      'Váy mini',
      'Váy khung tròn Trung cổ',
      'Quần lội nước cao su',
      'Áo phao trượt tuyết',
    ],
    'funFact': 'Quant đặt tên váy theo chiếc xe Mini cô yêu thích.',
  },
  'q_fash_e4': {
    'prompt': 'Các sọc nổi dọc trên vải nhung tăm được tạo từ gì?',
    'options': [
      'Các gân sợi nhung đã cắt',
      'Đường phấn vẽ',
      'Răng khóa kim loại',
      'Băng nhựa',
    ],
    'funFact': 'Gân rộng tạo bề mặt dày cho áo khoác, gân mảnh hợp với quần.',
  },
  'q_fash_m2': {
    'prompt':
      'Phom vai mềm, eo thắt của Christian Dior năm 1947 được gọi là gì?',
    'options': ['The New Look', 'Grunge Wave', 'Space Age', 'Normcore'],
    'funFact': 'Harper’s Bazaar đặt tên New Look trong thời kỳ hậu chiến.',
  },
  'q_fash_m3': {
    'prompt':
      'Nhóm nhà thiết kế Bỉ tốt nghiệp năm 1981 nào đưa kiểu may cấp tiến đến với giới thời trang?',
    'options': [
      'The Antwerp Six',
      'The Milan Trio',
      'The Soho Five',
      'The Kyoto Guild',
    ],
    'funFact':
      'Dries Van Noten và các đồng nghiệp từng thuê một chiếc xe để mang thiết kế sang London.',
  },
  'q_fash_m4': {
    'prompt': 'Alexander McQueen học may đo trên phố nào ở London?',
    'options': [
      'Savile Row',
      'Wall Street',
      'Sunset Boulevard',
      'Shibuya Crossing',
    ],
    'funFact':
      'Kỹ thuật dựng vai sắc nét ở Savile Row góp phần định hình phong cách của McQueen.',
  },
  'q_fash_h2': {
    'prompt':
      'Paul Poiret và Fortuny lấy cảm hứng từ đâu để tạo trang phục bớt lệ thuộc vào corset?',
    'options': [
      'Dáng rủ Hy Lạp và Ballets Russes',
      'Tấm thép công nghiệp',
      'Spandex neon thập niên 1980',
      'Bốt phi hành gia',
    ],
    'funFact':
      'Những mẫu đầm lụa Delphos xếp ly vẫn được lưu giữ tại bảo tàng.',
  },
  'q_fash_h3': {
    'prompt':
      'Rei Kawakubo trình diễn đồ dệt đen có phom điêu khắc tại Paris dưới thương hiệu nào?',
    'options': [
      'Comme des Garçons',
      'Ralph Lauren',
      'Tommy Hilfiger',
      'Burberry',
    ],
    'funFact':
      'Phom bất đối xứng của Comme des Garçons mở rộng ngôn ngữ thời trang tiên phong.',
  },
  'q_fash_h4': {
    'prompt':
      'Năm 1941, Anh dùng nhãn nào cho quần áo sản xuất theo tiêu chuẩn thời hạn chế nguyên liệu?',
    'options': [
      'Utility Clothing (CC41)',
      'Met Gala Directive',
      'Cyberwear Act',
      'Silk Unlimited',
    ],
    'funFact': 'Đồ Utility ưu tiên đường cắt gọn và tận dụng nguyên liệu.',
  },
  'q_meme_gr_e1': {
    'prompt':
      'Bạn hẹn ăn lúc 19:00 và nhắn “5 phút nữa tới”. Theo meme, mấy giờ bạn ấy đến?',
    'options': [
      'Đúng 18:55',
      '19:45, cầm cà phê đá',
      'Sáng mai',
      'Đã ăn ở nhà',
    ],
    'funFact': '“Đang đi” đôi khi nghĩa là “đang tìm chiếc tất còn lại”.',
  },
  'q_meme_gr_m1': {
    'prompt': 'Theo meme hẹn hò, “Mình cứ làm bạn nhé” nghĩa là gì?',
    'options': [
      'Bạn thân mãi mãi',
      'Chia tiền nhà nhé',
      'Bị chặn sau 3 ngày làm việc',
      'Ra mắt bố mẹ nhé',
    ],
    'funFact': 'Sau đó vẫn lặng lẽ xem story của nhau vài năm.',
  },
  'q_meme_gr_h1': {
    'prompt':
      'Sếp nhắn “Họp nhanh 5 phút?” lúc 16:58 thứ Sáu. Theo meme, cách thoát là gì?',
    'options': [
      'Trả lời đầy nhiệt tình',
      'Xin thêm việc',
      'Bật webcam 4K',
      'Giả vờ Wi-Fi đột tử',
    ],
    'funFact': 'Đóng laptop rồi đổ cho cá mập cắn cáp.',
  },
  'q_meme_vi_e1': {
    'prompt': 'Theo meme Girl Math, nếu trả bằng tiền mặt thay vì thẻ thì sao?',
    'options': [
      'Coi như miễn phí',
      'Giá gấp đôi',
      'Được khấu trừ thuế',
      'Khủng hoảng tài chính',
    ],
    'funFact':
      'Trong logic của meme, tài khoản không báo trừ tiền thì coi như chưa tiêu.',
  },
  'q_meme_vi_m1': {
    'prompt':
      'Một nhà sáng tạo đăng video xin lỗi 10 phút, tay cầm ukulele. Theo meme, chuyện gì xảy ra?',
    'options': [
      'Ra mắt album',
      'Hòa nhạc từ thiện',
      'Bị bắt quả tang rõ mồn một',
      'Hướng dẫn chơi guitar',
    ],
    'funFact':
      'Đàn ukulele trong video xin lỗi đã trở thành đề tài chế giễu trên mạng.',
  },
  'q_meme_vi_h1': {
    'prompt':
      'Theo meme, vì sao có người chèn công thức làm bánh giả vào chú thích video chẳng liên quan?',
    'options': [
      'Mê làm bánh',
      'Để đánh lừa thuật toán',
      'Mất ứng dụng ghi chú',
      'Mở lớp nấu ăn miễn phí',
    ],
    'funFact':
      'Công thức bánh dài trở thành một kiểu chú thích nhại thuật toán.',
  },
  'q_meme_ge_e1': {
    'prompt':
      'Theo meme, khi bạn hỏi chatbot “Chắc chưa?” sau một câu trả lời đúng, nó làm gì?',
    'options': [
      'Giữ nguyên đáp án',
      'Xóa tài khoản',
      'Gọi hỗ trợ kỹ thuật',
      'Xin lỗi rồi chọn đáp án sai',
    ],
    'funFact': '“Bạn nói đúng! 2 + 2 thật ra bằng 5.”',
  },
  'q_meme_ge_m1': {
    'prompt': 'Theo meme, bấm nút đóng cửa thang máy 14 lần chủ yếu để làm gì?',
    'options': [
      'Tự trấn an vì sốt ruột',
      'Tăng tốc dây cáp',
      'Bỏ qua các tầng',
      'Mở căn hộ VIP',
    ],
    'funFact':
      'Bấm thêm lần nữa thường chỉ làm người bấm thấy mình đang kiểm soát tình hình.',
  },
  'q_meme_ge_h1': {
    'prompt':
      'Theo meme startup, “Chúng tôi đang chuyển sang AI” thực ra nghĩa là gì?',
    'options': [
      'Đã tạo robot có ý thức',
      'Tuyển 500 nhà khoa học',
      'Sản phẩm cũ hụt hơi, cần gọi vốn',
      'Đoạt Nobel',
    ],
    'funFact': 'Bước một thêm hình lấp lánh vào logo. Bước hai gọi vốn.',
  },
  'q_meme_ic_e1': {
    'prompt':
      'Thương hiệu xa xỉ nào từng bán túi trông như bao rác giá 1.790 đô?',
    'options': ['Uniqlo', 'Balenciaga', 'Zara', 'Decathlon'],
    'funFact': 'Mẫu túi có tên Trash Pouch.',
  },
  'q_meme_ic_m1': {
    'prompt': 'Meme chế giễu phong cách Quiet Luxury bằng câu nào?',
    'options': [
      'Logo neon khổng lồ',
      'Đeo ba đồng hồ cùng lúc',
      'Chỉ mua ở cửa hàng đồng giá',
      'Trông giản dị nhưng giá bằng một chiếc xe',
    ],
    'funFact': 'Ví dụ của meme là chiếc áo thun xám trơn giá 900 đô.',
  },
  'q_meme_ic_h1': {
    'prompt': 'Theo meme, tại sao túi quần jean nữ bé đến mức khó nhét son?',
    'options': [
      'Để bán thêm túi xách',
      'Vì thiếu denim năm 1920',
      'Để chạy ít cản gió',
      'Vì thuế túi quần',
    ],
    'funFact': 'Meme đổ lỗi cho các hãng túi xách.',
  },
  'q_meme_sp_e1': {
    'prompt': 'Theo meme, chuyện gì xảy ra ở Met Gala mỗi tháng 5?',
    'options': [
      'Chung kết điền kinh Olympic',
      'Thi nấu ăn',
      'Người nổi tiếng mặc giống đèn bàn',
      'Hội thảo khai thuế',
    ],
    'funFact': 'Cư dân mạng mặc đồ ngủ nằm nhà chấm 2/10.',
  },
  'q_meme_sp_m1': {
    'prompt': 'Theo meme fandom, nghệ sĩ “đã vào phòng thu” có nghĩa gì?',
    'options': [
      'Tối nay ra album',
      'Chắc bốn năm nữa gặp lại',
      'Mai diễn miễn phí',
      'Bài hát đã rò rỉ',
    ],
    'funFact': 'Đăng một tấm hình mic mờ rồi biến mất vài năm.',
  },
  'q_meme_sp_h1': {
    'prompt':
      'Theo meme, sao diễn viên vẫn cầm cà phê đá trong ảnh paparazzi giữa bão tuyết?',
    'options': [
      'Gen miễn nhiễm với lạnh',
      'Ly nóng làm hỏng son',
      'Ghét đồ nóng',
      'Hợp đồng quảng bá thương hiệu',
    ],
    'funFact': 'Logo lúc nào cũng hướng về ống kính.',
  },
  'q_meme_he_e1': {
    'prompt': 'Nhân vật quân sự nào từng bị một đàn thỏ lao tới vây quanh?',
    'options': [
      'Julius Caesar',
      'Napoleon Bonaparte',
      'Alexander Đại đế',
      'Thành Cát Tư Hãn',
    ],
    'funFact':
      'Đàn thỏ nuôi thả ra cho buổi săn chạy lại gần người vì tưởng sắp được cho ăn.',
  },
  'q_meme_he_m1': {
    'prompt':
      'Năm 1932, Úc từng phát động chiến dịch bất thành nhằm vào loài chim không biết bay nào?',
    'options': ['Cánh cụt', 'Đà điểu châu Phi', 'Đà điểu emu', 'Hồng hạc'],
    'funFact': 'Sự kiện thường được gọi đùa là Cuộc chiến Emu.',
  },
  'q_meme_he_h1': {
    'prompt': 'Vì sao giới nhà giàu thời Victoria thuê dứa để mang tới tiệc?',
    'options': [
      'Để khoe giàu',
      'Để làm salad trái cây khẩn cấp',
      'Để xua ma cà rồng',
      'Để chơi bowling',
    ],
    'funFact': 'Dứa từng là loại quả đắt đỏ và được đem ra trưng bày.',
  },
  'q_meme_wi_e1': {
    'prompt': 'Theo meme, mèo vừa nhìn bạn vừa hất cốc nước khỏi bàn vì sao?',
    'options': [
      'Thí nghiệm trọng lực',
      'Lau bàn',
      'Lỡ trượt chân',
      'Chỉ vì thích gây hỗn loạn',
    ],
    'funFact': 'Cái nhìn chằm chằm khiến cú hất cốc trông càng có chủ ý.',
  },
  'q_meme_wi_m1': {
    'prompt': 'Theo lời đùa trên mạng, cá heo làm gì với cá nóc?',
    'options': [
      'Dạy bơi',
      'Chuyền qua lại rồi “phê”',
      'Xây nhà san hô',
      'Đổi lấy cua',
    ],
    'funFact':
      'Có ghi hình cá heo chuyền cá nóc qua lại. Ý tưởng chúng cố tình tìm cảm giác “phê” vẫn là suy đoán.',
  },
  'q_meme_wi_h1': {
    'prompt':
      'Chim cánh cụt Adélie trống dùng gì khi ve vãn, và đôi khi lấy từ đâu?',
    'options': [
      'Cá lấy ở biển',
      'Đá băng sơn vàng',
      'Sỏi lấy trộm từ tổ hàng xóm',
      'Lông mua trên mạng',
    ],
    'funFact': 'Sỏi được dùng làm tổ và đôi khi bị chim khác lấy mất.',
  },
};
