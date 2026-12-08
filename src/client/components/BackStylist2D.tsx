import type { CharacterGender, EquippedOutfit } from '../../shared/types';
import { PixelCharacterCanvas } from './PixelCharacterCanvas';
import type { CharacterViewAngle } from './PixelCharacterCanvas';

type BackStylist2DProps = {
  equipped: EquippedOutfit;
  gender: CharacterGender;
  viewAngle?: CharacterViewAngle | undefined;
  className?: string;
};

/**
 * Renders the foreground character standing in front of the boutique mirror on the
 * exact 160x200 integer-pixel animation grid. Defaults to `viewAngle = 180` (authentic
 * Gemini rear-view garments facing the mirror), and seamlessly rotates across all 6
 * directions (`0`, `45`, `135`, `180`, `225`, `315`) in exact opposite reflection lock
 * whenever the player spins or checks side angles in the mirror!
 */
export const BackStylist2D = ({
  equipped,
  gender,
  viewAngle = 180,
  className = '',
}: BackStylist2DProps) => {
  return (
    <div
      data-gender={gender}
      className={`relative aspect-[4/5] pointer-events-none select-none ${className}`}
    >
      <PixelCharacterCanvas
        equipped={equipped}
        gender={gender}
        mode="mirror"
        viewAngle={viewAngle}
      />
    </div>
  );
};
