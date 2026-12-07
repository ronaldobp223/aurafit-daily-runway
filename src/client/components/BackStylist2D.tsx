import type { CharacterGender, EquippedOutfit } from '../../shared/types';
import { AvatarSprite } from './AvatarSprite';

type BackStylist2DProps = {
  equipped: EquippedOutfit;
  gender: CharacterGender;
  className?: string;
};

export const BackStylist2D = ({
  equipped,
  gender,
  className = '',
}: BackStylist2DProps) => (
  <div
    className={`relative aspect-[4/5] pointer-events-none select-none ${className}`}
  >
    <AvatarSprite equipped={equipped} gender={gender} mode="mirror" rear />
  </div>
);
