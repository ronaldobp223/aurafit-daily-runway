import { useLanguage } from '../utils/language';
import { useEffect, useState } from 'react';
import { STYLE_LABELS } from '../../shared/fashionCatalog';
import type { FashionItem } from '../../shared/types';
import { sfx } from '../utils/sfx';
import { OptionalImg } from './OptionalImg';

type LootRevealModalProps = {
  item: FashionItem | null;
  subtitle?: string;
  onClose: () => void;
};

export const LootRevealModal = ({
  item,
  subtitle = 'NEW PIECE ACQUIRED!',
  onClose,
}: LootRevealModalProps) => {
  const { t } = useLanguage();
  const [traitOpenForId, setTraitOpenForId] = useState<string | null>(null);
  const showTrait = Boolean(item && traitOpenForId === item.id);

  useEffect(() => {
    if (!item) return;
    sfx.lootReveal();
  }, [item]);

  if (!item) return null;

  const isRare = item.rarity === 'rare';
  const styleMeta = STYLE_LABELS[item.primaryStyle];

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-[#090d16]/80 backdrop-blur-[2px] flex items-center justify-center p-4 cursor-pointer select-none"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative max-w-xs w-full pixel-panel bg-gradient-to-b from-[#1e1b4b] via-[#312e81] to-[#0f172a] text-white p-5 flex flex-col items-center text-center overflow-hidden cursor-default"
      >
        {/* Rotating Golden Pixel Sunburst Rays */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-16 opacity-30 animate-sunburst"
          style={{
            background:
              'repeating-conic-gradient(from 0deg, #facc15 0deg 15deg, transparent 15deg 30deg)',
          }}
        />

        {/* Celebratory Confetti Sparks */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {[
            { left: '12%', color: '#facc15', delay: '0ms' },
            { left: '28%', color: '#ec4899', delay: '160ms' },
            { left: '48%', color: '#22d3ee', delay: '80ms' },
            { left: '72%', color: '#4ade80', delay: '240ms' },
            { left: '86%', color: '#f97316', delay: '120ms' },
          ].map((c, idx) => (
            <span
              key={idx}
              className="absolute top-2 w-2.5 h-2.5 border border-[#18181b] animate-confetti-drop"
              style={{
                left: c.left,
                backgroundColor: c.color,
                animationDelay: c.delay,
              }}
            />
          ))}
        </div>

        <span
          className={`relative z-10 font-pixel px-2.5 py-0.5 rounded-xs border-2 border-[#18181b] text-[10px] font-black shadow-[2px_2px_0_#000] ${
            isRare
              ? 'bg-amber-300 text-[#18181b]'
              : 'bg-emerald-300 text-[#18181b]'
          }`}
        >
          {isRare ? t('★ RARE DROP ★') : `✨ ${t(subtitle)}`}
        </span>

        {/* Chest Pedestal + Bouncing Arcing Item Sprite */}
        <div className="relative z-10 my-3 w-44 h-48 flex items-center justify-center">
          {/* Open Boutique Gift Trunk at bottom */}
          <div className="absolute bottom-0 w-32 h-32 animate-loot-chest">
            <OptionalImg
              src="/assets/vfx/loot_chest_pedestal.png"
              alt={t('Gift Trunk')}
              className="w-full h-full object-contain pixelated drop-shadow-[0_4px_0_#090d16]"
              fallback={
                <svg viewBox="0 0 120 90" className="w-full h-full">
                  <rect
                    x="18"
                    y="42"
                    width="84"
                    height="38"
                    rx="4"
                    fill="#6d28d9"
                    stroke="#18181b"
                    strokeWidth="4"
                  />
                  <rect
                    x="14"
                    y="24"
                    width="92"
                    height="20"
                    rx="4"
                    fill="#eab308"
                    stroke="#18181b"
                    strokeWidth="4"
                  />
                  <rect
                    x="52"
                    y="34"
                    width="16"
                    height="18"
                    fill="#fef08a"
                    stroke="#18181b"
                    strokeWidth="3"
                  />
                </svg>
              }
            />
          </div>

          {/* Floating Newly Unlocked Item Launching Out of Trunk */}
          <div className="relative z-20 -mt-10 w-32 h-36 animate-loot-item">
            <div className="w-full h-full animate-pixel-float">
              <OptionalImg
                src={item.assetPath}
                alt={t(item.name)}
                className="w-full h-full object-contain pixelated drop-shadow-[0_0_12px_rgba(250,204,21,0.9)]"
                fallback={
                  <div
                    className="w-20 h-20 mx-auto rounded-sm border-2 border-white"
                    style={{ backgroundColor: item.palette.primary }}
                  />
                }
              />
            </div>
          </div>
        </div>

        <h3 className="relative z-10 text-base font-black text-white leading-tight">
          {t(item.name)}
        </h3>

        {/* Minimal Stat Pills + Optional Tap-for-Detail */}
        <div className="relative z-10 mt-1.5 flex items-center justify-center gap-1.5">
          <span
            className="font-pixel px-2 py-0.5 rounded-xs border border-[#18181b] text-[10px] font-bold text-white"
            style={{ backgroundColor: styleMeta.badgeColor }}
          >
            {t(styleMeta.name)}
          </span>
          <span className="font-pixel px-2 py-0.5 rounded-xs border border-amber-300 bg-[#0f172a] text-amber-300 text-[10px] font-black">
            +{item.baseScore} {t('PTS')}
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
          <div className="relative z-10 mt-2 w-full rounded-sm border border-amber-300/60 bg-[#090d16]/90 px-2.5 py-1.5 text-[11px] text-amber-100">
            <strong className="text-amber-300">{t(item.traitLabel)}:</strong>{' '}
            {t(item.traitDescription)}
          </div>
        ) : null}

        <button
          type="button"
          onClick={() => {
            sfx.click();
            onClose();
          }}
          className="relative z-10 pixel-btn font-pixel mt-3.5 w-full py-2.5 bg-amber-300 hover:bg-amber-200 text-[#18181b] text-xs font-black cursor-pointer"
        >
          {t('✨ AWESOME!')}
        </button>
      </div>
    </div>
  );
};
