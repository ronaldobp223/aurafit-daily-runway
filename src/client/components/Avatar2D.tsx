import { getFashionItem } from '../../shared/fashionCatalog';
import type { AuraBuff, CharacterGender, EquippedOutfit, FashionItem } from '../../shared/types';
import { OptionalImg } from './OptionalImg';

export type AvatarMotionMode =
  | 'idle'
  | 'mirror'
  | 'walk'
  | 'catwalk_strut'
  | 'catwalk_pose'
  | 'runway';

type Avatar2DProps = {
  equipped: EquippedOutfit;
  gender?: CharacterGender;
  buffs?: AuraBuff[];
  mode?: AvatarMotionMode;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'fill';
  empowerBurst?: boolean;
  floorReflection?: boolean;
};

const renderFallbackLayer = (item: FashionItem | undefined) => {
  if (!item) return null;
  const { primary, secondary, accent } = item.palette;

  switch (item.slot) {
    case 'shoes':
      return (
        <svg viewBox="0 0 200 250" className="absolute inset-0 w-full h-full pointer-events-none">
          <g stroke="#18181b" strokeWidth="3.2" strokeLinejoin="round">
            <rect x="65" y="212" width="26" height="18" rx="7" fill={primary} />
            <rect x="109" y="212" width="26" height="18" rx="7" fill={primary} />
            <path d="M65 224 h26 M109 224 h26" stroke={accent} strokeWidth="2.5" />
          </g>
        </svg>
      );
    case 'bottom':
      return (
        <svg viewBox="0 0 200 250" className="absolute inset-0 w-full h-full pointer-events-none">
          <g stroke="#18181b" strokeWidth="3.2" strokeLinejoin="round">
            <rect x="70" y="152" width="28" height="58" rx="4" fill={primary} />
            <rect x="102" y="152" width="28" height="58" rx="4" fill={primary} />
            <rect x="70" y="148" width="60" height="12" rx="3" fill={secondary} />
          </g>
        </svg>
      );
    case 'top':
      return (
        <svg viewBox="0 0 200 250" className="absolute inset-0 w-full h-full pointer-events-none">
          <g stroke="#18181b" strokeWidth="3.2" strokeLinejoin="round">
            <path d="M66 102 L48 136 L62 144 L72 120 L72 156 L128 156 L128 120 L138 144 L152 136 L134 102 Z" fill={primary} />
            <circle cx="100" cy="126" r="8" fill={accent} />
          </g>
        </svg>
      );
    case 'head':
      return (
        <svg viewBox="0 0 200 250" className="absolute inset-0 w-full h-full pointer-events-none">
          <g stroke="#18181b" strokeWidth="3.2" strokeLinejoin="round">
            <path d="M66 64 Q100 26 134 64 Q130 44 100 44 Q70 44 66 64 Z" fill={primary} />
          </g>
        </svg>
      );
    case 'accessory':
      return (
        <svg viewBox="0 0 200 250" className="absolute inset-0 w-full h-full pointer-events-none">
          <g stroke="#18181b" strokeWidth="3" strokeLinejoin="round">
            <rect x="132" y="138" width="20" height="22" rx="4" fill={primary} />
          </g>
        </svg>
      );
  }
};

/**
 * Renders the 6-layer articulated Paper-Doll body.
 * Splits Head, Torso/Arms, Left Leg+Shoe, and Right Leg+Shoe into synchronized
 * anatomical sub-containers so ANY combination of all 45 pixel items walks, sways,
 * and poses gracefully like a live runway model without sprite tearing.
 */
const ArticulatedRig = ({
  baseAssetSrc,
  gender,
  head,
  top,
  bottom,
  shoes,
  accessory,
  isBackAccessory,
  mode,
  hasClothesGlow,
  auraColor,
}: {
  baseAssetSrc: string;
  gender: CharacterGender;
  head: FashionItem | undefined;
  top: FashionItem | undefined;
  bottom: FashionItem | undefined;
  shoes: FashionItem | undefined;
  accessory: FashionItem | undefined;
  isBackAccessory: boolean;
  mode: AvatarMotionMode;
  hasClothesGlow: boolean;
  auraColor: string | undefined;
}) => {
  const isWalking = mode === 'walk' || mode === 'catwalk_strut';
  const isPosing = mode === 'catwalk_pose' || mode === 'runway';
  const isMirror = mode === 'mirror' || mode === 'idle';

  const leftLegAnim = isWalking
    ? 'animate-leg-left'
    : isPosing
      ? 'animate-pose-leg'
      : '';
  const rightLegAnim = isWalking ? 'animate-leg-right' : '';
  const hipAnim = isWalking ? 'animate-hip-swagger' : '';
  const torsoAnim = isWalking
    ? 'animate-torso-strut'
    : isPosing
      ? 'animate-pose-torso'
      : isMirror
        ? 'animate-mirror-breathe'
        : '';
  const headAnim = isWalking
    ? 'animate-head-poise'
    : isPosing
      ? 'animate-pose-head'
      : isMirror
        ? 'animate-mirror-head'
        : '';

  const baseFallback = (
    <svg viewBox="0 0 200 250" className="absolute inset-0 w-full h-full">
      <g stroke="#18181b" strokeWidth="3.2" strokeLinejoin="round">
        <rect x="92" y="92" width="16" height="14" fill="#fde2c4" />
        <rect x="46" y="108" width="16" height="46" rx="8" fill="#fde2c4" />
        <rect x="138" y="108" width="16" height="46" rx="8" fill="#fde2c4" />
        <rect x="75" y="170" width="18" height="48" rx="6" fill="#fde2c4" />
        <rect x="107" y="170" width="18" height="48" rx="6" fill="#fde2c4" />
        <rect x="70" y="102" width="60" height="58" rx="14" fill="#fde2c4" />
        <circle cx="100" cy="68" r="30" fill="#fde2c4" />
      </g>
    </svg>
  );

  // Colored rim-glow directly wrapping the clothes when Aura buffs are earned
  const clothesGlowStyle =
    hasClothesGlow && auraColor
      ? { filter: `drop-shadow(0 0 5px ${auraColor}) drop-shadow(0 0 2px #ffffffaa)` }
      : undefined;

  return (
    <div className="relative w-full h-full avatar-3d-pop" style={clothesGlowStyle}>
      {/* Back Layer (-1): Fairy Wings with secondary follow-through */}
      {accessory && isBackAccessory ? (
        <div
          className={`absolute inset-0 ${torsoAnim}`}
          style={{ transformOrigin: '50% 52%', animationDelay: '90ms' }}
        >
          <OptionalImg
            src={accessory.assetPath}
            alt={accessory.name}
            className="absolute inset-0 w-full h-full object-contain pointer-events-none select-none pixelated"
            fallback={renderFallbackLayer(accessory)}
          />
        </div>
      ) : null}

      {/* LOWER BODY GROUP: Alternating Left/Right Striding Legs & Shoes + Hip Sway */}
      <div className={`absolute inset-0 ${hipAnim}`} style={{ transformOrigin: '50% 58%' }}>
        {/* Left Leg + Left Bottom + Left Shoe */}
        <div
          className={`absolute inset-0 ${leftLegAnim}`}
          style={{
            clipPath: 'polygon(0% 55%, 50.2% 55%, 50.2% 100%, 0% 100%)',
            transformOrigin: '40% 58%',
          }}
        >
          <OptionalImg
            src={baseAssetSrc}
            alt="Left Leg"
            className="absolute inset-0 w-full h-full object-contain pointer-events-none select-none pixelated"
            fallback={baseFallback}
          />
          {shoes ? (
            <OptionalImg
              src={shoes.assetPath}
              alt={shoes.name}
              className="absolute inset-0 w-full h-full object-contain pointer-events-none select-none pixelated"
              fallback={renderFallbackLayer(shoes)}
            />
          ) : null}
          {bottom ? (
            <OptionalImg
              src={bottom.assetPath}
              alt={bottom.name}
              className="absolute inset-0 w-full h-full object-contain pointer-events-none select-none pixelated"
              fallback={renderFallbackLayer(bottom)}
            />
          ) : null}
        </div>

        {/* Right Leg + Right Bottom + Right Shoe */}
        <div
          className={`absolute inset-0 ${rightLegAnim}`}
          style={{
            clipPath: 'polygon(49.8% 55%, 100% 55%, 100% 100%, 49.8% 100%)',
            transformOrigin: '60% 58%',
          }}
        >
          <OptionalImg
            src={baseAssetSrc}
            alt="Right Leg"
            className="absolute inset-0 w-full h-full object-contain pointer-events-none select-none pixelated"
            fallback={baseFallback}
          />
          {shoes ? (
            <OptionalImg
              src={shoes.assetPath}
              alt={shoes.name}
              className="absolute inset-0 w-full h-full object-contain pointer-events-none select-none pixelated"
              fallback={renderFallbackLayer(shoes)}
            />
          ) : null}
          {bottom ? (
            <OptionalImg
              src={bottom.assetPath}
              alt={bottom.name}
              className="absolute inset-0 w-full h-full object-contain pointer-events-none select-none pixelated"
              fallback={renderFallbackLayer(bottom)}
            />
          ) : null}
        </div>
      </div>

      {/* UPPER TORSO, HEAD SKIN & GARMENTS: Base skin renders BEFORE Top so collars never clip! */}
      <div className={`absolute inset-0 ${torsoAnim}`} style={{ transformOrigin: '50% 60%' }}>
        <div
          className="absolute inset-0"
          style={{ clipPath: 'polygon(0% 31%, 100% 31%, 100% 60%, 0% 60%)' }}
        >
          <OptionalImg
            src={baseAssetSrc}
            alt={gender === 'male' ? 'Male Torso' : 'Female Torso'}
            className="absolute inset-0 w-full h-full object-contain pointer-events-none select-none pixelated"
            fallback={baseFallback}
          />
        </div>
        {/* Head Skin & Face (0..32.5% stays strictly above shirt/hoodie collars!) */}
        <div
          className={`absolute inset-0 ${headAnim}`}
          style={{
            clipPath: 'polygon(0% 0%, 100% 0%, 100% 32.5%, 0% 32.5%)',
            transformOrigin: '50% 32%',
          }}
        >
          <OptionalImg
            src={baseAssetSrc}
            alt="Head"
            className="absolute inset-0 w-full h-full object-contain pointer-events-none select-none pixelated"
            fallback={baseFallback}
          />
        </div>
        {/* Waistband bridge so skirts/high-waisted pants never gap during contrapposto */}
        {bottom ? (
          <div
            className="absolute inset-0"
            style={{ clipPath: 'polygon(0% 48%, 100% 48%, 100% 60%, 0% 60%)' }}
          >
            <OptionalImg
              src={bottom.assetPath}
              alt={bottom.name}
              className="absolute inset-0 w-full h-full object-contain pointer-events-none select-none pixelated"
              fallback={renderFallbackLayer(bottom)}
            />
          </div>
        ) : null}
        {top ? (
          <OptionalImg
            src={top.assetPath}
            alt={top.name}
            className="absolute inset-0 w-full h-full object-contain pointer-events-none select-none pixelated"
            fallback={renderFallbackLayer(top)}
          />
        ) : null}
      </div>

      {/* HAIR & HAT GROUP: Sits cleanly over head & collar with poised attitude */}
      <div className={`absolute inset-0 ${headAnim}`} style={{ transformOrigin: '50% 34%' }}>
        {head ? (
          <OptionalImg
            src={head.assetPath}
            alt={head.name}
            className="absolute inset-0 w-full h-full object-contain pointer-events-none select-none pixelated"
            fallback={renderFallbackLayer(head)}
          />
        ) : null}
      </div>

      {/* FRONT ACCESSORY GROUP: Follows Eyewear (Head) or Handheld (Torso inertia) */}
      {accessory && !isBackAccessory ? (
        <div
          className={`absolute inset-0 ${
            accessory.id.includes('shades') ||
            accessory.id.includes('glasses') ||
            accessory.id.includes('visor')
              ? headAnim
              : torsoAnim
          }`}
          style={{
            transformOrigin:
              accessory.id.includes('shades') ||
              accessory.id.includes('glasses') ||
              accessory.id.includes('visor')
                ? '50% 36%'
                : '50% 58%',
            animationDelay:
              accessory.id.includes('shades') ||
              accessory.id.includes('glasses') ||
              accessory.id.includes('visor')
                ? '0ms'
                : '65ms',
          }}
        >
          <OptionalImg
            src={accessory.assetPath}
            alt={accessory.name}
            className="absolute inset-0 w-full h-full object-contain pointer-events-none select-none pixelated"
            fallback={renderFallbackLayer(accessory)}
          />
        </div>
      ) : null}
    </div>
  );
};

export const Avatar2D = ({
  equipped,
  gender = 'female',
  buffs = [],
  mode = 'idle',
  size = 'lg',
  empowerBurst = false,
  floorReflection = false,
}: Avatar2DProps) => {
  const head = getFashionItem(equipped.head);
  const top = getFashionItem(equipped.top);
  const bottom = getFashionItem(equipped.bottom);
  const shoes = getFashionItem(equipped.shoes);
  const accessory = getFashionItem(equipped.accessory);
  const baseAssetSrc =
    gender === 'male' ? '/assets/character/base_male.png' : '/assets/character/base_female.png';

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

  const isBackAccessory = accessory?.id === 'acc_y2k_wings';
  const primaryAuraColor = buffs[buffs.length - 1]?.vfxColor;
  const hasClothesGlow = buffs.length > 0 || empowerBurst;

  return (
    <div
      className={`relative ${sizeClass} flex items-center justify-center select-none ${
        empowerBurst ? 'animate-empower-pop' : ''
      }`}
    >
      {/* Real-Time Glossy Floor Reflection (Catwalk / Mirror Stage) */}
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
          <ArticulatedRig
            baseAssetSrc={baseAssetSrc}
            gender={gender}
            head={head}
            top={top}
            bottom={bottom}
            shoes={shoes}
            accessory={accessory}
            isBackAccessory={isBackAccessory}
            mode={mode}
            hasClothesGlow={false}
            auraColor={undefined}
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

      {/* Stepped Volumetric Backlight Aura */}
      {primaryAuraColor ? (
        <div
          className="pointer-events-none absolute inset-x-2 bottom-2 top-4 rounded-full animate-aura-pulse"
          style={{
            background: `radial-gradient(circle, ${primaryAuraColor}48 0%, transparent 68%)`,
          }}
        />
      ) : null}

      {/* Direct Garment Empowerment Ring Rising Across Clothes when Buffed */}
      {buffs.length > 0 || empowerBurst ? (
        <div
          className="pointer-events-none absolute left-1/2 w-[56%] h-3 rounded-full border-2 z-20 animate-aura-ring"
          style={{
            borderColor: primaryAuraColor ?? '#facc15',
            boxShadow: `0 0 8px ${primaryAuraColor ?? '#facc15'}`,
          }}
        />
      ) : null}

      {/* Holographic Cyber Scanline VFX when 'genius' buff is active */}
      {buffs.some((b) => b.id === 'genius') ? (
        <div
          className="pointer-events-none absolute left-[18%] right-[18%] h-1 z-20 animate-pixel-scanline bg-cyan-300 border border-[#18181b] shadow-[0_0_8px_#22d3ee]"
          style={{ opacity: 0.82 }}
        />
      ) : null}

      {/* Paparazzi Strobe Flashes when 'spotlight' buff is active */}
      {buffs.some((b) => b.id === 'spotlight') ? (
        <div className="pointer-events-none absolute inset-0 z-20">
          <span className="absolute top-[12%] right-[10%] w-4 h-4 bg-white border-2 border-[#18181b] shadow-[2px_2px_0_#facc15] rotate-45 animate-pixel-flash" />
          <span
            className="absolute bottom-[28%] left-[8%] w-3 h-3 bg-amber-200 border-2 border-[#18181b] rotate-45 animate-pixel-flash"
            style={{ animationDelay: '700ms' }}
          />
        </div>
      ) : null}

      {/* Per-Buff Crisp Pixel Emblems Orbiting Clothes */}
      {buffs.length > 0 ? (
        <div className="absolute inset-0 pointer-events-none z-20">
          {buffs.slice(0, 4).map((b, idx) => {
            const shapeClass =
              b.id === 'iconic'
                ? 'w-3.5 h-3.5 rotate-45 animate-pixel-spin'
                : b.id === 'wild'
                  ? 'w-2.5 h-4 -skew-x-12 animate-bounce'
                  : b.id === 'viral'
                    ? 'w-3.5 h-3.5 rounded-t-full animate-pixel-float'
                    : b.id === 'heritage'
                      ? 'w-3 h-3 rotate-45 animate-aura-pulse'
                      : 'w-3 h-3 animate-pixel-float';
            return (
              <span
                key={b.id}
                className={`absolute border-2 border-[#18181b] shadow-[1px_1px_0_#18181b] ${shapeClass}`}
                style={{
                  backgroundColor: b.vfxColor,
                  top: `${16 + idx * 17}%`,
                  left: idx % 2 === 0 ? '4%' : '86%',
                  animationDelay: `${idx * 180}ms`,
                }}
              />
            );
          })}
        </div>
      ) : null}

      {/* Signature Item Animated Pixel FX */}
      <div className="absolute inset-0 pointer-events-none z-20">
        {equipped.head === 'head_odd_propeller' ? (
          <span className="absolute top-[1%] left-1/2 -translate-x-1/2 w-5 h-1.5 bg-amber-300 border border-[#18181b] animate-pixel-spin" />
        ) : null}
        {equipped.head === 'head_meme_nonla' ? (
          <span className="absolute top-[25%] left-[44%] w-2 h-2 bg-cyan-300 border border-[#18181b] animate-pixel-flash" />
        ) : null}
        {equipped.accessory === 'acc_meme_boba_banana' ? (
          <span className="absolute top-[34%] right-[7%] text-[11px] font-pixel font-black text-amber-300 drop-shadow-[1px_1px_0_#18181b] animate-pixel-float">
            ★
          </span>
        ) : null}
        {equipped.accessory === 'acc_elegant_clutch' ||
        equipped.accessory === 'acc_y2k_wings' ||
        equipped.head === 'head_odd_mushroom' ? (
          <span className="absolute top-[18%] right-[14%] w-2.5 h-2.5 bg-yellow-200 border border-[#18181b] rotate-45 animate-pixel-flash" />
        ) : null}
      </div>

      {/* Articulated 6-Layer Paper-Doll Stack */}
      <ArticulatedRig
        baseAssetSrc={baseAssetSrc}
        gender={gender}
        head={head}
        top={top}
        bottom={bottom}
        shoes={shoes}
        accessory={accessory}
        isBackAccessory={isBackAccessory}
        mode={mode}
        hasClothesGlow={hasClothesGlow}
        auraColor={primaryAuraColor}
      />
    </div>
  );
};
