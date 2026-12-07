import type { CharacterGender, EquippedOutfit } from '../../shared/types';
import { OptionalImg } from './OptionalImg';

type BackStylist2DProps = {
  equipped: EquippedOutfit;
  gender: CharacterGender;
  className?: string;
};

const REAR_VISIBLE_ACCESSORIES = new Set<string>([
  'acc_daily_tote',
  'acc_y2k_wings',
  'acc_elegant_clutch',
  'acc_meme_boba_banana',
]);

/**
 * Renders a 100% genuine 16-bit pixel-art REAR VIEW (640x800, 4:5) of the dressed
 * stylist standing in front of the boutique mirror using dedicated rear-view garment
 * sprites (`/assets/items_back/<slot>/<id>.png`) locked onto `stylist_back_base.png`.
 * Front-face eyewear (`shades`, `glasses`, `visor`) is naturally occluded by the head
 * from behind while remaining visible inside the mirror reflection (`Avatar2D`).
 */
export const BackStylist2D = ({ equipped, gender, className = '' }: BackStylist2DProps) => {
  const layerClass =
    'absolute inset-0 w-full h-full object-contain pixelated pointer-events-none select-none';
  const showRearAccessory = REAR_VISIBLE_ACCESSORIES.has(equipped.accessory);

  return (
    <div
      data-gender={gender}
      className={`relative aspect-[4/5] pointer-events-none select-none ${className}`}
    >
      {/* Layer 0: Authentic Rear-View Character Base Body */}
      <OptionalImg
        src="/assets/character/stylist_back_base.png"
        alt="Stylist Back Base"
        className={layerClass}
        fallback={null}
      />

      {/* Layer 1: Shoes */}
      {equipped.shoes ? (
        <OptionalImg
          key={`back-shoes-${equipped.shoes}`}
          src={`/assets/items/shoes/${equipped.shoes}.png`}
          alt=""
          className={layerClass}
          fallback={null}
        />
      ) : null}

      {/* Layer 2: Genuine Rear-View Bottoms */}
      {equipped.bottom ? (
        <OptionalImg
          key={`back-bot-${equipped.bottom}`}
          src={`/assets/items_back/bottom/${equipped.bottom}.png`}
          alt=""
          className={layerClass}
          fallback={null}
        />
      ) : null}

      {/* Layer 3: Genuine Rear-View Tops / Jackets */}
      {equipped.top ? (
        <OptionalImg
          key={`back-top-${equipped.top}`}
          src={`/assets/items_back/top/${equipped.top}.png`}
          alt=""
          className={layerClass}
          fallback={null}
        />
      ) : null}

      {/* Layer 4: Genuine Rear-View Hair & Hats */}
      {equipped.head ? (
        <OptionalImg
          key={`back-head-${equipped.head}`}
          src={`/assets/items_back/head/${equipped.head}.png`}
          alt=""
          className={layerClass}
          fallback={null}
        />
      ) : null}

      {/* Layer 5: Genuine Rear-View Wings & Handheld Accessories */}
      {showRearAccessory ? (
        <OptionalImg
          key={`back-acc-${equipped.accessory}`}
          src={`/assets/items_back/accessory/${equipped.accessory}.png`}
          alt=""
          className={layerClass}
          fallback={null}
        />
      ) : null}
    </div>
  );
};
