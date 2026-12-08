import type {
  AuraBuffId,
  OpenVibeQuestion,
  QuizDifficulty,
  QuizQuestion,
  QuizRegion,
  QuizTopic,
  StyleTag,
  TrueFalseQuestion,
} from './types.ts';
import {
  VAULT_FACT_PER_BUCKET,
  VAULT_OV_PER_TOPIC,
  VAULT_TF_PER_TOPIC,
  getTotalQuestionVariationCount as getBaseVaultVariationCount,
  getVaultFactQuestion,
  getVaultOpenVibeQuestion,
  getVaultTrueFalseQuestion,
} from './quizVault5000.ts';
import {
  buildRegionalFactQuestion,
  buildRegionalOpenVibeQuestion,
  buildRegionalTrueFalseQuestion,
  getRegionalFactCountForBucket,
  getRegionalOpenVibeCountForTopic,
  getRegionalTfCountForTopic,
  getTotalRegionalQuestionCount,
} from './regionalQuizVault.ts';

export const getTotalQuestionVariationCount = (): number =>
  getBaseVaultVariationCount() + getTotalRegionalQuestionCount();

const gcd = (a: number, b: number): number => {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x;
};

const coprimeStep = (total: number): number => {
  if (total <= 1) return 1;
  let step = Math.max(1, Math.floor(total * 0.61803398875));
  while (gcd(step, total) !== 1) {
    step = (step + 1) % total || 1;
  }
  return step;
};

export const QUIZ_TOPIC_META: Record<
  QuizTopic,
  {
    label: string;
    buffId: AuraBuffId;
    buffLabel: string;
    vfxColor: string;
    boostedStyles: StyleTag[];
    summary: string;
  }
> = {
  lifestyle: {
    label: 'Lifestyle & Daily',
    buffId: 'grounded',
    buffLabel: 'Warm Grounding',
    vfxColor: '#10b981',
    boostedStyles: ['daily', 'cozy'],
    summary: '+25% style boost for Daily & Cozy items',
  },
  culture: {
    label: 'Culture & Art',
    buffId: 'heritage',
    buffLabel: 'Golden Heritage',
    vfxColor: '#f59e0b',
    boostedStyles: ['vintage', 'elegant'],
    summary: '+30% style boost for Vintage & Elegant items',
  },
  language: {
    label: 'Language & Memes',
    buffId: 'viral',
    buffLabel: 'Viral Spark',
    vfxColor: '#ef4444',
    boostedStyles: ['hiphop', 'y2k'],
    summary: '+30% style boost for Hiphop & Y2K items',
  },
  science: {
    label: 'Science & Study',
    buffId: 'genius',
    buffLabel: 'Photon Genius',
    vfxColor: '#06b6d4',
    boostedStyles: ['cyber'],
    summary: '+35% style boost for Cyber / Techwear items',
  },
  pop: {
    label: 'Celebs & Pop Culture',
    buffId: 'spotlight',
    buffLabel: 'Camera Flash',
    vfxColor: '#a855f7',
    boostedStyles: ['y2k', 'elegant'],
    summary: '+20% bonus across Rare items & Round 2 Spotlight',
  },
  animals: {
    label: 'Animals & Nature',
    buffId: 'wild',
    buffLabel: 'Wild Aura',
    vfxColor: '#ec4899',
    boostedStyles: ['avant_garde', 'cozy'],
    summary: '+35% style boost for Avant-Garde & Cozy items',
  },
  fashion: {
    label: 'Fashion History',
    buffId: 'iconic',
    buffLabel: 'Iconic Crown',
    vfxColor: '#6366f1',
    boostedStyles: ['vintage', 'elegant', 'avant_garde'],
    summary: 'Amplifies Set Synergy bonus by 1.5x',
  },
};

export const DIFFICULTY_META: Record<
  QuizDifficulty,
  { label: string; timerSec: number; auraWin: number; auraLose: number; coinsWin: number }
> = {
  easy: { label: 'Easy', timerSec: 30, auraWin: 8, auraLose: 0, coinsWin: 7 },
  medium: { label: 'Medium', timerSec: 30, auraWin: 15, auraLose: 0, coinsWin: 12 },
  hard: { label: 'Hard', timerSec: 30, auraWin: 28, auraLose: 0, coinsWin: 22 },
  super_hard: { label: 'Super Hard', timerSec: 30, auraWin: 42, auraLose: 0, coinsWin: 32 },
};

/**
 * Full 84-question Quiz Bank (7 topics x 3 difficulties x 4 questions).
 * Concise, accurate trivia for 10-15s street encounters with rich fashion flavor.
 */
export const QUIZ_BANK: QuizQuestion[] = [
  // LIFESTYLE (12)
  {
    id: 'q_life_e1',
    topic: 'lifestyle',
    difficulty: 'easy',
    prompt: 'Which morning beverage contains the most natural caffeine per cup on average?',
    options: ['Chamomile tea', 'Brewed coffee', 'Warm milk', 'Orange juice'],
    correctIndex: 1,
    funFact: 'A standard 8oz cup of brewed coffee averages ~95mg of caffeine.',
  },
  {
    id: 'q_life_m1',
    topic: 'lifestyle',
    difficulty: 'medium',
    prompt: 'What does the Japanese organizing method "KonMari" ask you to check about an item?',
    options: ['Whether it costs over $50', 'Whether it sparks joy', 'Whether it is monochrome', 'Whether it fits a pocket'],
    correctIndex: 1,
    funFact: 'Marie Kondo popularized keeping belongings that "spark joy".',
  },
  {
    id: 'q_life_h1',
    topic: 'lifestyle',
    difficulty: 'hard',
    prompt: 'In color psychology for interiors, which shade is proven to best lower heart rate in small spaces?',
    options: ['Crimson red', 'Soft sage green', 'Neon yellow', 'Pitch black'],
    correctIndex: 1,
    funFact: 'Muted greens mimic natural foliage and calm the nervous system.',
  },
  {
    id: 'q_life_e2',
    topic: 'lifestyle',
    difficulty: 'easy',
    prompt: 'Which laundry habit best preserves the deep color of dark denim jeans?',
    options: ['Washing inside-out in cold water', 'Bleaching weekly', 'Boiling at 100°C', 'Sun-drying for 3 days'],
    correctIndex: 0,
    funFact: 'Cold water and flipping inside-out prevent indigo dye friction.',
  },
  {
    id: 'q_life_e3',
    topic: 'lifestyle',
    difficulty: 'easy',
    prompt: 'Which fresh herb is muddled with lime and soda in a classic virgin mojito?',
    options: ['Rosemary', 'Mint', 'Basil', 'Thyme'],
    correctIndex: 1,
    funFact: 'Gently muddling mint releases essential oils without bitterness.',
  },
  {
    id: 'q_life_e4',
    topic: 'lifestyle',
    difficulty: 'easy',
    prompt: 'In cafe culture, matcha powder is finely stone-ground from which leaves?',
    options: ['Hibiscus petals', 'Shade-grown green tea', 'Roasted barley', 'Peppermint'],
    correctIndex: 1,
    funFact: 'Shading tea plants weeks before harvest boosts emerald chlorophyll.',
  },
  {
    id: 'q_life_m2',
    topic: 'lifestyle',
    difficulty: 'medium',
    prompt: 'In specialty coffee, what separates a traditional Espresso Macchiato from a Latte?',
    options: ['Just a tiny dollop of milk foam', 'Two scoops of ice cream', 'Sparkling tonic water', 'Spiced chai syrup'],
    correctIndex: 0,
    funFact: '"Macchiato" means "marked" or "stained" in Italian.',
  },
  {
    id: 'q_life_m3',
    topic: 'lifestyle',
    difficulty: 'medium',
    prompt: 'What does the Danish lifestyle concept "Hygge" celebrate most?',
    options: ['Extreme solo marathons', 'Cozy warmth & simple comfort', 'Luxury yacht racing', 'Minimalist glass offices'],
    correctIndex: 1,
    funFact: 'Think warm socks, soft lighting, and unrushed coffee breaks.',
  },
  {
    id: 'q_life_m4',
    topic: 'lifestyle',
    difficulty: 'medium',
    prompt: 'Which natural closet organizer helps repel moths from wool sweaters without chemical odor?',
    options: ['Iron filings', 'Dried cedarwood blocks', 'Granulated sugar', 'Charcoal dust'],
    correctIndex: 1,
    funFact: 'Aromatic cedar oil naturally deters fabric-eating moth larvae.',
  },
  {
    id: 'q_life_h2',
    topic: 'lifestyle',
    difficulty: 'hard',
    prompt: 'Roughly what water temperature range extracts espresso best without scorching grounds?',
    options: ['60–65°C', '90–96°C', '110–120°C', '40–45°C'],
    correctIndex: 1,
    funFact: 'Specialty cafés target ~93°C for sweet, balanced extraction.',
  },
  {
    id: 'q_life_h3',
    topic: 'lifestyle',
    difficulty: 'hard',
    prompt: 'Which traditional Japanese stitch craft reinforces worn denim with geometric thread lines?',
    options: ['Sashiko', 'Origami', 'Ikebana', 'Bonsai'],
    correctIndex: 0,
    funFact: 'Sashiko mending turned humble workwear repairs into high-street denim art.',
  },
  {
    id: 'q_life_h4',
    topic: 'lifestyle',
    difficulty: 'hard',
    prompt: 'A classic "capsule wardrobe" builds weeks of outfits around how many versatile pieces?',
    options: ['200 to 250 items', '25 to 40 curated pieces', '3 pairs of shoes only', '500 accessories'],
    correctIndex: 1,
    funFact: 'Susie Faux coined the capsule wardrobe concept in 1970s London.',
  },

  // CULTURE (12)
  {
    id: 'q_cult_e1',
    topic: 'culture',
    difficulty: 'easy',
    prompt: 'Which city is world-famous for hosting the Louvre Museum?',
    options: ['Rome', 'Paris', 'Tokyo', 'London'],
    correctIndex: 1,
    funFact: 'The Louvre sits along the Seine river in central Paris.',
  },
  {
    id: 'q_cult_m1',
    topic: 'culture',
    difficulty: 'medium',
    prompt: 'Traditional Japanese Kintsugi repairs broken pottery using lacquer dusted with what?',
    options: ['Charcoal', 'Gold', 'Marble dust', 'Indigo dye'],
    correctIndex: 1,
    funFact: 'Kintsugi celebrates flaws and history by highlighting seams in gold.',
  },
  {
    id: 'q_cult_h1',
    topic: 'culture',
    difficulty: 'hard',
    prompt: 'Which 1920s artistic movement introduced geometric symmetry, chrome, and Gatsby-era glamour?',
    options: ['Art Deco', 'Brutalism', 'Impressionism', 'Rococo'],
    correctIndex: 0,
    funFact: 'Art Deco shaped architecture, jewelry, and evening gowns of the Jazz Age.',
  },
  {
    id: 'q_cult_e2',
    topic: 'culture',
    difficulty: 'easy',
    prompt: 'Which Dutch painter created "The Starry Night" with swirling midnight-blue skies?',
    options: ['Claude Monet', 'Vincent van Gogh', 'Pablo Picasso', 'Salvador Dalí'],
    correctIndex: 1,
    funFact: 'Van Gogh painted The Starry Night in 1889 at Saint-Rémy.',
  },
  {
    id: 'q_cult_e3',
    topic: 'culture',
    difficulty: 'easy',
    prompt: 'In traditional Japanese attire, a wide woven sash tied around a kimono is called an:',
    options: ['Obi', 'Origami', 'Bento', 'Sake'],
    correctIndex: 0,
    funFact: 'Elaborate obi knots often signal occasion, age, and seasonal flair.',
  },
  {
    id: 'q_cult_e4',
    topic: 'culture',
    difficulty: 'easy',
    prompt: 'Rio de Janeiro’s vibrant feathered Carnival parades are driven by which music style?',
    options: ['Flamenco', 'Samba', 'Polka', 'Bluegrass'],
    correctIndex: 1,
    funFact: 'Rio’s samba schools design thousands of cohesive costumes for each parade.',
  },
  {
    id: 'q_cult_m2',
    topic: 'culture',
    difficulty: 'medium',
    prompt: 'Which Scottish Highland pattern features crisscrossing horizontal and vertical stripes?',
    options: ['Paisley', 'Tartan', 'Houndstooth', 'Polka dot'],
    correctIndex: 1,
    funFact: 'Tartan weaving patterns became beloved icons in both heritage and punk fashion.',
  },
  {
    id: 'q_cult_m3',
    topic: 'culture',
    difficulty: 'medium',
    prompt: 'Traditional Korean attire pairing a short jacket (jeogori) with billowing lines is called:',
    options: ['Hanbok', 'Sari', 'Kilt', 'Poncho'],
    correctIndex: 0,
    funFact: 'Modern K-pop stylists frequently blend hanbok silhouettes onto world tour stages.',
  },
  {
    id: 'q_cult_m4',
    topic: 'culture',
    difficulty: 'medium',
    prompt: 'Bauhaus, the landmark 1919 German school, fused fine art directly with:',
    options: ['Medieval armor', 'Functional craft & industry', 'Cave painting', 'Baroque opera'],
    correctIndex: 1,
    funFact: 'Bauhaus clarity still shapes modern eyewear, watches, and typography.',
  },
  {
    id: 'q_cult_h2',
    topic: 'culture',
    difficulty: 'hard',
    prompt: 'Which Mesoamerican dye harvested from scale insects gave velvet coats vivid crimson color?',
    options: ['Cochineal', 'Turmeric', 'Saffron', 'Indigo'],
    correctIndex: 0,
    funFact: 'Carmine pigment from cochineal was once worth nearly its weight in silver.',
  },
  {
    id: 'q_cult_h3',
    topic: 'culture',
    difficulty: 'hard',
    prompt: 'West African Kente cloth is traditionally woven from vibrant silk and cotton on what loom?',
    options: ['Narrow strip loom', 'Rotary laser press', 'Circular sock tube', 'Vertical felt rack'],
    correctIndex: 0,
    funFact: 'Strips are sewn edge-to-edge, where every color and pattern carries proverb meaning.',
  },
  {
    id: 'q_cult_h4',
    topic: 'culture',
    difficulty: 'hard',
    prompt: 'The 1980s Memphis Milano design collective paired bold laminate geometry with:',
    options: ['Beige minimalism', 'Playful neon pop color blocks', 'Pitch-black wool', 'Victorian lace'],
    correctIndex: 1,
    funFact: 'Memphis patterns strongly inspired 1980s and 90s graphic streetwear.',
  },

  // LANGUAGE (12)
  {
    id: 'q_lang_e1',
    topic: 'language',
    difficulty: 'easy',
    prompt: 'In internet slang, what does "drip" most commonly praise?',
    options: ['A leaky faucet', 'Stylish outfits & swagger', 'Slow internet speed', 'A rainy day'],
    correctIndex: 1,
    funFact: '"Drip" evolved from hip-hop culture to mean standout fashion.',
  },
  {
    id: 'q_lang_m1',
    topic: 'language',
    difficulty: 'medium',
    prompt: 'Which word is a palindrome (reads the exact same forwards and backwards)?',
    options: ['Runway', 'Kayak', 'Velvet', 'Thread'],
    correctIndex: 1,
    funFact: '"Kayak", "level", and "civic" are classic English palindromes.',
  },
  {
    id: 'q_lang_h1',
    topic: 'language',
    difficulty: 'hard',
    prompt: 'What does the French fashion phrase "prêt-à-porter" literally translate to?',
    options: ['Made by hand', 'Ready to wear', 'Tailored for royalty', 'Sewn in winter'],
    correctIndex: 1,
    funFact: 'Prêt-à-porter refers to off-the-rack designer clothing lines.',
  },
  {
    id: 'q_lang_e2',
    topic: 'language',
    difficulty: 'easy',
    prompt: 'Which English prefix means "two" in words like "biweekly" and "bicolor"?',
    options: ['Tri-', 'Bi-', 'Sub-', 'Anti-'],
    correctIndex: 1,
    funFact: '"Bi-" comes from Latin bis ("twice").',
  },
  {
    id: 'q_lang_e3',
    topic: 'language',
    difficulty: 'easy',
    prompt: 'In modern slang, saying a runway outfit "ate" means what?',
    options: ['Got stained at lunch', 'Looked phenomenal', 'Shrank in the dryer', 'Cost too much'],
    correctIndex: 1,
    funFact: '"Ate and left no crumbs" is top praise for flawless styling.',
  },
  {
    id: 'q_lang_e4',
    topic: 'language',
    difficulty: 'easy',
    prompt: 'What does the popular social-media fashion tag "OOTD" stand for?',
    options: ['Order Of The Day', 'Outfit Of The Day', 'Out On The Drive', 'Overdue On The Deadline'],
    correctIndex: 1,
    funFact: '#OOTD has tagged billions of daily mirror selfies worldwide.',
  },
  {
    id: 'q_lang_m2',
    topic: 'language',
    difficulty: 'medium',
    prompt: 'What word-blending term describes combining "athletic" + "leisure" into "athleisure"?',
    options: ['Portmanteau', 'Oxymoron', 'Onomatopoeia', 'Haiku'],
    correctIndex: 0,
    funFact: 'Lewis Carroll popularized "portmanteau" for two meanings packed in one suitcase word.',
  },
  {
    id: 'q_lang_m3',
    topic: 'language',
    difficulty: 'medium',
    prompt: 'In Reddit thread discussions, what does "IMO" stand for?',
    options: ['Inside My Outfit', 'In My Opinion', 'Immediate Mod Order', 'Index Must Open'],
    correctIndex: 1,
    funFact: 'Classic internet shorthand dating back to Usenet bulletin boards.',
  },
  {
    id: 'q_lang_m4',
    topic: 'language',
    difficulty: 'medium',
    prompt: 'The word "denim" derives from "serge de Nîmes", a woven twill named after a town in:',
    options: ['France', 'Norway', 'Brazil', 'Egypt'],
    correctIndex: 0,
    funFact: 'Nîmes is in southern France — home to sturdy indigo-dyed cotton serge.',
  },
  {
    id: 'q_lang_h2',
    topic: 'language',
    difficulty: 'hard',
    prompt: 'Which French loanword literally means "vanguard" and describes experimental boundary-pushing art?',
    options: ['Avant-garde', 'Faux pas', 'Haute couture', 'Déjà vu'],
    correctIndex: 0,
    funFact: 'Originally a military vanguard term before defining bold 20th-century art.',
  },
  {
    id: 'q_lang_h3',
    topic: 'language',
    difficulty: 'hard',
    prompt: 'Which ancient cosmetic word from Arabic "kuhl" still names smudgy dark eye pencil today?',
    options: ['Kohl', 'Velvet', 'Satin', 'Plaid'],
    correctIndex: 0,
    funFact: 'Kohl eyeliner dates back millennia across Egypt, Mesopotamia, and South Asia.',
  },
  {
    id: 'q_lang_h4',
    topic: 'language',
    difficulty: 'hard',
    prompt: 'The etiquette blunder "faux pas" literally translates from French as a:',
    options: ['False step', 'Golden crown', 'Silk glove', 'Hidden pocket'],
    correctIndex: 0,
    funFact: 'Hopefully your runway entrance avoids any literal or fashion faux pas.',
  },

  // SCIENCE (12)
  {
    id: 'q_sci_e1',
    topic: 'science',
    difficulty: 'easy',
    prompt: 'Which planet in our solar system is famous for its bright icy rings?',
    options: ['Mars', 'Saturn', 'Venus', 'Mercury'],
    correctIndex: 1,
    funFact: 'Saturn’s rings are mostly billions of ice and rock particles.',
  },
  {
    id: 'q_sci_m1',
    topic: 'science',
    difficulty: 'medium',
    prompt: 'What phenomenon makes iridescent fabric shift colors depending on viewing angle?',
    options: ['Thin-film interference', 'Magnetic drag', 'Thermal expansion', 'Acoustic resonance'],
    correctIndex: 0,
    funFact: 'Soap bubbles and holographic fabrics rely on thin-film light interference.',
  },
  {
    id: 'q_sci_h1',
    topic: 'science',
    difficulty: 'hard',
    prompt: 'Which synthetic polymer fiber created in 1935 revolutionized stockings and parachutes?',
    options: ['Nylon', 'Rayon', 'Linen', 'Cashmere'],
    correctIndex: 0,
    funFact: 'DuPont chemist Wallace Carothers synthesized Nylon in 1935.',
  },
  {
    id: 'q_sci_e2',
    topic: 'science',
    difficulty: 'easy',
    prompt: 'Mixing red light and blue light evenly on an RGB display creates which bright color?',
    options: ['Olive green', 'Magenta', 'Dark brown', 'Charcoal'],
    correctIndex: 1,
    funFact: 'Additive RGB light mixes Red + Blue straight into glowing neon magenta.',
  },
  {
    id: 'q_sci_e3',
    topic: 'science',
    difficulty: 'easy',
    prompt: 'Which metallic element stays liquid at room temperature and names Judge Moonbeam’s retrograde?',
    options: ['Titanium', 'Mercury', 'Copper', 'Aluminum'],
    correctIndex: 1,
    funFact: 'Both the innermost planet and liquid metal share the name Mercury.',
  },
  {
    id: 'q_sci_e4',
    topic: 'science',
    difficulty: 'easy',
    prompt: 'How many bits make up one standard 0–255 color byte in retro pixel art?',
    options: ['4 bits', '8 bits', '12 bits', '32 bits'],
    correctIndex: 1,
    funFact: '8-bit channels give 256 levels per RGB primary — classic pixel palettes!',
  },
  {
    id: 'q_sci_m2',
    topic: 'science',
    difficulty: 'medium',
    prompt: 'Why does a matte-black jacket heat up faster under noon sun than a white tee?',
    options: ['Black absorbs more light energy', 'Black traps extra oxygen', 'White fabric weighs more', 'Cotton freezes under UV rays'],
    correctIndex: 0,
    funFact: 'Dark pigments absorb visible wavelengths and convert light to thermal heat.',
  },
  {
    id: 'q_sci_m3',
    topic: 'science',
    difficulty: 'medium',
    prompt: 'What water-repelling surface property keeps lotus leaves and stain-proof coats dry?',
    options: ['Hydrophobicity', 'Photosynthesis', 'Magnetism', 'Fermentation'],
    correctIndex: 0,
    funFact: 'Microscopic wax bumps give lotus leaves super-hydrophobic "self-cleaning" power.',
  },
  {
    id: 'q_sci_m4',
    topic: 'science',
    difficulty: 'medium',
    prompt: 'Which fibrous natural protein gives silk cocoons and spider webs tough tensile strength?',
    options: ['Fibroin', 'Glucose', 'Quartz', 'Chlorophyll'],
    correctIndex: 0,
    funFact: 'Silk fibroin reflects light through triangular prisms for natural sheen.',
  },
  {
    id: 'q_sci_h2',
    topic: 'science',
    difficulty: 'hard',
    prompt: 'On pixel screens, combining 100% Red, 100% Green, and 100% Blue light yields:',
    options: ['Pure white', 'Deep indigo', 'Emerald green', 'Pitch black'],
    correctIndex: 0,
    funFact: 'Unlike paint mixing, additive screen light builds all the way to bright white.',
  },
  {
    id: 'q_sci_h3',
    topic: 'science',
    difficulty: 'hard',
    prompt: 'Conductive graphene used in experimental wearable tech is a one-atom sheet of:',
    options: ['Carbon', 'Silicon', 'Cobalt', 'Nickel'],
    correctIndex: 0,
    funFact: 'Hexagonal carbon sheets conduct heat and electricity better than copper.',
  },
  {
    id: 'q_sci_h4',
    topic: 'science',
    difficulty: 'hard',
    prompt: 'Flexible OLED trim strips glow without a separate backlight thanks to:',
    options: ['Electroluminescence', 'Sublimation', 'Distillation', 'Osmosis'],
    correctIndex: 0,
    funFact: 'Electric current excites organic diodes directly into emitting colored photons.',
  },

  // POP CULTURE (12)
  {
    id: 'q_pop_e1',
    topic: 'pop',
    difficulty: 'easy',
    prompt: 'Which famous pop star wore a sparkling silver glove during the "Billie Jean" era?',
    options: ['Elvis Presley', 'Michael Jackson', 'Freddie Mercury', 'David Bowie'],
    correctIndex: 1,
    funFact: 'The single rhinestone glove became one of pop history’s most iconic accessories.',
  },
  {
    id: 'q_pop_m1',
    topic: 'pop',
    difficulty: 'medium',
    prompt: 'Every May, fashion icons gather on the steps of which NYC museum for the Met Gala?',
    options: ['MoMA', 'Metropolitan Museum of Art', 'Guggenheim', 'Natural History Museum'],
    correctIndex: 1,
    funFact: 'The Met Gala raises funds for the Costume Institute at the Met.',
  },
  {
    id: 'q_pop_h1',
    topic: 'pop',
    difficulty: 'hard',
    prompt: 'Which director’s 2023 film sparked the global pink "Barbiecore" runway wave?',
    options: ['Sofia Coppola', 'Greta Gerwig', 'Wes Anderson', 'Baz Luhrmann'],
    correctIndex: 1,
    funFact: 'Greta Gerwig’s Barbie pushed hot-pink monochromatic styling everywhere.',
  },
  {
    id: 'q_pop_e2',
    topic: 'pop',
    difficulty: 'easy',
    prompt: 'What jewel-bright color were Dorothy’s magic slippers in the 1939 film "The Wizard of Oz"?',
    options: ['Emerald green', 'Ruby red', 'Cobalt blue', 'Silver'],
    correctIndex: 1,
    funFact: 'Technicolor filmmakers swapped silver shoes from the novel for sparkling ruby red.',
  },
  {
    id: 'q_pop_e3',
    topic: 'pop',
    difficulty: 'easy',
    prompt: 'In "The Devil Wears Prada", Meryl Streep stars as icy fashion magazine boss:',
    options: ['Miranda Priestly', 'Cruella de Vil', 'Edna Mode', 'Rachel Green'],
    correctIndex: 0,
    funFact: '"Florals? For spring? Groundbreaking." became cinema’s sharpest runway quote.',
  },
  {
    id: 'q_pop_e4',
    topic: 'pop',
    difficulty: 'easy',
    prompt: 'Which beloved 16-bit pixel life-sim lets you farm, tailor outfits, and visit Pelican Town?',
    options: ['Stardew Valley', 'Minecraft', 'Halo Infinite', 'Tetris'],
    correctIndex: 0,
    funFact: 'You can even sew custom hats and shirts on Emily’s sewing machine in Stardew Valley.',
  },
  {
    id: 'q_pop_m2',
    topic: 'pop',
    difficulty: 'medium',
    prompt: 'What absolute costume safety rule does Edna Mode enforce in "The Incredibles"?',
    options: ['No capes!', 'Only neon pink suits!', 'Always wear heels!', 'Never add pockets!'],
    correctIndex: 0,
    funFact: 'Jet turbines and revolving doors proved capes are bad for superheroes.',
  },
  {
    id: 'q_pop_m3',
    topic: 'pop',
    difficulty: 'medium',
    prompt: 'Which 1995 teen classic opens with Cher Horowitz matching plaid skirts in digital software?',
    options: ['Clueless', 'Mean Girls', 'Legally Blonde', 'Breakfast Club'],
    correctIndex: 0,
    funFact: 'Cher’s computerized closet predicted virtual dress-up games decades ahead.',
  },
  {
    id: 'q_pop_m4',
    topic: 'pop',
    difficulty: 'medium',
    prompt: 'Flip phones, frosty gloss, and tinted mini shades define which era’s pop aesthetic?',
    options: ['Y2K (Late 90s–Early 2000s)', 'Victorian Gothic', '1920s Flapper', '1950s Rockabilly'],
    correctIndex: 0,
    funFact: 'Y2K styling surged back onto catwalks with futuristic chrome and bubblegum pop.',
  },
  {
    id: 'q_pop_h2',
    topic: 'pop',
    difficulty: 'hard',
    prompt: 'Which French couture house designed Audrey Hepburn’s iconic black gown in "Breakfast at Tiffany’s"?',
    options: ['Givenchy', 'Versace', 'Balenciaga', 'Prada'],
    correctIndex: 0,
    funFact: 'Hubert de Givenchy remained Audrey Hepburn’s lifelong collaborator.',
  },
  {
    id: 'q_pop_h3',
    topic: 'pop',
    difficulty: 'hard',
    prompt: 'Which animated masterpiece sees young Chihiro enter a spirit bathhouse realm?',
    options: ['Spirited Away', 'Akira', 'Your Name', 'Princess Mononoke'],
    correctIndex: 0,
    funFact: 'Studio Ghibli’s hand-drawn color palettes inspire countless cozy indie games.',
  },
  {
    id: 'q_pop_h4',
    topic: 'pop',
    difficulty: 'hard',
    prompt: 'Which 1999 cyberpunk film propelled long leather coats and rimless shades onto runways?',
    options: ['The Matrix', 'Jurassic Park', 'Toy Story', 'Titanic'],
    correctIndex: 0,
    funFact: 'Costume designer Kym Barrett blended monochrome tailoring with cyber hardware.',
  },

  // ANIMALS (12)
  {
    id: 'q_ani_e1',
    topic: 'animals',
    difficulty: 'easy',
    prompt: 'Which bird is famous for fanning colorful tail feathers with eye-like patterns?',
    options: ['Penguin', 'Peacock', 'Sparrow', 'Owl'],
    correctIndex: 1,
    funFact: 'Male peafowl display huge iridescent trains to attract mates — literal nature aura.',
  },
  {
    id: 'q_ani_m1',
    topic: 'animals',
    difficulty: 'medium',
    prompt: 'Octopuses can instantly shift skin color and texture using specialized cells called:',
    options: ['Chromatophores', 'Mitochondria', 'Chloroplasts', 'Keratinocytes'],
    correctIndex: 0,
    funFact: 'Chromatophores let cephalopods pull off instant camouflage outfit changes.',
  },
  {
    id: 'q_ani_h1',
    topic: 'animals',
    difficulty: 'hard',
    prompt: 'Which bird builds colorful nests decorated with blue berries, flowers, and shiny objects?',
    options: ['Satin Bowerbird', 'Albatross', 'Peregrine Falcon', 'Kiwi'],
    correctIndex: 0,
    funFact: 'Male Satin Bowerbirds curate blue treasures like tiny interior stylists.',
  },
  {
    id: 'q_ani_e2',
    topic: 'animals',
    difficulty: 'easy',
    prompt: 'Flamingos develop their signature pink plumage from natural pigments in:',
    options: ['Volcanic ash', 'Algae and brine shrimp diet', 'Rainforest bark', 'Iceberg water'],
    correctIndex: 1,
    funFact: 'Carotenoid pigments turn gray chicks vibrant coral-pink over time.',
  },
  {
    id: 'q_ani_e3',
    topic: 'animals',
    difficulty: 'easy',
    prompt: 'Which tiny rainforest amphibian flashes jewel-bright neon skin as a predator warning?',
    options: ['Poison dart frog', 'Garden snail', 'Mole rat', 'Sand dollar'],
    correctIndex: 0,
    funFact: 'Biologists call bright "don’t mess with me" warning outfits aposematism.',
  },
  {
    id: 'q_ani_e4',
    topic: 'animals',
    difficulty: 'easy',
    prompt: 'Beyond temperature control, chameleons rapidly shift colors mainly for:',
    options: ['Mood & social signaling', 'Flying at night', 'Digging tunnels', 'Brewing nectar'],
    correctIndex: 0,
    funFact: 'Nanocrystals in chameleon skin tune reflected light like living pixel arrays.',
  },
  {
    id: 'q_ani_m2',
    topic: 'animals',
    difficulty: 'medium',
    prompt: 'Which flightless marine bird naturally sports crisp black-and-white tuxedo countershading?',
    options: ['Penguin', 'Pelican', 'Flamingo', 'Toucan'],
    correctIndex: 0,
    funFact: 'Dark backs hide them from above in deep water; white bellies blend with bright skies.',
  },
  {
    id: 'q_ani_m3',
    topic: 'animals',
    difficulty: 'medium',
    prompt: 'Male Mandarin ducks are celebrated across East Asian art for their:',
    options: ['Orange sail-feathers & crest', 'Giant curved antlers', 'Spotted cheetah fur', 'Neon antenna glow'],
    correctIndex: 0,
    funFact: 'Few birds pack more natural complementary color theory into one silhouette.',
  },
  {
    id: 'q_ani_m4',
    topic: 'animals',
    difficulty: 'medium',
    prompt: 'Long-legged African Secretarybirds earn their name from dramatic:',
    options: ['Quill-like head crest feathers', 'Blue whale flippers', 'Neon antlers', 'Coiled shells'],
    correctIndex: 0,
    funFact: 'Their black crest plumes resemble 19th-century clerks tucking quills behind their ears.',
  },
  {
    id: 'q_ani_h2',
    topic: 'animals',
    difficulty: 'hard',
    prompt: 'Domestic silkmoths (Bombyx mori) spin crisp silk threads after feasting almost exclusively on:',
    options: ['Mulberry leaves', 'Pine needles', 'Eucalyptus bark', 'Aloe vera'],
    correctIndex: 0,
    funFact: 'Over 5,000 years of sericulture revolved around thriving mulberry orchards.',
  },
  {
    id: 'q_ani_h3',
    topic: 'animals',
    difficulty: 'hard',
    prompt: 'New Guinea’s Birds-of-Paradise sweep leaves away before courtship runway shows on:',
    options: ['Mossy forest stage branches', 'Deep ocean floors', 'Arctic ice floes', 'Salt flats'],
    correctIndex: 0,
    funFact: 'They literally tidy their forest stage before popping out hidden velvet plumes.',
  },
  {
    id: 'q_ani_h4',
    topic: 'animals',
    difficulty: 'hard',
    prompt: 'Wild Andean vicuña fleece is among the rarest natural luxury fibers, even finer than:',
    options: ['Cashmere', 'Fiberglass', 'Copper wire', 'Coarse jute'],
    correctIndex: 0,
    funFact: 'Incan rulers reserved silky golden vicuña cloth strictly for ceremonial robes.',
  },

  // FASHION (12)
  {
    id: 'q_fash_e1',
    topic: 'fashion',
    difficulty: 'easy',
    prompt: 'Which fabric was originally popularized in workwear by miners before becoming everyday jeans?',
    options: ['Chiffon', 'Denim', 'Satin', 'Tulle'],
    correctIndex: 1,
    funFact: 'Riveted denim trousers were patented in 1873 for rugged durability.',
  },
  {
    id: 'q_fash_m1',
    topic: 'fashion',
    difficulty: 'medium',
    prompt: 'Which French designer introduced the "Little Black Dress" in the 1920s?',
    options: ['Christian Dior', 'Coco Chanel', 'Yves Saint Laurent', 'Givenchy'],
    correctIndex: 1,
    funFact: 'Vogue dubbed Chanel’s simple black dress "Chanel’s Ford" in 1926.',
  },
  {
    id: 'q_fash_h1',
    topic: 'fashion',
    difficulty: 'hard',
    prompt: 'Which British designer famously founded the Punk fashion aesthetic on King’s Road in the 1970s?',
    options: ['Vivienne Westwood', 'Mary Quant', 'Paul Smith', 'Stella McCartney'],
    correctIndex: 0,
    funFact: 'Vivienne Westwood mixed tartan, safety pins, and theatrical corsetry.',
  },
  {
    id: 'q_fash_e2',
    topic: 'fashion',
    difficulty: 'easy',
    prompt: 'Which Parisian footwear label is instantly recognized by glossy bright-red outsoles?',
    options: ['Christian Louboutin', 'Converse', 'Birkenstock', 'Crocs'],
    correctIndex: 0,
    funFact: 'The red sole trademark started after borrowing red nail polish in 1993.',
  },
  {
    id: 'q_fash_e3',
    topic: 'fashion',
    difficulty: 'easy',
    prompt: 'In 1960s Swinging London, boutique designer Mary Quant championed which daring garment?',
    options: ['The Mini Skirt', 'Medieval Hoop Gown', 'Rubber Waders', 'Padded Ski Parka'],
    correctIndex: 0,
    funFact: 'Quant named her playful mini skirt design after her favorite compact car, the Mini.',
  },
  {
    id: 'q_fash_e4',
    topic: 'fashion',
    difficulty: 'easy',
    prompt: 'Cozy corduroy fabric gets its vertical stripes ("wales") from:',
    options: ['Cut velvety pile ribs', 'Painted chalk lines', 'Metal zipper teeth', 'Plastic tape'],
    correctIndex: 0,
    funFact: 'Wider wales feel plush for jackets, while thin pincord tailors crisp trousers.',
  },
  {
    id: 'q_fash_m2',
    topic: 'fashion',
    difficulty: 'medium',
    prompt: 'In 1947, Christian Dior’s soft-shouldered, cinched-waist silhouette was dubbed:',
    options: ['The New Look', 'Grunge Wave', 'Space Age', 'Normcore'],
    correctIndex: 0,
    funFact: 'Harper’s Bazaar coined "The New Look" right as post-war ateliers reopened.',
  },
  {
    id: 'q_fash_m3',
    topic: 'fashion',
    difficulty: 'medium',
    prompt: 'Which Belgian designer collective put radical tailoring on the map after graduating in 1981?',
    options: ['The Antwerp Six', 'The Milan Trio', 'The Soho Five', 'The Kyoto Guild'],
    correctIndex: 0,
    funFact: 'Dries Van Noten, Ann Demeulemeester, and peers packed into a rented van for London.',
  },
  {
    id: 'q_fash_m4',
    topic: 'fashion',
    difficulty: 'medium',
    prompt: 'Before founding his theatrical house, Alexander McQueen mastered bespoke tailoring on London’s:',
    options: ['Savile Row', 'Wall Street', 'Sunset Boulevard', 'Shibuya Crossing'],
    correctIndex: 0,
    funFact: 'Savile Row razor-sharp shoulder construction anchored all of McQueen’s dramatic shows.',
  },
  {
    id: 'q_fash_h2',
    topic: 'fashion',
    difficulty: 'hard',
    prompt: 'Early-1900s couturiers Paul Poiret and Fortuny freed women from corsets using shapes inspired by:',
    options: ['Grecian draping & Ballet Russes', 'Industrial steel plating', '1980s neon spandex', 'Astronaut moon boots'],
    correctIndex: 0,
    funFact: 'Classical pleated Delphos silk dresses remain museum treasures today.',
  },
  {
    id: 'q_fash_h3',
    topic: 'fashion',
    difficulty: 'hard',
    prompt: 'Japanese avant-garde pioneer Rei Kawakubo debuted sculptural all-black knits in Paris under:',
    options: ['Comme des Garçons', 'Ralph Lauren', 'Tommy Hilfiger', 'Burberry'],
    correctIndex: 0,
    funFact: 'Its asymmetrical silhouettes redefined what avant-garde could look like.',
  },
  {
    id: 'q_fash_h4',
    topic: 'fashion',
    difficulty: 'hard',
    prompt: 'During 1941 wartime rationing, the UK regulated streamlined quality clothes under what emblem?',
    options: ['Utility Clothing (CC41)', 'Met Gala Directive', 'Cyberwear Act', 'Silk Unlimited'],
    correctIndex: 0,
    funFact: 'Simple, well-cut Utility suits proved budget-friendly style could still turn heads.',
  },
  // ================= DRIVE MEME PACK (+21 questions: 3 per topic) =================
  {
    id: 'q_meme_gr_e1',
    topic: 'lifestyle',
    difficulty: 'easy',
    prompt: 'Your friend texts "I\'m 5 mins away" for a 7 PM dinner. What time do they actually arrive?',
    options: [
      '6:55 PM sharp',
      '7:45 PM holding iced coffee',
      'Tomorrow morning',
      'They already ate at home',
    ],
    correctIndex: 1,
    funFact: '"Leaving now" legally translates to "I am currently looking for my left sock."',
  },
  {
    id: 'q_meme_gr_m1',
    topic: 'lifestyle',
    difficulty: 'medium',
    prompt: 'In 2026 dating, what does "Let\'s stay friends" actually translate to?',
    options: [
      'Besties forever',
      "Let's split rent",
      'Blocked in 3 business days',
      'Meet my parents',
    ],
    correctIndex: 2,
    funFact: "You will still watch each other's Instagram stories in complete silence for 4 years.",
  },
  {
    id: 'q_meme_gr_h1',
    topic: 'lifestyle',
    difficulty: 'hard',
    prompt: 'Boss types "Quick 5-min sync?" at 4:58 PM on Friday. What is the only survival move?',
    options: [
      'Reply enthusiastically',
      'Ask for extra homework',
      'Turn on 4K webcam',
      'Simulate sudden Wi-Fi death',
    ],
    correctIndex: 3,
    funFact: 'Close laptop lid immediately and blame regional fiber-optic shark bites.',
  },
  {
    id: 'q_meme_vi_e1',
    topic: 'language',
    difficulty: 'easy',
    prompt: 'What does the viral trend "Girl Math" say if you pay with cash instead of a card?',
    options: [
      'Basically completely free',
      'Double the price',
      'Tax deductible',
      'A financial crisis',
    ],
    correctIndex: 0,
    funFact: 'If the money never left your banking app, did you even spend it? No.',
  },
  {
    id: 'q_meme_vi_m1',
    topic: 'language',
    difficulty: 'medium',
    prompt: 'When a creator posts a 10-minute apology video holding a ukulele, what happened?',
    options: [
      'Album release party',
      'Charity concert',
      'They got caught in 4K',
      'Guitar tutorial',
    ],
    correctIndex: 2,
    funFact: 'Rule #1 of internet PR: never bring a tiny acoustic instrument to a scandal.',
  },
  {
    id: 'q_meme_vi_h1',
    topic: 'language',
    difficulty: 'hard',
    prompt: 'Why do people paste fake cake recipes into captions of completely unrelated clips?',
    options: [
      'They love baking',
      'To trick the algorithm',
      'Lost their notes app',
      'Free cooking class',
    ],
    correctIndex: 1,
    funFact: 'Adding a 400-word cheesecake recipe stops bots from flagging your clip.',
  },
  {
    id: 'q_meme_ge_e1',
    topic: 'science',
    difficulty: 'easy',
    prompt: 'You tell an AI chatbot "Are you sure?" after it gives the right answer. What does it do?',
    options: [
      'Stands its ground',
      'Deletes your account',
      'Calls tech support',
      'Apologizes & picks a wrong one',
    ],
    correctIndex: 3,
    funFact: '"You\'re so right! My bad, 2 + 2 is actually 5. Great catch!"',
  },
  {
    id: 'q_meme_ge_m1',
    topic: 'science',
    difficulty: 'medium',
    prompt: 'What is the true purpose of pressing the "Close Door" button in an elevator 14 times?',
    options: [
      'Placebo therapy for impatience',
      'Turbocharges the cables',
      'Skips other floors',
      'Unlocks VIP penthouse',
    ],
    correctIndex: 0,
    funFact: "Most close-door buttons aren't even wired up. They exist purely to calm humans down.",
  },
  {
    id: 'q_meme_ge_h1',
    topic: 'science',
    difficulty: 'hard',
    prompt: 'In tech startup slang, what does "We\'re pivoting to AI" usually mean?',
    options: [
      'Built sentient robots',
      'Hired 500 scientists',
      'Old product flopped, need cash',
      'Won a Nobel Prize',
    ],
    correctIndex: 2,
    funFact: 'Step 1: Add a sparkle icon to the logo. Step 2: Raise $10 million.',
  },
  {
    id: 'q_meme_ic_e1',
    topic: 'fashion',
    difficulty: 'easy',
    prompt: 'Which luxury brand famously sold a literal trash bag pouch for $1,790?',
    options: ['Uniqlo', 'Balenciaga', 'Zara', 'Decathlon'],
    correctIndex: 1,
    funFact: 'Called the "Trash Pouch" — because nothing says rich like looking like chore day.',
  },
  {
    id: 'q_meme_ic_m1',
    topic: 'fashion',
    difficulty: 'medium',
    prompt: 'What is the #1 rule of the "Quiet Luxury" aesthetic?',
    options: [
      'Neon giant logos',
      'Wear 3 watches at once',
      'Only shop at dollar stores',
      'Look poor, cost a sedan',
    ],
    correctIndex: 3,
    funFact: 'A plain gray T-shirt that costs $900 and shrinks if you look at it wrong.',
  },
  {
    id: 'q_meme_ic_h1',
    topic: 'fashion',
    difficulty: 'hard',
    prompt: "Why do women's jeans pockets barely fit half a lip balm?",
    options: [
      'To sell more handbags',
      'Denim shortage in 1920',
      'Aerodynamic running',
      'Pocket taxes',
    ],
    correctIndex: 0,
    funFact: 'Big Handbag rigged the game centuries ago and never let go.',
  },
  {
    id: 'q_meme_sp_e1',
    topic: 'pop',
    difficulty: 'easy',
    prompt: 'What happens at the Met Gala every May?',
    options: [
      'Olympic track finals',
      'Cooking competition',
      'Celebs dress like lamps',
      'Tax filing seminar',
    ],
    correctIndex: 2,
    funFact: 'And regular people in sweatpants rate them 2/10 from their beds.',
  },
  {
    id: 'q_meme_sp_m1',
    topic: 'pop',
    difficulty: 'medium',
    prompt: 'In stan culture, what does it mean when fans say an artist "went to the studio"?',
    options: [
      'Album drops tonight',
      'See you in 4 years maybe',
      'Free concert tomorrow',
      'They leaked the songs',
    ],
    correctIndex: 1,
    funFact: 'Translates to posting one blurry mic photo and disappearing until 2030.',
  },
  {
    id: 'q_meme_sp_h1',
    topic: 'pop',
    difficulty: 'hard',
    prompt: 'Why do actors drink iced coffee in paparazzi photos even during a blizzard?',
    options: [
      'Cold immune genetics',
      'Hot cups ruin lipstick',
      'They hate warm drinks',
      'Brand placement deal',
    ],
    correctIndex: 3,
    funFact: 'Nothing is accidental when the logo faces the camera at a 45-degree angle.',
  },
  {
    id: 'q_meme_he_e1',
    topic: 'culture',
    difficulty: 'easy',
    prompt: 'Which military genius once got defeated by a horde of fluffy rabbits?',
    options: ['Julius Caesar', 'Napoleon Bonaparte', 'Alexander the Great', 'Genghis Khan'],
    correctIndex: 1,
    funFact: 'His staff bought tame bunnies instead of wild hares, so 3,000 rabbits charged him for food.',
  },
  {
    id: 'q_meme_he_m1',
    topic: 'culture',
    difficulty: 'medium',
    prompt: 'In 1932, Australia literally went to war against which flightless bird and lost?',
    options: ['Penguins', 'Ostriches', 'Emus', 'Flamingos'],
    correctIndex: 2,
    funFact: '10,000 rounds fired, barely any birds hit. The Emus still hold the championship belt.',
  },
  {
    id: 'q_meme_he_h1',
    topic: 'culture',
    difficulty: 'hard',
    prompt: 'Why did wealthy Victorians rent live pineapples just to carry around at parties?',
    options: [
      'Ultimate wealth flex',
      'Emergency fruit salad',
      'To ward off vampires',
      'Used as a bowling ball',
    ],
    correctIndex: 0,
    funFact: 'One pineapple cost the equivalent of $8,000 today—people carried them until they rotted.',
  },
  {
    id: 'q_meme_wi_e1',
    topic: 'animals',
    difficulty: 'easy',
    prompt: 'When your cat knocks a full glass of water off the table while staring at you, why?',
    options: [
      'Testing gravity physics',
      'Cleaning the table',
      'It slipped accidentally',
      'Pure unfiltered chaos',
    ],
    correctIndex: 3,
    funFact: 'Scientists confirm cats understand cause and effect—they just choose violence.',
  },
  {
    id: 'q_meme_wi_m1',
    topic: 'animals',
    difficulty: 'medium',
    prompt: 'What do dolphins do with pufferfish in the ocean for fun?',
    options: [
      'Teach them to swim',
      'Play volleyball & get high',
      'Build coral houses',
      'Trade them for crabs',
    ],
    correctIndex: 1,
    funFact: 'Dolphins gently chew pufferfish to release small doses of toxin, passing them around like a blunt.',
  },
  {
    id: 'q_meme_wi_h1',
    topic: 'animals',
    difficulty: 'hard',
    prompt: 'What do male Adélie penguins offer females to propose, and what do sneaky ones do?',
    options: [
      'Fish; fake a heart attack',
      'Ice cubes; paint them gold',
      "Pebbles; steal neighbors'",
      'Feathers; buy them online',
    ],
    correctIndex: 2,
    funFact: "They literally rob their neighbor's nest the second they turn their back.",
  },
];

export const pickQuestion = (
  topic: QuizTopic,
  difficulty: QuizDifficulty,
  usedIds: string[],
  seedOffset = 0,
  region?: QuizRegion
): QuizQuestion => {
  const usedSet = new Set(usedIds);

  if (region) {
    const regTotal = getRegionalFactCountForBucket(region, topic);
    const regStep = coprimeStep(regTotal);
    const regStart = ((Math.trunc(seedOffset) % regTotal) + regTotal) % regTotal;
    for (let k = 0; k < regTotal; k += 1) {
      const rIdx = (regStart + k * regStep) % regTotal;
      const candidate = buildRegionalFactQuestion(region, topic, difficulty, rIdx, 'en');
      if (!usedSet.has(candidate.id)) return candidate;
    }
  }

  const curated = QUIZ_BANK.filter((q) => q.topic === topic && q.difficulty === difficulty);
  const total = curated.length + VAULT_FACT_PER_BUCKET;
  const step = coprimeStep(total);
  const start = ((Math.trunc(seedOffset) % total) + total) % total;

  for (let k = 0; k < total; k += 1) {
    const idx = (start + k * step) % total;
    if (idx < curated.length) {
      const c = curated[idx]!;
      if (!usedSet.has(c.id)) return c;
    } else {
      const vIdx = idx - curated.length;
      const vId = `qv_f_${topic}_${difficulty[0]}_${vIdx}`;
      if (!usedSet.has(vId)) {
        return getVaultFactQuestion(topic, difficulty, vIdx).en;
      }
    }
  }
  if (region) {
    return buildRegionalFactQuestion(region, topic, difficulty, Math.abs(Math.trunc(seedOffset)), 'en');
  }
  return getVaultFactQuestion(topic, difficulty, start % VAULT_FACT_PER_BUCKET).en;
};

// ================= OPEN VIBE QUIZ BANK ("Kiểu Mở — Mọi đáp án hợp lý & cộng nhẹ SM") =================

export const OPEN_VIBE_BANK: OpenVibeQuestion[] = [
  // LIFESTYLE (3)
  {
    id: 'ov_life_1',
    topic: 'lifestyle',
    prompt: 'Rain suddenly drizzles onto the cobblestone street right before showtime. Your move?',
    options: [
      { text: 'Duck under a warm café awning with an oat latte', styleTag: 'cozy', smGain: 18, note: 'Cozy main-character composure!' },
      { text: 'Keep strutting—wet pavement doubles as a mirror', styleTag: 'elegant', smGain: 20, note: 'Pure editorial confidence!' },
      { text: 'Pop headphones on and turn raindrops into a lo-fi video', styleTag: 'daily', smGain: 16, note: 'Effortless everyday aura.' },
      { text: 'Strike a dramatic matrix pose in the puddle', styleTag: 'avant_garde', smGain: 19, note: 'Street photographers love chaos!' },
    ],
  },
  {
    id: 'ov_life_2',
    topic: 'lifestyle',
    prompt: 'Milo hands you a mystery signature drink before your walk. Which cup fits your energy?',
    options: [
      { text: 'Double-shot iced americano in a minimalist cup', styleTag: 'daily', smGain: 17, note: 'Crisp, clean, unstoppable.' },
      { text: 'Brown-sugar boba with extra pearls', styleTag: 'y2k', smGain: 19, note: 'Sweet pop-idol fuel!' },
      { text: 'Lavender honey matcha in vintage ceramic', styleTag: 'vintage', smGain: 18, note: 'Warm nostalgic charm.' },
      { text: 'Neon blue spirulina tonic with dry-ice mist', styleTag: 'cyber', smGain: 20, note: 'Futuristic potion buff!' },
    ],
  },
  {
    id: 'ov_life_3',
    topic: 'lifestyle',
    prompt: 'Someone steps onto the block wearing almost the exact same color palette as you!',
    options: [
      { text: 'Fist-bump them—twinning doubles the street presence', styleTag: 'hiphop', smGain: 19, note: 'Instant duo swagger!' },
      { text: 'Roll sleeves & tilt hat for a custom silhouette', styleTag: 'daily', smGain: 17, note: 'Smart styling pivot.' },
      { text: 'Challenge them to an impromptu crosswalk walk-off', styleTag: 'y2k', smGain: 20, note: 'Crowd gathers immediately!' },
      { text: 'Give a serene nod and glide right past', styleTag: 'elegant', smGain: 18, note: 'Unbothered luxury.' },
    ],
  },
  // CULTURE (3)
  {
    id: 'ov_cult_1',
    topic: 'culture',
    prompt: 'You pass an open-air night market glowing with lanterns. What detail catches your eye?',
    options: [
      { text: 'Hand-woven bamboo hats and embroidered silk', styleTag: 'vintage', smGain: 20, note: 'Timeless heritage craft!' },
      { text: 'A street mural mixing calligraphy with graffiti', styleTag: 'hiphop', smGain: 18, note: 'Old soul meets street pulse.' },
      { text: 'Velvet theater curtains framing a jazz quartet', styleTag: 'elegant', smGain: 19, note: 'Velvet nocturnal glamour.' },
      { text: 'A quirky sculptor folding neon paper cranes', styleTag: 'avant_garde', smGain: 17, note: 'Playful gallery spirit.' },
    ],
  },
  {
    id: 'ov_cult_2',
    topic: 'culture',
    prompt: 'A museum curator asks what era inspires your silhouette today:',
    options: [
      { text: '1970s vinyl soul & warm corduroy', styleTag: 'vintage', smGain: 19, note: 'Golden analog warmth!' },
      { text: 'Year 3026 Tokyo neon subway', styleTag: 'cyber', smGain: 19, note: 'Tomorrow arrived early.' },
      { text: 'Timeless midnight gala couture', styleTag: 'elegant', smGain: 20, note: 'Museum-worthy poise.' },
      { text: ' Cozy Sunday morning sketchbook', styleTag: 'cozy', smGain: 16, note: 'Gentle artistic soul.' },
    ],
  },
  {
    id: 'ov_cult_3',
    topic: 'culture',
    prompt: 'If your outfit had a backing soundtrack while entering the venue, what plays?',
    options: [
      { text: 'orchestral strings with a heavy 808 bass drop', styleTag: 'hiphop', smGain: 20, note: 'Cinema meets street!' },
      { text: 'Crackling French vinyl chanson', styleTag: 'vintage', smGain: 18, note: 'Effortless Paris nostalgia.' },
      { text: 'Glitchy hyperpop synth arpeggios', styleTag: 'y2k', smGain: 19, note: 'Pure Y2K electricity!' },
      { text: 'Acoustic guitar and soft rain ambience', styleTag: 'cozy', smGain: 16, note: 'Soothing calm aura.' },
    ],
  },
  // LANGUAGE & MEMES (3)
  {
    id: 'ov_lang_1',
    topic: 'language',
    prompt: 'Your street snap goes viral on Reddit! What caption do you drop in the thread?',
    options: [
      { text: '"Woke up like this (after 45 minutes in front of the mirror)"', styleTag: 'daily', smGain: 18, note: 'Relatable honesty wins upvotes!' },
      { text: '"Duct-taped banana for scale."', styleTag: 'avant_garde', smGain: 20, note: 'Peak Reddit culture!' },
      { text: '"+10,000 Aura, zero notes."', styleTag: 'hiphop', smGain: 19, note: 'Short, punchy, iconic.' },
      { text: '"Cozy maxxing in my own lane."', styleTag: 'cozy', smGain: 17, note: 'Wholesome top comment!' },
    ],
  },
  {
    id: 'ov_lang_2',
    topic: 'language',
    prompt: 'A streamer points a mic at you: "Describe your fit in two words!"',
    options: [
      { text: '"Main Character."', styleTag: 'y2k', smGain: 19, note: 'Chat spams W!' },
      { text: '"Calculated Chaos."', styleTag: 'avant_garde', smGain: 20, note: 'Critics furiously taking notes!' },
      { text: '"Quiet Luxury."', styleTag: 'elegant', smGain: 18, note: 'Classy & sharp.' },
      { text: '"Comfy Core."', styleTag: 'cozy', smGain: 17, note: 'Unbeatable comfort energy.' },
    ],
  },
  {
    id: 'ov_lang_3',
    topic: 'language',
    prompt: 'AutoMod flags your outfit for "excessive drip." How do you reply?',
    options: [
      { text: 'Send a pixel sunglasses Deal-With-It GIF', styleTag: 'cyber', smGain: 20, note: 'Firewall bypassed with style!' },
      { text: 'Politely cite Rule 4: Fashion Is Art', styleTag: 'elegant', smGain: 18, note: 'Distinguished rebuttal.' },
      { text: 'Post a 360 fit-check spin video', styleTag: 'hiphop', smGain: 19, note: 'Undeniable proof!' },
      { text: 'Offer AutoMod a warm cup of chamomile tea', styleTag: 'cozy', smGain: 17, note: 'Peace restored.' },
    ],
  },
  // SCIENCE & TECH (3)
  {
    id: 'ov_sci_1',
    topic: 'science',
    prompt: 'A wearable-tech lab offers to upgrade one hidden feature on your clothes:',
    options: [
      { text: 'Reactive LED seams that pulse to BPM', styleTag: 'cyber', smGain: 20, note: 'High-voltage runway tech!' },
      { text: 'Self-steaming wrinkle-proof silk fibers', styleTag: 'elegant', smGain: 18, note: 'Crisp tailoring forever.' },
      { text: 'Climate-adaptive cozy thermal weave', styleTag: 'cozy', smGain: 17, note: 'Perfect 22°C comfort.' },
      { text: 'Holographic prism dye that shifts with viewing angle', styleTag: 'avant_garde', smGain: 19, note: 'Optical physics flex!' },
    ],
  },
  {
    id: 'ov_sci_2',
    topic: 'science',
    prompt: 'Stage lights heat the runway to 32°C. What is your tactical cool-down secret?',
    options: [
      { text: 'Breathable linen & relaxed silhouette airflow', styleTag: 'daily', smGain: 18, note: 'Thermodynamics win!' },
      { text: 'Built-in micro-fan hidden inside the collar', styleTag: 'cyber', smGain: 20, note: 'Cybernetic breeze!' },
      { text: 'Iced boba hydration right until curtain call', styleTag: 'y2k', smGain: 18, note: 'Delicious cooling strategy.' },
      { text: 'Ice-cold gaze that drops room temperature by 5 degrees', styleTag: 'elegant', smGain: 19, note: 'Sheer supermodel aura!' },
    ],
  },
  {
    id: 'ov_sci_3',
    topic: 'science',
    prompt: 'What geometric principle defines your look today?',
    options: [
      { text: 'Asymmetric origami fractals', styleTag: 'avant_garde', smGain: 20, note: 'Mathematically mesmerizing!' },
      { text: 'Golden-ratio tailored lapels', styleTag: 'elegant', smGain: 19, note: ' Fibonacci perfection.' },
      { text: 'Oversized street proportions & chunky base', styleTag: 'hiphop', smGain: 18, note: ' rock-solid silhouette.' },
      { text: 'Clean parallel minimalist lines', styleTag: 'daily', smGain: 17, note: 'Timeless simplicity.' },
    ],
  },
  // POP (3)
  {
    id: 'ov_pop_1',
    topic: 'pop',
    prompt: 'Zara Lens shouts: "Three seconds before the billboard camera fires—give me a signature move!"',
    options: [
      { text: 'Over-the-shoulder glance with a subtle smirk', styleTag: 'elegant', smGain: 19, note: 'Magazine cover locked!' },
      { text: 'Peace sign + playful Y2K wink', styleTag: 'y2k', smGain: 20, note: 'Instant idol poster!' },
      { text: 'Hands in pockets, chin up, zero-effort cool', styleTag: 'hiphop', smGain: 18, note: 'Streetwear lookbook gold.' },
      { text: 'Mid-stride candid laugh looking away', styleTag: 'daily', smGain: 17, note: 'Natural & magnetic.' },
    ],
  },
  {
    id: 'ov_pop_2',
    topic: 'pop',
    prompt: 'You get invited to the VIP afterparty! Which corner of the room is yours?',
    options: [
      { text: 'Right next to the DJ booth speakers', styleTag: 'hiphop', smGain: 19, note: 'Bass-boosted presence!' },
      { text: 'The neon photobooth trading stickers', styleTag: 'y2k', smGain: 20, note: 'Everyone wants a selfie!' },
      { text: 'Velvet balcony overlooking the skyline', styleTag: 'elegant', smGain: 19, note: 'Mysterious VIP aura.' },
      { text: 'Quiet sofa corner rating everyone’s shoes', styleTag: 'cozy', smGain: 17, note: 'True insider energy.' },
    ],
  },
  {
    id: 'ov_pop_3',
    topic: 'pop',
    prompt: 'A fan asks for your #1 fashion rule:',
    options: [
      { text: '"Wear the weirdest piece in your closet with 100% conviction."', styleTag: 'avant_garde', smGain: 20, note: 'Icon behavior!' },
      { text: '"Comfort first—if you feel good, you glow."', styleTag: 'cozy', smGain: 18, note: 'Undeniable truth.' },
      { text: '"One vintage piece gives every outfit a soul."', styleTag: 'vintage', smGain: 19, note: 'Storytelling through cloth.' },
      { text: '"More sparkle. Always more sparkle."', styleTag: 'y2k', smGain: 19, note: 'Blinding star power!' },
    ],
  },
  // ANIMALS & NATURE (3)
  {
    id: 'ov_ani_1',
    topic: 'animals',
    prompt: 'A stray tuxedo cat trots onto the sidewalk and sits directly in front of your shoes!',
    options: [
      { text: 'Crouch carefully (creasing zero fabric) for chin scratches', styleTag: 'cozy', smGain: 20, note: 'Feline blessing acquired!' },
      { text: 'Pose together—the cat matches the monochrome palette', styleTag: 'elegant', smGain: 19, note: 'Vogue feline edition!' },
      { text: 'Salute the little fur-boss and share good vibes', styleTag: 'daily', smGain: 17, note: 'Wholesome street karma.' },
      { text: 'Declare the cat your artistic creative director', styleTag: 'avant_garde', smGain: 19, note: 'Purr-fect avant-garde muse!' },
    ],
  },
  {
    id: 'ov_ani_2',
    topic: 'animals',
    prompt: 'Which creature best mirrors your runway walk spirit?',
    options: [
      { text: 'A proud peacock fanning iridescent feathers', styleTag: 'avant_garde', smGain: 20, note: 'Unmissable plumage!' },
      { text: 'A sleek black panther gliding in silence', styleTag: 'elegant', smGain: 19, note: 'Liquid grace.' },
      { text: 'A chill capybara balancing an orange on its head', styleTag: 'cozy', smGain: 19, note: 'Supreme unbothered peace!' },
      { text: 'A neon jellyfish drifting through deep space', styleTag: 'cyber', smGain: 18, note: 'Bioluminescent drip!' },
    ],
  },
  {
    id: 'ov_ani_3',
    topic: 'animals',
    prompt: 'Cherry blossom petals blow across the avenue! How do you play the moment?',
    options: [
      { text: 'Catch one on your sleeve like a pastel brooch', styleTag: 'cozy', smGain: 19, note: 'Nature accessories for free!' },
      { text: 'Spin once so the petals swirl around your coat', styleTag: 'y2k', smGain: 20, note: 'Anime opening unlocked!' },
      { text: 'Keep walking slow-mo straight through the breeze', styleTag: 'vintage', smGain: 18, note: 'Cinematic golden hour.' },
      { text: 'Snap a crisp macro shot before stepping on stage', styleTag: 'daily', smGain: 17, note: 'Aesthetic eye.' },
    ],
  },
  // FASHION (3)
  {
    id: 'ov_fash_1',
    topic: 'fashion',
    prompt: 'Prof. Hoot adjusts his spectacles: "What makes an outfit truly unforgettable?"',
    options: [
      { text: 'A fearless silhouette nobody saw coming', styleTag: 'avant_garde', smGain: 20, note: 'High-fashion bravery!' },
      { text: 'Impeccable proportion and texture contrast', styleTag: 'elegant', smGain: 20, note: 'Tailoring mastery!' },
      { text: 'Nostalgic pieces remixed with modern swagger', styleTag: 'vintage', smGain: 19, note: 'Timeless remix!' },
      { text: 'Looking completely natural in your own skin', styleTag: 'daily', smGain: 18, note: 'Authentic confidence!' },
    ],
  },
  {
    id: 'ov_fash_2',
    topic: 'fashion',
    prompt: 'Five minutes to curtain call—you can add one final invisible touch:',
    options: [
      { text: 'A spritz of smoky cedar & espresso parfum', styleTag: 'vintage', smGain: 18, note: 'Rich atmospheric trail.' },
      { text: 'Tucking one hem slightly for effortless asymmetry', styleTag: 'avant_garde', smGain: 19, note: 'Stylist secret move!' },
      { text: 'Polishing shoe tips till they reflect stage lights', styleTag: 'elegant', smGain: 19, note: 'Details win crowns.' },
      { text: 'Deep breath, loose shoulders, big smile', styleTag: 'daily', smGain: 17, note: 'Ready to shine.' },
    ],
  },
  {
    id: 'ov_fash_3',
    topic: 'fashion',
    prompt: 'When the three Runway Judges stare you down at the end of the catwalk, you:',
    options: [
      { text: 'Hold fierce eye contact for two full beats', styleTag: 'hiphop', smGain: 20, note: 'Power move!' },
      { text: 'Hit a crisp geometric editorial pose', styleTag: 'avant_garde', smGain: 20, note: 'Sculptural perfection!' },
      { text: 'Give a regal slow-motion head tilt', styleTag: 'elegant', smGain: 19, note: 'Royalty on stage.' },
      { text: 'Flash a warm wink that wins the crowd', styleTag: 'y2k', smGain: 19, note: 'Audience goes wild!' },
    ],
  },
];

// ================= TRUE / FALSE RAPID BANK ("Kiểu Đúng / Sai — Chuỗi CSC & CSN Balatro") =================

export const TRUE_FALSE_BANK: TrueFalseQuestion[] = [
  // LIFESTYLE (5)
  {
    id: 'tf_life_1',
    topic: 'lifestyle',
    statement: 'Light-roast coffee beans actually retain slightly MORE caffeine by volume than dark-roast beans.',
    answer: true,
    funFact: 'Dark roasting puffs beans larger, making each scoop slightly less dense than light roast!',
  },
  {
    id: 'tf_life_2',
    topic: 'lifestyle',
    statement: 'Matcha green tea is made by steeping whole tea leaves and throwing the leaves away.',
    answer: false,
    funFact: 'With matcha, shade-grown leaves are stone-ground into powder so you drink the entire leaf!',
  },
  {
    id: 'tf_life_3',
    topic: 'lifestyle',
    statement: 'Boba tapioca pearls are traditionally made from cassava root starch.',
    answer: true,
    funFact: 'Cassava root starch gives boba pearls their signature chewy "QQ" bounce!',
  },
  {
    id: 'tf_life_4',
    topic: 'lifestyle',
    statement: 'Putting wet leather shoes directly on a hot radiator is the safest way to dry them.',
    answer: false,
    funFact: 'Direct heat cracks leather! Stuffing them with newspaper at room temperature saves the grain.',
  },
  {
    id: 'tf_life_5',
    topic: 'lifestyle',
    statement: 'Bamboo fabric and linen are both naturally breathable plant-derived fibers.',
    answer: true,
    funFact: 'Linen comes from flax stems, making it a warm-weather street staple for millennia.',
  },
  // CULTURE (5)
  {
    id: 'tf_cult_1',
    topic: 'culture',
    statement: 'Hue’s famous "Nón Bài Thơ" conical hats hide woven poetry visible only when held toward light.',
    answer: true,
    funFact: 'Artisans sandwich delicate paper verses between two translucent layers of palm leaves!',
  },
  {
    id: 'tf_cult_2',
    topic: 'culture',
    statement: 'Vincent van Gogh sold hundreds of expensive paintings during his lifetime and lived like royalty.',
    answer: false,
    funFact: 'He famously sold almost nothing while alive—fame exploded only after his letters and works spread.',
  },
  {
    id: 'tf_cult_3',
    topic: 'culture',
    statement: 'In Victorian England, wealthy elites literally rented fresh pineapples just to flex at parties.',
    answer: true,
    funFact: 'A single imported pineapple could cost thousands in today’s money, so hosts rented them for clout!',
  },
  {
    id: 'tf_cult_4',
    topic: 'culture',
    statement: 'Origami paper folding originated in ancient Rome to wrap gladiator helmets.',
    answer: false,
    funFact: 'Origami ("ori" = folding, "kami" = paper) developed in Japan alongside ceremonial paper arts.',
  },
  {
    id: 'tf_cult_5',
    topic: 'culture',
    statement: 'The Mona Lisa has no clearly visible eyebrows in her current Louvre portrait.',
    answer: true,
    funFact: 'Centuries of cleaning and fading dissolved the delicate top glaze strokes of her brows!',
  },
  // LANGUAGE & MEMES (5)
  {
    id: 'tf_lang_1',
    topic: 'language',
    statement: 'Maurizio Cattelan’s viral artwork "Comedian" was literally a real banana duct-taped to a wall.',
    answer: true,
    funFact: 'Editions of the duct-taped banana sold for six and even seven figures at auction!',
  },
  {
    id: 'tf_lang_2',
    topic: 'language',
    statement: 'In gaming & internet slang, calling someone an "NPC" means they are the boldest main character.',
    answer: false,
    funFact: 'NPC ("Non-Playable Character") jokes about robotic background behavior, the opposite of main-character aura!',
  },
  {
    id: 'tf_lang_3',
    topic: 'language',
    statement: 'The word "denim" comes from the French fabric phrase "serge de Nîmes" (from Nîmes).',
    answer: true,
    funFact: '"De Nîmes" blended into "denim," while "jeans" came from sailors of Genoa ("Gênes")!',
  },
  {
    id: 'tf_lang_4',
    topic: 'language',
    statement: '"Touching grass" online means buying an expensive artificial golf lawn inside your bedroom.',
    answer: false,
    funFact: 'It means logging off the screen and stepping outside into the real world!',
  },
  {
    id: 'tf_lang_5',
    topic: 'language',
    statement: 'The Japanese loanword "tsundere" describes someone icy at first who reveals a warm soft side.',
    answer: true,
    funFact: 'From "tsuntsun" (aloof/prickly) + "deredere" (lovestruck/sweet)!',
  },
  // SCIENCE & TECH (5)
  {
    id: 'tf_sci_1',
    topic: 'science',
    statement: 'Octopuses have three hearts and copper-rich blue blood.',
    answer: true,
    funFact: 'Two hearts pump blood through the gills while the third circulates it to the body!',
  },
  {
    id: 'tf_sci_2',
    topic: 'science',
    statement: 'Diamonds and pencil graphite are both made purely of carbon atoms.',
    answer: true,
    funFact: 'Only their crystal lattice arrangement differs—3D tetrahedral diamond vs layered sheets of graphite!',
  },
  {
    id: 'tf_sci_3',
    topic: 'science',
    statement: 'Sound travels much faster through outer-space vacuum than through ocean water.',
    answer: false,
    funFact: 'Sound cannot travel through a vacuum at all, and moves ~4.3× faster in water than in air!',
  },
  {
    id: 'tf_sci_4',
    topic: 'science',
    statement: 'Morpho butterfly wings get their electric blue glow from microscopic nano-structures, not blue pigment.',
    answer: true,
    funFact: 'Structural coloration bends light waves like holographic techwear fabric!',
  },
  {
    id: 'tf_sci_5',
    topic: 'science',
    statement: 'A single bolt of lightning is cooler than boiling water.',
    answer: false,
    funFact: 'Lightning superheats air to ~30,000 K—about five times hotter than the sun’s surface!',
  },
  // POP (5)
  {
    id: 'tf_pop_1',
    topic: 'pop',
    statement: 'Electronic duo Daft Punk famously performed in futuristic robot helmets for over twenty years.',
    answer: true,
    funFact: 'Their LED and chrome helmets became icons of Y2K and cyber stage fashion!',
  },
  {
    id: 'tf_pop_2',
    topic: 'pop',
    statement: 'Lady Gaga once wore an actual dress made of raw beef to the 2010 MTV Video Music Awards.',
    answer: true,
    funFact: 'The meat dress was later preserved by taxidermists as jerky for museum display!',
  },
  {
    id: 'tf_pop_3',
    topic: 'pop',
    statement: 'The Met Gala is held every winter inside an underground subway station in Tokyo.',
    answer: false,
    funFact: 'It takes place on the first Monday in May at New York’s Metropolitan Museum of Art!',
  },
  {
    id: 'tf_pop_4',
    topic: 'pop',
    statement: 'Esports legend Faker and T1 have won multiple League of Legends World Championships.',
    answer: true,
    funFact: 'The black-and-red T1 jacket is practically esports royalty armor!',
  },
  {
    id: 'tf_pop_5',
    topic: 'pop',
    statement: 'Vinyl records spin at zero RPM because a laser reads them without moving.',
    answer: false,
    funFact: 'Classic LPs spin physically at 33⅓ or 45 RPM under a diamond stylus needle!',
  },
  // ANIMALS (5)
  {
    id: 'tf_ani_1',
    topic: 'animals',
    statement: 'Flamingo chicks hatch with grey-white feathers and turn pink only from pigments in their food.',
    answer: true,
    funFact: 'Carotenoids in algae and brine shrimp dye their plumage vibrant coral-pink!',
  },
  {
    id: 'tf_ani_2',
    topic: 'animals',
    statement: 'Sea otters hold paws while sleeping on water so they don’t drift apart in the current.',
    answer: true,
    funFact: 'They even wrap themselves in kelp blankets like floating cozy rafts!',
  },
  {
    id: 'tf_ani_3',
    topic: 'animals',
    statement: 'Wombats are famous for producing cube-shaped poop so it doesn’t roll off rocks.',
    answer: true,
    funFact: 'That quirky digestive physics won scientists an Ig Nobel Prize!',
  },
  {
    id: 'tf_ani_4',
    topic: 'animals',
    statement: 'Chameleons change color exclusively to turn invisible against plaid tartan curtains.',
    answer: false,
    funFact: 'They shift nanocrystals in their skin mainly to regulate temperature and signal mood/rivals!',
  },
  {
    id: 'tf_ani_5',
    topic: 'animals',
    statement: 'Male peacocks—not peahens—grow the giant iridescent tail train with eye-spots.',
    answer: true,
    funFact: 'Nature’s ultimate runway flex!',
  },
  // FASHION (5)
  {
    id: 'tf_fash_1',
    topic: 'fashion',
    statement: 'High-heeled shoes were worn centuries ago by Persian horseback riders to lock boots into stirrups.',
    answer: true,
    funFact: 'European aristocrats later adopted Persian riding heels as a status symbol!',
  },
  {
    id: 'tf_fash_2',
    topic: 'fashion',
    statement: 'The tiny pocket inside classic blue jeans was originally designed to hold a pocket watch.',
    answer: true,
    funFact: 'Levi Strauss introduced the watch pocket in the 1870s for cowboys and miners!',
  },
  {
    id: 'tf_fash_3',
    topic: 'fashion',
    statement: ' Coco Chanel popularized the iconic "Little Black Dress" in the 1920s.',
    answer: true,
    funFact: 'Before the 1920s, black was largely reserved for formal mourning wear!',
  },
  {
    id: 'tf_fash_4',
    topic: 'fashion',
    statement: 'Velvet fabric can only ever be woven out of recycled aluminum cans.',
    answer: false,
    funFact: 'Traditional luxury velvet was woven from pure silk threads with cut pile loops!',
  },
  {
    id: 'tf_fash_5',
    topic: 'fashion',
    statement: 'Sneakers got their name because quiet rubber soles let wearers "sneak" silently compared to hard leather heels.',
    answer: true,
    funFact: 'Before rubber-soled Keds/plimsolls, dress shoes clicked loudly on every floor!',
  },
];

export const pickOpenVibeQuestion = (
  topic: QuizTopic,
  usedIds: string[],
  seedOffset = 0,
  region?: QuizRegion
): OpenVibeQuestion => {
  const usedSet = new Set(usedIds);

  if (region) {
    const regTotal = getRegionalOpenVibeCountForTopic();
    const regStep = coprimeStep(regTotal);
    const regStart = ((Math.trunc(seedOffset) % regTotal) + regTotal) % regTotal;
    for (let k = 0; k < regTotal; k += 1) {
      const rIdx = (regStart + k * regStep) % regTotal;
      const candidate = buildRegionalOpenVibeQuestion(region, topic, rIdx, 'en');
      if (!usedSet.has(candidate.id)) return candidate;
    }
  }

  const curated = OPEN_VIBE_BANK.filter((q) => q.topic === topic);
  const total = curated.length + VAULT_OV_PER_TOPIC;
  const step = coprimeStep(total);
  const start = ((Math.trunc(seedOffset) % total) + total) % total;

  for (let k = 0; k < total; k += 1) {
    const idx = (start + k * step) % total;
    if (idx < curated.length) {
      const c = curated[idx]!;
      if (!usedSet.has(c.id)) return c;
    } else {
      const vIdx = idx - curated.length;
      const vId = `qv_ov_${topic}_${vIdx}`;
      if (!usedSet.has(vId)) {
        return getVaultOpenVibeQuestion(topic, vIdx).en;
      }
    }
  }
  if (region) {
    return buildRegionalOpenVibeQuestion(region, topic, Math.abs(Math.trunc(seedOffset)), 'en');
  }
  return getVaultOpenVibeQuestion(topic, start % VAULT_OV_PER_TOPIC).en;
};

export const pickTrueFalseQuestion = (
  topic: QuizTopic,
  usedIds: string[],
  seedOffset = 0,
  region?: QuizRegion
): TrueFalseQuestion => {
  const usedSet = new Set(usedIds);

  if (region) {
    const regTotal = getRegionalTfCountForTopic(region, topic);
    const regStep = coprimeStep(regTotal);
    const regStart = ((Math.trunc(seedOffset) % regTotal) + regTotal) % regTotal;
    for (let k = 0; k < regTotal; k += 1) {
      const rIdx = (regStart + k * regStep) % regTotal;
      const candidate = buildRegionalTrueFalseQuestion(region, topic, rIdx, 'en');
      if (!usedSet.has(candidate.id)) return candidate;
    }
  }

  const curated = TRUE_FALSE_BANK.filter((q) => q.topic === topic);
  const total = curated.length + VAULT_TF_PER_TOPIC;
  const step = coprimeStep(total);
  const start = ((Math.trunc(seedOffset) % total) + total) % total;

  for (let k = 0; k < total; k += 1) {
    const idx = (start + k * step) % total;
    if (idx < curated.length) {
      const c = curated[idx]!;
      if (!usedSet.has(c.id)) return c;
    } else {
      const vIdx = idx - curated.length;
      const vId = `qv_tf_${topic}_${vIdx}`;
      if (!usedSet.has(vId)) {
        return getVaultTrueFalseQuestion(topic, vIdx).en;
      }
    }
  }
  if (region) {
    return buildRegionalTrueFalseQuestion(region, topic, Math.abs(Math.trunc(seedOffset)), 'en');
  }
  return getVaultTrueFalseQuestion(topic, start % VAULT_TF_PER_TOPIC).en;
};
