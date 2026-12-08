import { type CSSProperties, useEffect, useState } from 'react';
import { getItemsBySlot } from '../../shared/fashionCatalog';
import { getLocalizedItem } from '../../shared/i18nCatalogVi';
import type { EquippedOutfit, FashionItem, ItemSlot } from '../../shared/types';
import { useLanguage } from '../i18n/useLanguage';
import { renderWardrobeHangingDataUrl, trimCollectionImage } from './collectionSprites';
import { OptionalImg } from './OptionalImg';

type WoodenWardrobeOverlayProps = {
  unlockedItemIds: string[];
  equipped: EquippedOutfit;
  onEquipOwned: (slot: ItemSlot, item: FashionItem) => void;
};

const GENERATED_WARDROBE_CACHE = new Map<string, string>();
const RAW_IMG_LOADERS = new Map<string, HTMLImageElement>();

const buildAndCacheWardrobeUrl = (
  im: HTMLImageElement,
  item: FashionItem,
  mode: 'rod_angled' | 'rod_front' | 'shelf',
  cacheKey: string
): string => {
  const hit = GENERATED_WARDROBE_CACHE.get(cacheKey);
  if (hit) return hit;

  let url: string;
  if (mode === 'rod_angled' || mode === 'rod_front') {
    const slot = item.slot === 'bottom' ? 'bottom' : 'top';
    const pose = mode === 'rod_front' ? 'front' : 'angled';
    url = renderWardrobeHangingDataUrl(im, slot, item.id, pose);
  } else {
    const trimmed = trimCollectionImage(im, item.id);
    url = trimmed.toDataURL('image/png');
  }
  GENERATED_WARDROBE_CACHE.set(cacheKey, url);
  return url;
};

const useWardrobeSpriteUrl = (
  item: FashionItem,
  mode: 'rod_angled' | 'rod_front' | 'shelf'
): string => {
  // Classic 19 tops already have bespoke pixel-art angled & front hanger sprites
  const hasNativeHanger = item.slot === 'top' && !item.id.startsWith('collection_');
  const nativeUrl = hasNativeHanger
    ? mode === 'rod_front'
      ? `/assets/wardrobe/front/${item.id}.png`
      : `/assets/wardrobe/angled/${item.id}.png`
    : mode === 'shelf' && !item.id.startsWith('collection_')
      ? `/assets/wardrobe/${item.id}.png`
      : '';

  const [, bumpLoadTick] = useState(0);
  const cacheKey = `${item.id}:${mode}`;
  const cachedHit = nativeUrl ? nativeUrl : (GENERATED_WARDROBE_CACHE.get(cacheKey) ?? '');

  useEffect(() => {
    if (nativeUrl || GENERATED_WARDROBE_CACHE.has(cacheKey)) {
      return;
    }

    let cancelled = false;
    let im = RAW_IMG_LOADERS.get(item.assetPath);
    if (!im) {
      im = new Image();
      im.decoding = 'async';
      RAW_IMG_LOADERS.set(item.assetPath, im);
      im.src = item.assetPath;
    }

    const onReady = () => {
      if (cancelled || !im || im.naturalWidth <= 0) return;
      buildAndCacheWardrobeUrl(im, item, mode, cacheKey);
      bumpLoadTick((t) => t + 1);
    };

    if (im.complete && im.naturalWidth > 0) {
      const tid = window.setTimeout(onReady, 0);
      return () => {
        cancelled = true;
        window.clearTimeout(tid);
      };
    }

    im.addEventListener('load', onReady);
    return () => {
      cancelled = true;
      im?.removeEventListener('load', onReady);
    };
  }, [cacheKey, item, mode, nativeUrl]);

  return cachedHit || item.assetPath;
};

const HangingGarmentButton = ({
  item,
  slot,
  cxPct,
  isHovered,
  isWorn,
  zIndex,
  title,
  alt,
  onHover,
  onLeave,
  onClick,
}: {
  item: FashionItem;
  slot: 'top' | 'bottom';
  cxPct: number;
  isHovered: boolean;
  isWorn: boolean;
  zIndex: number;
  title: string;
  alt: string;
  onHover: () => void;
  onLeave: () => void;
  onClick: () => void;
}) => {
  const spriteUrl = useWardrobeSpriteUrl(item, isHovered ? 'rod_front' : 'rod_angled');
  const clampedCx = isHovered ? Math.max(19, Math.min(81, cxPct)) : cxPct;

  return (
    <button
      type="button"
      onMouseEnter={onHover}
      onMouseLeave={onLeave}
      onFocus={onHover}
      onBlur={onLeave}
      onClick={onClick}
      title={title}
      style={{
        left: `${clampedCx}%`,
        top: isHovered ? '-0.5%' : '0%',
        width: isHovered ? (slot === 'top' ? '37%' : '33%') : slot === 'top' ? '23%' : '20%',
        height: isHovered ? '103%' : '98%',
        transform: 'translateX(-50%)',
        zIndex,
      }}
      className={`pointer-events-auto absolute cursor-pointer transition-all duration-150 ${
        isHovered
          ? 'brightness-110 drop-shadow-[0_4px_7px_rgba(0,0,0,0.82)]'
          : isWorn
            ? 'brightness-96 drop-shadow-[0_0_2px_rgba(253,224,71,0.75)]'
            : 'brightness-[0.86] opacity-95 drop-shadow-[2px_2px_1px_rgba(18,9,3,0.65)]'
      }`}
    >
      <OptionalImg
        src={spriteUrl}
        alt={alt}
        className="w-full h-full object-contain object-top pixelated"
        fallback={null}
      />
    </button>
  );
};

const ShelfPieceButton = ({
  item,
  isHovered,
  isWorn,
  zIndex,
  style,
  restTransformClass,
  title,
  alt,
  onHover,
  onLeave,
  onClick,
}: {
  item: FashionItem;
  isHovered: boolean;
  isWorn: boolean;
  zIndex: number;
  style?: CSSProperties;
  restTransformClass: string;
  title: string;
  alt: string;
  onHover: () => void;
  onLeave: () => void;
  onClick: () => void;
}) => {
  const spriteUrl = useWardrobeSpriteUrl(item, 'shelf');

  return (
    <button
      type="button"
      onMouseEnter={onHover}
      onMouseLeave={onLeave}
      onFocus={onHover}
      onBlur={onLeave}
      onClick={onClick}
      title={title}
      style={{ ...style, zIndex }}
      className={`pointer-events-auto flex items-end justify-center cursor-pointer transition-all duration-150 ${
        isHovered
          ? 'scale-145 -translate-y-1.5 brightness-112 drop-shadow-[0_3px_6px_rgba(0,0,0,0.88)]'
          : isWorn
            ? `${restTransformClass} brightness-98 drop-shadow-[0_0_2px_rgba(253,224,71,0.75)]`
            : `${restTransformClass} opacity-90 brightness-[0.82] drop-shadow-[1px_2px_1px_rgba(12,6,2,0.65)]`
      }`}
    >
      <OptionalImg
        src={spriteUrl}
        alt={alt}
        className="w-full h-full object-contain object-bottom pixelated"
        fallback={null}
      />
    </button>
  );
};

/**
 * Realistic Boutique Wooden Wardrobe Population Overlay (`closet_fitting_room_empty.png`):
 * - Displays ONLY items actually owned (`unlockedItemIds`), strictly inside the wooden cabinet walls (`x = 69.5%..94.8%`).
 * - Both Owned Tops (wooden shoulder hangers) AND Owned Bottoms (wooden trouser clip-hangers) hook directly onto the
 *   grey metal hanging rod (`y = 20.56%..22.08%`).
 * - At rest: ALL garments hang compactly angled sideways (~68° oblique profile).
 * - On mouse hover: ONLY the hovered garment rotates smoothly into full bright front view while neighbors gently part!
 * - Zero floating hats on the outer roof: Hats & Accessories rest angled on the middle interior shelf; Shoes rest in pairs
 *   across the two bottom-right shoe cubbies.
 */
export const WoodenWardrobeOverlay = ({
  unlockedItemIds,
  equipped,
  onEquipOwned,
}: WoodenWardrobeOverlayProps) => {
  const { lang, isVi } = useLanguage();
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const ownedSet = new Set(unlockedItemIds);

  const pickCabinetSlice = (
    items: FashionItem[],
    equippedId: string,
    maxCount: number
  ): FashionItem[] => {
    if (items.length <= maxCount) return items;
    const eqIdx = items.findIndex((i) => i.id === equippedId);
    if (eqIdx === -1 || eqIdx < maxCount) return items.slice(0, maxCount);
    return [...items.slice(0, maxCount - 1), items[eqIdx]!];
  };

  const ownedTops = pickCabinetSlice(
    getItemsBySlot('top').filter((i) => ownedSet.has(i.id)),
    equipped.top,
    8
  );
  const ownedBottoms = pickCabinetSlice(
    getItemsBySlot('bottom').filter((i) => ownedSet.has(i.id)),
    equipped.bottom,
    6
  );
  const ownedHats = pickCabinetSlice(
    getItemsBySlot('head').filter(
      (i) => ownedSet.has(i.id) && i.id !== 'head_daily_messy' && i.id !== 'head_daily_bob'
    ),
    equipped.head,
    5
  );
  const ownedAccs = pickCabinetSlice(
    getItemsBySlot('accessory').filter((i) => ownedSet.has(i.id)),
    equipped.accessory,
    5
  );
  const ownedShoes = pickCabinetSlice(
    getItemsBySlot('shoes').filter((i) => ownedSet.has(i.id)),
    equipped.shoes,
    10
  );

  const rodEntries: Array<{ slot: 'top' | 'bottom'; item: FashionItem }> = [
    ...ownedTops.map((item) => ({ slot: 'top' as const, item })),
    ...ownedBottoms.map((item) => ({ slot: 'bottom' as const, item })),
  ];
  const hoveredRodIdx = rodEntries.findIndex((e) => e.item.id === hoveredId);

  const shelfEntries: Array<{ slot: 'head' | 'accessory'; item: FashionItem }> = [
    ...ownedHats.map((item) => ({ slot: 'head' as const, item })),
    ...ownedAccs.map((item) => ({ slot: 'accessory' as const, item })),
  ];

  const upperCubbyShoes = ownedShoes.filter((_, idx) => idx % 2 === 0);
  const lowerCubbyShoes = ownedShoes.filter((_, idx) => idx % 2 === 1);

  const tipFor = (item: FashionItem) => {
    const loc = getLocalizedItem(item, lang);
    return isVi
      ? `${loc.name} — Bấm để mặc`
      : lang === 'zh'
        ? `${loc.name} — 点击穿戴`
        : `${loc.name} — Click to wear`;
  };

  const allDisplayed = [
    ...ownedTops,
    ...ownedBottoms,
    ...ownedHats,
    ...ownedAccs,
    ...ownedShoes,
  ];
  const hoveredItem = allDisplayed.find((i) => i.id === hoveredId) ?? null;
  const hoveredName = hoveredItem ? getLocalizedItem(hoveredItem, lang).name : null;

  return (
    <div className="pointer-events-none absolute inset-0 z-10 select-none">
      {/* Borderless Floating Blinking Garment Name above Wardrobe when Hovering Any Owned Piece */}
      {hoveredName ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute z-50 text-center"
          style={{
            left: '67.5%',
            width: '29.0%',
            top: '11.2%',
          }}
        >
          <span className="pixel-overhead-float font-pixel text-[10px] sm:text-[11px] font-black text-amber-200 tracking-wide">
            ✦ {hoveredName} ✦
          </span>
        </div>
      ) : null}

      {/* ZONE 1: Real Grey Metal Hanging Rod (`y = 20.56%..22.08%`) — Strictly Inside Wooden Walls (`69.5%..94.8%`)!
          Tops (left section) + Pants/Skirts on clip-hangers (right section) all hang compactly angled at rest,
          and ONLY the hovered garment rotates into clear front view while adjacent hangers gently part! */}
      <div
        className="absolute"
        style={{
          left: '69.5%',
          top: '19.8%',
          width: '25.3%',
          height: '33.6%',
        }}
      >
        {rodEntries.map(({ slot, item }, idx) => {
          const isHovered = hoveredId === item.id;
          const isWorn = equipped[slot] === item.id;
          const loc = getLocalizedItem(item, lang);
          const total = rodEntries.length;

          // Compact realistic rack grouping with subtle gap between Tops and Bottoms
          const hasBothGroups = ownedTops.length > 0 && ownedBottoms.length > 0;
          const groupGap = hasBothGroups && idx >= ownedTops.length ? 5 : 0;
          const baseSpan = Math.min(72, Math.max(18, (total - 1) * 6.4));
          const startX = Math.max(12, 48 - (baseSpan + (hasBothGroups ? 5 : 0)) / 2);
          let cxPct =
            total <= 1
              ? 32
              : startX + (idx / Math.max(1, total - 1)) * baseSpan + groupGap;

          // Gently part neighboring hangers sideways when inspecting one hovered garment
          if (hoveredRodIdx !== -1 && !isHovered) {
            cxPct += idx < hoveredRodIdx ? -5.5 : 5.5;
          }
          cxPct = Math.max(10, Math.min(90, cxPct));

          return (
            <HangingGarmentButton
              key={item.id}
              item={item}
              slot={slot}
              cxPct={cxPct}
              isHovered={isHovered}
              isWorn={isWorn}
              zIndex={isHovered ? 48 : 12 + idx}
              title={tipFor(item)}
              alt={loc.name}
              onHover={() => setHoveredId(item.id)}
              onLeave={() => setHoveredId((prev) => (prev === item.id ? null : prev))}
              onClick={() => onEquipOwned(slot, item)}
            />
          );
        })}
      </div>

      {/* ZONE 2: Middle Interior Wooden Shelf (`y = 54.0%..62.5%`) — Owned Hats & Accessories neatly angled at rest */}
      {shelfEntries.length > 0 ? (
        <div
          className="absolute flex items-end justify-start gap-[1%] px-[1.5%]"
          style={{
            left: '69.5%',
            top: '54.1%',
            width: '25.2%',
            height: '8.4%',
          }}
        >
          {shelfEntries.map(({ slot, item }, idx) => {
            const isWorn = equipped[slot] === item.id;
            const isHovered = hoveredId === item.id;
            const loc = getLocalizedItem(item, lang);
            return (
              <ShelfPieceButton
                key={item.id}
                item={item}
                isHovered={isHovered}
                isWorn={isWorn}
                zIndex={isHovered ? 48 : 14 + idx}
                style={{ maxWidth: '18%' }}
                restTransformClass="relative h-full flex-1 -skew-x-10 -rotate-4 scale-[0.82]"
                title={tipFor(item)}
                alt={loc.name}
                onHover={() => setHoveredId(item.id)}
                onLeave={() => setHoveredId((prev) => (prev === item.id ? null : prev))}
                onClick={() => onEquipOwned(slot, item)}
              />
            );
          })}
        </div>
      ) : null}

      {/* ZONE 3A: Upper-Right Shoe Cubby (`y = 64.7%..73.6%`) — Angled Compact Pairs; Hover reveals clear pair */}
      {upperCubbyShoes.length > 0 ? (
        <div
          className="absolute"
          style={{
            left: '82.7%',
            top: '64.7%',
            width: '12.2%',
            height: '8.9%',
          }}
        >
          {upperCubbyShoes.map((item, idx) => {
            const isWorn = equipped.shoes === item.id;
            const isHovered = hoveredId === item.id;
            const loc = getLocalizedItem(item, lang);
            const count = upperCubbyShoes.length;
            const cxPct = count <= 1 ? 34 : 18 + (idx / Math.max(1, count - 1)) * 64;
            return (
              <ShelfPieceButton
                key={item.id}
                item={item}
                isHovered={isHovered}
                isWorn={isWorn}
                zIndex={isHovered ? 48 : 15 + idx}
                style={{
                  position: 'absolute',
                  left: `${cxPct}%`,
                  bottom: '3%',
                  width: isHovered ? '64%' : '36%',
                  height: isHovered ? '122%' : '74%',
                  transform: 'translateX(-50%)',
                }}
                restTransformClass="-skew-x-10 scale-90"
                title={tipFor(item)}
                alt={loc.name}
                onHover={() => setHoveredId(item.id)}
                onLeave={() => setHoveredId((prev) => (prev === item.id ? null : prev))}
                onClick={() => onEquipOwned('shoes', item)}
              />
            );
          })}
        </div>
      ) : null}

      {/* ZONE 3B: Lower-Right Shoe Cubby (`y = 75.7%..85.9%`) — Second Tier of Owned Shoes */}
      {lowerCubbyShoes.length > 0 ? (
        <div
          className="absolute"
          style={{
            left: '82.7%',
            top: '75.7%',
            width: '12.2%',
            height: '10.1%',
          }}
        >
          {lowerCubbyShoes.map((item, idx) => {
            const isWorn = equipped.shoes === item.id;
            const isHovered = hoveredId === item.id;
            const loc = getLocalizedItem(item, lang);
            const count = lowerCubbyShoes.length;
            const cxPct = count <= 1 ? 34 : 18 + (idx / Math.max(1, count - 1)) * 64;
            return (
              <ShelfPieceButton
                key={item.id}
                item={item}
                isHovered={isHovered}
                isWorn={isWorn}
                zIndex={isHovered ? 48 : 15 + idx}
                style={{
                  position: 'absolute',
                  left: `${cxPct}%`,
                  bottom: '3%',
                  width: isHovered ? '64%' : '36%',
                  height: isHovered ? '118%' : '72%',
                  transform: 'translateX(-50%)',
                }}
                restTransformClass="-skew-x-10 scale-90"
                title={tipFor(item)}
                alt={loc.name}
                onHover={() => setHoveredId(item.id)}
                onLeave={() => setHoveredId((prev) => (prev === item.id ? null : prev))}
                onClick={() => onEquipOwned('shoes', item)}
              />
            );
          })}
        </div>
      ) : null}
    </div>
  );
};
