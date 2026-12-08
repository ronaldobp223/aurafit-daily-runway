import { useEffect, useRef, useState } from 'react';
import { resolveGarmentElement } from '../../shared/gameEngine';
import {
  getLocalizedElement,
  getLocalizedItem,
  getLocalizedStyle,
} from '../../shared/i18nCatalogVi';
import type { FashionItem, MysteryChestTier } from '../../shared/types';
import { useLanguage } from '../i18n/useLanguage';
import { sfx } from '../utils/sfx';
import { OptionalImg } from './OptionalImg';
import { PixelDualPlaneSwarm, PixelStageCelebrationCanvas } from './PixelSwarmVfx';

type LootRevealModalProps = {
  item: FashionItem | null;
  coinReward?: { bonusCoins: number; tier: MysteryChestTier } | null;
  chestTier?: MysteryChestTier | null;
  subtitle?: string;
  onClose: () => void;
};

const PixelJackpotCoinsSvg = ({ tier }: { tier: MysteryChestTier }) => {
  const gemColor = tier === 'mythic' ? '#e879f9' : tier === 'rare' ? '#38bdf8' : '#34d399';
  return (
    <svg
      viewBox="0 0 36 36"
      className="w-28 h-28 object-contain pixelated drop-shadow-[0_0_16px_rgba(250,204,21,0.98)]"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {/* Radiant Crown + Overflowing Pixel Gold Coins & Gems */}
      <rect x="11" y="4" width="2" height="5" fill="#18181b" />
      <rect x="17" y="2" width="2" height="7" fill="#18181b" />
      <rect x="23" y="4" width="2" height="5" fill="#18181b" />
      <rect x="10" y="9" width="16" height="4" fill="#18181b" />
      <rect x="11" y="5" width="2" height="4" fill="#facc15" />
      <rect x="17" y="3" width="2" height="6" fill="#fef08a" />
      <rect x="23" y="5" width="2" height="4" fill="#facc15" />
      <rect x="11" y="9" width="14" height="3" fill="#f59e0b" />
      <rect x="17" y="10" width="2" height="2" fill={gemColor} />

      {/* Gleaming Stacked Gold Coin Medallion */}
      <rect x="8" y="14" width="20" height="16" fill="#18181b" />
      <rect x="6" y="16" width="24" height="12" fill="#18181b" />
      <rect x="9" y="15" width="18" height="14" fill="#facc15" />
      <rect x="7" y="17" width="22" height="10" fill="#facc15" />
      <rect x="10" y="16" width="16" height="3" fill="#fef08a" />
      <rect x="10" y="25" width="16" height="3" fill="#d97706" />
      {/* Center Diamond Star Emblem */}
      <rect x="16" y="18" width="4" height="8" fill="#18181b" />
      <rect x="14" y="20" width="8" height="4" fill="#18181b" />
      <rect x="17" y="19" width="2" height="6" fill={gemColor} />
      <rect x="15" y="21" width="6" height="2" fill="#ffffff" />
      {/* Floating Side Sparkles */}
      <rect x="3" y="11" width="2" height="2" fill="#fef08a" />
      <rect x="31" y="10" width="2" height="2" fill={gemColor} />
      <rect x="4" y="27" width="2" height="2" fill={gemColor} />
      <rect x="30" y="26" width="2" height="2" fill="#fef08a" />
    </svg>
  );
};

export const LootRevealModal = ({
  item,
  coinReward = null,
  chestTier = null,
  subtitle,
  onClose,
}: LootRevealModalProps) => {
  const { lang, isVi } = useLanguage();
  const [traitOpenForId, setTraitOpenForId] = useState<string | null>(null);
  const backOrbitRef = useRef<HTMLCanvasElement | null>(null);
  const frontOrbitRef = useRef<HTMLCanvasElement | null>(null);

  const isOpen = Boolean(item || coinReward);
  const showTrait = Boolean(item && traitOpenForId === item.id);
  const itemElement = item ? resolveGarmentElement(item) : 'light';
  const elemMeta = getLocalizedElement(itemElement, lang);

  useEffect(() => {
    if (!isOpen) return;
    sfx.lootReveal();
  }, [isOpen, item, coinReward]);

  if (!item && !coinReward) return null;

  const activeTier: MysteryChestTier | null = chestTier ?? coinReward?.tier ?? null;
  const locItem = item ? getLocalizedItem(item, lang) : null;
  const isRare = Boolean(item?.rarity === 'rare' || activeTier === 'rare' || activeTier === 'mythic');
  const styleMeta = item ? getLocalizedStyle(item.primaryStyle, lang) : null;
  const fallbackSubtitle = isVi ? 'MỞ KHOÁ RƯƠNG QUÁN QUÂN!' : 'CHAMPION CHEST UNLOCKED!';

  const tierHeadline =
    activeTier === 'mythic'
      ? isVi
        ? '👑 RƯƠNG ĐỘC BẢN QUÁN QUÂN ★'
        : '👑 MYTHIC CHAMPION CHEST ★'
      : activeTier === 'rare'
        ? isVi
          ? '💎 RƯƠNG HIẾM QUÁN QUÂN ★'
          : '💎 RARE CHAMPION CHEST ★'
        : isRare
          ? isVi
            ? '★ VẬT PHẨM HIẾM ★'
            : '★ RARE JACKPOT DROP ★'
          : `✨ ${subtitle ?? fallbackSubtitle}`;

  const orbitColors: [string, string, string] = item
    ? [item.palette.primary, item.palette.accent, elemMeta.glowColor]
    : activeTier === 'mythic'
      ? ['#e879f9', '#facc15', '#38bdf8']
      : activeTier === 'rare'
        ? ['#38bdf8', '#facc15', '#a855f7']
        : ['#facc15', '#34d399', '#fef08a'];

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-[#090d16]/85 backdrop-blur-[2px] flex items-center justify-center p-4 cursor-pointer select-none"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative max-w-sm w-full pixel-panel bg-gradient-to-b from-[#17153b] via-[#2e1065] to-[#0f172a] text-white p-5 flex flex-col items-center text-center overflow-hidden cursor-default animate-chest-burst"
      >
        <PixelDualPlaneSwarm
          backCanvasRef={backOrbitRef}
          frontCanvasRef={frontOrbitRef}
          activeElements={[itemElement, 'creature', 'light']}
          ambientColors={orbitColors}
          intensity={3}
          burstKey={1}
          width={210}
          height={176}
        />
        {/* Rotating Golden Pixel Sunburst Rays */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-20 opacity-32 animate-sunburst"
          style={{
            background:
              'repeating-conic-gradient(from 0deg, #facc15 0deg 12deg, transparent 12deg 24deg)',
          }}
        />

        {/* Continuous 60fps Pixel Fireworks, Bouncing Gold Coin Fountain & Morpho Butterflies! */}
        <PixelStageCelebrationCanvas
          mode="loot_jackpot"
          burstTick={1}
          slamTick={1}
          overdrive={true}
          continuousJackpot={true}
          accentColor={orbitColors[0]}
          width={210}
          height={250}
          className="absolute inset-0 w-full h-full z-10"
        />

        <span
          className={`relative z-20 font-pixel px-3 py-0.5 rounded-xs border-2 border-[#18181b] text-[10px] font-black shadow-[2px_2px_0_#000] ${
            activeTier === 'mythic'
              ? 'bg-fuchsia-300 text-[#18181b]'
              : isRare
                ? 'bg-amber-300 text-[#18181b]'
                : 'bg-emerald-300 text-[#18181b]'
          }`}
        >
          {tierHeadline}
        </span>

        {/* Chest Pedestal + Wide 3D Front/Back Orbiting Elemental Pixel Galaxy Around Won Treasure! */}
        <div className="relative z-20 my-2.5 w-full h-52 flex items-center justify-center">
          <canvas
            ref={backOrbitRef}
            width={210}
            height={176}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 w-full h-full z-10 pixelated"
          />

          {/* Open Boutique Gift Trunk at bottom */}
          <div className="absolute bottom-0 w-32 h-32 z-15 animate-loot-chest">
            <OptionalImg
              src="/assets/vfx/loot_chest_pedestal.png"
              alt="Gift Trunk"
              className="w-full h-full object-contain pixelated drop-shadow-[0_4px_0_#090d16]"
              fallback={null}
            />
          </div>

          {/* Floating Newly Won Garment Sprite OR Champion Coin Jackpot Emblem */}
          <div className="relative z-20 -mt-10 w-32 h-36 animate-loot-item">
            <div className="w-full h-full animate-pixel-float flex items-center justify-center">
              {item && locItem ? (
                <OptionalImg
                  src={`/assets/wardrobe/${item.id}.png`}
                  alt={locItem.name}
                  className="w-28 h-28 object-contain pixelated drop-shadow-[0_0_14px_rgba(250,204,21,0.95)]"
                  fallback={
                    <OptionalImg
                      src={item.assetPath}
                      alt={locItem.name}
                      className="w-full h-full object-contain pixelated drop-shadow-[0_0_12px_rgba(250,204,21,0.9)]"
                      fallback={null}
                    />
                  }
                />
              ) : (
                <PixelJackpotCoinsSvg tier={coinReward?.tier ?? 'rare'} />
              )}
            </div>
          </div>

          <canvas
            ref={frontOrbitRef}
            width={210}
            height={176}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 w-full h-full z-30 pixelated"
          />
        </div>

        <h3 className="relative z-20 text-base font-black text-white leading-tight drop-shadow-[0_2px_0_#090d16]">
          {locItem
            ? locItem.name
            : isVi
              ? `KHO BÁU QUÁN QUÂN +${coinReward?.bonusCoins ?? 0} XU!`
              : `CHAMPION TREASURE +${coinReward?.bonusCoins ?? 0} COINS!`}
        </h3>

        {item && styleMeta && locItem ? (
          <>
            <div className="relative z-20 mt-1.5 flex flex-wrap items-center justify-center gap-1.5">
              <span
                className="font-pixel px-2 py-0.5 rounded-xs border border-[#18181b] text-[10px] font-bold text-white"
                style={{ backgroundColor: styleMeta.badgeColor }}
              >
                {styleMeta.name}
              </span>
              <span
                className="font-pixel px-2 py-0.5 rounded-xs border border-[#18181b] text-[10px] font-black text-white"
                style={{ backgroundColor: elemMeta.color }}
              >
                {elemMeta.icon} {elemMeta.short}
              </span>
              <span className="font-pixel px-2 py-0.5 rounded-xs border border-amber-300 bg-[#0f172a] text-amber-300 text-[10px] font-black">
                +{item.baseScore} {isVi ? 'ĐIỂM' : 'PTS'}
              </span>
              <button
                type="button"
                onClick={() => {
                  sfx.click();
                  setTraitOpenForId((cur) => (cur === item.id ? null : item.id));
                }}
                className="font-pixel px-2 py-0.5 rounded-xs border border-white/50 bg-white/15 hover:bg-white/25 text-[10px] font-black cursor-pointer"
              >
                ⓘ
              </button>
            </div>

            {showTrait ? (
              <div className="relative z-20 mt-2 w-full rounded-sm border border-amber-300/60 bg-[#090d16]/92 px-2.5 py-1.5 text-[11px] text-amber-100">
                <strong className="text-amber-300">{locItem.traitLabel}:</strong>{' '}
                {locItem.traitDescription}
              </div>
            ) : null}
          </>
        ) : (
          <p className="relative z-20 mt-1.5 text-xs text-amber-200 font-semibold">
            {isVi
              ? 'Tủ đồ hạng này đã mở đủ — quy đổi thành Xu Thưởng Quán Quân cực lớn!'
              : 'All items in this tier owned — converted into a massive Champion Coin Jackpot!'}
          </p>
        )}

        <button
          type="button"
          onClick={() => {
            sfx.click();
            onClose();
          }}
          className="relative z-20 pixel-btn font-pixel mt-3.5 w-full py-2.5 bg-amber-300 hover:bg-amber-200 text-[#18181b] text-xs font-black cursor-pointer"
        >
          {locItem
            ? isVi
              ? '✨ NHẬN VÀO TỦ ĐỒ!'
              : '✨ ADD TO WARDROBE!'
            : isVi
              ? `✨ NHẬN +${coinReward?.bonusCoins ?? 0} XU QUÁN QUÂN!`
              : `✨ CLAIM +${coinReward?.bonusCoins ?? 0} CHAMPION COINS!`}
        </button>
      </div>
    </div>
  );
};
