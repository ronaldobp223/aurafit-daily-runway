import { useState } from 'react';
import { getItemsBySlot } from '../../shared/fashionCatalog';
import { getLocalizedItem } from '../../shared/i18nCatalogVi';
import type { EquippedOutfit, FashionItem, ItemSlot } from '../../shared/types';
import { useLanguage } from '../i18n/useLanguage';
import { OptionalImg } from './OptionalImg';

type WoodenWardrobeOverlayProps = {
  unlockedItemIds: string[];
  equipped: EquippedOutfit;
  onEquipOwned: (slot: ItemSlot, item: FashionItem) => void;
};

/**
 * Realistic Diegetic Wooden Wardrobe Population Overlay (`closet_fitting_room_empty.png`):
 * - Displays ONLY items actually owned (`unlockedItemIds`).
 * - At rest: clothes hang compactly at an oblique ~68° closet angle inside the dark wooden cabinet,
 *   with every silver metal J-hook physically wrapped over the grey metal hanging rod (`y = 20.56%..22.08%`)
 *   and strictly bounded inside the wooden cabinet walls (`x = 69.3%..95.0%`).
 * - On hover: ONLY the hovered garment rotates smoothly into full bright front view with a borderless
 *   floating pixel callout above it!
 */
export const WoodenWardrobeOverlay = ({
  unlockedItemIds,
  equipped,
  onEquipOwned,
}: WoodenWardrobeOverlayProps) => {
  const { lang, isVi } = useLanguage();
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const ownedSet = new Set(unlockedItemIds);

  const pickCabinetSlice = (items: FashionItem[], equippedId: string, maxCount: number): FashionItem[] => {
    if (items.length <= maxCount) return items;
    const eqIdx = items.findIndex((i) => i.id === equippedId);
    if (eqIdx === -1 || eqIdx < maxCount) return items.slice(0, maxCount);
    return [...items.slice(0, maxCount - 1), items[eqIdx]!];
  };

  const ownedHats = pickCabinetSlice(
    getItemsBySlot('head').filter(
      (i) => ownedSet.has(i.id) && i.id !== 'head_daily_messy' && i.id !== 'head_daily_bob'
    ),
    equipped.head,
    9
  );
  const ownedTops = pickCabinetSlice(
    getItemsBySlot('top').filter((i) => ownedSet.has(i.id)),
    equipped.top,
    12
  );
  const ownedBottoms = pickCabinetSlice(
    getItemsBySlot('bottom').filter((i) => ownedSet.has(i.id)),
    equipped.bottom,
    10
  );
  const ownedShoes = pickCabinetSlice(
    getItemsBySlot('shoes').filter((i) => ownedSet.has(i.id)),
    equipped.shoes,
    10
  );
  const ownedAccs = pickCabinetSlice(
    getItemsBySlot('accessory').filter((i) => ownedSet.has(i.id)),
    equipped.accessory,
    8
  );

  const tipFor = (item: FashionItem) => {
    const loc = getLocalizedItem(item, lang);
    return isVi
      ? `${loc.name} — Bấm để mặc`
      : lang === 'zh'
        ? `${loc.name} — 点击穿戴`
        : `${loc.name} — Click to wear`;
  };

  const hoveredItem = [
    ...ownedTops,
    ...ownedHats,
    ...ownedAccs,
    ...ownedBottoms,
    ...ownedShoes,
  ].find((i) => i.id === hoveredId);
  const hoveredName = hoveredItem ? getLocalizedItem(hoveredItem, lang).name : null;

  return (
    <div className="pointer-events-none absolute inset-0 z-10 select-none">
      {/* Borderless Floating Blinking Garment Name above Cabinet when Hovering Any Owned Piece */}
      {hoveredName ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute z-50 text-center"
          style={{
            left: '67.5%',
            width: '29.2%',
            top: '9.4%',
          }}
        >
          <span className="pixel-overhead-float font-pixel text-[10px] sm:text-[11px] font-black text-amber-200 tracking-wide">
            ✦ {hoveredName} ✦
          </span>
        </div>
      ) : null}

      {/* ZONE 1: Top Wooden Crown Shelf — Owned Hats perched compactly & angled at rest, clear on hover */}
      {ownedHats.length > 0 ? (
        <div
          className="absolute flex items-end justify-center gap-[1%]"
          style={{
            left: '69.0%',
            top: '0.8%',
            width: '26.2%',
            height: '7.0%',
          }}
        >
          {ownedHats.map((item, idx) => {
            const isWorn = equipped.head === item.id;
            const isHovered = hoveredId === item.id;
            const loc = getLocalizedItem(item, lang);
            return (
              <button
                key={item.id}
                type="button"
                onMouseEnter={() => setHoveredId(item.id)}
                onMouseLeave={() => setHoveredId((prev) => (prev === item.id ? null : prev))}
                onFocus={() => setHoveredId(item.id)}
                onBlur={() => setHoveredId((prev) => (prev === item.id ? null : prev))}
                onClick={() => onEquipOwned('head', item)}
                title={tipFor(item)}
                style={{ zIndex: isHovered ? 45 : isWorn ? 25 : 10 + idx }}
                className={`pointer-events-auto relative h-full max-w-[18%] flex-1 flex items-end justify-center cursor-pointer transition-all duration-150 ${
                  isHovered
                    ? 'scale-145 -translate-y-1 brightness-110 drop-shadow-[0_2px_5px_rgba(0,0,0,0.85)]'
                    : isWorn
                      ? '-rotate-6 scale-92 brightness-100 drop-shadow-[0_0_2px_#fde047]'
                      : '-rotate-8 scale-85 opacity-90 brightness-88'
                }`}
              >
                <OptionalImg
                  src={`/assets/wardrobe/${item.id}.png`}
                  alt={loc.name}
                  className="w-full h-full object-contain object-bottom pixelated"
                  fallback={null}
                />
              </button>
            );
          })}
        </div>
      ) : null}

      {/* ZONE 2: Grey Metal Hanging Rod (`y = 20.56%..22.08%`) — Strictly Inside Wooden Walls (`69.3%..95.1%`)!
          At rest: compact ~68° oblique side-hung `/assets/wardrobe/angled/<id>.png` hooked around the rod.
          On hover: swivels cleanly into full front `/assets/wardrobe/front/<id>.png` while keeping hook on rod! */}
      <div
        className="absolute"
        style={{
          left: '69.3%',
          top: '19.9%',
          width: '25.8%',
          height: '38.2%',
        }}
      >
        {ownedTops.map((item, idx) => {
          const isWorn = equipped.top === item.id;
          const isHovered = hoveredId === item.id;
          const loc = getLocalizedItem(item, lang);
          const count = ownedTops.length;
          const cxPct =
            count <= 1
              ? 30
              : count <= 3
                ? 17 + idx * 24
                : 13 + (idx / Math.max(1, count - 1)) * 74;
          // Keep hovered front-facing shirt strictly clamped inside [18%..82%] so sleeves never poke past wooden walls!
          const activeCxPct = isHovered ? Math.max(18, Math.min(82, cxPct)) : cxPct;

          return (
            <button
              key={item.id}
              type="button"
              onMouseEnter={() => setHoveredId(item.id)}
              onMouseLeave={() => setHoveredId((prev) => (prev === item.id ? null : prev))}
              onFocus={() => setHoveredId(item.id)}
              onBlur={() => setHoveredId((prev) => (prev === item.id ? null : prev))}
              onClick={() => onEquipOwned('top', item)}
              title={tipFor(item)}
              style={{
                left: `${activeCxPct}%`,
                top: isHovered ? '-0.6%' : '0%',
                width: isHovered ? '36%' : '28%',
                height: isHovered ? '103%' : '98%',
                transform: 'translateX(-50%)',
                zIndex: isHovered ? 45 : isWorn ? 22 : 10 + idx,
              }}
              className={`pointer-events-auto absolute cursor-pointer transition-all duration-150 ${
                isHovered
                  ? 'brightness-108 drop-shadow-[0_3px_6px_rgba(0,0,0,0.75)]'
                  : isWorn
                    ? 'brightness-100 drop-shadow-[0_0_2px_#fde047]'
                    : 'brightness-[0.90] drop-shadow-[1px_2px_1px_rgba(24,12,4,0.55)]'
              }`}
            >
              <OptionalImg
                src={
                  isHovered
                    ? `/assets/wardrobe/front/${item.id}.png`
                    : `/assets/wardrobe/angled/${item.id}.png`
                }
                alt={loc.name}
                className="w-full h-full object-contain object-top pixelated"
                fallback={
                  <OptionalImg
                    src={`/assets/wardrobe/${item.id}.png`}
                    alt={loc.name}
                    className="w-full h-full object-contain object-top pixelated"
                    fallback={null}
                  />
                }
              />
            </button>
          );
        })}
      </div>

      {/* ZONE 3: Middle Wooden Shelf (`y = 53.5%..62.6%`) — Owned Accessories angled neatly inside cabinet, popping clear on hover */}
      <div
        className="absolute flex items-end justify-start gap-[1%] px-[1.5%]"
        style={{
          left: '69.4%',
          top: '53.4%',
          width: '25.5%',
          height: '9.3%',
        }}
      >
        {ownedAccs.map((item, idx) => {
          const isWorn = equipped.accessory === item.id;
          const isHovered = hoveredId === item.id;
          const loc = getLocalizedItem(item, lang);
          return (
            <button
              key={item.id}
              type="button"
              onMouseEnter={() => setHoveredId(item.id)}
              onMouseLeave={() => setHoveredId((prev) => (prev === item.id ? null : prev))}
              onFocus={() => setHoveredId(item.id)}
              onBlur={() => setHoveredId((prev) => (prev === item.id ? null : prev))}
              onClick={() => onEquipOwned('accessory', item)}
              title={tipFor(item)}
              style={{ zIndex: isHovered ? 45 : isWorn ? 24 : 10 + idx }}
              className={`pointer-events-auto relative h-full max-w-[21%] flex-1 flex items-end justify-center cursor-pointer transition-all duration-150 ${
                isHovered
                  ? 'scale-145 -translate-y-1.5 brightness-110 drop-shadow-[0_3px_6px_rgba(0,0,0,0.8)]'
                  : isWorn
                    ? '-skew-x-6 scale-88 brightness-100 drop-shadow-[0_0_2px_#fde047]'
                    : '-skew-x-8 scale-82 opacity-90 brightness-[0.86] drop-shadow-[1px_1px_1px_rgba(0,0,0,0.45)]'
              }`}
            >
              <OptionalImg
                src={`/assets/wardrobe/${item.id}.png`}
                alt={loc.name}
                className="w-full h-full object-contain object-bottom pixelated"
                fallback={null}
              />
            </button>
          );
        })}
      </div>

      {/* ZONE 4: Upper-Right Cubby Shelf — Folded Pants/Skirt Stacks tucked compactly inside wood cubby; hover reveals full piece! */}
      <div
        className="absolute flex items-end justify-start px-[0.5%]"
        style={{
          left: '82.7%',
          top: '64.6%',
          width: '12.4%',
          height: '9.0%',
        }}
      >
        {ownedBottoms.map((item, idx) => {
          const isWorn = equipped.bottom === item.id;
          const isHovered = hoveredId === item.id;
          const loc = getLocalizedItem(item, lang);
          const count = ownedBottoms.length;
          const cxPct = count <= 1 ? 28 : 16 + (idx / Math.max(1, count - 1)) * 68;
          return (
            <button
              key={item.id}
              type="button"
              onMouseEnter={() => setHoveredId(item.id)}
              onMouseLeave={() => setHoveredId((prev) => (prev === item.id ? null : prev))}
              onFocus={() => setHoveredId(item.id)}
              onBlur={() => setHoveredId((prev) => (prev === item.id ? null : prev))}
              onClick={() => onEquipOwned('bottom', item)}
              title={tipFor(item)}
              style={{
                left: `${cxPct}%`,
                bottom: '2%',
                width: isHovered ? '68%' : '36%',
                height: isHovered ? '165%' : '76%',
                transform: 'translateX(-50%)',
                zIndex: isHovered ? 45 : isWorn ? 25 : 10 + idx,
              }}
              className={`pointer-events-auto absolute flex items-end justify-center cursor-pointer transition-all duration-150 ${
                isHovered
                  ? '-translate-y-1 brightness-110 drop-shadow-[0_3px_6px_rgba(0,0,0,0.85)]'
                  : isWorn
                    ? 'brightness-100 drop-shadow-[0_0_2px_#fde047]'
                    : 'brightness-[0.86] drop-shadow-[0_1px_1px_rgba(0,0,0,0.5)]'
              }`}
            >
              <OptionalImg
                src={isHovered ? item.assetPath : `/assets/wardrobe/${item.id}.png`}
                alt={loc.name}
                className="w-full h-full object-contain object-bottom pixelated"
                fallback={null}
              />
            </button>
          );
        })}
      </div>

      {/* ZONE 5: Bottom-Right Shoe Cubby — Angled Compact Pairs inside Cubby; Hover reveals clear pair! */}
      <div
        className="absolute flex items-end justify-start px-[0.5%]"
        style={{
          left: '82.7%',
          top: '75.6%',
          width: '12.4%',
          height: '10.4%',
        }}
      >
        {ownedShoes.map((item, idx) => {
          const isWorn = equipped.shoes === item.id;
          const isHovered = hoveredId === item.id;
          const loc = getLocalizedItem(item, lang);
          const count = ownedShoes.length;
          const cxPct = count <= 1 ? 28 : 16 + (idx / Math.max(1, count - 1)) * 68;
          return (
            <button
              key={item.id}
              type="button"
              onMouseEnter={() => setHoveredId(item.id)}
              onMouseLeave={() => setHoveredId((prev) => (prev === item.id ? null : prev))}
              onFocus={() => setHoveredId(item.id)}
              onBlur={() => setHoveredId((prev) => (prev === item.id ? null : prev))}
              onClick={() => onEquipOwned('shoes', item)}
              title={tipFor(item)}
              style={{
                left: `${cxPct}%`,
                bottom: '3%',
                width: isHovered ? '66%' : '36%',
                height: isHovered ? '130%' : '76%',
                transform: 'translateX(-50%)',
                zIndex: isHovered ? 45 : isWorn ? 25 : 10 + idx,
              }}
              className={`pointer-events-auto absolute flex items-end justify-center cursor-pointer transition-all duration-150 ${
                isHovered
                  ? '-translate-y-1 brightness-110 drop-shadow-[0_3px_6px_rgba(0,0,0,0.85)]'
                  : isWorn
                    ? '-skew-x-6 brightness-100 drop-shadow-[0_0_2px_#fde047]'
                    : '-skew-x-6 brightness-[0.86] drop-shadow-[0_1px_1px_rgba(0,0,0,0.5)]'
              }`}
            >
              <OptionalImg
                src={`/assets/wardrobe/${item.id}.png`}
                alt={loc.name}
                className="w-full h-full object-contain object-bottom pixelated"
                fallback={null}
              />
            </button>
          );
        })}
      </div>
    </div>
  );
};
