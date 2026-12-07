import { STYLE_LABELS, getFashionItem } from './fashionCatalog.ts';
import { ELEMENT_META } from './gameEngine.ts';
import { DIFFICULTY_META, QUIZ_TOPIC_META } from './quizBank.ts';
import type {
  AuraBuffId,
  DailyMemo,
  FashionItem,
  GarmentElement,
  JudgeId,
  JudgeProfile,
  Language,
  QuizDifficulty,
  QuizTallyStep,
  QuizTopic,
  StreetNpc,
  StyleTag,
} from './types.ts';

export const STYLE_LABELS_VI: Record<
  StyleTag,
  { name: string; shortName: string; setBonusName: string }
> = {
  daily: { name: 'Thường ngày / Casual', shortName: 'Thường ngày', setBonusName: 'Nhịp Sống Tự Nhiên' },
  vintage: { name: 'Cổ điển / Retro', shortName: 'Cổ điển', setBonusName: 'Hoài Niệm Vàng Son' },
  hiphop: { name: 'Hiphop / Đường phố', shortName: 'Hiphop', setBonusName: 'Nhịp Đập Đường Phố' },
  elegant: { name: 'Thanh lịch / Sang trọng', shortName: 'Thanh lịch', setBonusName: 'Hào Quang Thảm Đỏ' },
  avant_garde: { name: 'Phá cách / Độc lạ', shortName: 'Phá cách', setBonusName: 'Đế Vương Kỳ Dị' },
  cyber: { name: 'Cyber / Công nghệ', shortName: 'Cyber', setBonusName: 'Mạch Quang Tử' },
  y2k: { name: 'Y2K / Thần tượng', shortName: 'Y2K', setBonusName: 'Ngôi Sao Nhạc Pop' },
  cozy: { name: 'Ấm áp / Đồng quê', shortName: 'Ấm áp', setBonusName: 'Gió Sớm Dịu Êm' },
};

export const STYLE_SHORT_EN: Record<StyleTag, string> = {
  daily: 'Daily',
  vintage: 'Vintage',
  hiphop: 'Hiphop',
  elegant: 'Elegant',
  avant_garde: 'Avant-Garde',
  cyber: 'Cyber',
  y2k: 'Y2K',
  cozy: 'Cozy',
};

export const getLocalizedStyle = (
  tag: StyleTag,
  lang: Language
): { name: string; shortName: string; badgeColor: string; setBonusName: string } => {
  const en = STYLE_LABELS[tag];
  if (lang === 'vi') {
    const vi = STYLE_LABELS_VI[tag];
    return {
      name: vi.name,
      shortName: vi.shortName,
      badgeColor: en.badgeColor,
      setBonusName: vi.setBonusName,
    };
  }
  return {
    name: en.name,
    shortName: STYLE_SHORT_EN[tag],
    badgeColor: en.badgeColor,
    setBonusName: en.setBonusName,
  };
};

export const getLocalizedElement = (
  elem: GarmentElement,
  lang: Language
): {
  icon: string;
  short: string;
  name: string;
  color: string;
  glowColor: string;
  bodyAsset: string;
  cardAsset: string;
} => {
  const m = ELEMENT_META[elem];
  return {
    icon: m.icon,
    short: lang === 'vi' ? m.shortVi : m.shortEn,
    name: lang === 'vi' ? m.nameVi : m.nameEn,
    color: m.color,
    glowColor: m.glowColor,
    bodyAsset: m.bodyAsset,
    cardAsset: m.cardAsset,
  };
};

export const QUIZ_TOPIC_SHORT: Record<QuizTopic, { en: string; vi: string }> = {
  lifestyle: { en: 'Life', vi: 'Đời sống' },
  culture: { en: 'Culture', vi: 'Văn hoá' },
  language: { en: 'Meme', vi: 'Meme' },
  science: { en: 'Tech', vi: 'Khoa học' },
  pop: { en: 'Pop', vi: 'Giải trí' },
  animals: { en: 'Wild', vi: 'Tự nhiên' },
  fashion: { en: 'Style', vi: 'Thời trang' },
};

export const QUIZ_TOPIC_VI: Record<
  QuizTopic,
  { label: string; buffLabel: string; summary: string }
> = {
  lifestyle: {
    label: 'Đời sống & Thường nhật',
    buffLabel: 'Khí Chất Điềm Đạm',
    summary: '+25% điểm cộng hưởng cho đồ Thường ngày & Ấm áp',
  },
  culture: {
    label: 'Văn hoá & Nghệ thuật',
    buffLabel: 'Di Sản Hoàng Kim',
    summary: '+30% điểm cộng hưởng cho đồ Cổ điển & Thanh lịch',
  },
  language: {
    label: 'Ngôn ngữ & Meme',
    buffLabel: 'Tia Lửa Xu Hướng',
    summary: '+30% điểm cộng hưởng cho đồ Hiphop & Y2K',
  },
  science: {
    label: 'Khoa học & Công nghệ',
    buffLabel: 'Thiên Tài Quang Tử',
    summary: '+35% điểm cộng hưởng cho đồ Cyber / Công nghệ',
  },
  pop: {
    label: 'Ngôi sao & Giải trí',
    buffLabel: 'Ống Kính Hào Quang',
    summary: '+20% điểm cho đồ Hiếm & vòng tiêu điểm Vòng 2',
  },
  animals: {
    label: 'Động vật & Tự nhiên',
    buffLabel: 'Linh Khí Tự Nhiên',
    summary: '+35% điểm cộng hưởng cho đồ Phá cách & Ấm áp',
  },
  fashion: {
    label: 'Lịch sử Thời trang',
    buffLabel: 'Vương Miện Biểu Tượng',
    summary: 'Nhân ×1.5 điểm cộng hưởng nguyên bộ (Set Bonus)',
  },
};

export const BUFF_LABELS_VI: Record<AuraBuffId, string> = {
  grounded: 'Khí Chất Điềm Đạm',
  heritage: 'Di Sản Hoàng Kim',
  viral: 'Tia Lửa Xu Hướng',
  genius: 'Thiên Tài Quang Tử',
  spotlight: 'Ống Kính Hào Quang',
  wild: 'Linh Khí Tự Nhiên',
  iconic: 'Vương Miện Biểu Tượng',
};

export const getLocalizedTopicMeta = (
  topic: QuizTopic,
  lang: Language
): {
  short: string;
  label: string;
  buffLabel: string;
  summary: string;
  vfxColor: string;
} => {
  const en = QUIZ_TOPIC_META[topic];
  if (lang === 'vi') {
    const vi = QUIZ_TOPIC_VI[topic];
    return {
      short: QUIZ_TOPIC_SHORT[topic].vi,
      label: vi.label,
      buffLabel: vi.buffLabel,
      summary: vi.summary,
      vfxColor: en.vfxColor,
    };
  }
  return {
    short: QUIZ_TOPIC_SHORT[topic].en,
    label: en.label,
    buffLabel: en.buffLabel,
    summary: en.summary,
    vfxColor: en.vfxColor,
  };
};

export const getLocalizedBuffLabel = (
  buffId: AuraBuffId,
  fallbackEn: string,
  lang: Language
): string => (lang === 'vi' ? (BUFF_LABELS_VI[buffId] ?? fallbackEn) : fallbackEn);

export const DIFFICULTY_VI: Record<QuizDifficulty, string> = {
  easy: 'Dễ',
  medium: 'Bình thường',
  hard: 'Khó',
  super_hard: 'Siêu khó',
};

export const getLocalizedDifficulty = (diff: QuizDifficulty, lang: Language): string =>
  lang === 'vi' ? DIFFICULTY_VI[diff] : DIFFICULTY_META[diff].label;

export const STREET_NPCS_VI: Record<
  string,
  { name: string; role: string; greeting: string }
> = {
  npc_barista: {
    name: 'Milo Pha Chế',
    role: 'Chuyên Gia Cà Phê & Tiếng Lóng Phố',
    greeting: 'Đang pha mẻ espresso thơm lừng! Thử tài Đời sống & Ngôn ngữ đường phố cùng mình nhé?',
  },
  npc_photographer: {
    name: 'Nhiếp Ảnh Zara',
    role: 'Ống Kính Thời Trang & Văn Hoá Pop',
    greeting: 'Giữ nguyên dáng bước đó! Thử sức câu hỏi sở trường Thời trang & Giải trí để lên đèn nhé!',
  },
  npc_critic: {
    name: 'Giáo Sư Cú Hoot',
    role: 'Học Giả Khoa Học, Văn Hoá & Tự Nhiên',
    greeting: 'Cuốn cổ thư chỉ hỏi đúng sở trường: Khoa học, Văn hoá & Tự nhiên. Bắt đầu chứ?',
  },
  npc_beggar: {
    name: 'Ông Lão Hành Khất Ba',
    role: 'Ẩn Sĩ Vỉa Hè & Minh Triết Dân Gian',
    greeting:
      'Hề hề... Áo quần lấp lánh đấy, nhưng cái đầu có thấu hiểu Văn hoá & Đời sống vỉa hè không nào?',
  },
  npc_billionaire: {
    name: 'Tỷ Phú Bụng Bự Phú Ông',
    role: 'Đại Gia Thương Trường & Đồ Hiệu Xa Xỉ',
    greeting:
      'Ha ha ha! Mỗi giây của ta đáng giá ngàn vàng! Đọ tài Khoa học & Thời trang xa xỉ xem ngươi đáng đầu tư không!',
  },
  npc_single_mom: {
    name: 'Mẹ Đơn Thân Mai & Bé Bơ',
    role: 'Bà Mẹ Đảm Đang, Tự Nhiên & Giải Trí',
    greeting:
      'Bé Bơ vừa vẫy tay chào bạn kìa! Trò chuyện nhanh cùng mẹ con mình về Đời sống, Tự nhiên & Giải trí nhé!',
  },
};

export const getLocalizedNpc = (npc: StreetNpc, lang: Language): StreetNpc => {
  if (lang === 'vi') {
    const vi = STREET_NPCS_VI[npc.id];
    if (vi) {
      return { ...npc, name: vi.name, role: vi.role, greeting: vi.greeting };
    }
  }
  return npc;
};

export const THEME_PRESETS_VI: Record<string, { title: string; subtitle: string }> = {
  '90s Retro Street Gala': {
    title: 'Đêm Hội Đường Phố Thập Niên 90',
    subtitle: 'Hoà quyện nét hoài cổ với chất ngầu đường phố.',
  },
  'Neon Cyber Idol': {
    title: 'Thần Tượng Neon Cyber',
    subtitle: 'Mạch điện tương lai giao thoa ánh đèn sân khấu Pop.',
  },
  'Cozy Sunday Avant-Garde': {
    title: 'Chủ Nhật Ấm Áp Phá Cách',
    subtitle: 'Sự êm ái thường nhật biến tấu thành phom dáng triển lãm táo bạo.',
  },
  'Midnight Couture Pulse': {
    title: 'Nhịp Đập Thượng Lưu Nửa Đêm',
    subtitle: 'Nhung lụa xa hoa bùng nổ cùng khí chất đường phố.',
  },
  'Everyday Chic Eccentric': {
    title: 'Thanh Lịch Thường Nhật Độc Lạ',
    subtitle: 'Biến trang phục cơ bản thành dấu ấn kỳ lạ khó quên.',
  },
  'Starlight Vintage Ball': {
    title: 'Dạ Vũ Cổ Điển Ánh Sao',
    subtitle: 'Phom dáng vượt thời gian rực sáng dưới đèn flash Y2K.',
  },
  'Coffeehouse Indie Poet': {
    title: 'Thi Sĩ Quán Cà Phê Indie',
    subtitle: 'Len tông trầm, kính gọng tròn và hơi ấm espresso.',
  },
  'Cyberpunk Subway Circuit': {
    title: 'Đường Ngầm Cyberpunk',
    subtitle: 'Phụ kiện chiến thuật kết hợp đồ phố bắt nhịp bass.',
  },
  'Gallery Opening Chaos': {
    title: 'Đêm Khai Trương Triển Lãm Hỗn Loạn',
    subtitle: 'Lụa cao cấp va chạm nghệ thuật điêu khắc phá cách.',
  },
  'Weekend Market Pop': {
    title: 'Dạo Phố Chợ Phiên Cuối Tuần',
    subtitle: 'Đồ dạo phố tinh gọn điểm xuyết sắc màu đồng quê.',
  },
  'Meme Museum Gala': {
    title: 'Đại Tiệc Bảo Tàng Meme',
    subtitle: 'Chuối dán băng keo, kính đen ngầu và sàn diễn siêu viral.',
  },
  'Esports Worlds Afterparty': {
    title: 'Tiệc Mừng Vô Địch Esports',
    subtitle: 'Áo khoác tuyển thủ vô địch hoà nhịp thời trang đêm.',
  },
  'Heritage Night Market': {
    title: 'Chợ Đêm Di Sản',
    subtitle: 'Hoạ tiết chăn con công kinh điển đi cùng nét dạo phố trà sữa.',
  },
  '3AM Convenience Store Core': {
    title: 'Gu Cửa Hàng Tiện Lợi 3 Giờ Sáng',
    subtitle: 'Dép tổ ong mang tất, áo phao rộng và thần thái bất cần.',
  },
};

export const getLocalizedThemeText = (
  title: string,
  subtitle: string,
  lang: Language
): { title: string; subtitle: string } => {
  if (lang === 'vi') {
    const vi = THEME_PRESETS_VI[title];
    if (vi) return vi;
  }
  return { title, subtitle };
};

export const DAILY_MEMOS_VI: Record<string, { title: string; text: string }> = {
  memo_sunglasses: {
    title: 'Chỉ Thị 01-B',
    text: 'Cấm đeo kính râm/mặt nạ trong nhà trừ khi đội kèm mũ/nón (-12 điểm).',
  },
  memo_luxury_audit: {
    title: 'Thanh Tra Xa Xỉ',
    text: 'Bộ đồ có 2+ món Hiếm bị thu Thuế Phô Trương (-10 điểm) trừ khi có Hào Quang Giải Trí.',
  },
  memo_scholar_fasttrack: {
    title: 'Đặc Cách Học Giả',
    text: 'Trả lời đúng 1+ câu Quiz Khó được cộng ngay +15 điểm khi vào Vòng 1.',
  },
  amend_waxed_floor: {
    title: 'Tu Chính Án 3 Phút: Sàn Mới Đánh Sáp',
    text: 'Sàn vừa đánh bóng—Giày Pha Lê & Ủng Lò Xo phải đóng -10 điểm bảo hiểm trượt ngã!',
  },
  amend_casual_reversal: {
    title: 'Sắc Lệnh Khẩn: Đảo Chiều Gu Thẩm Mỹ',
    text: 'Khán đài VIP vừa đổi ý! Thưởng ngay +20 điểm cho trang phục Thường ngày / Ấm áp ở vòng này!',
  },
};

export const getLocalizedMemo = (
  memo: DailyMemo,
  lang: Language
): { title: string; text: string } => {
  if (lang === 'vi') {
    const vi = DAILY_MEMOS_VI[memo.id];
    if (vi) return vi;
  }
  return { title: memo.title, text: memo.textEn };
};

export const JUDGES_VI: Record<
  JudgeId,
  {
    name: string;
    title: string;
    paperCriteria: string;
    hintText: string;
    stamps: { pass: string; fail: string };
  }
> = {
  red_tape: {
    name: 'Thanh Tra Hành Chính',
    title: 'Cục Trưởng Giấy Phép & Phòng Cháy Sàn Diễn',
    paperCriteria: 'Đúng Chủ Đề & Đồng Bộ Hồ Sơ',
    hintText:
      'Coi sàn diễn như uỷ ban: mê túi Tote & hệ Đời sống, ghét trộn 3+ phong cách, nhận Phí Cà Phê.',
    stamps: { pass: 'ĐÃ CÔNG CHỨNG', fail: 'THIẾU MẪU ĐƠN' },
  },
  hoa_brenda: {
    name: 'Tổ Trưởng Dân Phố Brenda',
    title: 'Ban Tự Quản Khu Phố',
    paperCriteria: 'Thân Thiện & Tiết Kiệm Ngân Sách',
    hintText:
      'Thưởng đồ bình dân (<=400 xu), phạt đồ khoe mẽ (>=1100 xu) trừ khi có Giải Trí. ĐỪNG hối lộ bà!',
    stamps: { pass: 'HÀNG XÓM TỐT', fail: 'PHẠT NỘI QUY' },
  },
  moonbeam: {
    name: 'Chiêm Tinh Gia Moonbeam',
    title: 'Cố Vấn Sao Thuỷ Nghịch Hành',
    paperCriteria: 'Tần Số Vũ Trụ & Năng Lượng Tâm Linh',
    hintText:
      'Mỗi ngày chọn 1 hệ May Mắn & 1 hệ Xui Xẻo; yêu Tự nhiên/Ấm áp, sợ Kháng cáo bằng Khoa học!',
    stamps: { pass: 'NAMASTE', fail: 'NGHỊCH SÓNG' },
  },
  hr_susan: {
    name: 'Phó Chủ Tịch Nhân Sự Susan',
    title: 'Giám Đốc KPI & Hiệu Suất',
    paperCriteria: 'Tư Duy Cầu Tiến & ROI Sàn Diễn',
    hintText:
      'Phạt người chỉ chọn câu Dễ, thăng chức ngay cho ai dám thử câu Khó! Rất thích màn Đổ Lỗi.',
    stamps: { pass: 'THĂNG CHỨC', fail: 'CẢNH CÁO KPI' },
  },
  automod: {
    name: 'Bot Kiểm Duyệt AutoMod-9000',
    title: 'Robot Duyệt Bài Subreddit Lỗi Mạch',
    paperCriteria: 'Tuân Thủ Thuật Toán & Độ Độc Bản',
    hintText:
      'Khoá mõm đồ mặc định/trùng lặp, ghim đồ Cyber & đúng từ khoá ngày. Sập nguồn khi bị Kháng cáo Meme/Khoa học!',
    stamps: { pass: 'ĐÃ GHIM TOP', fail: 'KHOÁ BÀI' },
  },
  bella_ego: {
    name: 'Cựu Nữ Vương Bella Von Ego',
    title: 'Cựu Quán Quân Khó Tính Gác Cổng',
    paperCriteria: 'Hào Quang Ngôi Sao & Hút Ống Kính',
    hintText:
      'Ghen tị người dẫn đầu (-20), quay xe thưởng +32 nếu mặc Y2K/Thanh lịch có Giải Trí hoặc mời Espresso.',
    stamps: { pass: 'BIỂU TƯỢNG', fail: 'LẤN ÁT' },
  },
  monsieur_void: {
    name: 'Nhà Phê Bình Monsieur Void',
    title: 'Triết Gia Nghệ Thuật Hậu Hiện Đại',
    paperCriteria: 'Đột Phá Phá Cách & Chiều Sâu',
    hintText:
      'Ghét mặc đồng bộ 4+ món, tôn sùng phối hỗn loạn 3+ phong cách kèm đồ Phá cách. Khinh bỉ trò Đổ Lỗi!',
    stamps: { pass: 'KIỆT TÁC', fail: 'SÁO RỖNG' },
  },
  timmy_rules: {
    name: 'Mọt Luật Timmy',
    title: 'Sao Đỏ Hành Lang & Kiểm Toán Thuế',
    paperCriteria: 'Chuẩn Xác Kỹ Thuật & Tỷ Lệ Đồ/Aura',
    hintText:
      'Soi Aura cao trên đồ rẻ tiền, phạt mặc trái thời tiết (áo ấm quần đùi), thưởng người trung thực trả lời sai!',
    stamps: { pass: 'TRUNG THỰC', fail: 'BỊ KIỂM TOÁN' },
  },
  officer_bob: {
    name: 'Bảo Vệ Ca Đêm Bob',
    title: 'An Ninh Trung Tâm Thương Mại',
    paperCriteria: 'An Ninh Sân Khấu & Tác Phong',
    hintText:
      'Nghi ngờ mặt nạ/kính đen nếu thiếu hệ Đời sống; quý mến đồ Thường ngày/Ấm áp & Cà phê đá.',
    stamps: { pass: 'THÔNG QUA', fail: 'TẠM GIỮ' },
  },
  nana_halo: {
    name: 'Bà Ngoại Nana Halo — Thánh Sống',
    title: 'Thần Hộ Mệnh Sàn Diễn Khẩn Cấp (BÍ MẬT)',
    paperCriteria: 'Lòng Tốt, Bản Lĩnh & Tinh Thần Vượt Khó',
    hintText:
      'Xoá sạch mọi án phạt vô lý Vòng 1–2, hoàn tiền cà phê +10 xu, và ban phước cho bộ đồ bình dân kiên cường!',
    stamps: { pass: 'BAN PHƯỚC', fail: 'XÁ TỘI' },
  },
};

export const STAMP_VI_MAP: Record<string, string> = {
  NOTARIZED: 'ĐÃ CÔNG CHỨNG',
  'FORM MISSING': 'THIẾU MẪU ĐƠN',
  'GOOD NEIGHBOR': 'HÀNG XÓM TỐT',
  'HOA FINED': 'PHẠT NỘI QUY',
  NAMASTE: 'NAMASTE',
  'BAD VIBES': 'NGHỊCH SÓNG',
  PROMOTED: 'THĂNG CHỨC',
  'PIP ISSUED': 'CẢNH CÁO KPI',
  PINNED: 'ĐÃ GHIM TOP',
  SHADOWBANNED: 'KHOÁ BÀI',
  ICONIC: 'BIỂU TƯỢNG',
  UPSTAGED: 'LẤN ÁT',
  MASTERPIECE: 'KIỆT TÁC',
  DERIVATIVE: 'SÁO RỖNG',
  'HONESTY PASS': 'TRUNG THỰC',
  AUDITED: 'BỊ KIỂM TOÁN',
  CLEARED: 'THÔNG QUA',
  DETAINED: 'TẠM GIỮ',
  BLESSED: 'BAN PHƯỚC',
  ABSOLVED: 'XÁ TỘI',
};

export const getLocalizedJudge = (judge: JudgeProfile, lang: Language): JudgeProfile => {
  if (lang === 'vi') {
    const vi = JUDGES_VI[judge.id];
    if (vi) {
      return {
        ...judge,
        name: vi.name,
        title: vi.title,
        paperCriteria: vi.paperCriteria,
        hintText: vi.hintText,
        stamps: vi.stamps,
      };
    }
  }
  return judge;
};

export const localizeStamp = (stamp: string, lang: Language): string =>
  lang === 'vi' ? (STAMP_VI_MAP[stamp] ?? stamp) : stamp;

const VERDICT_LINES_VI: Record<string, string> = {
  'Approved with standard marks.': 'Đạt chuẩn chấm điểm tiêu chuẩn.',
  'No briefcase, no folder? Incomplete Form 404-B! Rejected!':
    'Không cặp táp, không bìa hồ sơ? Thiếu Mẫu 404-B! Bác bỏ!',
  'Cross-departmental aesthetic mismatch. Resubmit in triplicate.':
    'Phối đồ lệch chuẩn liên phòng ban. Yêu cầu nộp lại làm 3 bản!',
  'A proper file-carrying citizen with valid residency!':
    'Công dân gương mẫu mang túi đựng hồ sơ đúng quy định!',
  'Paperwork mostly in order.': 'Giấy tờ cơ bản hợp lệ.',
  'Designer flex on a Tuesday? Violating HOA Bylaw #12!':
    'Khoe đồ hiệu giữa tuần ư? Vi phạm Nội quy Khu phố Điều 12!',
  "So polite, so affordable! I'm baking you cookies.":
    'Lịch sự, tiết kiệm quá! Để cô nướng bánh quy tặng cháu nhé.',
  'Weird outfit with zero Hard trivia credentials. Fined!':
    'Ăn mặc kỳ dị mà chưa giải nổi câu Quiz Khó nào. Phạt!',
  'Acceptable curb appeal for the cul-de-sac.': 'Diện mạo gọn gàng hợp mắt khu phố đấy.',
  "Your aura is jamming the venue's chakra during Mercury retrograde!":
    'Hào quang của bạn làm nhiễu luân xa sân khấu giữa mùa Sao Thuỷ nghịch hành!',
  'Pure cosmic frequency. The universe approves this silhouette!':
    'Tần số vũ trụ thuần khiết! Các vì sao đồng thuận với phom dáng này!',
  'Neutral vibrations, crystals remain calm.': 'Dao động trung tính, đá thạch anh vẫn bình yên.',
  'Love the proactive risk-taking and fail-fast synergy!':
    'Rất thích tinh thần dám thử thách câu Khó đầy chủ động này!',
  "Zero stretch goals! You're quiet-quitting on my runway!":
    'Không dám đặt mục tiêu khó! Bạn đang làm việc cầm chừng trên sàn diễn của tôi đấy!',
  'This is a hybrid workplace, not your couch!':
    'Đây là môi trường chuyên nghiệp, không phải ghế sofa ở nhà!',
  'Meets baseline Q4 runway expectations.': 'Đạt chỉ tiêu KPI cơ bản quý 4.',
  '[Removed by AutoMod]: Low-effort repost. Touch grass.':
    '[AutoMod Đã Xoá]: Phối đồ mặc định đụng hàng. Ra ngoài chạm cỏ đi.',
  'Regex matched! Auto-pinned to the subreddit front page!':
    'Khớp từ khoá thuật toán! Tự động ghim lên trang nhất Subreddit!',
  'Passed spam filter without flags.': 'Đã vượt bộ lọc spam không dính cờ.',
  'Omg, you remind me of ME at my peak! 10/10!':
    'Trời ơi, làm tôi nhớ tới CHÍNH TÔI thời đỉnh cao! 10/10!',
  'Outshining a former champion? Honey, learn your place.':
    'Định lấn át cả cựu quán quân ư? Cưng ơi, biết điều chút đi.',
  'Cute effort, darling. Keep chasing my legacy.':
    'Cố gắng dễ thương đấy cưng. Cứ tiếp tục theo đuổi hào quang của chị nhé.',
  'Painfully symmetrical! Like an unseasoned boiled potato! Next!':
    'Đồng bộ đến phát chán! Nhạt nhẽo như củ khoai luộc không muối! Tiếp theo!',
  'Avant-garde chaos over cozy basics?! A visceral masterpiece!':
    'Sự hỗn loạn phá cách đè lên nền đồ ấm áp ư?! Một kiệt tác chấn động thị giác!',
  'Refreshing rebellion against boring symmetry.':
    'Một cuộc nổi loạn tươi mới chống lại sự đối xứng nhàm chán.',
  'Mildly intriguing, yet lacks existential despair.':
    'Hơi thú vị đấy, nhưng vẫn thiếu chút khắc khoải hiện sinh.',
  'Article 14-C: Illegal Aura inflation on tax-exempt starter gear!':
    'Điều 14-C: Thổi phồng Aura bất hợp pháp trên bộ đồ miễn thuế mặc định!',
  'Violating meteorological consistency: winter torso, summer legs!':
    'Vi phạm tính nhất quán khí tượng: trên mùa đông, dưới mùa hè!',
  'Thank you for not googling answers. Honesty rewarded!':
    'Cảm ơn vì đã không tra mạng đáp án. Trung thực xứng đáng được thưởng!',
  'All wardrobe receipts filed per Subsection 8.':
    'Hoá đơn trang phục đã lưu trữ đúng Khoản 8.',
  'Hold it right there! No masks or shades inside the theater!':
    'Đứng lại! Không đeo mặt nạ hay kính đen trong nhà hát!',
  'Looks like a nice kid who always returns their shopping cart!':
    'Trông hiền lành tử tế như người luôn cất xe đẩy siêu thị đúng chỗ!',
  'Security check cleared. Move along.': 'Kiểm tra an ninh hoàn tất. Mời đi tiếp.',
  'Step aside, bureaucrats! Kindness and street grit never go out of style!':
    'Tránh ra nào đám quan liêu! Sự tử tế và bản lĩnh đường phố không bao giờ lỗi mốt!',
  'Wait—a peer-reviewed study against my crystals?! Fine, take +30!':
    'Khoan—nghiên cứu khoa học phản biện đá thạch anh của tôi ư?! Thôi được, +30 điểm!',
  'SyntaxError: Aura overflow! Bot crashed & granted +28 upvotes!':
    'Lỗi Cú Pháp: Tràn bộ nhớ Aura! Bot sập nguồn và tặng luôn +28 điểm!',
  'Appeal upheld due to verified Hard Trivia credentials!':
    'Kháng cáo thành công nhờ chứng chỉ giải đố Quiz Khó đã xác thực!',
  'Your manifesto actually moved me! +25 points!':
    'Bản tuyên ngôn nghệ thuật của bạn làm tôi xúc động thật sự! +25 điểm!',
  'Fashion History precedent cited accurately! Objection sustained!':
    'Trích dẫn tiền lệ Lịch sử Thời trang cực chuẩn! Chấp thuận kháng cáo!',
  'Appeal denied! Never argue without matching credentials.':
    'Bác đơn kháng cáo! Đừng tranh cãi khi chưa có huy hiệu Aura tương ứng.',
  'Ah, your expedited Coffee Fee just cleared. Notarized!':
    'À, lệ phí Cà Phê xét duyệt nhanh vừa thông qua. Đóng dấu công chứng!',
  "Oh, iced coffee for me? You're free to go, VIP!":
    'Ồ, cà phê đá mời chú hả? Mời qua cổng VIP luôn nhé!',
  'Flattery & espresso will get you everywhere, darling!':
    'Lời khen và espresso sẽ đưa cưng đi tới mọi đỉnh cao!',
  '403 BRIBE VIOLATION! Reported for trying to grease the committee!':
    'LỖI 403 HỐI LỘ! Lập biên bản vì dám đút lót hội đồng giám khảo!',
  'Violating Ethics Clause 99! Bribery penalty applied!':
    'Vi phạm Điều khoản Đạo đức 99! Áp dụng khung phạt hối lộ!',
  'Keep your coins for Boba tea, honey. You pass!':
    'Giữ xu lại mà mua trà sữa nhé cháu yêu. Bà cho đậu!',
  'Accepted coffee snack with a polite nod (+15).':
    'Nhận ly cà phê với cái gật đầu lịch thiệp (+15).',
  "Thanks for flagging your teammate's KPI bottleneck!":
    'Cảm ơn đã báo cáo điểm nghẽn KPI của đối thủ cạnh bên!',
  'Good eye—we docked that rival backstage instead!':
    'Tinh mắt đấy—chúng tôi đã trừ điểm đối thủ ở hậu trường thay cho bạn!',
  'Petty bourgeois cowardice! Zero artistic soul (-15 Aura)!':
    'Sự hèn nhát tiểu tư sản! Không có tâm hồn nghệ sĩ (-15 Aura)!',
  'Nobody likes a hallway gossip! -10 pts.':
    'Chẳng ai ưa kẻ mách lẻo ngoài hành lang đâu! -10 điểm.',
  'Blame shifted onto neighboring contestant (+12).':
    'Đã đẩy trách nhiệm sang thí sinh đứng cạnh (+12).',
};

const MEMO_NOTES_VI: Record<string, string> = {
  'Directive 01-B: Shades without hat (-12)': 'Chỉ thị 01-B: Kính không kèm mũ (-12)',
  'Luxury Audit Flex Tax (-10)': 'Thuế Phô Trương đồ hiếm (-10)',
  'Scholar Fast-Track (+15)': 'Đặc cách Học giả (+15)',
  'Waxed Floor Slip Insurance (-10)': 'Bảo hiểm sàn trơn (-10)',
  'Executive Order Casual/Cozy (+20)': 'Sắc lệnh Thường ngày/Ấm áp (+20)',
};

export const localizeVerdictLine = (rawLine: string, lang: Language): string => {
  if (lang !== 'vi') return rawLine;
  const bracketMatch = /^(.*)\s\[(.+)\]$/u.exec(rawLine);
  if (bracketMatch) {
    const base = bracketMatch[1] ?? '';
    const note = bracketMatch[2] ?? '';
    const viBase = VERDICT_LINES_VI[base] ?? base;
    const viNote = MEMO_NOTES_VI[note] ?? note;
    return `${viBase} [${viNote}]`;
  }
  return VERDICT_LINES_VI[rawLine] ?? rawLine;
};

export const FASHION_ITEMS_VI: Record<
  string,
  { name: string; traitLabel: string; traitDescription: string }
> = {
  // HEAD (10)
  head_daily_messy: {
    name: 'Tóc Tự Nhiên Bồng Bềnh',
    traitLabel: 'Bình Tâm',
    traitDescription: 'Giảm 5 điểm phạt Aura khi trả lời sai Quiz.',
  },
  head_daily_bob: {
    name: 'Tóc Bob Tỉa Tầng Mềm',
    traitLabel: 'Bình Tâm',
    traitDescription: 'Giảm 5 điểm phạt Aura khi trả lời sai Quiz.',
  },
  head_hiphop_cap: {
    name: 'Mũ Snapback Đội Ngược',
    traitLabel: 'Nhịp Bass Nổ',
    traitDescription: '+10% Aura nhận từ Quiz Meme & Giải trí.',
  },
  head_vintage_beret: {
    name: 'Mũ Nồi Len Hoạ Sĩ',
    traitLabel: 'Phong Thái Cổ Điển',
    traitDescription: '+8 điểm thưởng ở Chung kết Vòng 3.',
  },
  head_y2k_cat_phones: {
    name: 'Tai Nghe Tai Mèo Neon',
    traitLabel: 'Nhịp Điệu Idol',
    traitDescription: '+12 điểm Hào Quang Khán Đài ở Vòng 2.',
  },
  head_elegant_pearl: {
    name: 'Vương Miện Ngọc Trai Búi Cao',
    traitLabel: 'Khí Chất Dạ Tiệc',
    traitDescription: '+12 điểm trang phục cơ bản ngay lập tức.',
  },
  head_odd_mushroom: {
    name: 'Vương Miện Nấm Phát Sáng',
    traitLabel: 'Đoá Hoa Siêu Thực',
    traitDescription: '+25 điểm khi gặp giám khảo Phá cách hoặc có hào quang Tự nhiên.',
  },
  head_cozy_frog: {
    name: 'Mũ Len Ếch Xanh Ấm Áp',
    traitLabel: 'Đầm Sen Bình Yên',
    traitDescription: 'Miễn phạt lệch chủ đề ở Vòng 1.',
  },
  head_odd_propeller: {
    name: 'Mũ Phi Công Chong Chóng',
    traitLabel: 'Chong Chóng Tăng Áp',
    traitDescription: '+15% hệ số Aura ở các câu Quiz Vừa/Khó.',
  },
  head_meme_nonla: {
    name: 'Nón Lá Cyber & Kính Đen',
    traitLabel: 'Hào Quang Nhân Vật Chính',
    traitDescription: 'Tính là cả Mũ lẫn Kính râm; +18 điểm khi phối 3+ phong cách.',
  },

  // TOP (11)
  top_daily_tee: {
    name: 'Áo Thun Trắng Tinh Khôi',
    traitLabel: 'Khung Vải Sạch',
    traitDescription: 'Miễn phạt lệch chủ đề ở Vòng 1.',
  },
  top_cozy_cardigan: {
    name: 'Áo Khoác Len Hoa Cúc',
    traitLabel: 'Mũi Đan Tiết Kiệm',
    traitDescription: 'Giảm 10 xu chi phí sinh hoạt mỗi ngày.',
  },
  top_hiphop_hoodie: {
    name: 'Áo Hoodie Graffiti Đường Phố',
    traitLabel: 'Nhiệt Huyết Phố Thị',
    traitDescription: '+15% hệ số Aura ở các câu Quiz Vừa/Khó.',
  },
  top_vintage_jacket: {
    name: 'Áo Khoác Da Cổ Điển',
    traitLabel: 'Đường Cắt Vượt Thời Gian',
    traitDescription: '+14 điểm thưởng ở Vòng Chung Kết.',
  },
  top_cyber_vest: {
    name: 'Áo Khoác Lưới Quang Tử',
    traitLabel: 'Ép Xung Mạch Điện',
    traitDescription: '+20 điểm nếu đang kích hoạt hào quang Khoa học.',
  },
  top_odd_asymmetric: {
    name: 'Áo Choàng Origami Điêu Khắc',
    traitLabel: 'Hiệu Ứng Gây Choáng',
    traitDescription: '+20 điểm thưởng ở bước ngoặt Vòng 2.',
  },
  top_elegant_velvet: {
    name: 'Áo Blazer Nhung Ánh Sao',
    traitLabel: 'May Đo Thượng Hạng',
    traitDescription: '+14 điểm trang phục cơ bản.',
  },
  top_cozy_sakura: {
    name: 'Áo Hoodie Cánh Hoa Anh Đào',
    traitLabel: 'Làn Gió Mùa Xuân',
    traitDescription: '+20 điểm tiêu điểm sân khấu ở Vòng 2.',
  },
  top_hiphop_puffer: {
    name: 'Áo Phao Mây Đêm',
    traitLabel: 'Phom Phồng Đẳng Cấp',
    traitDescription: '+12 điểm trang phục cơ bản ngay lập tức.',
  },
  top_meme_jersey: {
    name: 'Áo Đấu Dán Băng Keo Huyền Thoại',
    traitLabel: 'Huy Hiệu Cà Khịa',
    traitDescription: '+18 điểm khi kết hợp từ 3 phong cách khác nhau trở lên.',
  },
  top_gamer_jacket: {
    name: 'Áo Khoác Bomber Vô Địch Thế Giới',
    traitLabel: 'Tuyển Thủ MVP',
    traitDescription: '+18 điểm thưởng ở Vòng Chung Kết.',
  },

  // BOTTOM (9)
  bot_daily_jeans: {
    name: 'Quần Jeans Xanh Kinh Điển',
    traitLabel: 'Dáng Chuẩn Mỗi Ngày',
    traitDescription: 'Điểm nền ổn định trên mọi sân khấu.',
  },
  bot_cozy_shorts: {
    name: 'Quần Short Vải Lanh Thoáng Mát',
    traitLabel: 'Sống Thảnh Thơi',
    traitDescription: '+8 xu thưởng thêm khi gặp NPC trên phố.',
  },
  bot_hiphop_cargo: {
    name: 'Quần Túi Hộp Đa Năng',
    traitLabel: 'Túi Sâu Trữ Lực',
    traitDescription: '+10% Aura nhận được từ mọi câu Quiz.',
  },
  bot_y2k_skirt: {
    name: 'Chân Váy Xếp Ly Ánh Kim',
    traitLabel: 'Ánh Chớp Lấp Lánh',
    traitDescription: '+12 điểm khi có hào quang Giải trí / Ống kính.',
  },
  bot_vintage_flare: {
    name: 'Quần Ống Loe Kẻ Sọc Thập Niên 70',
    traitLabel: 'Bước Nhảy Disco',
    traitDescription: '+14 điểm ở Chung kết Vòng 3.',
  },
  bot_elegant_silk: {
    name: 'Chân Váy Lụa Đêm Huyền Bí',
    traitLabel: 'Tà Lụa Thướt Tha',
    traitDescription: '+12 điểm trang phục cơ bản.',
  },
  bot_odd_prism: {
    name: 'Quần Lăng Kính Bất Đối Xứng',
    traitLabel: 'Ảo Ảnh Quang Học',
    traitDescription: '+18 điểm nếu bộ đồ phối từ 3 phong cách trở lên.',
  },
  bot_meme_boxers: {
    name: 'Quần Đùi Trái Tim Tan Vỡ',
    traitLabel: 'Tốc Chiến Không Quần Dài',
    traitDescription: 'Giảm 10 xu chi phí sinh hoạt mỗi ngày.',
  },
  bot_heritage_peacock: {
    name: 'Quần Thể Thao Chăn Con Công',
    traitLabel: 'Hào Quang Chăn Công Di Sản',
    traitDescription: '+15% hệ số Aura ở các câu Quiz Vừa/Khó.',
  },

  // SHOES (8)
  shoes_daily_sneakers: {
    name: 'Giày Sneaker Vải Trắng',
    traitLabel: 'Nhịp Bước Vững Vàng',
    traitDescription: 'Êm chân tự tin trên mọi con phố.',
  },
  shoes_hiphop_chunky: {
    name: 'Giày Cổ Cao Đế Hầm Hố',
    traitLabel: 'Bước Chân Nặng Ký',
    traitDescription: '+8 điểm Aura khi dạo phố.',
  },
  shoes_vintage_oxford: {
    name: 'Giày Da Oxford Nâu Bóng',
    traitLabel: 'Bước Chân Di Sản',
    traitDescription: '+10 điểm ở Chung kết Vòng 3.',
  },
  shoes_cyber_boots: {
    name: 'Ủng Đệm Từ Trường LED',
    traitLabel: 'Bước Đi Không Trọng Lực',
    traitDescription: '+16 điểm khi đi cùng đồ Cyber hoặc hào quang Khoa học.',
  },
  shoes_elegant_crystal: {
    name: 'Giày Cao Gót Pha Lê',
    traitLabel: 'Bước Chân Thuỷ Tinh',
    traitDescription: '+10 điểm trang phục cơ bản.',
  },
  shoes_odd_springs: {
    name: 'Ủng Lò Xo Vũ Trụ',
    traitLabel: 'Bật Nhảy Trọng Trường',
    traitDescription: '+18 điểm khi trả lời đúng Quiz Khó.',
  },
  shoes_daily_sandals: {
    name: 'Dép Tổ Ong Huyền Thoại & Tất Trắng',
    traitLabel: 'Độ Bám Tổ Ong',
    traitDescription: 'Miễn phạt lệch chủ đề ở Vòng 1.',
  },
  shoes_odd_chickens: {
    name: 'Dép Gà La Hét Vàng Rực',
    traitLabel: 'Tiếng Kêu Cao Su',
    traitDescription: '+20 điểm tiêu điểm sân khấu ở Vòng 2.',
  },

  // ACCESSORY (7)
  acc_daily_tote: {
    name: 'Túi Vải Tote Tối Giản',
    traitLabel: 'Đựng Cả Thế Giới',
    traitDescription: '+5 xu thưởng thêm sau mỗi lượt diễn.',
  },
  acc_hiphop_shades: {
    name: 'Kính Râm Gọng Neon',
    traitLabel: 'Độ Ngầu Tuyệt Đối',
    traitDescription: '+15% Aura thưởng thêm từ Quiz Ngôn ngữ & Meme.',
  },
  acc_vintage_glasses: {
    name: 'Kính Gọng Tròn Mạ Vàng',
    traitLabel: 'Ánh Nhìn Học Giả',
    traitDescription: '+12 điểm khi có hào quang Văn hoá hoặc Khoa học.',
  },
  acc_y2k_wings: {
    name: 'Cánh Tiên Hologram Lấp Lánh',
    traitLabel: 'Hào Quang Lăng Kính',
    traitDescription: '+20 điểm tiêu điểm sân khấu ở Vòng 2.',
  },
  acc_cyber_visor: {
    name: 'Kính Cảm Xúc LED Điện Tử',
    traitLabel: 'Khoá Mục Tiêu HUD',
    traitDescription: '+18 điểm nếu có hào quang Khoa học hoặc giải được Quiz Khó.',
  },
  acc_elegant_clutch: {
    name: 'Ví Cầm Tay Ngôi Sao Kim Cương',
    traitLabel: 'Hào Quang VIP',
    traitDescription: '+15 điểm trang phục cơ bản.',
  },
  acc_meme_boba_banana: {
    name: 'Ly Trà Sữa & Chuối Dán Băng Keo',
    traitLabel: 'Cơn Sốt Đường Triển Lãm',
    traitDescription: '+10 xu thưởng thêm sau mỗi lượt diễn.',
  },
};

export const getLocalizedItem = (item: FashionItem, lang: Language): FashionItem => {
  if (lang === 'vi') {
    const vi = FASHION_ITEMS_VI[item.id];
    if (vi) {
      return {
        ...item,
        name: vi.name,
        traitLabel: vi.traitLabel,
        traitDescription: vi.traitDescription,
      };
    }
  }
  return item;
};

export const localizeFlair = (flair: string, lang: Language): string => {
  if (lang !== 'vi') return flair;
  if (flair === '✨ Blessed by Nana Halo') return '✨ Được Bà Ngoại Nana Halo Ban Phước';
  const champMatch = /^👑 #(\d+) Runway Champion$/u.exec(flair);
  if (champMatch) return `👑 Quán Quân Sàn Diễn #${champMatch[1]}`;
  return flair
    .replace('👑 Runway Sovereign', '👑 Bá Chủ Sàn Diễn')
    .replace('✨ Blessed by Nana Halo', '✨ Bà Ngoại Nana Ban Phước')
    .replace('💃 Runway Finalist', '💃 Top 3 Chung Kết')
    .replace('🧵 Street Stylist', '🧵 Stylist Đường Phố')
    .replace(/🔥(\d+)d\b/u, '🔥$1N');
};

const CONTESTANT_NAMES_VI: Record<string, string> = {
  You: 'Bạn',
  'Nora Novice': 'Nora Tập Sự',
  'Sammy Thrift': 'Sammy Đồ Si',
  'DJ Trix': 'DJ Trix',
  'Clara Sepia': 'Clara Hoài Cổ',
  'Mina Star': 'Mina Thần Tượng',
  'Hex Circuit': 'Hex Mạch Điện',
  'Bao Heritage': 'Bảo Di Sản',
  'Pixel Oddball': 'Pixel Dị Biệt',
  'Vesper Luxe': 'Vesper Quý Tộc',
  'Nova Supreme': 'Nova Tối Thượng',
};

export const localizeContestantName = (name: string, lang: Language): string => {
  if (lang === 'vi') return CONTESTANT_NAMES_VI[name] ?? name;
  return name;
};

export const localizeTallyStep = (
  step: QuizTallyStep,
  lang: Language
): { label: string; badgeText: string } => {
  if (lang === 'en') {
    return { label: step.label, badgeText: step.badgeText };
  }

  const item = step.itemId ? getFashionItem(step.itemId) : undefined;
  const viItemName = item ? getLocalizedItem(item, 'vi').name : step.label;
  const elemMeta = step.element ? ELEMENT_META[step.element] : undefined;

  if (step.id === 'open_vibe') {
    return { label: 'HỢP GU QUIZ MỞ', badgeText: step.badgeText };
  }
  if (step.id === 'open_harmony') {
    return { label: 'TRANG PHỤC ĐỒNG ĐIỆU', badgeText: step.badgeText };
  }
  if (step.kind === 'shield') {
    return { label: `${viItemName} (ĐỠ PHẠT)`, badgeText: 'ĐỠ -5 SM' };
  }
  if (step.kind === 'exp_ascension') {
    return {
      label: '🌌 CẤP SỐ MŨ BÙNG NỔ (3% SIÊU HIẾM!)',
      badgeText: step.badgeText,
    };
  }
  if (step.kind === 'absurd_penalty') {
    return {
      label: '💢 ĐÚNG NHƯNG BỊ TRỪ ĐIỂM VÔ LÝ!',
      badgeText: step.badgeText,
    };
  }
  if (step.kind === 'pity_bonus') {
    return {
      label: '💝 ĐIỂM TÌNH THƯƠNG AN ỦI',
      badgeText: step.badgeText,
    };
  }
  if (step.kind === 'base') {
    const isTf = step.label.startsWith('TRUE/FALSE');
    const diffWord = step.label.startsWith('SUPER HARD')
      ? 'SIÊU KHÓ'
      : step.label.startsWith('HARD')
        ? 'KHÓ'
        : step.label.startsWith('MEDIUM')
          ? 'BÌNH THƯỜNG'
          : 'DỄ';
    return {
      label: isTf ? 'ĐÚNG / SAI CHUẨN (u₁)' : `ĐÁP ÁN ${diffWord} (u₁)`,
      badgeText: step.badgeText,
    };
  }
  if (step.kind === 'csc_chain') {
    return {
      label: step.label.replace('CSC TIER', 'CSC BẬC'),
      badgeText: step.badgeText,
    };
  }
  if (step.kind === 'speed') {
    return {
      label: step.label.replace('FAST ', 'TỐC ĐỘ '),
      badgeText: step.badgeText,
    };
  }
  if (step.kind === 'csn_chain') {
    return {
      label: step.label.replace('CSN TIER', 'CSN BẬC'),
      badgeText: step.badgeText,
    };
  }
  if (step.kind === 'item_upgrade' && elemMeta) {
    const tierTag =
      step.upgradedToLevel && step.upgradedToLevel >= 4
        ? 'LV4 MAX!'
        : `LV${step.upgradedToLevel ?? 2}!`;
    return {
      label: `${viItemName} ⬆ ${elemMeta.icon}${elemMeta.nameVi}`,
      badgeText: `${elemMeta.icon}${elemMeta.shortVi} ${tierTag}`,
    };
  }
  if (step.id.startsWith('lv_') && elemMeta) {
    const lvMatch = /\[(LV\d|MAX|.+)\]/u.exec(step.label);
    const lvSuffix = step.label.includes('MAX]')
      ? 'MAX'
      : step.label.includes('LV3]')
        ? 'LV3'
        : 'LV2';
    void lvMatch;
    const viBadge = step.badgeText.replace(elemMeta.shortEn, elemMeta.shortVi);
    return {
      label: `${viItemName} [${elemMeta.icon}${elemMeta.shortVi} ${lvSuffix}]`,
      badgeText: viBadge,
    };
  }
  if (step.id.startsWith('holo_')) {
    return {
      label: `${viItemName} ★`,
      badgeText: step.badgeText,
    };
  }
  if (step.kind === 'set_bonus') {
    return {
      label: step.label.replace('PC ', ' MÓN BỘ '),
      badgeText: '+0.10 CSN',
    };
  }
  if (step.kind === 'carry_buff') {
    const buffId = step.id.replace('carry_', '') as AuraBuffId;
    const lvPart = step.label.split(' ').pop() ?? 'L1';
    return {
      label: `${BUFF_LABELS_VI[buffId] ?? step.label} ${lvPart}`,
      badgeText: step.badgeText,
    };
  }
  if (item) {
    return {
      label: viItemName,
      badgeText: step.badgeText
        .replace(' CASH', ' XU')
        .replace(' STEADY', ' BỀN')
        .replace(' STAGE', ' SÂN KHẤU')
        .replace(' MULT', ' CSN'),
    };
  }
  return { label: step.label, badgeText: step.badgeText };
};
