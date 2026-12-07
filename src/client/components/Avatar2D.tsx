import { useRef } from 'react';
import { getFashionItem } from '../../shared/fashionCatalog';
import { ELEMENT_META, TOPIC_ELEMENT_MAP, resolveGarmentElement } from '../../shared/gameEngine';
import type {
  AuraBuff,
  CharacterGender,
  EquippedOutfit,
  FashionItem,
  GarmentElement,
  ItemSlot,
  OutfitSlotElements,
  OutfitUpgradeLevels,
} from '../../shared/types';
import { OptionalImg } from './OptionalImg';
import { PixelCharacterCanvas } from './PixelCharacterCanvas';
import type { CharacterViewAngle, PixelMotionMode } from './PixelCharacterCanvas';
import { PixelDualPlaneSwarm } from './PixelSwarmVfx';

export type AvatarMotionMode = PixelMotionMode;

type Avatar2DProps = {
  equipped: EquippedOutfit;
  gender?: CharacterGender;
  buffs?: AuraBuff[];
  mode?: AvatarMotionMode;
  viewAngle?: CharacterViewAngle | undefined;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'fill';
  empowerBurst?: boolean;
  floorReflection?: boolean;
  slotLevels?: Partial<OutfitUpgradeLevels> | undefined;
  slotElements?: OutfitSlotElements | undefined;
  upgradeBurstSlot?: ItemSlot | null | undefined;
  burstTick?: number | undefined;
};

const SLOT_ELEMENT_MASK: Record<ItemSlot, string> = {
  head: 'linear-gradient(to bottom, #000 0%, #000 32%, transparent 44%)',
  top: 'linear-gradient(to bottom, transparent 18%, #000 28%, #000 58%, transparent 68%)',
  bottom: 'linear-gradient(to bottom, transparent 46%, #000 55%, #000 82%, transparent 90%)',
  shoes: 'linear-gradient(to bottom, transparent 68%, #000 77%, #000 100%)',
  accessory: 'linear-gradient(to bottom, transparent 16%, #000 28%, #000 72%, transparent 85%)',
};

const renderSlotElementShroud = (
  slot: ItemSlot,
  lv: number,
  elem: GarmentElement | undefined
) => {
  if (lv < 2 || !elem) return null;
  const meta = ELEMENT_META[elem];
  const mask = SLOT_ELEMENT_MASK[slot];
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 z-25 ${
        lv >= 3 ? 'opacity-72 animate-pixel-float' : 'opacity-56'
      }`}
      style={{
        maskImage: mask,
        WebkitMaskImage: mask,
        filter: lv >= 3 ? `drop-shadow(0 0 4px ${meta.glowColor})` : undefined,
      }}
    >
      <OptionalImg
        src={meta.bodyAsset}
        alt=""
        className="w-full h-full object-contain pixelated"
        fallback={null}
      />
    </div>
  );
};

export const Avatar2D = ({
  equipped,
  gender = 'female',
  buffs = [],
  mode = 'idle',
  viewAngle,
  size = 'lg',
  empowerBurst = false,
  floorReflection = false,
  slotLevels,
  slotElements,
  upgradeBurstSlot = null,
  burstTick = 0,
}: Avatar2DProps) => {
  const backSwarmRef = useRef<HTMLCanvasElement | null>(null);
  const frontSwarmRef = useRef<HTMLCanvasElement | null>(null);

  const head = getFashionItem(equipped.head);
  const top = getFashionItem(equipped.top);
  const bottom = getFashionItem(equipped.bottom);
  const shoes = getFashionItem(equipped.shoes);
  const accessory = getFashionItem(equipped.accessory);

  const sizeClass =
    size === 'fill'
      ? 'w-full h-full'
      : size === 'sm'
        ? 'w-24 h-30'
        : size === 'md'
          ? 'w-36 h-44'
          : size === 'xl'
            ? 'w-56 h-70 sm:w-64 sm:h-80'
            : 'w-48 h-60 sm:w-52 sm:h-64';

  const primaryAuraColor = buffs[buffs.length - 1]?.vfxColor;
  const maxUpgradeLevel = slotLevels
    ? Math.max(1, ...Object.values(slotLevels).map((v) => v ?? 1))
    : 1;
  const hasClothesGlow = buffs.length > 0 || empowerBurst || maxUpgradeLevel >= 2;
  const auraGlowColor =
    primaryAuraColor ??
    (maxUpgradeLevel >= 3 ? '#f0c040' : maxUpgradeLevel === 2 ? '#009dff' : undefined);

  const headLv = slotLevels?.head ?? 1;
  const topLv = slotLevels?.top ?? 1;
  const botLv = slotLevels?.bottom ?? 1;
  const shoesLv = slotLevels?.shoes ?? 1;
  const accLv = slotLevels?.accessory ?? 1;

  const headElem =
    headLv >= 2 ? (slotElements?.head ?? (head ? resolveGarmentElement(head) : undefined)) : undefined;
  const topElem =
    topLv >= 2 ? (slotElements?.top ?? (top ? resolveGarmentElement(top) : undefined)) : undefined;
  const botElem =
    botLv >= 2
      ? (slotElements?.bottom ?? (bottom ? resolveGarmentElement(bottom) : undefined))
      : undefined;
  const shoesElem =
    shoesLv >= 2
      ? (slotElements?.shoes ?? (shoes ? resolveGarmentElement(shoes) : undefined))
      : undefined;
  const accElem =
    accLv >= 2
      ? (slotElements?.accessory ?? (accessory ? resolveGarmentElement(accessory) : undefined))
      : undefined;

  const activeSwarmElements: GarmentElement[] = [];
  if (slotLevels) {
    const slotPairs: Array<[ItemSlot, FashionItem | undefined]> = [
      ['head', head],
      ['top', top],
      ['bottom', bottom],
      ['shoes', shoes],
      ['accessory', accessory],
    ];
    for (const [sl, itm] of slotPairs) {
      if ((slotLevels[sl] ?? 1) >= 2) {
        const el = slotElements?.[sl] ?? (itm ? resolveGarmentElement(itm) : undefined);
        if (el && !activeSwarmElements.includes(el)) {
          activeSwarmElements.push(el);
        }
      }
    }
  }
  for (const b of buffs) {
    const bElem = TOPIC_ELEMENT_MAP[b.topic];
    if (bElem && !activeSwarmElements.includes(bElem)) {
      activeSwarmElements.push(bElem);
    }
  }

  const swarmIntensity =
    maxUpgradeLevel >= 3 || buffs.length >= 2
      ? 3
      : maxUpgradeLevel >= 2 || buffs.length >= 1
        ? 2
        : empowerBurst || mode === 'catwalk_pose'
          ? 1
          : 0;
  const burstTopPercent =
    upgradeBurstSlot === 'head'
      ? '4%'
      : upgradeBurstSlot === 'top'
        ? '28%'
        : upgradeBurstSlot === 'bottom'
          ? '52%'
          : upgradeBurstSlot === 'shoes'
            ? '72%'
            : '36%';

  const characterFilterStyle =
    hasClothesGlow && auraGlowColor
      ? { filter: `drop-shadow(0 0 5px ${auraGlowColor}) drop-shadow(0 0 2px #ffffffaa)` }
      : undefined;

  return (
    <div
      className={`relative ${sizeClass} flex items-center justify-center select-none ${
        empowerBurst ? 'animate-empower-pop' : ''
      }`}
    >
      <PixelDualPlaneSwarm
        backCanvasRef={backSwarmRef}
        frontCanvasRef={frontSwarmRef}
        activeElements={activeSwarmElements}
        ambientColors={buffs.map((b) => b.vfxColor)}
        intensity={swarmIntensity}
        burstKey={burstTick + (upgradeBurstSlot ? 1000 : 0)}
        width={196}
        height={200}
      />

      {/* Real-Time Glossy Floor Reflection (Catwalk Stage) */}
      {floorReflection ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-0 right-0 top-[88%] h-[42%] opacity-28 blur-[0.6px] overflow-hidden"
          style={{
            transform: 'scaleY(-0.42)',
            transformOrigin: 'top center',
            maskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.85), transparent 85%)',
            WebkitMaskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.85), transparent 85%)',
          }}
        >
          <PixelCharacterCanvas
            equipped={equipped}
            gender={gender}
            mode={mode}
            viewAngle={viewAngle}
            empowerBurst={false}
          />
        </div>
      ) : null}

      {/* Volumetric Ground Ambient Occlusion + Rim Floor Ring */}
      <div className="pointer-events-none absolute bottom-0.5 left-1/2 -translate-x-1/2 w-[62%] h-3 bg-[#090d16]/45 rounded-full blur-[1px]" />
      {primaryAuraColor ? (
        <div
          className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 w-[68%] h-3.5 rounded-full border-2 animate-aura-pulse"
          style={{
            borderColor: primaryAuraColor,
            boxShadow: `0 0 10px ${primaryAuraColor}`,
          }}
        />
      ) : null}

      {primaryAuraColor ? (
        <div
          className="pointer-events-none absolute inset-x-2 bottom-2 top-4 rounded-full animate-aura-pulse"
          style={{
            background: `radial-gradient(circle, ${primaryAuraColor}48 0%, transparent 68%)`,
          }}
        />
      ) : null}

      {buffs.length > 0 || empowerBurst ? (
        <div
          className="pointer-events-none absolute left-1/2 w-[56%] h-3 rounded-full border-2 z-20 animate-aura-ring"
          style={{
            borderColor: primaryAuraColor ?? '#facc15',
            boxShadow: `0 0 8px ${primaryAuraColor ?? '#facc15'}`,
          }}
        />
      ) : null}

      {buffs.some((b) => b.id === 'genius') ? (
        <div
          className="pointer-events-none absolute left-[18%] right-[18%] h-1 z-20 animate-pixel-scanline bg-cyan-300 border border-[#18181b] shadow-[0_0_8px_#22d3ee]"
          style={{ opacity: 0.82 }}
        />
      ) : null}

      {buffs.some((b) => b.id === 'spotlight') ? (
        <div className="pointer-events-none absolute inset-0 z-20">
          <span className="absolute top-[12%] right-[10%] w-4 h-4 bg-white border-2 border-[#18181b] shadow-[2px_2px_0_#facc15] rotate-45 animate-pixel-flash" />
          <span
            className="absolute bottom-[28%] left-[8%] w-3 h-3 bg-amber-200 border-2 border-[#18181b] rotate-45 animate-pixel-flash"
            style={{ animationDelay: '700ms' }}
          />
        </div>
      ) : null}

      {/* Signature Item Animated Pixel FX (Propeller & Boba are now rendered natively in 160x200 PixelCharacterCanvas!) */}
      <div className="absolute inset-0 pointer-events-none z-20">
        {equipped.head === 'head_meme_nonla' ? (
          <span className="absolute top-[25%] left-[44%] w-2 h-2 bg-cyan-300 border border-[#18181b] animate-pixel-flash" />
        ) : null}
        {equipped.accessory === 'acc_elegant_clutch' ||
        equipped.accessory === 'acc_y2k_wings' ||
        equipped.head === 'head_odd_mushroom' ? (
          <span className="absolute top-[18%] right-[14%] w-2.5 h-2.5 bg-yellow-200 border border-[#18181b] rotate-45 animate-pixel-flash" />
        ) : null}
      </div>

      {/* 3D Orbiting Pixel Swarm — BACK PLANE (z < 0) */}
      <canvas
        ref={backSwarmRef}
        width={196}
        height={200}
        aria-hidden="true"
        className="pointer-events-none absolute -inset-x-[34%] -inset-y-[12%] w-[168%] h-[124%] z-10 pixelated"
      />

      {/* Mythic Royal Crown & Wing-Rune Mantle at Lv.4 MAX */}
      {maxUpgradeLevel >= 4 ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 animate-pixel-float opacity-85"
        >
          <OptionalImg
            src="/assets/vfx/avatar_upgraded_mantle.png"
            alt=""
            className="w-full h-full object-contain pixelated"
            fallback={null}
          />
        </div>
      ) : null}

      {/* TRUE 16-BIT 160x200 MULTI-ANGLE & MULTI-FRAME PIXEL ANIMATION ENGINE */}
      <div className="relative w-full h-full z-15 avatar-3d-pop" style={characterFilterStyle}>
        <PixelCharacterCanvas
          equipped={equipped}
          gender={gender}
          mode={mode}
          viewAngle={viewAngle}
          empowerBurst={empowerBurst}
          slotLevels={slotLevels}
        />
        {renderSlotElementShroud('bottom', botLv, botElem)}
        {renderSlotElementShroud('shoes', shoesLv, shoesElem)}
        {renderSlotElementShroud('top', topLv, topElem)}
        {renderSlotElementShroud('accessory', accLv, accElem)}
        {renderSlotElementShroud('head', headLv, headElem)}
      </div>

      {/* 3D Orbiting Pixel Swarm — FRONT PLANE (z >= 0) */}
      <canvas
        ref={frontSwarmRef}
        width={196}
        height={200}
        aria-hidden="true"
        className="pointer-events-none absolute -inset-x-[34%] -inset-y-[12%] w-[168%] h-[124%] z-30 pixelated"
      />

      {/* Live Anvil Starburst Flash Directly Over the Upgrading Piece of Clothing */}
      {upgradeBurstSlot ? (
        <div
          key={`upg-burst-${upgradeBurstSlot}-${maxUpgradeLevel}`}
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 -translate-x-1/2 w-[72%] aspect-square z-30 animate-upgrade-burst"
          style={{ top: burstTopPercent }}
        >
          <OptionalImg
            src="/assets/vfx/vfx_upgrade_anvil_burst.png"
            alt=""
            className="w-full h-full object-contain pixelated"
            fallback={null}
          />
        </div>
      ) : null}
    </div>
  );
};
