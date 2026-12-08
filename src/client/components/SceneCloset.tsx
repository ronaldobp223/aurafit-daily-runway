import { useEffect, useState } from 'react';
import {
  FASHION_CATALOG,
  getFashionItem,
  getItemsBySlot,
} from '../../shared/fashionCatalog';
import {
  PRACTICE_EDITION_OPTIONS,
  evaluateOutfitStats,
} from '../../shared/gameEngine';
import {
  getLocalizedItem,
  getLocalizedJudge,
  getLocalizedMemo,
  getLocalizedStyle,
  getLocalizedThemeText,
} from '../../shared/i18nCatalogVi';
import type {
  CharacterGender,
  CommunityPulse,
  DailyTheme,
  EquippedOutfit,
  FashionItem,
  ItemSlot,
  PlayerProfile,
} from '../../shared/types';
import { useLanguage } from '../i18n/useLanguage';
import { sfx } from '../utils/sfx';
import { Avatar2D } from './Avatar2D';
import { BackStylist2D } from './BackStylist2D';
import { LootRevealModal } from './LootRevealModal';
import { OptionalImg } from './OptionalImg';
import type { CharacterViewAngle } from './PixelCharacterCanvas';
import { WoodenWardrobeOverlay } from './WoodenWardrobeOverlay';

const TURNTABLE_ORDER: CharacterViewAngle[] = [0, 45, 135, 180, 225, 315];

const OPPOSITE_MIRROR_ANGLE: Record<CharacterViewAngle, CharacterViewAngle> = {
  0: 180,
  45: 135,
  135: 45,
  180: 0,
  225: 315,
  315: 225,
};

type SceneClosetProps = {
  dailyTheme: DailyTheme;
  officialEditionNumber: number;
  practiceIndex: number | null;
  pulse: CommunityPulse | null;
  profile: PlayerProfile;
  equipped: EquippedOutfit;
  gender: CharacterGender;
  busy: boolean;
  onSelectPracticeIndex: (next: number | null) => void;
  onChangeGender: (next: CharacterGender) => void;
  onChangeOutfit: (next: EquippedOutfit) => void;
  onBuyItem: (itemId: string) => Promise<boolean>;
  onGoToStreet: () => void;
};

const SLOT_TABS: Array<{ id: ItemSlot; icon: string; en: string; vi: string }> = [
  { id: 'head', icon: '🧢', en: 'Head', vi: 'Đầu & Mũ' },
  { id: 'top', icon: '👕', en: 'Top', vi: 'Áo' },
  { id: 'bottom', icon: '👖', en: 'Bottom', vi: 'Quần & Váy' },
  { id: 'shoes', icon: '👟', en: 'Shoes', vi: 'Giày & Dép' },
  { id: 'accessory', icon: '🎒', en: 'Accessory', vi: 'Phụ kiện' },
];

type DrawerTab = 'memo' | 'judges' | 'vault' | null;
type RackMode = 'closet' | 'shop';

export const SceneCloset = ({
  dailyTheme,
  officialEditionNumber,
  practiceIndex,
  pulse,
  profile,
  equipped,
  gender,
  busy,
  onSelectPracticeIndex,
  onChangeGender,
  onChangeOutfit,
  onBuyItem,
  onGoToStreet,
}: SceneClosetProps) => {
  const { lang, isVi, ui } = useLanguage();
  const [activeSlot, setActiveSlot] = useState<ItemSlot>('top');
  const [rackMode, setRackMode] = useState<RackMode>('closet');
  const [openDrawer, setOpenDrawer] = useState<DrawerTab>(null);
  const [selectedJudgeIdx, setSelectedJudgeIdx] = useState<number | null>(null);
  const [inspectedId, setInspectedId] = useState<string | null>(null);
  const [tryOnOverrides, setTryOnOverrides] = useState<Partial<EquippedOutfit>>({});
  const [showItemDetail, setShowItemDetail] = useState(false);
  const [showScoreDetail, setShowScoreDetail] = useState(false);
  const [showFgSilhouette, setShowFgSilhouette] = useState(true);
  const [mirrorAngleIdx, setMirrorAngleIdx] = useState(0);
  const [autoSpin360, setAutoSpin360] = useState(false);
  const [rummageTick, setRummageTick] = useState(0);
  const [mirrorSheenTick, setMirrorSheenTick] = useState(0);
  const [lootItem, setLootItem] = useState<FashionItem | null>(null);

  const mirrorAngle: CharacterViewAngle = TURNTABLE_ORDER[mirrorAngleIdx] ?? 0;
  const fgRoomAngle: CharacterViewAngle = OPPOSITE_MIRROR_ANGLE[mirrorAngle];

  useEffect(() => {
    if (!autoSpin360) return;
    const timer = setInterval(() => {
      setMirrorAngleIdx((i) => (i + 1) % TURNTABLE_ORDER.length);
    }, 240);
    return () => clearInterval(timer);
  }, [autoSpin360]);

  const isPractice = practiceIndex !== null;
  const unlockedSet = new Set(profile.unlockedItemIds);

  // Clean out any tryOnOverride whose item has now been bought & owned
  const activeTryOn: Partial<EquippedOutfit> = {};
  for (const slotKey of ['head', 'top', 'bottom', 'shoes', 'accessory'] as const) {
    const tid = tryOnOverrides[slotKey];
    if (tid && !unlockedSet.has(tid)) {
      activeTryOn[slotKey] = tid;
    }
  }
  const tryOnItems = (Object.values(activeTryOn) as string[])
    .map((id) => getFashionItem(id))
    .filter((x): x is FashionItem => Boolean(x));

  // Mirror displays Owned Outfit + Unowned Shop Try-Ons; Wooden Wardrobe ONLY displays Owned items!
  const mirrorOutfit: EquippedOutfit = {
    ...equipped,
    ...activeTryOn,
  };

  const allSlotItems = getItemsBySlot(activeSlot);
  const ownedSlotItems = allSlotItems.filter((i) => unlockedSet.has(i.id));
  const shopSlotItems = allSlotItems.filter((i) => !unlockedSet.has(i.id));
  const visibleItems = rackMode === 'closet' ? ownedSlotItems : shopSlotItems;

  const breakdown = evaluateOutfitStats(mirrorOutfit, dailyTheme);
  const totalPreviewScore =
    breakdown.baseOutfitScore + breakdown.themeMatchScore + breakdown.setBonusScore;

  const activeInspectItem =
    getFashionItem(inspectedId ?? mirrorOutfit[activeSlot]) ??
    visibleItems[0] ??
    allSlotItems[0];
  const locInspectItem = activeInspectItem ? getLocalizedItem(activeInspectItem, lang) : null;
  const activeInspectOwned = activeInspectItem ? unlockedSet.has(activeInspectItem.id) : false;

  const locTheme = getLocalizedThemeText(dailyTheme.title, dailyTheme.subtitle, lang);
  const locStage1Memo = getLocalizedMemo(dailyTheme.stage1Memo, lang);

  const triggerRummage = (playWardrobeCloud = true) => {
    if (playWardrobeCloud) {
      sfx.rummage();
      setRummageTick((t) => t + 1);
    } else {
      sfx.equip();
    }
    setMirrorSheenTick((t) => t + 1);
  };

  const toggleDrawer = (tab: Exclude<DrawerTab, null>) => {
    sfx.click();
    setOpenDrawer((cur) => (cur === tab ? null : tab));
  };

  const handleEquipOwnedItem = (slot: ItemSlot, item: FashionItem) => {
    setActiveSlot(slot);
    setInspectedId(item.id);
    if (activeTryOn[slot]) {
      setTryOnOverrides((prev) => {
        const next = { ...prev };
        delete next[slot];
        return next;
      });
    }
    if (equipped[slot] !== item.id) {
      triggerRummage(true);
      onChangeOutfit({ ...equipped, [slot]: item.id });
    } else {
      triggerRummage(false);
    }
  };

  const handleTileTap = (item: FashionItem) => {
    const owned = unlockedSet.has(item.id);
    setInspectedId(item.id);
    if (owned) {
      handleEquipOwnedItem(activeSlot, item);
    } else {
      const alreadyTrying = activeTryOn[activeSlot] === item.id;
      triggerRummage(false);
      setTryOnOverrides((prev) => {
        const next = { ...prev };
        if (alreadyTrying) {
          delete next[activeSlot];
        } else {
          next[activeSlot] = item.id;
        }
        return next;
      });
    }
  };

  const handleBuySelected = async (item: FashionItem) => {
    const ok = await onBuyItem(item.id);
    if (ok) {
      setTryOnOverrides((prev) => {
        const next = { ...prev };
        delete next[item.slot];
        return next;
      });
      setRummageTick((t) => t + 1);
      setMirrorSheenTick((t) => t + 1);
      setLootItem(item);
    }
  };

  const handleClearTryOn = () => {
    sfx.click();
    setTryOnOverrides({});
    setMirrorSheenTick((t) => t + 1);
  };

  const handleRandomizeOwned = () => {
    setTryOnOverrides({});
    triggerRummage(true);
    const pickRandomOwned = (slot: ItemSlot, currentId: string): string => {
      let pool = getItemsBySlot(slot).filter((item) => unlockedSet.has(item.id));
      if (slot === 'head' && pool.length > 1) {
        const filtered = pool.filter((item) =>
          gender === 'male' ? item.id !== 'head_daily_bob' : item.id !== 'head_daily_messy'
        );
        if (filtered.length > 0) pool = filtered;
      }
      if (pool.length === 0) return currentId;
      const alt = pool.length > 1 ? pool.filter((i) => i.id !== currentId) : pool;
      const picked = alt[Math.floor(Math.random() * alt.length)];
      return picked ? picked.id : currentId;
    };

    onChangeOutfit({
      head: pickRandomOwned('head', equipped.head),
      top: pickRandomOwned('top', equipped.top),
      bottom: pickRandomOwned('bottom', equipped.bottom),
      shoes: pickRandomOwned('shoes', equipped.shoes),
      accessory: pickRandomOwned('accessory', equipped.accessory),
    });
  };

  const handleStepOutClick = () => {
    sfx.click();
    if (tryOnItems.length > 0) {
      setTryOnOverrides({});
    }
    onGoToStreet();
  };

  const totalOwnedCount = profile.unlockedItemIds.length;
  const totalShopCount = Math.max(0, FASHION_CATALOG.length - totalOwnedCount);
  const selectedCouncilJudge =
    selectedJudgeIdx !== null && dailyTheme.judges[selectedJudgeIdx]
      ? getLocalizedJudge(dailyTheme.judges[selectedJudgeIdx]!, lang)
      : null;

  return (
    <div className="flex flex-col gap-2.5 w-full max-w-4xl mx-auto">
      <LootRevealModal
        item={lootItem}
        subtitle={isVi ? 'ĐÃ THÊM VÀO TỦ ĐỒ!' : 'ADDED TO YOUR WARDROBE!'}
        onClose={() => setLootItem(null)}
      />

      {/* Ultra-Compact 1-Line Theme Bar (Tap-to-Inspect Drawers) */}
      <div className="pixel-panel bg-gradient-to-r from-[#312e81] via-[#4c1d95] to-[#701a75] text-white px-3 py-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <span className="font-pixel px-2 py-0.5 rounded-xs bg-amber-300 text-[#18181b] text-[10px] font-black border border-[#18181b]">
              {isPractice
                ? isVi
                  ? `🎭 KHO #${practiceIndex + 1}`
                  : `🎭 VAULT #${practiceIndex + 1}`
                : `#${dailyTheme.editionNumber}`}
            </span>
            <h2 className="text-sm sm:text-base font-black tracking-tight truncate">
              {locTheme.title}
            </h2>
            {dailyTheme.targetStyles.map((tag) => (
              <span
                key={tag}
                className="font-pixel px-2 py-0.5 text-[10px] font-bold bg-[#18181b]/75 border border-amber-300/80 rounded-xs text-amber-200"
              >
                ★ {getLocalizedStyle(tag, lang).shortName}
              </span>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => toggleDrawer('memo')}
              className={`pixel-btn font-pixel px-2 py-1 text-[10px] font-black cursor-pointer relative ${
                openDrawer === 'memo'
                  ? 'bg-amber-300 text-[#18181b]'
                  : 'bg-[#18181b]/80 text-amber-200 hover:bg-[#18181b]'
              }`}
              title={isVi ? 'Lưu ý Vòng 1 & Hệ May Mắn' : lang === 'zh' ? '第1轮场馆指令与幸运风格' : 'Stage 1 Memo & Lucky Styles'}
            >
              {isVi ? '📜 LƯU Ý' : lang === 'zh' ? '📜 备忘' : '📜 MEMO'}
              <span className="ml-1 inline-block w-1.5 h-1.5 rounded-full bg-rose-400 animate-pulse" />
            </button>

            <button
              type="button"
              onClick={() => toggleDrawer('judges')}
              className={`pixel-btn font-pixel px-2 py-1 text-[10px] font-black cursor-pointer ${
                openDrawer === 'judges'
                  ? 'bg-amber-300 text-[#18181b]'
                  : 'bg-[#18181b]/80 text-amber-200 hover:bg-[#18181b]'
              }`}
              title={isVi ? 'Xem trước 3 Giám khảo hôm nay' : lang === 'zh' ? '预览今日3位评委' : "Peek Today's 3 Judges"}
            >
              {isVi ? '⚖️ GIÁM KHẢO' : lang === 'zh' ? '⚖️ 评委' : '⚖️ JUDGES'}
            </button>

            <button
              type="button"
              onClick={() => toggleDrawer('vault')}
              className={`pixel-btn font-pixel px-2 py-1 text-[10px] font-black cursor-pointer ${
                openDrawer === 'vault' || isPractice
                  ? 'bg-pink-300 text-[#18181b]'
                  : 'bg-[#18181b]/80 text-indigo-200 hover:bg-[#18181b]'
              }`}
              title={isVi ? 'Kho 14 Chủ đề luyện tập' : lang === 'zh' ? '14期主题练习库' : 'Practice Vault (14 Themes)'}
            >
              {isVi
                ? `📚 KHO ĐỀ (${PRACTICE_EDITION_OPTIONS.length})`
                : lang === 'zh'
                  ? `📚 主题库 (${PRACTICE_EDITION_OPTIONS.length})`
                  : `📚 VAULT (${PRACTICE_EDITION_OPTIONS.length})`}
            </button>
          </div>
        </div>

        {openDrawer === 'memo' ? (
          <div className="pixel-memo mt-2 px-3 py-2 text-xs text-[#18181b] flex flex-wrap items-center justify-between gap-2">
            <span>
              <strong className="font-pixel text-rose-700">{locStage1Memo.title}:</strong>{' '}
              {locStage1Memo.text}
            </span>
            <span className="font-pixel text-[10px] px-2 py-0.5 bg-white border border-[#18181b] rounded-xs font-bold">
              🍀 {getLocalizedStyle(dailyTheme.luckyStyle, lang).shortName} • 💀{' '}
              {getLocalizedStyle(dailyTheme.cursedStyle, lang).shortName}
            </span>
          </div>
        ) : null}

        {openDrawer === 'judges' ? (
          <div className="mt-2 pt-2 border-t border-white/20 space-y-2">
            <div className="grid grid-cols-3 gap-2">
              {dailyTheme.judges.map((j, idx) => {
                const active = selectedJudgeIdx === idx;
                const locJ = getLocalizedJudge(j, lang);
                return (
                  <button
                    key={j.id}
                    type="button"
                    onClick={() => {
                      sfx.click();
                      setSelectedJudgeIdx(active ? null : idx);
                    }}
                    className={`rounded-sm border-2 p-1.5 text-left flex items-center gap-2 cursor-pointer transition ${
                      active
                        ? 'bg-amber-300 text-[#18181b] border-[#18181b]'
                        : 'bg-[#0f172a]/90 text-white border-amber-300/60 hover:bg-indigo-950'
                    }`}
                  >
                    <OptionalImg
                      src={j.assetPath}
                      alt={locJ.name}
                      className="w-9 h-11 shrink-0 rounded-xs border border-[#18181b] bg-indigo-950 object-contain pixelated"
                      fallback={<span className="text-base">🧐</span>}
                    />
                    <div className="min-w-0">
                      <p className="font-pixel text-[9px] opacity-80">
                        {isVi ? `VÒNG ${idx + 1}` : `ROUND ${idx + 1}`}
                      </p>
                      <p className="font-extrabold text-[11px] truncate">
                        {idx === 2 && dailyTheme.secretVacantR3
                          ? isVi
                            ? '??? Ghế Trống'
                            : '??? Vacant'
                          : locJ.name}
                      </p>
                      <p className="font-pixel text-[9px] underline opacity-85">
                        {isVi ? 'ⓘ Gợi ý' : 'ⓘ Hint'}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
            {selectedCouncilJudge ? (
              <div className="rounded-xs bg-[#090d16]/90 border border-amber-300/60 px-3 py-1.5 text-[11px] text-amber-100">
                <strong className="text-amber-300">{selectedCouncilJudge.paperCriteria}:</strong>{' '}
                {selectedCouncilJudge.hintText}
              </div>
            ) : null}
          </div>
        ) : null}

        {openDrawer === 'vault' ? (
          <div className="mt-2 pt-2 border-t border-white/20 space-y-1.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-pixel text-amber-200 font-bold">
                {pulse
                  ? isVi
                    ? `👥 ${pulse.stylistsToday} người thi hôm nay`
                    : `👥 ${pulse.stylistsToday} Live Today`
                  : isVi
                    ? 'Chọn chủ đề luyện tập'
                    : 'Select Runway Edition'}
              </span>
              {isPractice ? (
                <button
                  type="button"
                  onClick={() => {
                    sfx.click();
                    onSelectPracticeIndex(null);
                    setOpenDrawer(null);
                  }}
                  className="font-pixel px-2 py-0.5 bg-emerald-300 text-[#18181b] border border-[#18181b] rounded-xs text-[10px] font-black cursor-pointer"
                >
                  {isVi
                    ? `← VỀ ĐỀ NGÀY #${officialEditionNumber}`
                    : `← BACK TO DAILY #${officialEditionNumber}`}
                </button>
              ) : null}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 max-h-36 overflow-y-auto pr-1">
              {PRACTICE_EDITION_OPTIONS.map((opt) => {
                const locOpt = getLocalizedThemeText(opt.title, opt.subtitle, lang);
                return (
                  <button
                    key={opt.index}
                    type="button"
                    onClick={() => {
                      sfx.click();
                      onSelectPracticeIndex(opt.index);
                      setOpenDrawer(null);
                    }}
                    className={`text-left rounded-xs border border-[#18181b] px-2 py-1 text-[11px] cursor-pointer truncate ${
                      practiceIndex === opt.index
                        ? 'bg-amber-300 text-[#18181b] font-black'
                        : 'bg-[#0f172a]/90 text-white hover:bg-indigo-900 font-semibold'
                    }`}
                  >
                    #{opt.index + 1} {locOpt.title}
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}
      </div>

      {/* Main Boutique Fitting Room Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-start">
        {/* LEFT (7 cols): Physically Accurate Boutique Mirror & Dynamic Owned-Only Wooden Wardrobe */}
        <div className="md:col-span-7 pixel-panel bg-[#f5e6ca] p-2.5 flex flex-col gap-2">
          <div className="flex items-center justify-between gap-1.5 px-0.5">
            <div className="inline-flex rounded-sm bg-[#fffbeb] border-2 border-[#18181b] shadow-[2px_2px_0_#18181b] p-0.5 text-[10px] font-black font-pixel">
              <button
                type="button"
                onClick={() => {
                  triggerRummage(false);
                  onChangeGender('female');
                }}
                className={`px-2.5 py-0.5 rounded-xs cursor-pointer ${
                  gender === 'female' ? 'bg-pink-500 text-white' : 'text-slate-700'
                }`}
              >
                {isVi ? '♀ NỮ' : lang === 'zh' ? '♀ 女' : '♀ FEMALE'}
              </button>
              <button
                type="button"
                onClick={() => {
                  triggerRummage(false);
                  onChangeGender('male');
                }}
                className={`px-2.5 py-0.5 rounded-xs cursor-pointer ${
                  gender === 'male' ? 'bg-indigo-600 text-white' : 'text-slate-700'
                }`}
              >
                {isVi ? '♂ NAM' : lang === 'zh' ? '♂ 男' : '♂ MALE'}
              </button>
            </div>

            <div className="flex items-center gap-1 flex-wrap">
              <div className="inline-flex items-center rounded-xs border-2 border-[#18181b] bg-[#fffbeb] shadow-[2px_2px_0_#18181b] font-pixel text-[10px] font-black">
                <button
                  type="button"
                  onClick={() => {
                    sfx.click();
                    setAutoSpin360(false);
                    setMirrorAngleIdx(
                      (i) => (i - 1 + TURNTABLE_ORDER.length) % TURNTABLE_ORDER.length
                    );
                  }}
                  title={isVi ? 'Xoay góc trái' : 'Turn angle left'}
                  className="px-1.5 py-0.5 hover:bg-amber-200 cursor-pointer"
                >
                  ◀
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sfx.click();
                    setAutoSpin360((v) => !v);
                  }}
                  title={isVi ? 'Xoay 360° kiểm tra mọi góc phối đồ' : 'Spin 360° outfit turntable'}
                  className={`px-1.5 py-0.5 border-x border-[#18181b] cursor-pointer ${
                    autoSpin360 ? 'bg-emerald-300 text-[#18181b]' : 'hover:bg-amber-200'
                  }`}
                >
                  🔄 360°
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sfx.click();
                    setAutoSpin360(false);
                    setMirrorAngleIdx((i) => (i + 1) % TURNTABLE_ORDER.length);
                  }}
                  title={isVi ? 'Xoay góc phải' : 'Turn angle right'}
                  className="px-1.5 py-0.5 hover:bg-amber-200 cursor-pointer"
                >
                  ▶
                </button>
              </div>

              <button
                type="button"
                onClick={handleRandomizeOwned}
                title={isVi ? 'Phối ngẫu nhiên đồ trong tủ' : 'Randomize from Owned Wardrobe'}
                className="pixel-btn font-pixel px-2 py-0.5 bg-amber-300 hover:bg-amber-200 text-[#18181b] text-[10px] font-black cursor-pointer"
              >
                {isVi ? '🎲 NGẪU NHIÊN' : lang === 'zh' ? '🎲 随机' : '🎲 MIX'}
              </button>
              <button
                type="button"
                onClick={() => {
                  sfx.click();
                  setShowFgSilhouette((v) => !v);
                }}
                title={
                  isVi
                    ? 'Đổi góc nhìn toàn phòng / phóng to gương'
                    : lang === 'zh'
                      ? '切换试衣间全景 / 镜面特写'
                      : 'Switch Over-the-Shoulder vs Zoomed Mirror View'
                }
                className={`pixel-btn font-pixel px-2 py-0.5 text-[10px] font-black cursor-pointer ${
                  showFgSilhouette ? 'bg-indigo-200 text-[#18181b]' : 'bg-white text-[#18181b]'
                }`}
              >
                {showFgSilhouette
                  ? isVi
                    ? '🪞 PHÒNG'
                    : lang === 'zh'
                      ? '🪞 全景'
                      : '🪞 ROOM'
                  : isVi
                    ? '🔍 GƯƠNG'
                    : lang === 'zh'
                      ? '🔍 特写'
                      : '🔍 ZOOM'}
              </button>
            </div>
          </div>

          {/* 16:9 LOCKED PIXEL FITTING ROOM VIEWPORT */}
          <div className="relative w-full aspect-video rounded-sm border-2 border-[#18181b] overflow-hidden bg-[#f3dfc1] select-none shadow-[inset_0_0_12px_rgba(0,0,0,0.18)]">
            <OptionalImg
              src="/assets/backgrounds/closet_fitting_room_empty.png"
              alt="Boutique Fitting Room"
              className={`absolute inset-0 w-full h-full object-fill pointer-events-none pixelated transition-transform duration-300 ${
                !showFgSilhouette ? 'scale-[1.32] origin-[46%_48%]' : ''
              }`}
              fallback={
                <OptionalImg
                  src="/assets/backgrounds/closet_fitting_room.png"
                  alt="Boutique Fitting Room"
                  className="absolute inset-0 w-full h-full object-fill pointer-events-none pixelated"
                  fallback={null}
                />
              }
            />

            {/* DYNAMIC PHYSICAL WOODEN WARDROBE CONTENTS (ONLY OWNED ITEMS!) */}
            {showFgSilhouette ? (
              <WoodenWardrobeOverlay
                unlockedItemIds={profile.unlockedItemIds}
                equipped={equipped}
                onEquipOwned={(slot, item) => {
                  setRackMode('closet');
                  handleEquipOwnedItem(slot, item);
                }}
              />
            ) : null}

            {/* EXACT MIRROR INNER GLASS PANE */}
            <div
              className={`absolute overflow-hidden rounded-t-full transition-transform duration-300 ${
                !showFgSilhouette ? 'scale-[1.32]' : ''
              }`}
              style={{
                left: '32.3%',
                top: '10.2%',
                width: '27.5%',
                height: '71.6%',
                transformOrigin: '50% 53%',
                boxShadow: 'inset 0 3px 10px rgba(69, 26, 3, 0.35)',
              }}
            >
              <div className="absolute inset-x-0 bottom-[1.5%] top-[10%] flex items-end justify-center">
                <div className="h-full aspect-[4/5] flex items-center justify-center opacity-[0.96]">
                  <Avatar2D
                    equipped={mirrorOutfit}
                    gender={gender}
                    mode="mirror"
                    viewAngle={mirrorAngle}
                    size="fill"
                    empowerBurst={false}
                    burstTick={rummageTick}
                  />
                </div>
              </div>

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    'linear-gradient(128deg, rgba(255,255,255,0.22) 0%, transparent 24%, transparent 56%, rgba(255,255,255,0.18) 62%, transparent 68%)',
                }}
              />

              <div
                key={`sheen-${mirrorSheenTick}`}
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 w-10 bg-white/55 blur-[1px] z-20 animate-mirror-sheen"
              />
            </div>

            {/* SHOP TRY-ON PRICE TAG BADGE */}
            {tryOnItems.length > 0 ? (
              <div className="absolute top-2 left-2 z-30 flex items-center gap-1 rounded-xs border-2 border-[#18181b] bg-pink-200 px-2 py-0.5 shadow-[2px_2px_0_#18181b]">
                <span className="font-pixel text-[9px] font-black text-[#18181b]">
                  {isVi
                    ? `🏷️ ĐANG THỬ (${tryOnItems.length})`
                    : `🏷️ TRYING ON (${tryOnItems.length})`}
                </span>
                <button
                  type="button"
                  onClick={handleClearTryOn}
                  title={isVi ? 'Cởi đồ thử của Shop' : 'Take off unpaid shop try-on items'}
                  className="font-pixel text-[9px] px-1 bg-[#18181b] text-amber-300 rounded-xs font-black cursor-pointer"
                >
                  {isVi ? '↩ CỞI' : '↩ OFF'}
                </button>
              </div>
            ) : null}

            {/* WARDROBE RUMMAGE CLOUD */}
            {rummageTick > 0 && showFgSilhouette ? (
              <div
                key={`rum-${rummageTick}`}
                className="pointer-events-none absolute right-[4%] top-[16%] w-[28%] aspect-square z-30 animate-rummage-cloud"
              >
                <OptionalImg
                  src="/assets/vfx/wardrobe_rummage_fx.png"
                  alt="Wardrobe Rummage"
                  className="w-full h-full object-contain pixelated"
                  fallback={<span className="text-3xl">🧥✨</span>}
                />
              </div>
            ) : null}

            {/* REAL MULTI-ANGLE CHARACTER STANDING IN FRONT OF THE MIRROR */}
            {showFgSilhouette ? (
              <div
                className="pointer-events-none absolute left-[13%] -bottom-[26%] w-[31%] aspect-[4/5] z-20"
                style={{
                  filter:
                    'brightness(0.88) contrast(1.04) drop-shadow(2px -2px 0 rgba(254, 240, 138, 0.55)) drop-shadow(-3px 4px 4px rgba(24, 24, 27, 0.45))',
                }}
              >
                <BackStylist2D
                  equipped={mirrorOutfit}
                  gender={gender}
                  viewAngle={fgRoomAngle}
                  className="w-full h-full object-contain"
                />
              </div>
            ) : null}
          </div>

          {/* Bottom Mirror Bar: 1-Line Score Pill + Step Out CTA */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2 rounded-sm bg-[#fffbeb] border-2 border-[#18181b] px-2.5 py-1.5 text-xs shadow-[2px_2px_0_#18181b]">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="font-pixel font-black text-indigo-900">
                  ⚡ {totalPreviewScore} {isVi ? 'ĐIỂM' : lang === 'zh' ? '分' : 'PTS'}
                </span>
                <span className="font-pixel text-[10px] px-1.5 py-0.5 rounded-xs bg-amber-200 border border-[#18181b] font-bold truncate">
                  {breakdown.dominantStyle
                    ? getLocalizedStyle(breakdown.dominantStyle, lang).shortName
                    : isVi
                      ? 'PHỐI ĐA HỆ'
                      : lang === 'zh'
                        ? '自由混搭'
                        : 'MIX'}
                  {breakdown.hasFullSetBonus
                    ? isVi
                      ? ' ★ĐỦ BỘ'
                      : lang === 'zh'
                        ? ' ★套装'
                        : ' ★SET'
                    : ''}
                </span>
                {tryOnItems.length > 0 ? (
                  <span className="font-pixel text-[9px] text-rose-700 font-black">
                    {isVi ? '(XEM THỬ)' : lang === 'zh' ? '(试穿中)' : '(PREVIEW)'}
                  </span>
                ) : null}
              </div>
              <button
                type="button"
                onClick={() => {
                  sfx.click();
                  setShowScoreDetail((v) => !v);
                }}
                className="font-pixel px-2 py-0.5 rounded-xs border border-[#18181b] bg-white hover:bg-amber-100 text-[10px] font-black cursor-pointer"
              >
                {showScoreDetail
                  ? isVi
                    ? 'ẨN'
                    : lang === 'zh'
                      ? '收起'
                      : 'HIDE'
                  : isVi
                    ? 'ⓘ CHỈ SỐ'
                    : lang === 'zh'
                      ? 'ⓘ 详情'
                      : 'ⓘ STATS'}
              </button>
            </div>

            {showScoreDetail ? (
              <div className="rounded-sm bg-[#fffbeb] border-2 border-[#18181b] px-2.5 py-1.5 text-[11px] grid grid-cols-3 gap-1 text-center font-bold">
                <span>
                  {isVi ? 'Gốc' : lang === 'zh' ? '基础' : 'Base'}: {breakdown.baseOutfitScore}
                </span>
                <span className="text-indigo-800">
                  {isVi ? 'Hợp đề' : lang === 'zh' ? '契合' : 'Theme'}: +{breakdown.themeMatchScore}
                </span>
                <span className="text-purple-800">
                  {isVi ? 'Nguyên bộ' : lang === 'zh' ? '套装' : 'Set'}: +{breakdown.setBonusScore}
                </span>
              </div>
            ) : null}

            <button
              type="button"
              onClick={handleStepOutClick}
              className="pixel-btn font-pixel w-full py-2.5 font-black text-xs sm:text-sm bg-emerald-400 hover:bg-emerald-300 text-[#18181b] cursor-pointer"
            >
              {tryOnItems.length > 0
                ? isVi
                  ? '🚶 MẶC ĐỒ TỦ & RA PHỐ SĂN AURA →'
                  : ui.closetGoStreetBtn
                : ui.closetGoStreetBtn}
            </button>
          </div>
        </div>

        {/* RIGHT (5 cols): Strict Separation Between MY CLOSET (Owned) vs BOUTIQUE SHOP (Try-On Only) */}
        <div className="md:col-span-5 pixel-panel bg-[#fffbeb] p-3 flex flex-col justify-between">
          <div>
            {/* 2 Primary Mode Tabs: MY CLOSET vs SHOP TRY-ON */}
            <div className="grid grid-cols-2 gap-1.5 mb-2">
              <button
                type="button"
                onClick={() => {
                  sfx.click();
                  setRackMode('closet');
                  setInspectedId(null);
                  setShowItemDetail(false);
                }}
                className={`font-pixel py-1.5 px-2 rounded-sm border-2 border-[#18181b] text-[10px] font-black cursor-pointer transition ${
                  rackMode === 'closet'
                    ? 'bg-emerald-300 text-[#18181b] shadow-[2px_2px_0_#18181b]'
                    : 'bg-white text-slate-700 hover:bg-amber-50'
                }`}
              >
                {`${ui.closetTabOwned} (${totalOwnedCount})`}
              </button>

              <button
                type="button"
                onClick={() => {
                  sfx.click();
                  setRackMode('shop');
                  setInspectedId(null);
                  setShowItemDetail(false);
                }}
                className={`font-pixel py-1.5 px-2 rounded-sm border-2 border-[#18181b] text-[10px] font-black cursor-pointer transition ${
                  rackMode === 'shop'
                    ? 'bg-pink-300 text-[#18181b] shadow-[2px_2px_0_#18181b]'
                    : 'bg-white text-slate-700 hover:bg-pink-50'
                }`}
              >
                {`${ui.closetTabShop} (${totalShopCount})`}
              </button>
            </div>

            {/* 5 Slot Icon Tabs */}
            <div className="grid grid-cols-5 gap-1 pb-2 mb-2 border-b-2 border-[#18181b]/15">
              {SLOT_TABS.map((tab) => {
                const active = activeSlot === tab.id;
                const slotCount =
                  rackMode === 'closet'
                    ? getItemsBySlot(tab.id).filter((i) => unlockedSet.has(i.id)).length
                    : getItemsBySlot(tab.id).filter((i) => !unlockedSet.has(i.id)).length;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      sfx.click();
                      setActiveSlot(tab.id);
                      setInspectedId(null);
                      setShowItemDetail(false);
                    }}
                    className={`font-pixel py-1 px-1 rounded-sm border-2 border-[#18181b] text-[10px] font-black text-center cursor-pointer transition ${
                      active
                        ? 'bg-indigo-600 text-white shadow-[2px_2px_0_#18181b]'
                        : 'bg-white text-[#18181b] hover:bg-amber-100'
                    }`}
                    title={ui.closetSlotNames[tab.id]}
                  >
                    <span>{tab.icon}</span>
                    <span className="ml-0.5 text-[8px] opacity-85">{slotCount}</span>
                  </button>
                );
              })}
            </div>

            {/* Clean 3-Column Visual Grid */}
            {visibleItems.length === 0 ? (
              <div className="py-10 text-center space-y-2">
                <p className="font-pixel text-xs font-black text-slate-700">
                  {rackMode === 'shop'
                    ? isVi
                      ? '🎉 BẠN ĐÃ SỞ HỮU HẾT MỤC NÀY!'
                      : '🎉 ALL ITEMS IN THIS SLOT OWNED!'
                    : isVi
                      ? 'CHƯA CÓ MÓN NÀO TRONG MỤC NÀY'
                      : 'NO ITEMS IN THIS SLOT YET'}
                </p>
                <button
                  type="button"
                  onClick={() => setRackMode(rackMode === 'closet' ? 'shop' : 'closet')}
                  className="pixel-btn font-pixel px-3 py-1.5 bg-amber-300 text-[#18181b] text-[10px] font-black cursor-pointer"
                >
                  {rackMode === 'closet'
                    ? isVi
                      ? '🛍️ MỞ SHOP THỬ ĐỒ'
                      : '🛍️ OPEN SHOP TRY-ON'
                    : isVi
                      ? '🏠 XEM TRONG TỦ ĐỒ'
                      : '🏠 VIEW IN MY CLOSET'}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-2 max-h-[265px] overflow-y-auto pr-1">
                {visibleItems.map((item) => {
                  const locItem = getLocalizedItem(item, lang);
                  const owned = unlockedSet.has(item.id);
                  const isEquippedOwned =
                    owned && equipped[activeSlot] === item.id && !activeTryOn[activeSlot];
                  const isTryingOn = !owned && activeTryOn[activeSlot] === item.id;
                  const isSelected = activeInspectItem?.id === item.id;
                  const styleMeta = getLocalizedStyle(item.primaryStyle, lang);
                  const canAfford = profile.coins >= item.price;

                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled={busy}
                      onClick={() => handleTileTap(item)}
                      className={`relative rounded-sm border-2 p-1.5 transition cursor-pointer flex flex-col items-center justify-between gap-1 ${
                        isEquippedOwned
                          ? 'border-[#18181b] bg-emerald-100 shadow-[3px_3px_0_#065f46]'
                          : isTryingOn
                            ? 'border-[#18181b] bg-pink-100 shadow-[3px_3px_0_#9d174d]'
                            : isSelected
                              ? 'border-indigo-600 bg-amber-100 shadow-[2px_2px_0_#18181b]'
                              : 'border-[#18181b] bg-white hover:bg-amber-50 shadow-[2px_2px_0_#18181b]'
                      }`}
                    >
                      <div className="w-full flex items-center justify-between px-0.5">
                        <span
                          className="w-2.5 h-2.5 rounded-full border border-[#18181b]"
                          style={{ backgroundColor: styleMeta.badgeColor }}
                          title={styleMeta.name}
                        />
                        <span className="font-pixel text-[9px] font-black text-indigo-900">
                          +{item.baseScore}
                        </span>
                      </div>

                      <div className="w-full h-[68px] px-1 flex items-center justify-center">
                        <OptionalImg
                          src={item.assetPath}
                          alt={locItem.name}
                          className="w-full h-full object-contain pixelated"
                          fallback={
                            <span
                              className="w-8 h-8 rounded-xs border-2 border-[#18181b]"
                              style={{ backgroundColor: item.palette.primary }}
                            />
                          }
                        />
                      </div>

                      <span
                        className={`font-pixel w-full text-center py-0.5 rounded-xs text-[9px] font-black truncate ${
                          isEquippedOwned
                            ? 'bg-emerald-600 text-white'
                            : owned
                              ? 'bg-emerald-200 text-[#18181b]'
                              : isTryingOn
                                ? 'bg-pink-600 text-white'
                                : canAfford
                                  ? 'bg-amber-300 text-[#18181b]'
                                  : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {isEquippedOwned
                          ? isVi
                            ? '✓ ĐANG MẶC'
                            : lang === 'zh'
                              ? '✓ 已穿戴'
                              : '✓ WEARING'
                          : owned
                            ? isVi
                              ? 'MẶC'
                              : lang === 'zh'
                                ? '穿戴'
                                : 'WEAR'
                            : isTryingOn
                              ? `🏷️ ${item.price}C`
                              : `👁️ ${item.price}C`}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Quick Hint in Closet Mode when player only owns starter item(s) */}
            {rackMode === 'closet' && shopSlotItems.length > 0 ? (
              <button
                type="button"
                onClick={() => {
                  sfx.click();
                  setRackMode('shop');
                }}
                className="mt-2 w-full py-1 rounded-xs border border-dashed border-[#18181b]/50 bg-pink-50 hover:bg-pink-100 font-pixel text-[9px] font-black text-pink-900 cursor-pointer"
              >
                {isVi
                  ? `+ THỬ THÊM ${shopSlotItems.length} MÓN TRONG SHOP 🛍️`
                  : `+ TRY ON ${shopSlotItems.length} MORE IN SHOP 🛍️`}
              </button>
            ) : null}
          </div>

          {/* Compact Selected Item Dock (Try-On / Buy & Put in Closet / ⓘ Perk) */}
          {activeInspectItem && locInspectItem ? (
            <div className="mt-2.5 pt-2.5 border-t-2 border-[#18181b]/20 space-y-1.5">
              <div className="flex items-center justify-between gap-1.5">
                <div className="min-w-0">
                  <div className="flex items-center gap-1">
                    <p className="font-extrabold text-xs text-[#18181b] truncate">
                      {locInspectItem.name}
                    </p>
                    <span
                      className="font-pixel px-1.5 py-0.5 rounded-xs text-[8px] font-bold text-white shrink-0"
                      style={{
                        backgroundColor: getLocalizedStyle(activeInspectItem.primaryStyle, lang)
                          .badgeColor,
                      }}
                    >
                      {getLocalizedStyle(activeInspectItem.primaryStyle, lang).shortName}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      sfx.click();
                      setShowItemDetail((v) => !v);
                    }}
                    className="pixel-btn font-pixel px-2 py-1 bg-white hover:bg-amber-100 text-[#18181b] text-[10px] font-black cursor-pointer"
                  >
                    {showItemDetail ? (isVi ? 'ẨN' : 'HIDE') : 'ⓘ'}
                  </button>

                  {!activeInspectOwned ? (
                    <button
                      type="button"
                      disabled={busy || profile.coins < activeInspectItem.price}
                      onClick={() => void handleBuySelected(activeInspectItem)}
                      className="pixel-btn font-pixel px-2.5 py-1 bg-amber-300 hover:bg-amber-200 disabled:opacity-50 text-[#18181b] text-[10px] font-black cursor-pointer"
                    >
                      {isVi
                        ? `🛒 MUA ${activeInspectItem.price}C`
                        : `🛒 BUY ${activeInspectItem.price}C`}
                    </button>
                  ) : equipped[activeSlot] !== activeInspectItem.id || activeTryOn[activeSlot] ? (
                    <button
                      type="button"
                      onClick={() => handleEquipOwnedItem(activeSlot, activeInspectItem)}
                      className="pixel-btn font-pixel px-2.5 py-1 bg-emerald-400 text-[#18181b] text-[10px] font-black cursor-pointer"
                    >
                      {isVi ? 'MẶC' : 'WEAR'}
                    </button>
                  ) : null}
                </div>
              </div>

              {showItemDetail ? (
                <div className="rounded-xs bg-amber-100/90 border border-[#18181b] px-2.5 py-1.5 text-[11px] text-[#18181b]">
                  <strong>{locInspectItem.traitLabel}:</strong> {locInspectItem.traitDescription}
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};
