import type {
  AuraBuffId,
  FashionItem,
  GarmentElement,
  ItemSlot,
  ItemTraitType,
  JudgeId,
  Language,
  QuizDifficulty,
  QuizRegion,
  QuizTopic,
  StyleTag,
} from './types.ts';

export type LanguageMeta = {
  code: Language;
  shortLabel: string;
  flag: string;
  nativeName: string;
  redditCommunity: string;
  defaultRegion: QuizRegion;
  dayUnit: string;
  auraUnit: string;
  chipsUnit: string;
  multUnit: string;
};

export const SUPPORTED_LANGUAGES: ReadonlyArray<LanguageMeta> = [
  {
    code: 'en',
    shortLabel: 'EN',
    flag: '🇺🇸',
    nativeName: 'English',
    redditCommunity: 'r/AskReddit • r/streetwear',
    defaultRegion: 'us_uk',
    dayUnit: 'D',
    auraUnit: 'AURA',
    chipsUnit: 'CHIPS',
    multUnit: 'MULT',
  },
  {
    code: 'vi',
    shortLabel: 'VI',
    flag: '🇻🇳',
    nativeName: 'Tiếng Việt',
    redditCommunity: 'r/VietNam • r/vozforums',
    defaultRegion: 'vn',
    dayUnit: 'N',
    auraUnit: 'SM',
    chipsUnit: 'CSC',
    multUnit: 'CSN',
  },
  {
    code: 'es',
    shortLabel: 'ES',
    flag: '🇪🇸',
    nativeName: 'Español',
    redditCommunity: 'r/es • r/mexico • r/Spain',
    defaultRegion: 'es_latam',
    dayUnit: 'D',
    auraUnit: 'AURA',
    chipsUnit: 'FICHAS',
    multUnit: 'MULT',
  },
  {
    code: 'de',
    shortLabel: 'DE',
    flag: '🇩🇪',
    nativeName: 'Deutsch',
    redditCommunity: 'r/de • r/ich_iel',
    defaultRegion: 'de_dach',
    dayUnit: 'T',
    auraUnit: 'AURA',
    chipsUnit: 'CHIPS',
    multUnit: 'MULT',
  },
  {
    code: 'fr',
    shortLabel: 'FR',
    flag: '🇫🇷',
    nativeName: 'Français',
    redditCommunity: 'r/france • r/mode',
    defaultRegion: 'fr_franco',
    dayUnit: 'J',
    auraUnit: 'AURA',
    chipsUnit: 'JETONS',
    multUnit: 'MULT',
  },
  {
    code: 'pt',
    shortLabel: 'PT',
    flag: '🇧🇷',
    nativeName: 'Português',
    redditCommunity: 'r/brasil • r/portugal',
    defaultRegion: 'pt_br',
    dayUnit: 'D',
    auraUnit: 'AURA',
    chipsUnit: 'FICHAS',
    multUnit: 'MULT',
  },
  {
    code: 'hi',
    shortLabel: 'HI',
    flag: '🇮🇳',
    nativeName: 'हिन्दी',
    redditCommunity: 'r/india • r/IndianFashionAddicts',
    defaultRegion: 'in_hi',
    dayUnit: 'दि',
    auraUnit: 'आभा',
    chipsUnit: 'चिप्स',
    multUnit: 'गुणक',
  },
  {
    code: 'zh',
    shortLabel: 'ZH',
    flag: '🇨🇳',
    nativeName: '简体中文',
    redditCommunity: 'r/China_irl • r/ChineseLanguage',
    defaultRegion: 'zh_cn',
    dayUnit: '天',
    auraUnit: '气场',
    chipsUnit: '筹码',
    multUnit: '倍率',
  },
];

export const LANGUAGE_META_BY_CODE: Record<Language, LanguageMeta> = {
  en: SUPPORTED_LANGUAGES[0]!,
  vi: SUPPORTED_LANGUAGES[1]!,
  es: SUPPORTED_LANGUAGES[2]!,
  de: SUPPORTED_LANGUAGES[3]!,
  fr: SUPPORTED_LANGUAGES[4]!,
  pt: SUPPORTED_LANGUAGES[5]!,
  hi: SUPPORTED_LANGUAGES[6]!,
  zh: SUPPORTED_LANGUAGES[7]!,
};

export const isSupportedLanguage = (val: unknown): val is Language =>
  typeof val === 'string' && Object.prototype.hasOwnProperty.call(LANGUAGE_META_BY_CODE, val);

export type RegionMeta = {
  id: QuizRegion;
  flag: string;
  nativeName: string;
  redditTag: string;
  names: Record<Language, string>;
};

export const SUPPORTED_REGIONS: ReadonlyArray<RegionMeta> = [
  {
    id: 'us_uk',
    flag: '🇺🇸',
    nativeName: 'US & UK',
    redditTag: 'r/AskReddit',
    names: {
      en: 'US & UK (Anglosphere)',
      vi: 'Mỹ & Anh (US/UK)',
      es: 'EE. UU. y Reino Unido',
      de: 'USA & Großbritannien',
      fr: 'États-Unis & Royaume-Uni',
      pt: 'EUA e Reino Unido',
      hi: 'अमेरिका और यूके',
      zh: '美国与英国 (英语圈)',
    },
  },
  {
    id: 'vn',
    flag: '🇻🇳',
    nativeName: 'Việt Nam',
    redditTag: 'r/VietNam',
    names: {
      en: 'Vietnam',
      vi: 'Việt Nam',
      es: 'Vietnam',
      de: 'Vietnam',
      fr: 'Viêt Nam',
      pt: 'Vietnã',
      hi: 'वियतनाम',
      zh: '越南',
    },
  },
  {
    id: 'es_latam',
    flag: '🇪🇸',
    nativeName: 'España & LatAm',
    redditTag: 'r/es • r/mexico',
    names: {
      en: 'Spain & Latin America',
      vi: 'Tây Ban Nha & Mỹ Latinh',
      es: 'España y Latinoamérica',
      de: 'Spanien & Lateinamerika',
      fr: 'Espagne & Amérique latine',
      pt: 'Espanha e América Latina',
      hi: 'स्पेन और लैटिन अमेरिका',
      zh: '西班牙与拉丁美洲',
    },
  },
  {
    id: 'de_dach',
    flag: '🇩🇪',
    nativeName: 'DACH (DE•AT•CH)',
    redditTag: 'r/de',
    names: {
      en: 'Germany, Austria & Switzerland',
      vi: 'Đức, Áo & Thuỵ Sĩ (DACH)',
      es: 'Alemania, Austria y Suiza',
      de: 'Deutschland • Österreich • Schweiz',
      fr: 'Allemagne, Autriche & Suisse',
      pt: 'Alemanha, Áustria e Suíça',
      hi: 'जर्मनी, ऑस्ट्रिया और स्विट्ज़रलैंड',
      zh: '德奥瑞地区 (DACH)',
    },
  },
  {
    id: 'fr_franco',
    flag: '🇫🇷',
    nativeName: 'France & Francophonie',
    redditTag: 'r/france',
    names: {
      en: 'France & Francophonie',
      vi: 'Pháp & Khối Pháp ngữ',
      es: 'Francia y Francofonía',
      de: 'Frankreich & Frankophonie',
      fr: 'France & Francophonie',
      pt: 'França e Francofonia',
      hi: 'फ़्रांस और फ़्रैंकोफ़ोनी',
      zh: '法国与法语圈',
    },
  },
  {
    id: 'pt_br',
    flag: '🇧🇷',
    nativeName: 'Brasil & Portugal',
    redditTag: 'r/brasil • r/portugal',
    names: {
      en: 'Brazil & Portugal',
      vi: 'Brazil & Bồ Đào Nha',
      es: 'Brasil y Portugal',
      de: 'Brasilien & Portugal',
      fr: 'Brésil & Portugal',
      pt: 'Brasil & Portugal',
      hi: 'ब्राज़ील और पुर्तगाल',
      zh: '巴西与葡萄牙',
    },
  },
  {
    id: 'in_hi',
    flag: '🇮🇳',
    nativeName: 'भारत (India)',
    redditTag: 'r/india',
    names: {
      en: 'India',
      vi: 'Ấn Độ (India)',
      es: 'India',
      de: 'Indien',
      fr: 'Inde',
      pt: 'Índia',
      hi: 'भारत (India)',
      zh: '印度',
    },
  },
  {
    id: 'zh_cn',
    flag: '🇨🇳',
    nativeName: '中国 / 华语区',
    redditTag: 'r/China_irl',
    names: {
      en: 'China & Sinosphere',
      vi: 'Trung Quốc & Khối Hoa ngữ',
      es: 'China y Mundo Hispanohablante Chino',
      de: 'China & Sinosphäre',
      fr: 'Chine & Monde Sinophone',
      pt: 'China e Mundo Sinófono',
      hi: 'चीन और चीनी भाषी क्षेत्र',
      zh: '中国与华语文化圈',
    },
  },
];

export const REGION_META_BY_ID: Record<QuizRegion, RegionMeta> = {
  us_uk: SUPPORTED_REGIONS[0]!,
  vn: SUPPORTED_REGIONS[1]!,
  es_latam: SUPPORTED_REGIONS[2]!,
  de_dach: SUPPORTED_REGIONS[3]!,
  fr_franco: SUPPORTED_REGIONS[4]!,
  pt_br: SUPPORTED_REGIONS[5]!,
  in_hi: SUPPORTED_REGIONS[6]!,
  zh_cn: SUPPORTED_REGIONS[7]!,
};

export const isSupportedRegion = (val: unknown): val is QuizRegion =>
  typeof val === 'string' && Object.prototype.hasOwnProperty.call(REGION_META_BY_ID, val);

export const detectRegionFromLocaleAndTz = (
  localeStr?: string,
  timeZoneStr?: string
): QuizRegion => {
  const loc = (localeStr ?? '').toLowerCase();
  const tz = (timeZoneStr ?? '').toLowerCase();

  if (loc.startsWith('vi') || tz.includes('ho_chi_minh') || tz.includes('saigon')) return 'vn';
  if (
    loc.startsWith('zh') ||
    loc.endsWith('-cn') ||
    loc.endsWith('-tw') ||
    loc.endsWith('-hk') ||
    tz.includes('shanghai') ||
    tz.includes('chongqing') ||
    tz.includes('harbin') ||
    tz.includes('urumqi') ||
    tz.includes('hong_kong') ||
    tz.includes('taipei') ||
    tz.includes('macau')
  ) {
    return 'zh_cn';
  }
  if (loc.startsWith('hi') || loc.endsWith('-in') || tz.includes('kolkata') || tz.includes('calcutta')) {
    return 'in_hi';
  }
  if (
    loc.startsWith('de') ||
    tz.includes('berlin') ||
    tz.includes('vienna') ||
    tz.includes('zurich')
  ) {
    return 'de_dach';
  }
  if (
    loc.startsWith('pt') ||
    tz.includes('sao_paulo') ||
    tz.includes('fortaleza') ||
    tz.includes('recife') ||
    tz.includes('lisbon')
  ) {
    return 'pt_br';
  }
  if (
    loc.startsWith('fr') ||
    tz.includes('paris') ||
    tz.includes('montreal') ||
    tz.includes('brussels')
  ) {
    return 'fr_franco';
  }
  if (
    loc.startsWith('es') ||
    tz.includes('madrid') ||
    tz.includes('mexico') ||
    tz.includes('bogota') ||
    tz.includes('buenos_aires') ||
    tz.includes('santiago') ||
    tz.includes('lima')
  ) {
    return 'es_latam';
  }
  return 'us_uk';
};

export const resolveEffectiveRegion = (
  lang: Language,
  savedRegion: QuizRegion | 'auto',
  detectedBrowserRegion?: QuizRegion
): QuizRegion => {
  if (savedRegion !== 'auto') return savedRegion;
  if (lang !== 'en') {
    return LANGUAGE_META_BY_CODE[lang].defaultRegion;
  }
  return detectedBrowserRegion ?? 'us_uk';
};

type ExtraLang = 'es' | 'de' | 'fr' | 'pt' | 'hi' | 'zh';

export const EXTRA_STYLE_LABELS: Record<
  ExtraLang,
  Record<StyleTag, { name: string; shortName: string; setBonusName: string }>
> = {
  es: {
    daily: { name: 'Casual / Diario', shortName: 'Casual', setBonusName: 'Flujo Natural' },
    vintage: { name: 'Vintage / Retro', shortName: 'Vintage', setBonusName: 'Nostalgia Dorada' },
    hiphop: { name: 'Hiphop / Urbano', shortName: 'Urbano', setBonusName: 'Pulso Callejero' },
    elegant: { name: 'Elegante / Gala', shortName: 'Elegante', setBonusName: 'Gracia de Gala' },
    avant_garde: { name: 'Vanguardia / Raro', shortName: 'Vanguardia', setBonusName: 'Soberano Excéntrico' },
    cyber: { name: 'Cyber / Techwear', shortName: 'Cyber', setBonusName: 'Circuito Fotónico' },
    y2k: { name: 'Y2K / Ídolo Pop', shortName: 'Y2K', setBonusName: 'Supernova Pop' },
    cozy: { name: 'Acogedor / Cottage', shortName: 'Acogedor', setBonusName: 'Brisa Suave' },
  },
  de: {
    daily: { name: 'Alltag / Casual', shortName: 'Casual', setBonusName: 'Müheloser Stil' },
    vintage: { name: 'Vintage / Retro', shortName: 'Vintage', setBonusName: 'Goldene Nostalgie' },
    hiphop: { name: 'Hiphop / Streetwear', shortName: 'Street', setBonusName: 'Straßenpuls' },
    elegant: { name: 'Elegant / Gala', shortName: 'Elegant', setBonusName: 'Gala-Glanz' },
    avant_garde: { name: 'Avantgarde / Skurril', shortName: 'Avantgarde', setBonusName: 'Exzentrischer Thron' },
    cyber: { name: 'Cyber / Techwear', shortName: 'Cyber', setBonusName: 'Photonen-Schaltkreis' },
    y2k: { name: 'Y2K / Pop-Idol', shortName: 'Y2K', setBonusName: 'Pop-Supernova' },
    cozy: { name: 'Gemütlich / Landhaus', shortName: 'Gemütlich', setBonusName: 'Sanfte Brise' },
  },
  fr: {
    daily: { name: 'Quotidien / Casual', shortName: 'Casual', setBonusName: 'Allure Naturelle' },
    vintage: { name: 'Vintage / Rétro', shortName: 'Vintage', setBonusName: 'Nostalgie Dorée' },
    hiphop: { name: 'Hiphop / Streetwear', shortName: 'Street', setBonusName: 'Rythme Urbain' },
    elegant: { name: 'Élégant / Haute Couture', shortName: 'Élégant', setBonusName: 'Grâce de Gala' },
    avant_garde: { name: 'Avant-Garde / Insolite', shortName: 'Avant-Garde', setBonusName: 'Souverain Excentrique' },
    cyber: { name: 'Cyber / Techwear', shortName: 'Cyber', setBonusName: 'Circuit Photonique' },
    y2k: { name: 'Y2K / Idole Pop', shortName: 'Y2K', setBonusName: 'Supernova Pop' },
    cozy: { name: 'Cocooning / Champêtre', shortName: 'Cocooning', setBonusName: 'Douce Brise' },
  },
  pt: {
    daily: { name: 'Casual / Dia a Dia', shortName: 'Casual', setBonusName: 'Estilo Natural' },
    vintage: { name: 'Vintage / Retrô', shortName: 'Vintage', setBonusName: 'Nostalgia Dourada' },
    hiphop: { name: 'Hiphop / Urbano', shortName: 'Urbano', setBonusName: 'Batida de Rua' },
    elegant: { name: 'Elegante / Gala', shortName: 'Elegante', setBonusName: 'Brilho de Gala' },
    avant_garde: { name: 'Vanguarda / Exótico', shortName: 'Vanguarda', setBonusName: 'Soberano Excêntrico' },
    cyber: { name: 'Cyber / Techwear', shortName: 'Cyber', setBonusName: 'Circuito Fotônico' },
    y2k: { name: 'Y2K / Ídolo Pop', shortName: 'Y2K', setBonusName: 'Supernova Pop' },
    cozy: { name: 'Aconchegante / Campo', shortName: 'Aconchego', setBonusName: 'Brisa Suave' },
  },
  hi: {
    daily: { name: 'दैनिक / कैज़ुअल', shortName: 'दैनिक', setBonusName: 'सहज अंदाज़' },
    vintage: { name: 'विंटेज / रेट्रो', shortName: 'विंटेज', setBonusName: 'सुनहरी यादें' },
    hiphop: { name: 'हिपहॉप / स्ट्रीट', shortName: 'स्ट्रीट', setBonusName: 'स्ट्रीट धड़कन' },
    elegant: { name: 'एलीगेंट / शाही', shortName: 'शाही', setBonusName: 'गाला गरिमा' },
    avant_garde: { name: 'अवांट-गार्ड / अनोखा', shortName: 'अनोखा', setBonusName: 'अतरंगी सम्राट' },
    cyber: { name: 'साइबर / टेकवियर', shortName: 'साइबर', setBonusName: 'फ़ोटॉन सर्किट' },
    y2k: { name: 'Y2K / पॉप आइडल', shortName: 'Y2K', setBonusName: 'पॉप सुपरनोवा' },
    cozy: { name: 'कोज़ी / आरामदायक', shortName: 'आरामदायक', setBonusName: 'सुहानी हवा' },
  },
  zh: {
    daily: { name: '日常 / 休闲', shortName: '日常', setBonusName: '自在随行' },
    vintage: { name: '复古 / 怀旧', shortName: '复古', setBonusName: '流金岁月' },
    hiphop: { name: '嘻哈 / 街头', shortName: '街头', setBonusName: '街头律动' },
    elegant: { name: '高定 / 优雅', shortName: '高定', setBonusName: '红毯星辉' },
    avant_garde: { name: '先锋 / 奇想', shortName: '先锋', setBonusName: '怪诞君主' },
    cyber: { name: '赛博 / 机能', shortName: '赛博', setBonusName: '光子回路' },
    y2k: { name: 'Y2K / 千禧偶像', shortName: 'Y2K', setBonusName: '星光流行' },
    cozy: { name: '森系 / 治愈', shortName: '治愈', setBonusName: '晨风微暖' },
  },
};

export const EXTRA_ELEMENT_LABELS: Record<
  ExtraLang,
  Record<GarmentElement, { short: string; name: string }>
> = {
  es: {
    neon: { short: 'NEÓN', name: 'Pulso Neón' },
    water: { short: 'AGUA', name: 'Marea Cristalina' },
    electric: { short: 'RAYO', name: 'Arco Voltaico' },
    light: { short: 'LUZ', name: 'Halo Solar' },
    earth: { short: 'TIERRA', name: 'Roca Ancestral' },
    sand: { short: 'ARENA', name: 'Duna Dorada' },
    leaf: { short: 'HOJA', name: 'Brisa Botánica' },
    creature: { short: 'BESTIA', name: 'Espíritu Místico' },
  },
  de: {
    neon: { short: 'NEON', name: 'Neon-Impuls' },
    water: { short: 'WASSER', name: 'Kristallflut' },
    electric: { short: 'BLITZ', name: 'Lichtbogen' },
    light: { short: 'LICHT', name: 'Sonnenhalo' },
    earth: { short: 'ERDE', name: 'Urgestein' },
    sand: { short: 'SAND', name: 'Goldene Düne' },
    leaf: { short: 'BLATT', name: 'Blätterwind' },
    creature: { short: 'WESEN', name: 'Geistertier' },
  },
  fr: {
    neon: { short: 'NÉON', name: 'Onde Néon' },
    water: { short: 'EAU', name: 'Marée Cristalline' },
    electric: { short: 'ÉCLAIR', name: 'Arc Voltaïque' },
    light: { short: 'LUMIÈRE', name: 'Halo Solaire' },
    earth: { short: 'TERRE', name: 'Roche Ancienne' },
    sand: { short: 'SABLE', name: 'Dune Dorée' },
    leaf: { short: 'FEUILLE', name: 'Brise Botanique' },
    creature: { short: 'ESPRIT', name: 'Créature Mystique' },
  },
  pt: {
    neon: { short: 'NEON', name: 'Pulso Neon' },
    water: { short: 'ÁGUA', name: 'Maré Cristalina' },
    electric: { short: 'RAIO', name: 'Arco Elétrico' },
    light: { short: 'LUZ', name: 'Halo Solar' },
    earth: { short: 'TERRA', name: 'Rocha Ancestral' },
    sand: { short: 'AREIA', name: 'Duna Dourada' },
    leaf: { short: 'FOLHA', name: 'Brisa Botânica' },
    creature: { short: 'FERA', name: 'Criatura Mística' },
  },
  hi: {
    neon: { short: 'नियॉन', name: 'नियॉन तरंग' },
    water: { short: 'जल', name: 'क्रिस्टल धारा' },
    electric: { short: 'विद्युत', name: 'बिजली चमक' },
    light: { short: 'प्रकाश', name: 'सूर्य आभा' },
    earth: { short: 'पृथ्वी', name: 'प्राचीन शिला' },
    sand: { short: 'रेत', name: 'सुनहरा टीला' },
    leaf: { short: 'पत्ती', name: 'वनस्पति पवन' },
    creature: { short: 'जीव', name: 'रहस्यमयी जीव' },
  },
  zh: {
    neon: { short: '霓虹', name: '霓虹流光' },
    water: { short: '流水', name: '清泉潮汐' },
    electric: { short: '雷电', name: '电弧闪耀' },
    light: { short: '圣光', name: '日冕光环' },
    earth: { short: '大地', name: '古岩晶脉' },
    sand: { short: '流沙', name: '金沙风暴' },
    leaf: { short: '繁花', name: '樱叶清风' },
    creature: { short: '灵兽', name: '幻灵瑞兽' },
  },
};

export const EXTRA_TOPIC_META: Record<
  ExtraLang,
  Record<QuizTopic, { short: string; label: string; buffLabel: string; summary: string }>
> = {
  es: {
    lifestyle: { short: 'Vida', label: 'Estilo de Vida', buffLabel: 'Calma Cálida', summary: '+25% puntos a prendas Casual y Acogedoras' },
    culture: { short: 'Cultura', label: 'Cultura y Arte', buffLabel: 'Legado Dorado', summary: '+30% puntos a prendas Vintage y Elegantes' },
    language: { short: 'Memes', label: 'Idioma y Memes', buffLabel: 'Chispa Viral', summary: '+30% puntos a prendas Hiphop y Y2K' },
    science: { short: 'Ciencia', label: 'Ciencia y Tech', buffLabel: 'Genio Fotónico', summary: '+35% puntos a prendas Cyber / Techwear' },
    pop: { short: 'Pop', label: 'Cultura Pop', buffLabel: 'Flash Estelar', summary: '+20% bono a prendas Raras y foco en Ronda 2' },
    animals: { short: 'Fauna', label: 'Animales y Natura', buffLabel: 'Aura Salvaje', summary: '+35% puntos a prendas Vanguardia y Acogedoras' },
    fashion: { short: 'Moda', label: 'Historia de la Moda', buffLabel: 'Corona Icónica', summary: 'Multiplica ×1.5 la sinergia de conjunto' },
  },
  de: {
    lifestyle: { short: 'Alltag', label: 'Lifestyle & Alltag', buffLabel: 'Warme Ruhe', summary: '+25% Stilbonus für Casual- & Gemütlich-Teile' },
    culture: { short: 'Kultur', label: 'Kultur & Kunst', buffLabel: 'Goldenes Erbe', summary: '+30% Stilbonus für Vintage- & Elegant-Teile' },
    language: { short: 'Memes', label: 'Sprache & Memes', buffLabel: 'Viraler Funke', summary: '+30% Stilbonus für Hiphop- & Y2K-Teile' },
    science: { short: 'Wissen', label: 'Wissenschaft & Tech', buffLabel: 'Photonen-Genie', summary: '+35% Stilbonus für Cyber- / Techwear-Teile' },
    pop: { short: 'Pop', label: 'Stars & Popkultur', buffLabel: 'Blitzlicht', summary: '+20% Bonus für seltene Teile & Runde 2' },
    animals: { short: 'Natur', label: 'Tiere & Natur', buffLabel: 'Wilde Aura', summary: '+35% Stilbonus für Avantgarde & Gemütlich' },
    fashion: { short: 'Mode', label: 'Modegeschichte', buffLabel: 'Ikonen-Krone', summary: 'Verstärkt den Set-Synergie-Bonus um ×1,5' },
  },
  fr: {
    lifestyle: { short: 'Vie', label: 'Art de Vivre', buffLabel: 'Sérénité Chaude', summary: '+25% bonus pour les pièces Casual & Cocooning' },
    culture: { short: 'Culture', label: 'Culture & Art', buffLabel: 'Héritage Doré', summary: '+30% bonus pour les pièces Vintage & Élégantes' },
    language: { short: 'Mèmes', label: 'Langue & Mèmes', buffLabel: 'Étincelle Virale', summary: '+30% bonus pour les pièces Hiphop & Y2K' },
    science: { short: 'Science', label: 'Science & Tech', buffLabel: 'Génie Photon', summary: '+35% bonus pour les pièces Cyber / Techwear' },
    pop: { short: 'Pop', label: 'Culture Pop', buffLabel: 'Flash Star', summary: '+20% bonus sur les pièces Rares & Manche 2' },
    animals: { short: 'Nature', label: 'Faune & Nature', buffLabel: 'Aura Sauvage', summary: '+35% bonus pour Avant-Garde & Cocooning' },
    fashion: { short: 'Mode', label: 'Histoire de la Mode', buffLabel: 'Couronne Icône', summary: 'Amplifie le bonus de tenue complète ×1,5' },
  },
  pt: {
    lifestyle: { short: 'Vida', label: 'Estilo de Vida', buffLabel: 'Calma Quente', summary: '+25% bônus para peças Casual e Aconchego' },
    culture: { short: 'Cultura', label: 'Cultura e Arte', buffLabel: 'Herança Dourada', summary: '+30% bônus para peças Vintage e Elegantes' },
    language: { short: 'Memes', label: 'Idioma e Memes', buffLabel: 'Faísca Viral', summary: '+30% bônus para peças Hiphop e Y2K' },
    science: { short: 'Ciência', label: 'Ciência e Tech', buffLabel: 'Gênio Fotônico', summary: '+35% bônus para peças Cyber / Techwear' },
    pop: { short: 'Pop', label: 'Cultura Pop', buffLabel: 'Flash VIP', summary: '+20% bônus em peças Raras e Rodada 2' },
    animals: { short: 'Fauna', label: 'Animais e Natureza', buffLabel: 'Aura Selvagem', summary: '+35% bônus para Vanguarda e Aconchego' },
    fashion: { short: 'Moda', label: 'História da Moda', buffLabel: 'Coroa Icônica', summary: 'Multiplica o bônus de conjunto por ×1,5' },
  },
  hi: {
    lifestyle: { short: 'जीवन', label: 'जीवनशैली व दिनचर्या', buffLabel: 'सुकून आभा', summary: 'दैनिक व आरामदायक कपड़ों पर +25% बोनस' },
    culture: { short: 'संस्कृति', label: 'संस्कृति व कला', buffLabel: 'स्वर्ण विरासत', summary: 'विंटेज व शाही कपड़ों पर +30% बोनस' },
    language: { short: 'मीम्स', label: 'भाषा व इंटरनेट मीम्स', buffLabel: 'वायरल चिंगारी', summary: 'हिपहॉप व Y2K कपड़ों पर +30% बोनस' },
    science: { short: 'विज्ञान', label: 'विज्ञान व तकनीक', buffLabel: 'फ़ोटॉन प्रतिभा', summary: 'साइबर / टेकवियर कपड़ों पर +35% बोनस' },
    pop: { short: 'पॉप', label: 'पॉप संस्कृति व सिनेमा', buffLabel: 'कैमरा फ़्लैश', summary: 'दुर्लभ कपड़ों व राउंड 2 में +20% बोनस' },
    animals: { short: 'प्रकृति', label: 'जीव-जंतु व प्रकृति', buffLabel: 'वन्य आभा', summary: 'अनोखे व आरामदायक कपड़ों पर +35% बोनस' },
    fashion: { short: 'फ़ैशन', label: 'फ़ैशन इतिहास', buffLabel: 'आइकॉन ताज', summary: 'सेट बोनस को ×1.5 गुना बढ़ाता है' },
  },
  zh: {
    lifestyle: { short: '日常', label: '生活与日常', buffLabel: '从容气场', summary: '日常与治愈系服饰得分加成 +25%' },
    culture: { short: '文化', label: '文化与艺术', buffLabel: '黄金底蕴', summary: '复古与高定服饰得分加成 +30%' },
    language: { short: '热梗', label: '语言与网络热梗', buffLabel: '潮流火花', summary: '街头嘻哈与 Y2K 服饰得分加成 +30%' },
    science: { short: '科技', label: '科学与前沿科技', buffLabel: '光子天才', summary: '赛博机能风服饰得分加成 +35%' },
    pop: { short: '娱乐', label: '流行文化与影视', buffLabel: '聚光灯环', summary: '稀有单品及第 2 轮舞台焦点加成 +20%' },
    animals: { short: '自然', label: '动物与自然奇观', buffLabel: '自然灵气', summary: '先锋奇想与治愈系服饰得分加成 +35%' },
    fashion: { short: '时尚', label: '时尚与服饰史', buffLabel: '传奇王冠', summary: '套装共鸣加成分数提升至 ×1.5 倍' },
  },
};

export const EXTRA_BUFF_LABELS: Record<ExtraLang, Record<AuraBuffId, string>> = {
  es: {
    grounded: 'Calma Cálida',
    heritage: 'Legado Dorado',
    viral: 'Chispa Viral',
    genius: 'Genio Fotónico',
    spotlight: 'Flash Estelar',
    wild: 'Aura Salvaje',
    iconic: 'Corona Icónica',
  },
  de: {
    grounded: 'Warme Ruhe',
    heritage: 'Goldenes Erbe',
    viral: 'Viraler Funke',
    genius: 'Photonen-Genie',
    spotlight: 'Blitzlicht',
    wild: 'Wilde Aura',
    iconic: 'Ikonen-Krone',
  },
  fr: {
    grounded: 'Sérénité Chaude',
    heritage: 'Héritage Doré',
    viral: 'Étincelle Virale',
    genius: 'Génie Photon',
    spotlight: 'Flash Star',
    wild: 'Aura Sauvage',
    iconic: 'Couronne Icône',
  },
  pt: {
    grounded: 'Calma Quente',
    heritage: 'Herança Dourada',
    viral: 'Faísca Viral',
    genius: 'Gênio Fotônico',
    spotlight: 'Flash VIP',
    wild: 'Aura Selvagem',
    iconic: 'Coroa Icônica',
  },
  hi: {
    grounded: 'सुकून आभा',
    heritage: 'स्वर्ण विरासत',
    viral: 'वायरल चिंगारी',
    genius: 'फ़ोटॉन प्रतिभा',
    spotlight: 'कैमरा फ़्लैश',
    wild: 'वन्य आभा',
    iconic: 'आइकॉन ताज',
  },
  zh: {
    grounded: '从容气场',
    heritage: '黄金底蕴',
    viral: '潮流火花',
    genius: '光子天才',
    spotlight: '聚光灯环',
    wild: '自然灵气',
    iconic: '传奇王冠',
  },
};

export const EXTRA_DIFFICULTY_LABELS: Record<ExtraLang, Record<QuizDifficulty, string>> = {
  es: { easy: 'Fácil', medium: 'Normal', hard: 'Difícil', super_hard: 'Súper Difícil' },
  de: { easy: 'Leicht', medium: 'Mittel', hard: 'Schwer', super_hard: 'Extrem' },
  fr: { easy: 'Facile', medium: 'Moyen', hard: 'Difficile', super_hard: 'Extrême' },
  pt: { easy: 'Fácil', medium: 'Médio', hard: 'Difícil', super_hard: 'Super Difícil' },
  hi: { easy: 'आसान', medium: 'मध्यम', hard: 'कठिन', super_hard: 'अति कठिन' },
  zh: { easy: '简单', medium: '普通', hard: '困难', super_hard: '极难挑战' },
};

export const EXTRA_NPCS: Record<
  ExtraLang,
  Record<string, { name: string; role: string; greeting: string }>
> = {
  es: {
    npc_barista: { name: 'Barista Milo', role: 'Experto en Café y Jerga Urbana', greeting: '¡Acabo de preparar un espresso perfecto! ¿Probamos Estilo de Vida o Memes locales?' },
    npc_photographer: { name: 'Fotógrafa Zara', role: 'Lente de Moda y Cultura Pop', greeting: '¡No te muevas, ese look brilla! Responde sobre Moda o Pop para encender los flashes.' },
    npc_critic: { name: 'Profesor Búho Hoot', role: 'Erudito en Ciencia y Cultura', greeting: 'Mi grimorio solo pregunta Ciencia y Patrimonio Cultural. ¿Aceptas el reto?' },
    npc_beggar: { name: 'Viejo Sabio Don Braulio', role: 'Filósofo Callejero y Refranes', greeting: 'Jeje... Ropa muy fina, ¿pero dominas la Cultura y los Dichos de nuestras calles?' },
    npc_billionaire: { name: 'Magnate Don Aurelio', role: 'Inversor de Alta Costura y Tech', greeting: '¡Jajaja! ¡Mi tiempo vale oro! Demuestra tu nivel en Ciencia y Moda de lujo.' },
    npc_single_mom: { name: 'Mamá Elena y Bebé Leo', role: 'Vida Diaria y Naturaleza', greeting: '¡Mira, el pequeño Leo te saluda! Charlemos sobre Vida Diaria o Animales y Naturaleza.' },
  },
  de: {
    npc_barista: { name: 'Barista Milo', role: 'Kaffee- & Slang-Kenner', greeting: 'Frischer Espresso! Lust auf eine schnelle Frage zu Lifestyle oder Internet-Memes?' },
    npc_photographer: { name: 'Fotografin Zara', role: 'Mode- & Popkultur-Linse', greeting: 'Bleib genauso stehen! Zeig dein Wissen in Modegeschichte oder Popkultur!' },
    npc_critic: { name: 'Professor Eule Hoot', role: 'Gelehrter für Wissenschaft & Kultur', greeting: 'Mein Foliant prüft ausschließlich Wissenschaft und Weltkultur. Bereit?' },
    npc_beggar: { name: 'Straßenweiser Opa Karl', role: 'Volkskultur & Straßensprache', greeting: 'Hehe... Schickes Outfit, aber kennst du auch Kultur und echte Straßensprichwörter?' },
    npc_billionaire: { name: 'Tycoon Baron Goldbauch', role: 'Luxusmode- & Tech-Magnat', greeting: 'Hahaha! Zeit ist Geld! Beweise dich in Wissenschaft und Haute Couture!' },
    npc_single_mom: { name: 'Mama Clara & Baby Emil', role: 'Familienalltag & Tierwelt', greeting: 'Schau mal, Baby Emil winkt dir zu! Lass uns über Alltag oder Tiere & Natur plaudern.' },
  },
  fr: {
    npc_barista: { name: 'Milo le Barista', role: 'Maître Café & Argot Urbain', greeting: 'Un espresso tout chaud ! On teste ton flair en Art de vivre ou Mèmes ?' },
    npc_photographer: { name: 'Zara Photographe', role: 'Objectif Mode & Culture Pop', greeting: 'Garde la pose ! Réponds en Histoire de la Mode ou Pop pour illuminer le pavé !' },
    npc_critic: { name: 'Professeur Hibou Hoot', role: 'Érudit Sciences & Patrimoine', greeting: 'Mon grimoire interroge uniquement Sciences et Culture. Prêt pour le défi ?' },
    npc_beggar: { name: 'Père Gaspard le Sage', role: 'Traditions & Proverbes de Rue', greeting: 'Héhé... Belle tenue, mais connais-tu la Culture et les expressions du quartier ?' },
    npc_billionaire: { name: 'Magnat Monsieur Lingot', role: 'Mécène Luxe & Haute Technologie', greeting: 'Hahaha ! Mon temps vaut de l’or ! Épate-moi en Sciences et Haute Couture !' },
    npc_single_mom: { name: 'Maman Camille & Bébé Léo', role: 'Quotidien & Faune Naturelle', greeting: 'Oh, bébé Léo te fait coucou ! Parlons Art de vivre ou Animales & Nature.' },
  },
  pt: {
    npc_barista: { name: 'Barista Milo', role: 'Mestre do Café & Gírias', greeting: 'Cafezinho fresco na hora! Vamos testar Estilo de Vida ou Memes da internet?' },
    npc_photographer: { name: 'Fotógrafa Zara', role: 'Lente de Moda & Cultura Pop', greeting: 'Segura essa pose! Responda sobre Moda ou Cultura Pop para brilhar nos flashes!' },
    npc_critic: { name: 'Professor Coruja Hoot', role: 'Sábio de Ciência & Cultura', greeting: 'Meu livro antigo cobra apenas Ciência e Patrimônio Cultural. Topa o desafio?' },
    npc_beggar: { name: 'Vovô Tião da Calçada', role: 'Cultura Popular & Provérbios', greeting: 'Hehe... Roupa chique, mas será que conhece a Cultura e os ditados da rua?' },
    npc_billionaire: { name: 'Magnata Barão Dourado', role: 'Investidor de Luxo & Tecnologia', greeting: 'Hahaha! Tempo é ouro! Mostre seu talento em Ciência e Alta Moda!' },
    npc_single_mom: { name: 'Mamãe Sofia & Bebê Theo', role: 'Cotidiano & Animais', greeting: 'Olha, o pequeno Theo acenou pra você! Vamos falar de Vida Diária ou Natureza?' },
  },
  hi: {
    npc_barista: { name: 'बरिस्ता मिलो', role: 'चाय-कॉफ़ी और स्ट्रीट स्लैंग उस्ताद', greeting: 'ताज़ा कॉफ़ी तैयार है! जीवनशैली या इंटरनेट मीम्स पर सवाल हो जाए?' },
    npc_photographer: { name: 'फ़ोटोग्राफ़र ज़ारा', role: 'फ़ैशन और पॉप संस्कृति लेंस', greeting: 'पोज़ बनाए रखें! फ़ैशन इतिहास या पॉप संस्कृति के सवाल से चमक बढ़ाएँ!' },
    npc_critic: { name: 'प्रोफ़ेसर उल्लू हूट', role: 'विज्ञान व संस्कृति विद्वान', greeting: 'मेरी प्राचीन पुस्तक केवल विज्ञान और संस्कृति पूछती है। तैयार हैं?' },
    npc_beggar: { name: 'बाबा कबीर फ़कीर', role: 'लोक संस्कृति व मुहावरे', greeting: 'हेहे... कपड़े तो शानदार हैं, पर क्या अपनी संस्कृति और लोक भाषा जानते हो?' },
    npc_billionaire: { name: 'सेठ धनराज करोड़पति', role: 'लक्ज़री फ़ैशन व टेक दिग्गज', greeting: 'हाहाहा! मेरा हर पल कीमती है! विज्ञान और शाही फ़ैशन में अपना दम दिखाओ!' },
    npc_single_mom: { name: 'माँ मीरा और नन्हा आरव', role: 'दैनिक जीवन व प्रकृति', greeting: 'देखो नन्हा आरव हाथ हिला रहा है! जीवनशैली या जीव-जंतु व प्रकृति पर बात करें?' },
  },
  zh: {
    npc_barista: { name: '咖啡师米洛', role: '手冲咖啡与街头热梗达人', greeting: '刚萃好一杯香浓浓缩！来聊聊生活日常还是网络热梗？' },
    npc_photographer: { name: '街拍摄影师扎拉', role: '时尚史与流行文化镜头', greeting: '保持这个姿势别动！答对时尚或流行娱乐题，闪光灯为你全开！' },
    npc_critic: { name: '猫头鹰胡特教授', role: '科学与文化学者', greeting: '我的古籍只考专长领域：前沿科学与文化底蕴。准备好接招了吗？' },
    npc_beggar: { name: '街头隐士老巴', role: '民俗文化与市井俚语', greeting: '呵呵……衣裳倒是挺鲜亮，可你懂咱们街头的文化底蕴与民间妙语吗？' },
    npc_billionaire: { name: '富豪金大亨', role: '高定奢品与科技投资巨鳄', greeting: '哈哈哈！我的时间寸秒寸金！在科学与高定时尚上证明你的实力吧！' },
    npc_single_mom: { name: '单亲妈妈小梅与宝宝', role: '温馨日常与自然萌宠', greeting: '看，怀里的小宝宝在朝你挥手呢！和我们聊聊生活日常或自然动物吧！' },
  },
};

export const EXTRA_JUDGES: Record<
  ExtraLang,
  Record<JudgeId, { name: string; title: string; hintText: string }>
> = {
  es: {
    red_tape: { name: 'Comisario Burocracia', title: 'Director de Permisos de Pasarela', hintText: 'Ama bolsos prácticos y estilo Calma; odia mezclar 3+ estilos, acepta Café (-15C).' },
    hoa_brenda: { name: 'Presidenta Vecinal Brenda', title: 'Vigilante del Presupuesto', hintText: 'Premia looks económicos (<=400C), multa el lujo excesivo. ¡NUNCA la sobornes!' },
    moonbeam: { name: 'Mística Luzlunar', title: 'Consultora de Mercurio Retrógrado', hintText: 'Elige un estilo de suerte y uno maldito cada día; teme apelaciones de Ciencia.' },
    hr_susan: { name: 'Vicepresidenta Susan (RR. HH.)', title: 'Directora de Sinergia y KPIs', hintText: 'Premia a quien intenta Quiz Difícil y acepta Culpar al Rival.' },
    automod: { name: 'AutoMod-9000', title: 'Bot Moderador de Subreddit', hintText: 'Penaliza ropa básica repetida, destaca looks Cyber. ¡Falla ante apelación Viral/Ciencia!' },
    bella_ego: { name: 'Bella Von Ego', title: 'Excampeona Celosa', hintText: 'Envidia a los líderes, pero adora Y2K/Elegante y un buen Espresso (-15C).' },
    monsieur_void: { name: 'Monsieur Void', title: 'Crítico Postmoderno', hintText: 'Odia conjuntos uniformes; ama el caos de 3+ estilos y detesta Culpar al Rival.' },
    timmy_rules: { name: 'Inspector Timmy Reglas', title: 'Auditor Fiscal del Pasillo', hintText: 'Audita Aura inflada en ropa barata y multa sobornos según la Cláusula 99.' },
    officer_bob: { name: 'Oficial Bob', title: 'Seguridad Nocturna del Teatro', hintText: 'Desconfía de gafas oscuras sin gorra; adora looks Casual/Acogedores y café helado.' },
    nana_halo: { name: 'Abuela Nana Halo', title: 'Ángel Guardián de la Pasarela', hintText: 'Anula multas injustas, devuelve sobornos +10C y bendice la humildad callejera.' },
  },
  de: {
    red_tape: { name: 'Kommissar Amtsschimmel', title: 'Direktor für Laufsteg-Genehmigungen', hintText: 'Liebt Alltagstaschen & klare Sets, hasst 3+ Stilmixe, nimmt Kaffee-Gebühr an.' },
    hoa_brenda: { name: 'Hausvorstand Brenda', title: 'Nachbarschafts- & Budgetwächterin', hintText: 'Belohnt sparsame Outfits (<=400C), straft Protz ab. NIEMALS bestechen!' },
    moonbeam: { name: 'Mystikerin Mondstrahl', title: 'Astro- & Kristallberaterin', hintText: 'Wählt täglich Glücks- & Fluchstil; knickt bei Wissenschafts-Einspruch sofort ein!' },
    hr_susan: { name: 'VP Susan (HR & KPIs)', title: 'Chief Synergy Officer', hintText: 'Befördert mutige Schwer-Quiz-Spieler und liebt Rivalen-Beschuldigungen.' },
    automod: { name: 'AutoMod-9000', title: 'Subreddit-Moderationsbot', hintText: 'Blockiert Standard-Startkleidung, pinnt Cyber-Looks. Stürzt bei Wissenschafts-Einspruch ab!' },
    bella_ego: { name: 'Bella Von Ego', title: 'Eifersüchtige Ex-Meisterin', hintText: 'Neidet Spitzenreitern Punkte, liebt Y2K/Elegant sowie Espresso-Bestechung.' },
    monsieur_void: { name: 'Monsieur Void', title: 'Postmoderner Kunstkritiker', hintText: 'Hasst uniforme Sets, feiert wildes 3+-Stil-Chaos, verachtet Petzen.' },
    timmy_rules: { name: 'Regelhüter Timmy', title: 'Pedantischer Steuerprüfer', hintText: 'Prüft hohe Aura auf billiger Kleidung und bestraft Bestechung nach Klausel 99.' },
    officer_bob: { name: 'Wachtmeister Bob', title: 'Nachtschicht-Sicherheitschef', hintText: 'Misstraut Sonnenbrillen drinnen; liebt ehrliche Casual-Looks & Eiskaffee.' },
    nana_halo: { name: 'Oma Nana Halo', title: 'Geheimer Schutzengel des Laufstegs', hintText: 'Löscht unfaire Strafen, erstattet Kaffee-Münzen +10C und segnet Underdogs!' },
  },
  fr: {
    red_tape: { name: 'Commissaire Paperasse', title: 'Directeur des Permis du Défilé', hintText: 'Aime les cabas pratiques et les ensembles nets ; accepte volontiers un Café (-15C).' },
    hoa_brenda: { name: 'Présidente Brenda', title: 'Gardienne du Budget de Quartier', hintText: 'Récompense les tenues sobres (<=400C), punit le luxe tape-à-l’œil. Ne JAMAIS soudoyer !' },
    moonbeam: { name: 'Mystique Clair-de-Lune', title: 'Consultante Mercure Rétrograde', hintText: 'Tire un style porte-bonheur chaque jour ; cède devant un appel Scientifique !' },
    hr_susan: { name: 'VP Susan (RH & KPI)', title: 'Directrice Synergie & Performance', hintText: 'Valorise ceux qui tentent les Quiz Difficiles et adore Dénoncer un rival.' },
    automod: { name: 'AutoMod-9000', title: 'Robot Modérateur du Subreddit', hintText: 'Bannit les tenues de départ basiques, épingle le Cyber. Plante face à un appel Viral/Science !' },
    bella_ego: { name: 'Bella Von Ego', title: 'Ex-Championne Capricieuse', hintText: 'Jalouse les favoris mais adore le Y2K/Élégant et l’espresso offert en coulisses.' },
    monsieur_void: { name: 'Monsieur Void', title: 'Critique d’Art Post-Moderne', hintText: 'Déteste l’uniformité, vénère le chaos Avant-Garde et méprise la délation.' },
    timmy_rules: { name: 'Timmy le Règlement', title: 'Contrôleur Fiscal tatillon', hintText: 'Vérifie les écarts Aura/prix et sanctionne tout pot-de-vin (Clause 99).' },
    officer_bob: { name: 'Agent Bob', title: 'Sécurité de Nuit du Théâtre', hintText: 'Se méfie des lunettes noires en salle ; adore les tenues Cosy et le café glacé.' },
    nana_halo: { name: 'Mamie Nana Halo', title: 'Sainte Patronne Secrète du Podium', hintText: 'Efface les amendes abusives, rembourse le café +10C et bénit les audacieux !' },
  },
  pt: {
    red_tape: { name: 'Comissário Burocrata', title: 'Diretor de Alvarás da Passarela', hintText: 'Ama bolsas práticas e conjuntos alinhados; aceita Taxa do Cafezinho (-15C).' },
    hoa_brenda: { name: 'Síndica Brenda', title: 'Fiscal do Condomínio e Orçamento', hintText: 'Premia looks econômicos (<=400C) e multa ostentação. NUNCA tente suborná-la!' },
    moonbeam: { name: 'Mística Luar', title: 'Consultora de Mercúrio Retrógrado', hintText: 'Sorteia um estilo de sorte e um azarado; treme diante de Recurso Científico!' },
    hr_susan: { name: 'VP Susan (RH & KPIs)', title: 'Diretora de Sinergia Corporativa', hintText: 'Promove quem encara Quiz Difícil e adora Culpar Concorrente.' },
    automod: { name: 'AutoMod-9000', title: 'Bot Moderador do Subreddit', hintText: 'Pune roupa inicial repetida, fixa looks Cyber. Trava com Recurso Viral/Ciência!' },
    bella_ego: { name: 'Bella Von Ego', title: 'Ex-Campeã Vaidosíssima', hintText: 'Inveja líderes, mas ama Y2K/Elegante e um expresso servido nos bastidores.' },
    monsieur_void: { name: 'Monsieur Void', title: 'Crítico de Arte Pós-Moderno', hintText: 'Odeia conjuntos certinhos; idolatra o caos de 3+ estilos e odeia fofoca.' },
    timmy_rules: { name: 'Timmy das Regras', title: 'Auditor Fiscal Implacável', hintText: 'Audita Aura alta em roupa barata e multa subornos pela Cláusula 99.' },
    officer_bob: { name: 'Guarda Bob', title: 'Segurança Noturno do Teatro', hintText: 'Suspeita de óculos escuros no salão; adora looks Casuais e café gelado.' },
    nana_halo: { name: 'Vovó Nana Halo', title: 'Guardiã Secreta da Passarela', hintText: 'Cancela multas injustas, devolve o café +10C e abençoa quem luta na raça!' },
  },
  hi: {
    red_tape: { name: 'कमिश्नर लाल-फ़ीता', title: 'रनवे परमिट एवं नियम निदेशक', hintText: 'साफ़ सेट और टोट बैग पसंद करते हैं; कॉफ़ी भेंट (-15C) खुशी से स्वीकारते हैं।' },
    hoa_brenda: { name: 'सोसाइटी अध्यक्षा ब्रेंडा', title: 'बजट व अनुशासन निरीक्षक', hintText: 'किफ़ायती कपड़ों (<=400C) को इनाम देती हैं। इन्हें कभी रिश्वत न दें!' },
    moonbeam: { name: 'मिस्टिक मूनबीम', title: 'ग्रह-नक्षत्र व क्रिस्टल सलाहकार', hintText: 'रोज़ एक शुभ व अशुभ स्टाइल चुनती हैं; विज्ञान अपील से तुरंत मान जाती हैं!' },
    hr_susan: { name: 'वीपी सुज़न (HR व KPI)', title: 'चीफ़ सिनर्जी ऑफ़िसर', hintText: 'कठिन क्विज़ खेलने वालों को सराहती हैं और प्रतिद्वंद्वी पर दोष मढ़ना पसंद करती हैं।' },
    automod: { name: 'ऑटोमॉड-9000', title: 'सबरेडिट मॉडरेशन बॉट', hintText: 'डिफ़ॉल्ट कपड़ों को हटाता है, साइबर लुक पिन करता है। वायरल/विज्ञान अपील से क्रैश!' },
    bella_ego: { name: 'बेला वॉन ईगो', title: 'पूर्व चैंपियन दिवा', hintText: 'टॉप खिलाड़ियों से जलती हैं, पर Y2K/शाही लुक और एस्प्रेसो भेंट पर फिदा!' },
    monsieur_void: { name: 'मॉन्सियर वॉइड', title: 'आधुनिक कला समीक्षक', hintText: 'एक-जैसे सेट से नफ़रत, 3+ स्टाइल के अतरंगी मेल से प्यार; चुगली सख़्त नापसंद।' },
    timmy_rules: { name: 'नियम वकील टिम्मी', title: 'ऑडिट व नियम निरीक्षक', hintText: 'सस्ते कपड़ों पर ज़्यादा आभा की जाँच करता है और रिश्वत पर धारा 99 लगाता है।' },
    officer_bob: { name: 'अफ़सर बॉब', title: 'नाइट-शिफ़्ट सुरक्षा प्रमुख', hintText: 'हॉल में काले चश्मे पर शक करते हैं; सादे-आरामदायक कपड़े और आइस्ड कॉफ़ी पसंद!' },
    nana_halo: { name: 'दादी नाना हेलो', title: 'रनवे की गुप्त संरक्षक संत', hintText: 'सारे अन्यायपूर्ण जुर्माने माफ़ करती हैं और रिश्वत के सिक्के +10C लौटाती हैं!' },
  },
  zh: {
    red_tape: { name: '行政专员老章', title: '秀场批文与消防审批局长', hintText: '偏爱实用帆布包与整洁套装，讨厌 3 种以上混搭；乐意收下咖啡疏通费 (-15C)。' },
    hoa_brenda: { name: '居委会主任布兰达', title: '社区风纪与预算监督员', hintText: '嘉奖节俭穿搭 (<=400C)，重罚铺张奢华。千万别贿赂她！' },
    moonbeam: { name: '占星师月光仙子', title: '水逆与水晶能量顾问', hintText: '每日随机钦点幸运与禁忌风格；一旦遇到科学申诉就会当场理亏加分！' },
    hr_susan: { name: '人事副总裁苏珊', title: '首席协同与 KPI 考核官', hintText: '赏识敢于挑战困难问答的选手，并且吃“甩锅对手”这一套。' },
    automod: { name: 'AutoMod-9000 机器人', title: 'Subreddit 自动版主', hintText: '严打初始白板装，置顶赛博穿搭；用热梗或科学申诉能让它直接宕机送分！' },
    bella_ego: { name: '贝拉·冯·傲娇', title: '善妒的前任秀场女皇', hintText: '嫉妒高分领跑者，但迷恋 Y2K/高定风，后台送杯浓缩咖啡 (-15C) 就能哄开心。' },
    monsieur_void: { name: '虚无先生', title: '后现代解构艺术评论家', hintText: '痛恨整齐划一的套装，狂热追捧 3+ 风格怪诞混搭，鄙视打小报告。' },
    timmy_rules: { name: '教条审计员提米', title: '走廊税务与合规稽查', hintText: '严查廉价衣服上的高额气场，并依据第 99 条款重罚一切贿赂行为！' },
    officer_bob: { name: '夜班保安鲍勃', title: '剧院门禁安保队长', hintText: '警惕室内不戴帽却戴墨镜的人；喜欢朴素治愈穿搭和一杯冰咖啡。' },
    nana_halo: { name: '光环外婆娜娜', title: '秀场秘密守护天使', hintText: '抹除一切不公罚分，退还咖啡钱并倒贴 +10 金币，眷顾逆风翻盘的草根选手！' },
  },
};

export const EXTRA_MEMOS: Record<
  ExtraLang,
  Record<string, { title: string; text: string }>
> = {
  es: {
    memo_sunglasses: { title: 'Directiva 01-B', text: 'Prohibido llevar gafas oscuras o visores bajo techo sin gorra/sombrero (-12 pts).' },
    memo_luxury_audit: { title: 'Auditoría de Lujo', text: 'Looks con 2+ prendas Raras pagan -10 pts de impuesto salvo que tengan Flash Estelar.' },
    memo_scholar_fasttrack: { title: 'Vía Rápida Erudita', text: 'Acertar 1+ Quiz Difícil otorga +15 pts directos en la Ronda 1.' },
    amend_waxed_floor: { title: 'Enmienda: Piso Encerado', text: 'Piso recién pulido: Tacones de Cristal y Botas Resorte pagan -10 pts de seguro.' },
    amend_casual_reversal: { title: 'Orden: Giro Casual', text: '¡El salón VIP pide frescura! +20 pts a conjuntos Casual o Acogedores en Ronda 2.' },
  },
  de: {
    memo_sunglasses: { title: 'Richtlinie 01-B', text: 'Keine Sonnenbrillen/Visiere im Saal ohne Hut oder Mütze (-12 Pkt.).' },
    memo_luxury_audit: { title: 'Luxus-Prüfung', text: 'Outfits mit 2+ seltenen Teilen zahlen -10 Pkt. Luxussteuer ohne Blitzlicht-Buff.' },
    memo_scholar_fasttrack: { title: 'Gelehrten-Bonus', text: 'Mindestens 1 gelöstes Schwer-Quiz bringt +15 Pkt. beim Check-in zu Runde 1.' },
    amend_waxed_floor: { title: 'Zusatz: Bohnerwachs', text: 'Frisch gewachster Boden — Kristallabsätze & Sprungstiefel zahlen -10 Pkt. Versicherung!' },
    amend_casual_reversal: { title: 'Erlass: Lässige Wende', text: '+20 Pkt. für Casual- und Gemütlich-Outfits in Runde 2!' },
  },
  fr: {
    memo_sunglasses: { title: 'Directive 01-B', text: 'Lunettes noires ou visières interdites en salle sans chapeau/béret (-12 pts).' },
    memo_luxury_audit: { title: 'Audit du Luxe', text: '2+ pièces Rares subissent -10 pts de taxe sauf avec le buff Flash Star.' },
    memo_scholar_fasttrack: { title: 'Accès Érudit', text: '1+ Quiz Difficile réussi accorde +15 pts dès l’entrée en Manche 1.' },
    amend_waxed_floor: { title: 'Amendement : Parquet Ciré', text: 'Sol ciré : Talons Cristal et Bottes Ressort paient -10 pts d’assurance !' },
    amend_casual_reversal: { title: 'Décret : Virage Décontracté', text: '+20 pts aux tenues Casual et Cocooning durant la Manche 2 !' },
  },
  pt: {
    memo_sunglasses: { title: 'Diretriz 01-B', text: 'Proibido óculos escuros ou viseira no salão sem chapéu/boné (-12 pts).' },
    memo_luxury_audit: { title: 'Auditoria de Luxo', text: 'Looks com 2+ itens Raros pagam -10 pts de taxa salvo com buff Flash VIP.' },
    memo_scholar_fasttrack: { title: 'Passe Erudito', text: 'Acertar 1+ Quiz Difícil garante +15 pts já na Rodada 1.' },
    amend_waxed_floor: { title: 'Emenda: Piso Encerado', text: 'Piso encerado — Saltos de Cristal e Botas de Mola pagam -10 pts de seguro!' },
    amend_casual_reversal: { title: 'Decreto: Virada Casual', text: '+20 pts para looks Casuais e Aconchegantes na Rodada 2!' },
  },
  hi: {
    memo_sunglasses: { title: 'निर्देश 01-B', text: 'बिना टोपी/हैट के हॉल के अंदर धूप का चश्मा या वाइज़र पहनने पर -12 अंक।' },
    memo_luxury_audit: { title: 'लक्ज़री ऑडिट', text: '2+ दुर्लभ कपड़ों पर -10 अंक टैक्स, जब तक कैमरा फ़्लैश बफ़ न हो।' },
    memo_scholar_fasttrack: { title: 'विद्वान बोनस', text: '1+ कठिन क्विज़ सही करने पर राउंड 1 में सीधे +15 अंक।' },
    amend_waxed_floor: { title: 'संशोधन: चिकना फ़र्श', text: 'फ़र्श पॉलिश हुआ है — क्रिस्टल हील्स व स्प्रिंग बूट्स पर -10 अंक बीमा!' },
    amend_casual_reversal: { title: 'आदेश: सादगी की लहर', text: 'राउंड 2 में दैनिक व आरामदायक कपड़ों को +20 बोनस अंक!' },
  },
  zh: {
    memo_sunglasses: { title: '01-B 号场馆指令', text: '室内佩戴墨镜或电子面罩必须搭配帽子/斗笠，否则扣 -12 分。' },
    memo_luxury_audit: { title: '奢华稽查令', text: '穿戴 2 件以上稀有单品需缴纳 -10 分炫耀税（拥有聚光灯环可豁免）。' },
    memo_scholar_fasttrack: { title: '学者绿色通道', text: '街头答对至少 1 道困难问答，第 1 轮入场立得 +15 分奖励。' },
    amend_waxed_floor: { title: '紧急修正案：新打蜡地板', text: '舞台刚打蜡——水晶高跟鞋与宇宙弹簧靴需扣 -10 分防滑保险！' },
    amend_casual_reversal: { title: '审美反转特令', text: 'VIP 看台审美突变！第 2 轮日常与治愈系穿搭直接奖励 +20 分！' },
  },
};

const SLOT_NOUN: Record<ExtraLang, Record<ItemSlot, string>> = {
  es: { head: 'Tocado', top: 'Prenda', bottom: 'Pantalón', shoes: 'Calzado', accessory: 'Accesorio' },
  de: { head: 'Kopfbedeckung', top: 'Oberteil', bottom: 'Beinkleid', shoes: 'Schuhwerk', accessory: 'Accessoire' },
  fr: { head: 'Coiffe', top: 'Haut', bottom: 'Bas', shoes: 'Chaussures', accessory: 'Accessoire' },
  pt: { head: 'Chapéu', top: 'Traje', bottom: 'Calça', shoes: 'Calçado', accessory: 'Acessório' },
  hi: { head: 'शिरोवस्त्र', top: 'परिधान', bottom: 'पैंट/स्कर्ट', shoes: 'जूते', accessory: 'सहायक' },
  zh: { head: '头饰', top: '上装', bottom: '下装', shoes: '鞋履', accessory: '配饰' },
};

const TRAIT_TEXT: Record<
  ExtraLang,
  Record<ItemTraitType, { label: string; desc: string }>
> = {
  es: {
    safe_step: { label: 'Paso Seguro', desc: '+10 pts en Rondas 2–3 (con buff) y +3 Fichas en Vida Diaria.' },
    finale_ramp: { label: 'Impulso Final', desc: '+14 pts adicionales en la Gran Final.' },
    aura_amp: { label: 'Amplificador Aura', desc: '+0.15 Multiplicador de Aura en calle y pasarela.' },
    base_boost: { label: 'Corte Maestro', desc: '+15 pts de puntuación base de vestuario.' },
    wildcard_spike: { label: 'Chispa Caótica', desc: '×1.12 Mult al mezclar 3+ estilos o Quiz Difícil.' },
    tech_synergy: { label: 'Núcleo Tech', desc: '+18 pts con buff de Ciencia o Quiz Difícil.' },
    crowd_pop: { label: 'Favorito Viral', desc: '+7 Fichas y +0.10 Mult en Cultura Pop y Memes.' },
    coin_saver: { label: 'Ahorro VIP', desc: '+10 monedas extra al terminar la partida.' },
  },
  de: {
    safe_step: { label: 'Sicherer Schritt', desc: '+10 Pkt. in Runde 2–3 (mit Buff) & +3 Chips bei Alltag.' },
    finale_ramp: { label: 'Final-Schub', desc: '+14 Zusatzpunkte im großen Finale.' },
    aura_amp: { label: 'Aura-Verstärker', desc: '+0,15 Multiplikator bei Straßen-Quizzen.' },
    base_boost: { label: 'Meisterschnitt', desc: '+15 Basis-Outfitpunkte auf dem Laufsteg.' },
    wildcard_spike: { label: 'Chaos-Spitze', desc: '×1,12 Mult bei 3+ Stilen oder Schwer-Quiz.' },
    tech_synergy: { label: 'Tech-Synergie', desc: '+18 Punkte mit Wissenschafts-Buff oder Schwer-Quiz.' },
    crowd_pop: { label: 'Publikumsliebling', desc: '+7 Chips & +0,10 Mult bei Pop & Memes.' },
    coin_saver: { label: 'Münzsparer', desc: '+10 Bonusmünzen nach jedem Auftritt.' },
  },
  fr: {
    safe_step: { label: 'Pas Sûr', desc: '+10 pts aux Tours 2–3 (avec buff) & +3 Jetons en Quotidien.' },
    finale_ramp: { label: 'Élan Final', desc: '+14 pts supplémentaires lors de la Grande Finale.' },
    aura_amp: { label: 'Ampli d’Aura', desc: '+0,15 Multiplicateur pendant les Quiz de rue.' },
    base_boost: { label: 'Coupe Maîtresse', desc: '+15 pts de score de tenue de base.' },
    wildcard_spike: { label: 'Éclat Rebelle', desc: '×1,12 Mult avec 3+ styles ou Quiz Difficile.' },
    tech_synergy: { label: 'Synergie Tech', desc: '+18 pts avec buff Science ou Quiz Difficile.' },
    crowd_pop: { label: 'Chouchou Pop', desc: '+7 Jetons & +0,10 Mult en Pop & Mèmes.' },
    coin_saver: { label: 'Économe VIP', desc: '+10 pièces bonus après le défilé.' },
  },
  pt: {
    safe_step: { label: 'Passo Firme', desc: '+10 pts nas Rodadas 2–3 (com buff) e +3 Fichas em Cotidiano.' },
    finale_ramp: { label: 'Brilho Final', desc: '+14 pts extras na Grande Final.' },
    aura_amp: { label: 'Amplificador', desc: '+0,15 Multiplicador nos Quizzes de rua.' },
    base_boost: { label: 'Corte Mestre', desc: '+15 pts na nota base do visual.' },
    wildcard_spike: { label: 'Pico Rebelde', desc: '×1,12 Mult com 3+ estilos ou Quiz Difícil.' },
    tech_synergy: { label: 'Sinergia Tech', desc: '+18 pts com buff de Ciência ou Quiz Difícil.' },
    crowd_pop: { label: 'Queridinho Pop', desc: '+7 Fichas e +0,10 Mult em Pop e Memes.' },
    coin_saver: { label: 'Reserva VIP', desc: '+10 moedas bônus ao fim da partida.' },
  },
  hi: {
    safe_step: { label: 'सुरक्षित कदम', desc: 'राउंड 2–3 में +10 अंक (बफ़ सहित) और दैनिक क्विज़ में +3 चिप्स।' },
    finale_ramp: { label: 'फ़ाइनल चमक', desc: 'ग्रैंड फ़िनाले में +14 अतिरिक्त अंक।' },
    aura_amp: { label: 'आभा बूस्टर', desc: 'स्ट्रीट क्विज़ में +0.15 गुणक।' },
    base_boost: { label: 'मास्टर कट', desc: 'बेस पोशाक स्कोर में +15 अंक।' },
    wildcard_spike: { label: 'अनोखा उछाल', desc: '3+ स्टाइल या कठिन क्विज़ पर ×1.12 गुणक।' },
    tech_synergy: { label: 'टेक सिनर्जी', desc: 'विज्ञान बफ़ या कठिन क्विज़ पर +18 अंक।' },
    crowd_pop: { label: 'पॉप स्टार', desc: 'पॉप व मीम्स पर +7 चिप्स और +0.10 गुणक।' },
    coin_saver: { label: 'सिक्का बचत', desc: 'हर मैच के बाद +10 बोनस सिक्के।' },
  },
  zh: {
    safe_step: { label: '稳健步伐', desc: '第 2–3 轮额外 +10 分（拥有光环时），日常问答 +3 筹码。' },
    finale_ramp: { label: '决赛爆发', desc: '第 3 轮总决赛额外获得 +14 分。' },
    aura_amp: { label: '气场增幅', desc: '街头问答获得 +0.15 倍率加成。' },
    base_boost: { label: '大师剪裁', desc: '直接提升 +15 点基础穿搭分。' },
    wildcard_spike: { label: '奇想暴击', desc: '混搭 3+ 风格或挑战困难问答时获得 ×1.12 倍率。' },
    tech_synergy: { label: '科技共鸣', desc: '激活科学光环或答对困难问答时额外 +18 分。' },
    crowd_pop: { label: '全场焦点', desc: '流行娱乐与热梗问答额外 +7 筹码与 +0.10 倍率。' },
    coin_saver: { label: '精打细算', desc: '每场走秀结算后额外奖励 +10 金币。' },
  },
};

export const THEME_PRESETS_ZH: Record<string, { title: string; subtitle: string }> = {
  '90s Retro Street Gala': {
    title: '90年代复古街头盛典',
    subtitle: '将流金怀旧质感与街头酷感完美交融。',
  },
  'Neon Cyber Idol': {
    title: '赛博霓虹偶像之夜',
    subtitle: '未来光子回路碰撞流行舞台聚光灯。',
  },
  'Cozy Sunday Avant-Garde': {
    title: '周日慵懒先锋艺术展',
    subtitle: '把日常的松弛温暖穿出美术馆级的大胆轮廓。',
  },
  'Midnight Couture Pulse': {
    title: '午夜高定脉搏',
    subtitle: '奢华丝绒礼服与都市街头气场正面碰撞。',
  },
  'Everyday Chic Eccentric': {
    title: '日常奇想穿搭秀',
    subtitle: '用一件出人意料的怪诞单品点亮基础穿搭。',
  },
  'Starlight Vintage Ball': {
    title: '星光复古舞会',
    subtitle: '经典优雅剪裁在千禧闪光灯下焕发新生。',
  },
  'Coffeehouse Indie Poet': {
    title: '独立咖啡馆诗人',
    subtitle: '暖色针织、圆框金丝眼镜与手冲咖啡香气。',
  },
  'Cyberpunk Subway Circuit': {
    title: '赛博朋克地铁回路',
    subtitle: '机能战术配饰合拍重低音街头律动。',
  },
  'Gallery Opening Chaos': {
    title: '画廊开幕狂想曲',
    subtitle: '高定真丝与先锋折纸雕塑艺术的华丽碰撞。',
  },
  'Weekend Market Pop': {
    title: '周末市集元气漫步',
    subtitle: '清爽日常叠穿点缀自然田园风采。',
  },
  'Meme Museum Gala': {
    title: '热梗博物馆慈善夜',
    subtitle: '胶带香蕉、像素墨镜与引爆全网的显眼包秀场。',
  },
  'Esports Worlds Afterparty': {
    title: '电竞世界赛庆功派对',
    subtitle: '冠军战队夹克闪耀午夜时尚庆典。',
  },
  'Heritage Night Market': {
    title: '非遗夜市风华录',
    subtitle: '经典孔雀花纹与手摇珍珠奶茶的国潮混搭。',
  },
  '3AM Convenience Store Core': {
    title: '凌晨三点便利店美学',
    subtitle: '白袜配洞洞拖鞋、蓬松羽绒服与极致的松弛感。',
  },
};

export const FASHION_ITEMS_ZH: Record<
  string,
  { name: string; traitLabel: string; traitDescription: string }
> = {
  head_daily_messy: { name: '自然蓬松碎发', traitLabel: '从容静心', traitDescription: '答错问答时减少 5 点气场扣分。' },
  head_daily_bob: { name: '柔顺层次波波头', traitLabel: '从容静心', traitDescription: '答错问答时减少 5 点气场扣分。' },
  head_hiphop_cap: { name: '反戴街头棒球帽', traitLabel: '重拍律动', traitDescription: '语言热梗与流行问答气场获取 +10%。' },
  head_vintage_beret: { name: '画家羊毛贝雷帽', traitLabel: '古典风范', traitDescription: '第 3 轮总决赛额外 +8 分。' },
  head_y2k_cat_phones: { name: '霓虹猫耳头戴耳机', traitLabel: '偶像节拍', traitDescription: '第 2 轮观众人气额外 +12 分。' },
  head_elegant_pearl: { name: '珍珠高盘发皇冠', traitLabel: '晚宴优雅', traitDescription: '立即提升 +12 点基础穿搭分。' },
  head_odd_mushroom: { name: '发光幻彩蘑菇冠', traitLabel: '超现实盛放', traitDescription: '遇到先锋评委或拥有自然灵气时额外 +25 分。' },
  head_cozy_frog: { name: '青蛙针织毛线帽', traitLabel: '荷塘暖意', traitDescription: '第 1 轮免受主题不符扣分。' },
  head_odd_propeller: { name: '竹蜻蜓飞行员帽', traitLabel: '涡轮升力', traitDescription: '普通与困难问答气场倍率 +15%。' },
  head_meme_nonla: { name: '赛博斗笠与像素墨镜', traitLabel: '主角护盾', traitDescription: '同时视为帽子与墨镜；混搭 3+ 风格时 +18 分。' },

  top_daily_tee: { name: '纯净白T恤', traitLabel: '纯粹画布', traitDescription: '第 1 轮免受主题不符扣分。' },
  top_cozy_cardigan: { name: '雏菊针织开衫', traitLabel: '巧手精织', traitDescription: '每日生活开销减少 10 金币。' },
  top_hiphop_hoodie: { name: '涂鸦飞行员连帽衫', traitLabel: '街头热浪', traitDescription: '普通与困难问答气场倍率 +15%。' },
  top_vintage_jacket: { name: '复古机车皮夹克', traitLabel: '经典剪裁', traitDescription: '总决赛额外获得 +14 分。' },
  top_cyber_vest: { name: '光子网格机能夹克', traitLabel: '电路超频', traitDescription: '激活科学光环时额外 +20 分。' },
  top_odd_asymmetric: { name: '雕塑折纸不对称披风', traitLabel: '惊艳全场', traitDescription: '第 2 轮主题反转时额外 +20 分。' },
  top_elegant_velvet: { name: '星光丝绒西装外套', traitLabel: '高定剪裁', traitDescription: '立即提升 +14 点基础穿搭分。' },
  top_cozy_sakura: { name: '樱花花瓣连帽卫衣', traitLabel: '春风拂面', traitDescription: '第 2 轮聚光灯环节额外 +20 分。' },
  top_hiphop_puffer: { name: '午夜云朵蓬松羽绒服', traitLabel: '羽绒气场', traitDescription: '立即提升 +12 点基础穿搭分。' },
  top_meme_jersey: { name: '胶带封号传奇球衣', traitLabel: '玩梗徽章', traitDescription: '混搭 3 种以上不同风格时 +18 分。' },
  top_gamer_jacket: { name: '世界赛冠军战队夹克', traitLabel: '总决赛 MVP', traitDescription: '第 3 轮总决赛额外 +18 分。' },

  bot_daily_jeans: { name: '经典直筒蓝牛仔裤', traitLabel: '百搭日常', traitDescription: '在任何秀场都能提供稳定的基础分。' },
  bot_cozy_shorts: { name: '微风亚麻休闲短裤', traitLabel: '惬意生活', traitDescription: '街头遇到 NPC 时额外获得 +8 金币。' },
  bot_hiphop_cargo: { name: '多口袋机能工装裤', traitLabel: '深袋蓄能', traitDescription: '所有街头问答获得的气场 +10%。' },
  bot_y2k_skirt: { name: '金属光泽百褶短裙', traitLabel: '闪耀灯球', traitDescription: '拥有流行娱乐光环时额外 +12 分。' },
  bot_vintage_flare: { name: '70年代格纹喇叭裤', traitLabel: '迪斯科步调', traitDescription: '第 3 轮总决赛额外 +14 分。' },
  bot_elegant_silk: { name: '午夜真丝长裙', traitLabel: '丝滑垂坠', traitDescription: '立即提升 +12 点基础穿搭分。' },
  bot_odd_prism: { name: '不对称棱镜撞色长裤', traitLabel: '光学扭曲', traitDescription: '混搭 3 种以上风格时额外 +18 分。' },
  bot_meme_boxers: { name: '心碎印花宽松短裤', traitLabel: '松弛速通', traitDescription: '每日生活开销减少 10 金币。' },
  bot_heritage_peacock: { name: '复古孔雀花布运动裤', traitLabel: '国潮花被气场', traitDescription: '普通与困难问答气场倍率 +15%。' },

  shoes_daily_sneakers: { name: '纯白帆布板鞋', traitLabel: '稳步前行', traitDescription: '漫步任何街区都轻松自在。' },
  shoes_hiphop_chunky: { name: '厚底高帮街头球鞋', traitLabel: '重踏节拍', traitDescription: '街头漫步额外获得 +8 点气场。' },
  shoes_vintage_oxford: { name: '抛光棕皮牛津鞋', traitLabel: '传承步履', traitDescription: '第 3 轮总决赛额外 +10 分。' },
  shoes_cyber_boots: { name: 'LED 磁悬浮机能靴', traitLabel: '零重力漫步', traitDescription: '搭配赛博服饰或科学光环时 +16 分。' },
  shoes_elegant_crystal: { name: '璀璨水晶高跟鞋', traitLabel: '琉璃台步', traitDescription: '立即提升 +10 点基础穿搭分。' },
  shoes_odd_springs: { name: '宇宙弹簧弹跳靴', traitLabel: '引力弹跃', traitDescription: '答对困难问答后额外 +18 分。' },
  shoes_daily_sandals: { name: '经典蜂窝凉拖配白袜', traitLabel: '防滑抓地', traitDescription: '第 1 轮免受主题不符扣分。' },
  shoes_odd_chickens: { name: '惨叫小黄鸡玩偶拖鞋', traitLabel: '橡胶尖叫', traitDescription: '第 2 轮聚光灯环节额外 +20 分。' },

  acc_daily_tote: { name: '极简帆布托特包', traitLabel: '百纳随行', traitDescription: '每场走秀结束后额外 +5 金币。' },
  acc_hiphop_shades: { name: '霓虹边框潮酷墨镜', traitLabel: '酷感拉满', traitDescription: '语言与热梗问答气场获取 +15%。' },
  acc_vintage_glasses: { name: '复古圆框金丝眼镜', traitLabel: '学者目光', traitDescription: '拥有文化或科学光环时额外 +12 分。' },
  acc_y2k_wings: { name: '全息幻彩精灵翅膀', traitLabel: '棱镜仙辉', traitDescription: '第 2 轮聚光灯环节额外 +20 分。' },
  acc_cyber_visor: { name: 'LED 表情律动面罩', traitLabel: 'HUD 锁定', traitDescription: '激活科学光环或解开困难问答时 +18 分。' },
  acc_elegant_clutch: { name: '钻石星辰手拿包', traitLabel: 'VIP 星芒', traitDescription: '立即提升 +15 点基础穿搭分。' },
  acc_meme_boba_banana: { name: '珍珠奶茶与胶带香蕉', traitLabel: '画廊糖分暴击', traitDescription: '每场走秀结束后额外 +10 金币。' },

  head_vn_ninja_lead: { name: '越南街头防晒碎花蒙面帽', traitLabel: '烈日无敌护盾', traitDescription: '同时视为帽子与墨镜；答错问答减少 5 点气场扣分。' },
  top_vn_floral_sunshirt: { name: '小碎花防紫外线连帽防晒衣', traitLabel: '正午防晒装甲', traitDescription: '第 1 轮免受主题不符扣分。' },
  bot_vn_pajama_silk: { name: '夜市花绸宽松睡裤套装', traitLabel: '市集砍价王', traitDescription: '每场走秀结束后额外 +10 金币。' },
  shoes_vn_wooden_clogs: { name: '红丝绒带传统雕花木屐', traitLabel: '古街木屐清响', traitDescription: '第 3 轮总决赛额外 +12 分。' },
  acc_vn_plastic_stool: { name: '街头冰茶红色塑料小板凳', traitLabel: '街头 VIP 专座', traitDescription: '随地入座气场稳健；答错问答减少 5 点扣分。' },

  head_zh_panda_hood: { name: '功夫熊猫憨萌毛绒头套', traitLabel: '国宝级卖萌', traitDescription: '第 2 轮聚光灯环节额外 +20 分。' },
  top_zh_neochinese_tang: { name: '新中式金龙织锦盘扣唐装', traitLabel: '云锦龙章', traitDescription: '第 3 轮总决赛额外 +18 分。' },
  bot_zh_mamian_skirt: { name: '织金龙云膝襕马面裙', traitLabel: '国风百褶流光', traitDescription: '第 3 轮总决赛额外 +16 分。' },
  shoes_zh_cloud_slippers: { name: '醒狮绒球大眼棉拖鞋', traitLabel: '瑞狮采青步', traitDescription: '第 2 轮聚光灯环节额外 +18 分。' },
  acc_zh_sugar_hulu: { name: '老北京冰糖葫芦红果串', traitLabel: '脆糖开胃暴击', traitDescription: '第 2 轮聚光灯环节额外 +15 分。' },

  head_us_dino_hood: { name: '充气霸王龙搞笑玩偶头套', traitLabel: '侏罗纪显眼包', traitDescription: '混搭 3 种以上不同风格时额外 +22 分。' },
  top_us_cowboy_fringe: { name: '粉蓝水钻流苏迪斯科牛仔夹克', traitLabel: '西部舞台焦点', traitDescription: '第 2 轮观众人气额外 +20 分。' },
  bot_us_chaps_jeans: { name: '奶牛斑纹皮套裤配牛仔裤', traitLabel: '荒野大镖客步调', traitDescription: '街头问答获得的气场 +12%。' },
  shoes_us_crocs_charms: { name: '运动模式荧光绿洞洞鞋配鞋花', traitLabel: '四驱后跟带锁定', traitDescription: '第 1 轮免受主题不符扣分。' },
  acc_us_foam_finger: { name: '巨型 #1 赛场应援海绵大手', traitLabel: '全场高呼第一', traitDescription: '流行娱乐与热梗问答气场获取 +15%。' },

  head_es_lucha_mask: { name: '烈焰金翼墨西哥摔角面具', traitLabel: '擂台飞身终结技', traitDescription: '普通与困难问答气场倍率 +15%。' },
  top_es_matador_bolero: { name: '金线刺绣红丝绒斗牛士短礼服', traitLabel: '光之战袍', traitDescription: '立即提升 +15 点基础穿搭分。' },
  bot_es_flamenco_skirt: { name: '红底白波点弗拉门戈荷叶裙', traitLabel: '热情旋转裙摆', traitDescription: '第 2 轮聚光灯环节额外 +16 分。' },
  shoes_es_pointy_boots: { name: '超长弯尖头墨西哥狂欢牛仔靴', traitLabel: '新月冲天鞋尖', traitDescription: '混搭 3 种以上风格时额外 +20 分。' },
  acc_es_taco_maraca: { name: '黄金脆壳至尊塔可手拿包', traitLabel: '双倍鳄梨酱分红', traitDescription: '每场走秀结束后额外 +10 金币。' },

  head_de_pretzel_hat: { name: '巴伐利亚碱水结羽饰绿毡帽', traitLabel: '十月啤酒节徽章', traitDescription: '街头遇到 NPC 时额外获得 +8 金币。' },
  top_de_techno_tracht: { name: '柏林电音网格配刺绣民族马甲', traitLabel: '重低音雪绒花', traitDescription: '激活科学光环或挑战困难问答时 +20 分。' },
  bot_de_lederhosen: { name: '阿尔卑斯刺绣麂皮背带短裤', traitLabel: '匠心厚实皮革', traitDescription: '答错问答时减少 5 点气场扣分。' },
  shoes_de_socks_birks: { name: '高筒白棉袜配双扣软木凉拖', traitLabel: '德式度假终极舒适', traitDescription: '第 1 轮免受主题不符扣分。' },
  acc_de_giant_pretzel: { name: '撒盐巨型巴伐利亚碱水面包结', traitLabel: '金黄烘焙香气', traitDescription: '每场走秀结束后额外 +10 金币。' },

  head_fr_croissant_beret: { name: '黄金酥皮牛角包高定贝雷帽', traitLabel: '巴黎烘焙超现实', traitDescription: '立即提升 +14 点基础穿搭分。' },
  top_fr_mime_couture: { name: '巴黎默剧条纹衫配红丝巾吊带', traitLabel: '无形玻璃墙演艺', traitDescription: '混搭 3 种以上风格时额外 +18 分。' },
  bot_fr_poodle_skirt: { name: '左岸酒红金边雕塑灯笼西裤', traitLabel: '塞纳河畔廓形', traitDescription: '立即提升 +13 点基础穿搭分。' },
  shoes_fr_macaron_heels: { name: '马卡龙甜点夹心松糕厚底鞋', traitLabel: '法式杏仁糖霜垫', traitDescription: '第 2 轮观众人气额外 +15 分。' },
  acc_fr_baguette_tote: { name: '双根金黄法棍牛皮纸购物袋', traitLabel: '清晨刚出炉麦香', traitDescription: '第 3 轮总决赛额外 +15 分。' },

  head_br_carnival_plume: { name: '里约桑巴狂欢节彩羽头冠', traitLabel: '桑巴大道女皇', traitDescription: '第 3 轮总决赛额外 +16 分。' },
  top_br_samba_jacket: { name: '桑巴金丝雀亮片街头夹克', traitLabel: '狂欢鼓点律动', traitDescription: '普通与困难问答气场倍率 +15%。' },
  bot_br_capoeira_pants: { name: '巴伊亚祈福彩带卡波耶拉白裤', traitLabel: '灵动战舞步法', traitDescription: '所有街头问答获得的气场 +12%。' },
  shoes_br_flipflops_flag: { name: '科帕卡巴纳黄绿撞色人字拖', traitLabel: '热带海风漫步', traitDescription: '每场走秀结束后额外 +8 金币。' },
  acc_br_golden_coconut: { name: '插小粉伞的冰镇海滩鲜椰子', traitLabel: '热带清甜补水', traitDescription: '答错问答时减少 5 点气场扣分。' },

  head_in_royal_pagri: { name: '孔雀羽祖母绿宝石皇室头巾', traitLabel: '王室华美宝冠', traitDescription: '立即提升 +15 点基础穿搭分。' },
  top_in_bollywood_sherwani: { name: '宝莱坞孔雀蓝金线刺绣礼服', traitLabel: '歌舞大片主角光环', traitDescription: '立即提升 +15 点基础穿搭分。' },
  bot_in_dhoti_harem: { name: '绯红织金边垂褶多蒂灯笼裤', traitLabel: '宫廷丝绸垂坠', traitDescription: '第 3 轮总决赛额外 +14 分。' },
  shoes_in_mojave_juttis: { name: '斋浦尔金线刺绣翘尖古履', traitLabel: '皇城金丝鞋尖', traitDescription: '立即提升 +11 点基础穿搭分。' },
  acc_in_masala_chai: { name: '手绘彩花玛萨拉香料奶茶铜壶', traitLabel: '豆蔻暖香茶雾', traitDescription: '生活日常与文化问答气场获取 +12%。' },
  collection_shiba_charms: { name: '柴犬毛绒棉拖鞋', traitLabel: '招财萌柴', traitDescription: '每次答对问答额外 +4 金币，每场走秀结束省下 +10 金币。' },
};

export const localizeExtraItem = (item: FashionItem, lang: ExtraLang): FashionItem => {
  if (lang === 'zh') {
    const zh = FASHION_ITEMS_ZH[item.id];
    if (zh) {
      return {
        ...item,
        name: zh.name,
        traitLabel: zh.traitLabel,
        traitDescription: zh.traitDescription,
      };
    }
  }
  const tr = TRAIT_TEXT[lang][item.traitType];
  const styleShort = EXTRA_STYLE_LABELS[lang][item.primaryStyle].shortName;
  const noun = SLOT_NOUN[lang][item.slot];
  return {
    ...item,
    name: `${item.name} (${noun} ${styleShort})`,
    traitLabel: tr.label,
    traitDescription: tr.desc,
  };
};

export type UiStrings = {
  langMenuTitle: string;
  regionMenuTitle: string;
  autoRegionLabel: string;
  guideTitle: string;
  tapJudgeRule: string;
  splashDailyBadge: (ed: number) => string;
  splashThemeLabel: string;
  splashEnterBtn: string;
  closetGoStreetBtn: string;
  closetSlotNames: Record<ItemSlot, string>;
  closetTabOwned: string;
  closetTabShop: string;
  streetBackMirror: string;
  streetStopCounter: (cur: number, total: number) => string;
  streetEnteringRunway: string;
  streetRegionBadge: (regionName: string) => string;
  streetSpecialtyHeader: (npcName: string) => string;
  streetPickModeHeader: string;
  streetOpenModeTitle: string;
  streetOpenModeDesc: string;
  streetTfModeTitle: string;
  streetTfModeDesc: string;
  streetFactModeTitle: string;
  streetFactModeDesc: string;
  streetDealOpenBtn: string;
  streetDealTfBtn: (timerSec: number, tier: number) => string;
  streetDealFactBtn: (timerSec: number, tier: number) => string;
  streetTrueBtn: string;
  streetFalseBtn: string;
  streetSpeedBadge: string;
  streetNextStopBtn: (nextIdx: number, total: number) => string;
  streetEnterRunwayBtn: string;
  runwayGateBadge: string;
  runwayGateSubtitle: string;
  runwayGatePrompt: string;
  runwayBribeBtn: string;
  runwayBribeDesc: string;
  runwayNoBribeBtn: string;
  runwayNoBribeDesc: string;
  runwayAppealBtn: string;
  runwayAppealDesc: string;
  runwayBlameBtn: string;
  runwayBlameDesc: string;
  runwayPlayAgainBtn: string;
};

export const UI_STRINGS: Record<Language, UiStrings> = {
  en: {
    langMenuTitle: '🌐 REDDIT TOP LANGUAGES (8)',
    regionMenuTitle: '📍 REGIONAL QUIZ POOL',
    autoRegionLabel: '⚡ Auto by Region/Lang',
    guideTitle: '📖 QUICK GUIDE & 10 JUDGES',
    tapJudgeRule: 'TAP ANY JUDGE TO INSPECT THEIR RULE:',
    splashDailyBadge: (ed) => `DAILY RUNWAY #${ed}`,
    splashThemeLabel: "Today's Theme:",
    splashEnterBtn: '✨ ENTER CLOSET & FARM AURA →',
    closetGoStreetBtn: '🚶 STEP OUT TO STREET & FARM AURA →',
    closetSlotNames: { head: 'Head', top: 'Top', bottom: 'Bottom', shoes: 'Shoes', accessory: 'Accessory' },
    closetTabOwned: '🧥 MY WARDROBE',
    closetTabShop: '🛍️ BOUTIQUE SHOP',
    streetBackMirror: '← MIRROR',
    streetStopCounter: (c, t) => `STOP ${c}/${t}`,
    streetEnteringRunway: '🎬 ENTERING RUNWAY HALL',
    streetRegionBadge: (r) => `📍 Regional Trivia: ${r}`,
    streetSpecialtyHeader: (n) => `1. ${n.toUpperCase()}'S SPECIALTY `,
    streetPickModeHeader: '2. PICK QUIZ MODE & POWER ENGINE (30S)',
    streetOpenModeTitle: '💬 OPEN VIBE',
    streetOpenModeDesc: 'No wrong choice • +7~12 gentle Aura • Keeps streak',
    streetTfModeTitle: '⚡ TRUE / FALSE',
    streetTfModeDesc: '2 cards (30s) • +2d Chips, 40% chance for ×Mult',
    streetFactModeTitle: '🎯 4-CHOICE',
    streetFactModeDesc: '30s timer • Hard buffs ×Mult • Super Hard 3% Exp!',
    streetDealOpenBtn: '💬 OPEN VIBE CHECK (+SAFE AURA) →',
    streetDealTfBtn: (s, t) => `⚡ DEAL TRUE / FALSE 1/2 (${s}S • TIER ${t}) →`,
    streetDealFactBtn: (s, t) => `🎯 DEAL 4-CHOICE (${s}S • TIER ${t}) →`,
    streetTrueBtn: '✅ TRUE',
    streetFalseBtn: '❌ FALSE',
    streetSpeedBadge: 'SPEED',
    streetNextStopBtn: (n, t) => `🚶 CONTINUE STROLL (STOP ${n}/${t}) →`,
    streetEnterRunwayBtn: '🎬 WALK ON & ENTER RUNWAY HALL →',
    runwayGateBadge: '🚪 ROUND 1 GATE CHECK-IN (11→7)',
    runwayGateSubtitle: 'Just stepped inside the Runway Hall — Pick your pre-match move!',
    runwayGatePrompt: '🤫 CHOOSE WHETHER TO BRIBE BEFORE ENTERING ROUND 1:',
    runwayBribeBtn: '☕ BRIBE THE JUDGE',
    runwayBribeDesc: 'Backstage Coffee Fee • Watch out for strict judges!',
    runwayNoBribeBtn: '🚶 NO BRIBE — ENTER ROUND 1 →',
    runwayNoBribeDesc: 'Walk straight onto the runway • 0 Cost',
    runwayAppealBtn: '📜 PRE-ROUND APPEAL',
    runwayAppealDesc: 'Flex Hard Quiz & Aura Buffs',
    runwayBlameBtn: '👉 BLAME RIVAL',
    runwayBlameDesc: 'Backstage gossip maneuver',
    runwayPlayAgainBtn: '🔄 GRIND AGAIN (MIRROR)',
  },
  vi: {
    langMenuTitle: '🌐 8 NGÔN NGỮ PHỔ BIẾN REDDIT',
    regionMenuTitle: '📍 KHU VỰC CÂU HỎI ĐỊA PHƯƠNG',
    autoRegionLabel: '⚡ Tự động theo vùng/ngôn ngữ',
    guideTitle: '📖 CẨM NANG & 10 GIÁM KHẢO',
    tapJudgeRule: 'CHẠM VÀO GIÁM KHẢO ĐỂ XEM LUẬT CHẤM:',
    splashDailyBadge: (ed) => `SÀN DIỄN NGÀY #${ed}`,
    splashThemeLabel: 'Chủ đề hôm nay:',
    splashEnterBtn: '✨ VÀO PHÒNG THỬ ĐỒ & SĂN AURA →',
    closetGoStreetBtn: '🚶 BƯỚC RA PHỐ & SĂN AURA →',
    closetSlotNames: { head: 'Đầu & Mũ', top: 'Áo', bottom: 'Quần & Váy', shoes: 'Giày & Dép', accessory: 'Phụ kiện' },
    closetTabOwned: '🧥 TỦ ĐỒ ĐÃ MỞ',
    closetTabShop: '🛍️ TIỆM SẮM ĐỒ',
    streetBackMirror: '← PHÒNG GƯƠNG',
    streetStopCounter: (c, t) => `CHẶNG ${c}/${t}`,
    streetEnteringRunway: '🎬 ĐANG BƯỚC VÀO SÀN DIỄN',
    streetRegionBadge: (r) => `📍 Câu hỏi khu vực: ${r}`,
    streetSpecialtyHeader: (n) => `1. SỞ TRƯỜNG CỦA ${n.toUpperCase()} `,
    streetPickModeHeader: '2. CHỌN KIỂU HỎI & CƠ CHẾ TĂNG SỨC MẠNH (30S)',
    streetOpenModeTitle: '💬 QUIZ MỞ',
    streetOpenModeDesc: 'Đáp án mở • +7~12 SM nhẹ nhàng • Giữ chuỗi',
    streetTfModeTitle: '⚡ ĐÚNG / SAI',
    streetTfModeDesc: '2 thẻ (30s) • +2d CSC, 40% tỉ lệ kích hoạt ×CSN',
    streetFactModeTitle: '🎯 4 ĐÁP ÁN',
    streetFactModeDesc: '30s suy nghĩ • Khó buff mạnh ×CSN • Siêu khó 3% Mũ!',
    streetDealOpenBtn: '💬 MỞ CÂU HỎI VIBE (+SM AN TOÀN) →',
    streetDealTfBtn: (s, t) => `⚡ RÚT THẺ ĐÚNG / SAI 1/2 (${s}S • BẬC ${t}) →`,
    streetDealFactBtn: (s, t) => `🎯 RÚT CÂU HỎI (${s}S • BẬC ${t}) →`,
    streetTrueBtn: '✅ ĐÚNG',
    streetFalseBtn: '❌ SAI',
    streetSpeedBadge: 'TỐC ĐỘ',
    streetNextStopBtn: (n, t) => `🚶 TIẾP TỤC DẠO PHỐ (CHẶNG ${n}/${t}) →`,
    streetEnterRunwayBtn: '🎬 ĐI TIẾP & BƯỚC VÀO KHU TRÌNH DIỄN →',
    runwayGateBadge: '🚪 CỔNG HẬU TRƯỜNG VÒNG 1 (11→7)',
    runwayGateSubtitle: 'Vừa bước qua cổng khu Catwalk — Chọn chiến thuật trước khi mở màn!',
    runwayGatePrompt: '🤫 CHỌN ĐÚT LÓT HAY KHÔNG TRƯỚC KHI BƯỚC VÀO VÒNG 1:',
    runwayBribeBtn: '☕ ĐÚT LÓT GIÁM KHẢO',
    runwayBribeDesc: 'Đút lót cà phê ở cổng • Cẩn thận GK thanh liêm!',
    runwayNoBribeBtn: '🚶 KHÔNG ĐÚT LÓT — VÀO VÒNG 1 →',
    runwayNoBribeDesc: 'Thi đấu sòng phẳng • Không tốn xu',
    runwayAppealBtn: '📜 KHÁNG CÁO TRƯỚC GIỜ G',
    runwayAppealDesc: 'Dùng huy hiệu Quiz Khó / Buff đấu lý',
    runwayBlameBtn: '👉 ĐỔ LỖI ĐỐI THỦ',
    runwayBlameDesc: 'Mách lẻo hậu trường giảm điểm đối thủ',
    runwayPlayAgainBtn: '🔄 CÀY TIẾP (PHÒNG GƯƠNG)',
  },
  es: {
    langMenuTitle: '🌐 8 IDIOMAS TOP DE REDDIT',
    regionMenuTitle: '📍 REGIÓN DE PREGUNTAS',
    autoRegionLabel: '⚡ Automático por región/idioma',
    guideTitle: '📖 GUÍA RÁPIDA Y 10 JUECES',
    tapJudgeRule: 'TOCA UN JUEZ PARA VER SU REGLA:',
    splashDailyBadge: (ed) => `PASARELA DIARIA #${ed}`,
    splashThemeLabel: 'Tema de hoy:',
    splashEnterBtn: '✨ ENTRAR AL VESTIDOR Y GANAR AURA →',
    closetGoStreetBtn: '🚶 SALIR A LA CALLE Y GANAR AURA →',
    closetSlotNames: { head: 'Cabeza', top: 'Torso', bottom: 'Piernas', shoes: 'Calzado', accessory: 'Accesorio' },
    closetTabOwned: '🧥 MI ARMARIO',
    closetTabShop: '🛍️ BOUTIQUE',
    streetBackMirror: '← ESPEJO',
    streetStopCounter: (c, t) => `PARADA ${c}/${t}`,
    streetEnteringRunway: '🎬 ENTRANDO A LA PASARELA',
    streetRegionBadge: (r) => `📍 Trivia Regional: ${r}`,
    streetSpecialtyHeader: (n) => `1. ESPECIALIDAD DE ${n.toUpperCase()} `,
    streetPickModeHeader: '2. ELIGE MODO DE QUIZ Y MOTOR DE PODER (30S)',
    streetOpenModeTitle: '💬 VIBE ABIERTO',
    streetOpenModeDesc: 'Sin fallo • +7~12 Aura suave • Mantiene racha',
    streetTfModeTitle: '⚡ VERDADERO / FALSO',
    streetTfModeDesc: '2 cartas (30s) • +2d Fichas, 40% prob. ×Mult',
    streetFactModeTitle: '🎯 4 OPCIONES',
    streetFactModeDesc: '30s • Difícil activa ×Mult • Súper Difícil 3% Exp!',
    streetDealOpenBtn: '💬 ABRIR PREGUNTA DE VIBE (+AURA SEGURA) →',
    streetDealTfBtn: (s, t) => `⚡ SACAR V/F 1/2 (${s}S • NIVEL ${t}) →`,
    streetDealFactBtn: (s, t) => `🎯 SACAR PREGUNTA (${s}S • NIVEL ${t}) →`,
    streetTrueBtn: '✅ VERDADERO',
    streetFalseBtn: '❌ FALSO',
    streetSpeedBadge: 'VELOCIDAD',
    streetNextStopBtn: (n, t) => `🚶 SEGUIR PASEO (PARADA ${n}/${t}) →`,
    streetEnterRunwayBtn: '🎬 CAMINAR Y ENTRAR AL TEATRO RUNWAY →',
    runwayGateBadge: '🚪 PUERTA DE RONDA 1 (11→7)',
    runwayGateSubtitle: 'Acabas de cruzar la puerta — ¡Elige tu táctica antes de salir!',
    runwayGatePrompt: '🤫 ¿SOBORNAR AL JURADO ANTES DE LA RONDA 1?',
    runwayBribeBtn: '☕ SOBORNAR CON CAFÉ',
    runwayBribeDesc: 'Café en camerinos • ¡Cuidado con jueces estrictos!',
    runwayNoBribeBtn: '🚶 SIN SOBORNO — RONDA 1 →',
    runwayNoBribeDesc: 'Competir limpio • Coste 0',
    runwayAppealBtn: '📜 APELACIÓN PREVIA',
    runwayAppealDesc: 'Presumir credenciales de Quiz Difícil',
    runwayBlameBtn: '👉 CULPAR AL RIVAL',
    runwayBlameDesc: 'Rumor de pasillo (-15 Aura)',
    runwayPlayAgainBtn: '🔄 JUGAR DE NUEVO (ESPEJO)',
  },
  de: {
    langMenuTitle: '🌐 TOP 8 REDDIT-SPRACHEN',
    regionMenuTitle: '📍 FRAGEN-REGION',
    autoRegionLabel: '⚡ Automatisch nach Region/Sprache',
    guideTitle: '📖 HANDBUCH & 10 JUROREN',
    tapJudgeRule: 'TIPPE AUF EINEN JUROR FÜR SEINE REGEL:',
    splashDailyBadge: (ed) => `TAGES-LAUFSTEG #${ed}`,
    splashThemeLabel: 'Heutiges Motto:',
    splashEnterBtn: '✨ IN DIE GARDEROBE & AURA SAMMELN →',
    closetGoStreetBtn: '🚶 AUF DIE STRASSE & AURA SAMMELN →',
    closetSlotNames: { head: 'Kopf', top: 'Oberteil', bottom: 'Hose/Rock', shoes: 'Schuhe', accessory: 'Accessoire' },
    closetTabOwned: '🧥 KLEIDERSCHRANK',
    closetTabShop: '🛍️ BOUTIQUE',
    streetBackMirror: '← SPIEGEL',
    streetStopCounter: (c, t) => `STATION ${c}/${t}`,
    streetEnteringRunway: '🎬 EINZUG ZUM LAUFSTEG',
    streetRegionBadge: (r) => `📍 Regional-Quiz: ${r}`,
    streetSpecialtyHeader: (n) => `1. SPEZIALGEBIET VON ${n.toUpperCase()} `,
    streetPickModeHeader: '2. QUIZ-MODUS & POWER-MOTOR WÄHLEN (30S)',
    streetOpenModeTitle: '💬 OFFENER VIBE',
    streetOpenModeDesc: 'Immer richtig • +7~12 sanfte Aura • Serie bleibt',
    streetTfModeTitle: '⚡ WAHR / FALSCH',
    streetTfModeDesc: '2 Karten (30s) • +2d Chips, 40% Chance auf ×Mult',
    streetFactModeTitle: '🎯 4 ANTWORTEN',
    streetFactModeDesc: '30s Zeit • Schwer gibt ×Mult • Extrem 3% Potenz!',
    streetDealOpenBtn: '💬 VIBE-FRAGE ÖFFNEN (+SICHERE AURA) →',
    streetDealTfBtn: (s, t) => `⚡ WAHR/FALSCH 1/2 (${s}S • STUFE ${t}) →`,
    streetDealFactBtn: (s, t) => `🎯 FRAGE ZIEHEN (${s}S • STUFE ${t}) →`,
    streetTrueBtn: '✅ WAHR',
    streetFalseBtn: '❌ FALSCH',
    streetSpeedBadge: 'TEMPO',
    streetNextStopBtn: (n, t) => `🚶 WEITERGEHEN (STATION ${n}/${t}) →`,
    streetEnterRunwayBtn: '🎬 WEITER & INS RUNWAY-THEATER EINTRETEN →',
    runwayGateBadge: '🚪 BACKSTAGE-TOR RUNDE 1 (11→7)',
    runwayGateSubtitle: 'Gerade durchs Tor getreten — Wähle deine Taktik vor Runde 1!',
    runwayGatePrompt: '🤫 BESTECHUNG ODER FAIR PLAY VOR RUNDE 1?',
    runwayBribeBtn: '☕ JUROR BESTECHEN',
    runwayBribeDesc: 'Backstage-Kaffee • Vorsicht bei strengen Juroren!',
    runwayNoBribeBtn: '🚶 OHNE BESTECHUNG — RUNDE 1 →',
    runwayNoBribeDesc: 'Fair antreten • 0 Münzen',
    runwayAppealBtn: '📜 FACH-EINSPRUCH',
    runwayAppealDesc: 'Mit Schwer-Quiz & Aura-Buffs punkten',
    runwayBlameBtn: '👉 RIVALEN BESCHULDIGEN',
    runwayBlameDesc: 'Backstage-Gerücht (-15 Aura)',
    runwayPlayAgainBtn: '🔄 NOCHMAL SPIELEN (SPIEGEL)',
  },
  fr: {
    langMenuTitle: '🌐 8 LANGUES PHARES DE REDDIT',
    regionMenuTitle: '📍 RÉGION DES QUESTIONS',
    autoRegionLabel: '⚡ Auto selon région/langue',
    guideTitle: '📖 GUIDE RAPIDE & 10 JUGES',
    tapJudgeRule: 'TOUCHEZ UN JUGE POUR VOIR SA RÈGLE :',
    splashDailyBadge: (ed) => `DÉFILÉ DU JOUR #${ed}`,
    splashThemeLabel: 'Thème du jour :',
    splashEnterBtn: '✨ ENTRER AU DRESSING & GAGNER DE L’AURA →',
    closetGoStreetBtn: '🚶 SORTIR EN VILLE & CHASSER L’AURA →',
    closetSlotNames: { head: 'Tête', top: 'Haut', bottom: 'Bas', shoes: 'Chaussures', accessory: 'Accessoire' },
    closetTabOwned: '🧥 MA GARDE-ROBE',
    closetTabShop: '🛍️ BOUTIQUE',
    streetBackMirror: '← MIROIR',
    streetStopCounter: (c, t) => `ÉTAPE ${c}/${t}`,
    streetEnteringRunway: '🎬 ENTRÉE AU DÉFILÉ',
    streetRegionBadge: (r) => `📍 Quiz Régional : ${r}`,
    streetSpecialtyHeader: (n) => `1. SPÉCIALITÉ DE ${n.toUpperCase()} `,
    streetPickModeHeader: '2. CHOISIR LE MODE QUIZ & MOTEUR D’AURA (30S)',
    streetOpenModeTitle: '💬 VIBE LIBRE',
    streetOpenModeDesc: 'Sans faute • +7~12 Aura douce • Garde la série',
    streetTfModeTitle: '⚡ VRAI / FAUX',
    streetTfModeDesc: '2 cartes (30s) • +2d Jetons, 40% chance ×Mult',
    streetFactModeTitle: '🎯 4 CHOIX',
    streetFactModeDesc: '30s • Difficile booste ×Mult • Extrême 3% Exp !',
    streetDealOpenBtn: '💬 OUVRIR QUESTION VIBE (+AURA SÛRE) →',
    streetDealTfBtn: (s, t) => `⚡ TIRER VRAI/FAUX 1/2 (${s}S • PALIER ${t}) →`,
    streetDealFactBtn: (s, t) => `🎯 TIRER QUESTION (${s}S • PALIER ${t}) →`,
    streetTrueBtn: '✅ VRAI',
    streetFalseBtn: '❌ FAUX',
    streetSpeedBadge: 'VITESSE',
    streetNextStopBtn: (n, t) => `🚶 CONTINUER LA BALADE (ÉTAPE ${n}/${t}) →`,
    streetEnterRunwayBtn: '🎬 AVANCER & ENTRER DANS LE THÉÂTRE RUNWAY →',
    runwayGateBadge: '🚪 COULISSES MANCHE 1 (11→7)',
    runwayGateSubtitle: 'Vous franchissez le portail — Choisissez votre stratégie avant la Manche 1 !',
    runwayGatePrompt: '🤫 SOUDOYER LE JURY OU JOUER FRANC-JEU ?',
    runwayBribeBtn: '☕ OFFRIR UN CAFÉ (POT-DE-VIN)',
    runwayBribeDesc: 'Café en coulisses • Gare aux juges incorruptibles !',
    runwayNoBribeBtn: '🚶 SANS POT-DE-VIN — MANCHE 1 →',
    runwayNoBribeDesc: 'Défiler à la loyale • 0 Pièce',
    runwayAppealBtn: '📜 PLAIDOIRIE ACADÉMIQUE',
    runwayAppealDesc: 'Faire valoir vos Quiz Difficiles & Buffs',
    runwayBlameBtn: '👉 ACCUSER UN RIVAL',
    runwayBlameDesc: 'Potin de coulisses (-15 Aura)',
    runwayPlayAgainBtn: '🔄 REJOUER (MIROIR)',
  },
  pt: {
    langMenuTitle: '🌐 8 IDIOMAS TOP DO REDDIT',
    regionMenuTitle: '📍 REGIÃO DAS PERGUNTAS',
    autoRegionLabel: '⚡ Automático por região/idioma',
    guideTitle: '📖 GUIA RÁPIDO E 10 JUÍZES',
    tapJudgeRule: 'TOQUE EM UM JUIZ PARA VER SUA REGRA:',
    splashDailyBadge: (ed) => `PASSARELA DIÁRIA #${ed}`,
    splashThemeLabel: 'Tema de hoje:',
    splashEnterBtn: '✨ ENTRAR NO PROVADOR E FARMAR AURA →',
    closetGoStreetBtn: '🚶 SAIR NA RUA E FARMAR AURA →',
    closetSlotNames: { head: 'Cabeça', top: 'Blusa', bottom: 'Calça/Saia', shoes: 'Calçado', accessory: 'Acessório' },
    closetTabOwned: '🧥 MEU GUARDA-ROUPA',
    closetTabShop: '🛍️ BOUTIQUE',
    streetBackMirror: '← ESPELHO',
    streetStopCounter: (c, t) => `PARADA ${c}/${t}`,
    streetEnteringRunway: '🎬 ENTRANDO NA PASSARELA',
    streetRegionBadge: (r) => `📍 Quiz Regional: ${r}`,
    streetSpecialtyHeader: (n) => `1. ESPECIALIDADE DE ${n.toUpperCase()} `,
    streetPickModeHeader: '2. ESCOLHA O MODO DE QUIZ E MOTOR DE PODER (30S)',
    streetOpenModeTitle: '💬 VIBE LIVRE',
    streetOpenModeDesc: 'Sem erro • +7~12 Aura leve • Mantém sequência',
    streetTfModeTitle: '⚡ VERDADEIRO / FALSO',
    streetTfModeDesc: '2 cartas (30s) • +2d Fichas, 40% chance ×Mult',
    streetFactModeTitle: '🎯 4 OPÇÕES',
    streetFactModeDesc: '30s • Difícil ativa ×Mult • Super Difícil 3% Exp!',
    streetDealOpenBtn: '💬 ABRIR PERGUNTA VIBE (+AURA SEGURA) →',
    streetDealTfBtn: (s, t) => `⚡ PUXAR V/F 1/2 (${s}S • NÍVEL ${t}) →`,
    streetDealFactBtn: (s, t) => `🎯 PUXAR PERGUNTA (${s}S • NÍVEL ${t}) →`,
    streetTrueBtn: '✅ VERDADEIRO',
    streetFalseBtn: '❌ FALSO',
    streetSpeedBadge: 'RAPIDEZ',
    streetNextStopBtn: (n, t) => `🚶 CONTINUAR PASSEIO (PARADA ${n}/${t}) →`,
    streetEnterRunwayBtn: '🎬 CAMINHAR E ENTRAR NO TEATRO RUNWAY →',
    runwayGateBadge: '🚪 PORTÃO DA RODADA 1 (11→7)',
    runwayGateSubtitle: 'Você acabou de entrar — Escolha sua tática antes da Rodada 1!',
    runwayGatePrompt: '🤫 SUBORNAR OS JUÍZES OU ENTRAR LIMPO NA RODADA 1?',
    runwayBribeBtn: '☕ SUBORNAR COM CAFEZINHO',
    runwayBribeDesc: 'Café nos bastidores • Cuidado com juízes rígidos!',
    runwayNoBribeBtn: '🚶 SEM SUBORNO — RODADA 1 →',
    runwayNoBribeDesc: 'Competir na raça • Custo 0',
    runwayAppealBtn: '📜 RECURSO ACADÊMICO',
    runwayAppealDesc: 'Usar medalhas de Quiz Difícil & Buffs',
    runwayBlameBtn: '👉 CULPAR RIVAL',
    runwayBlameDesc: 'Fofoca de bastidor (-15 Aura)',
    runwayPlayAgainBtn: '🔄 JOGAR DE NOVO (ESPELHO)',
  },
  hi: {
    langMenuTitle: '🌐 रेडिट की 8 प्रमुख भाषाएँ',
    regionMenuTitle: '📍 क्षेत्रीय प्रश्न पूल',
    autoRegionLabel: '⚡ क्षेत्र/भाषा अनुसार स्वतः',
    guideTitle: '📖 गाइड और 10 जज',
    tapJudgeRule: 'नियम देखने के लिए किसी भी जज को चुनें:',
    splashDailyBadge: (ed) => `दैनिक रनवे #${ed}`,
    splashThemeLabel: 'आज की थीम:',
    splashEnterBtn: '✨ ड्रेसिंग रूम में जाएँ और आभा कमाएँ →',
    closetGoStreetBtn: '🚶 शहर की सड़क पर निकलें और आभा कमाएँ →',
    closetSlotNames: { head: 'सिर व टोपी', top: 'कुर्ता/टॉप', bottom: 'पैंट/स्कर्ट', shoes: 'जूते', accessory: 'सहायक' },
    closetTabOwned: '🧥 मेरी अलमारी',
    closetTabShop: '🛍️ बुटीक दुकान',
    streetBackMirror: '← आईना कक्ष',
    streetStopCounter: (c, t) => `पड़ाव ${c}/${t}`,
    streetEnteringRunway: '🎬 रनवे हॉल में प्रवेश',
    streetRegionBadge: (r) => `📍 क्षेत्रीय प्रश्न: ${r}`,
    streetSpecialtyHeader: (n) => `1. ${n} का विशेष विषय `,
    streetPickModeHeader: '2. क्विज़ मोड चुनें (30 सेकंड समय)',
    streetOpenModeTitle: '💬 ओपन वाइब',
    streetOpenModeDesc: 'हर जवाब सही • +7~12 सहज आभा • स्ट्रीक सुरक्षित',
    streetTfModeTitle: '⚡ सही / ग़लत',
    streetTfModeDesc: '2 कार्ड (30s) • +2d चिप्स, 40% ×गुणक मौका',
    streetFactModeTitle: '🎯 4 विकल्प',
    streetFactModeDesc: '30s • कठिन पर ×गुणक • अति कठिन पर 3% घात!',
    streetDealOpenBtn: '💬 ओपन वाइब प्रश्न खोलें (+सुरक्षित आभा) →',
    streetDealTfBtn: (s, t) => `⚡ सही/ग़लत कार्ड 1/2 (${s}S • स्तर ${t}) →`,
    streetDealFactBtn: (s, t) => `🎯 प्रश्न निकालें (${s}S • स्तर ${t}) →`,
    streetTrueBtn: '✅ सही',
    streetFalseBtn: '❌ ग़लत',
    streetSpeedBadge: 'गति',
    streetNextStopBtn: (n, t) => `🚶 आगे बढ़ें (पड़ाव ${n}/${t}) →`,
    streetEnterRunwayBtn: '🎬 आगे चलें और रनवे थिएटर में प्रवेश करें →',
    runwayGateBadge: '🚪 राउंड 1 बैकस्टेज द्वार (11→7)',
    runwayGateSubtitle: 'आप अभी रनवे द्वार से अंदर आए हैं — राउंड 1 से पहले अपनी चाल चुनें!',
    runwayGatePrompt: '🤫 राउंड 1 शुरू होने से पहले रिश्वत देंगे या सीधा खेलेंगे?',
    runwayBribeBtn: '☕ जज को कॉफ़ी रिश्वत दें',
    runwayBribeDesc: 'बैकस्टेज कॉफ़ी • सख़्त जजों से सावधान!',
    runwayNoBribeBtn: '🚶 बिना रिश्वत — राउंड 1 शुरू करें →',
    runwayNoBribeDesc: 'ईमानदार मुक़ाबला • 0 सिक्के',
    runwayAppealBtn: '📜 विद्वान अपील',
    runwayAppealDesc: 'कठिन क्विज़ व आभा बफ़ का प्रमाण',
    runwayBlameBtn: '👉 प्रतिद्वंद्वी पर दोष',
    runwayBlameDesc: 'बैकस्टेज अफ़वाह (-15 आभा)',
    runwayPlayAgainBtn: '🔄 फिर खेलें (आईना कक्ष)',
  },
  zh: {
    langMenuTitle: '🌐 REDDIT 8大热门语言',
    regionMenuTitle: '📍 本地文化题库地区',
    autoRegionLabel: '⚡ 按地区/语言自动匹配',
    guideTitle: '📖 玩法指南与 10 位评委',
    tapJudgeRule: '点击任意评委查看其打分偏好与潜规则：',
    splashDailyBadge: (ed) => `每日秀场 #${ed}`,
    splashThemeLabel: '今日主题：',
    splashEnterBtn: '✨ 进入试衣间并刷取气场 →',
    closetGoStreetBtn: '🚶 走上街头漫步并刷取气场 →',
    closetSlotNames: { head: '头饰与发型', top: '上装', bottom: '下装与裙装', shoes: '鞋履', accessory: '配饰' },
    closetTabOwned: '🧥 已解锁衣橱',
    closetTabShop: '🛍️ 精品买手店',
    streetBackMirror: '← 返回试衣镜',
    streetStopCounter: (c, t) => `第 ${c}/${t} 站`,
    streetEnteringRunway: '🎬 正在步入秀场大厅',
    streetRegionBadge: (r) => `📍 地区专属题库：${r}`,
    streetSpecialtyHeader: (n) => `1. ${n} 的拿手领域 `,
    streetPickModeHeader: '2. 选择问答模式与气场倍率引擎 (30秒)',
    streetOpenModeTitle: '💬 开放氛围问答',
    streetOpenModeDesc: '无错选项 • 稳拿 +7~12 气场 • 保持连胜',
    streetTfModeTitle: '⚡ 是非判断题',
    streetTfModeDesc: '连抽 2 张 (30秒) • +2筹码，40% 概率触发 ×倍率',
    streetFactModeTitle: '🎯 四选一挑战',
    streetFactModeDesc: '30秒限时 • 困难必得 ×倍率 • 极难 3% 指数暴击！',
    streetDealOpenBtn: '💬 开启氛围问答 (+稳健气场) →',
    streetDealTfBtn: (s, t) => `⚡ 抽取判断题 1/2 (${s}秒 • ${t}阶) →`,
    streetDealFactBtn: (s, t) => `🎯 抽取挑战题 (${s}秒 • ${t}阶) →`,
    streetTrueBtn: '✅ 正确',
    streetFalseBtn: '❌ 错误',
    streetSpeedBadge: '手速加成',
    streetNextStopBtn: (n, t) => `🚶 继续漫步街头 (前往第 ${n}/${t} 站) →`,
    streetEnterRunwayBtn: '🎬 继续前行并步入秀场剧院 →',
    runwayGateBadge: '🚪 第 1 轮后台入口检录 (11进7)',
    runwayGateSubtitle: '刚迈过秀场大门——在登台前选择你的后台策略！',
    runwayGatePrompt: '🤫 正式进入第 1 轮前，是否要悄悄给评委送咖啡？',
    runwayBribeBtn: '☕ 请评委喝咖啡 (贿赂)',
    runwayBribeDesc: '后台咖啡公关费 • 小心清廉铁面评委！',
    runwayNoBribeBtn: '🚶 不贿赂 — 堂堂正正进第 1 轮 →',
    runwayNoBribeDesc: '凭实力走秀 • 0 花费',
    runwayAppealBtn: '📜 赛前学术申诉',
    runwayAppealDesc: '亮出困难问答徽章与气场光环据理力争',
    runwayBlameBtn: '👉 甩锅竞争对手',
    runwayBlameDesc: '散播后台流言削弱对手 (-15 气场)',
    runwayPlayAgainBtn: '🔄 再刷一局 (返回试衣镜)',
  },
};
