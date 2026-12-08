import { useEffect, useRef, useState } from 'react';
import { resolveGarmentElement } from '../../shared/gameEngine';
import {
  getLocalizedElement,
  getLocalizedItem,
  getLocalizedStyle,
} from '../../shared/i18nCatalogVi';
import type { FashionItem } from '../../shared/types';
import { useLanguage } from '../i18n/useLanguage';
import { sfx } from '../utils/sfx';
import { OptionalImg } from './OptionalImg';
import { PixelDualPlaneSwarm, PixelStageCelebrationCanvas } from './PixelSwarmVfx';

type LootRevealModalProps = {
  item: FashionItem | null;
  subtitle?: string;
  onClose: () => void;
};

export const LootRevealModal = ({ item, subtitle, onClose }: LootRevealModalProps) => {
  const { lang, isVi } = useLanguage();
  const [traitOpenForId, setTraitOpenForId] = useState<string | null>(null);
  const backOrbitRef = useRef<HTMLCanvasElement | null>(null);
  const frontOrbitRef = useRef<HTMLCanvasElement | null>(null);

  const showTrait = Boolean(item && traitOpenForId === item.id);
  const itemElement = item ? resolveGarmentElement(item) : 'light';
  const elemMeta = getLocalizedElement(itemElement, lang);

  useEffect(() => {
    if (!item) return;
    sfx.lootReveal();
  }, [item]);

  if (!item) return null;

  const locItem = getLocalizedItem(item, lang);
  const isRare = item.rarity === 'rare';
  const styleMeta = getLocalizedStyle(item.primaryStyle, lang);
  const fallbackSubtitle = isVi ? 'MỞ KHOÁ MÓN MỚI!' : 'NEW PIECE ACQUIRED!';

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-[#090d16]/85 backdrop-blur-[2px] flex items-center justify-center p-4 cursor-pointer select-none"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative max-w-sm w-full pixel-panel bg-gradient-to-b from-[#17153b] via-[#2e1065] to-[#0f172a] text-white p-5 flex flex-col items-center text-center overflow-hidden cursor-default"
      >
        <PixelDualPlaneSwarm
          backCanvasRef={backOrbitRef}
          frontCanvasRef={frontOrbitRef}
          activeElements={[itemElement, 'creature', 'light']}
          ambientColors={[item.palette.primary, item.palette.accent, elemMeta.glowColor]}
          intensity={3}
          burstKey={1}
          width={210}
          height={176}
        />
        {/* Rotating Golden Pixel Sunburst Rays */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-20 opacity-28 animate-sunburst"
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
          accentColor={elemMeta.glowColor}
          width={210}
          height={250}
          className="absolute inset-0 w-full h-full z-10"
        />

        <span
          className={`relative z-20 font-pixel px-3 py-0.5 rounded-xs border-2 border-[#18181b] text-[10px] font-black shadow-[2px_2px_0_#000] ${
            isRare ? 'bg-amber-300 text-[#18181b]' : 'bg-emerald-300 text-[#18181b]'
          }`}
        >
          {isRare
            ? isVi
              ? '★ VẬT PHẨM HIẾM ★'
              : '★ RARE JACKPOT DROP ★'
            : `✨ ${subtitle ?? fallbackSubtitle}`}
        </span>

        {/* Chest Pedestal + Wide 3D Front/Back Orbiting Elemental Pixel Galaxy Around Won Item! */}
        <div className="relative z-20 my-2.5 w-full h-52 flex items-center justify-center">
          {/* Back Orbit Plane (z < 0, sweeps wide BEHIND the won garment!) */}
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

          {/* Floating Newly Won Garment Sprite */}
          <div className="relative z-20 -mt-10 w-32 h-36 animate-loot-item">
            <div className="w-full h-full animate-pixel-float flex items-center justify-center">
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
            </div>
          </div>

          {/* Front Orbit Plane (z >= 0, sweeps wide IN FRONT OF the won garment!) */}
          <canvas
            ref={frontOrbitRef}
            width={210}
            height={176}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 w-full h-full z-30 pixelated"
          />
        </div>

        <h3 className="relative z-20 text-base font-black text-white leading-tight drop-shadow-[0_2px_0_#090d16]">
          {locItem.name}
        </h3>

        {/* Style + Awakened Element + Score Pills */}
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

        <button
          type="button"
          onClick={() => {
            sfx.click();
            onClose();
          }}
          className="relative z-20 pixel-btn font-pixel mt-3.5 w-full py-2.5 bg-amber-300 hover:bg-amber-200 text-[#18181b] text-xs font-black cursor-pointer"
        >
          {isVi ? '✨ NHẬN VÀO TỦ ĐỒ!' : '✨ ADD TO WARDROBE!'}
        </button>
      </div>
    </div>
  );
};
