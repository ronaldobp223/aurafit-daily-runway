import type {
  AuraBuff,
  CharacterGender,
  EquippedOutfit,
} from '../../shared/types';
import type { AvatarMotionMode } from '../utils/avatarMotion';
import { AvatarSprite } from './AvatarSprite';

type Avatar2DProps = {
  equipped: EquippedOutfit;
  gender?: CharacterGender;
  buffs?: AuraBuff[];
  mode?: AvatarMotionMode;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'fill';
  empowerBurst?: boolean;
  empowerTick?: number;
  floorReflection?: boolean;
};

export const Avatar2D = ({
  equipped,
  gender = 'female',
  buffs = [],
  mode = 'idle',
  size = 'lg',
  empowerBurst = false,
  empowerTick = 0,
  floorReflection = false,
}: Avatar2DProps) => {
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

  return (
    <div
      className={`relative ${sizeClass} flex items-center justify-center select-none`}
    >
      {/* Volumetric Ground Ambient Occlusion + Rim Floor Ring */}
      <div className="pointer-events-none absolute bottom-[3%] left-1/2 -translate-x-1/2 w-[46%] h-[4%] bg-[#090d16]/45 rounded-full blur-[1px]" />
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

      {empowerTick > 0 || empowerBurst ? (
        <span
          key={empowerTick}
          aria-hidden="true"
          className="pointer-events-none absolute z-20 left-[58%] top-[22%] text-amber-200 animate-fit-spark"
        >
          ✦
        </span>
      ) : null}
      <div className="avatar-depth absolute inset-0">
        <AvatarSprite
          equipped={equipped}
          gender={gender}
          mode={mode}
          reflection={floorReflection}
        />
      </div>
    </div>
  );
};
