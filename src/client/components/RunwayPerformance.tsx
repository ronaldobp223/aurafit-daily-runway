import { useEffect, useEffectEvent, useState } from 'react';
import type {
  AuraBuff,
  CharacterGender,
  EquippedOutfit,
} from '../../shared/types';
import { useLanguage } from '../utils/language';
import type { AvatarMotionMode } from '../utils/avatarMotion';
import { RUNWAY_ACTS } from '../utils/runwayActs';
import { Avatar2D } from './Avatar2D';

type RunwayPerformanceProps = {
  equipped: EquippedOutfit;
  gender: CharacterGender;
  buffs?: AuraBuff[];
  previewMotion?: AvatarMotionMode | undefined;
  onFinish?: () => void;
};

export const RunwayPerformance = ({
  equipped,
  gender,
  buffs = [],
  previewMotion,
  onFinish,
}: RunwayPerformanceProps) => {
  const { t } = useLanguage();
  const [start] = useState(() => performance.now());
  const [actIndex, setActIndex] = useState(0);
  const done = actIndex === RUNWAY_ACTS.length;
  const act = RUNWAY_ACTS[actIndex] ?? RUNWAY_ACTS.at(-1)!;
  const finish = useEffectEvent(() => onFinish?.());

  useEffect(() => {
    if (previewMotion) return;
    if (done) {
      finish();
      return;
    }
    const end = RUNWAY_ACTS.slice(0, actIndex + 1).reduce(
      (sum, item) => sum + item.ms,
      start
    );
    const timer = window.setTimeout(
      () => setActIndex(actIndex + 1),
      Math.max(0, end - performance.now())
    );
    return () => window.clearTimeout(timer);
  }, [actIndex, done, previewMotion, start]);

  const skip = () => setActIndex(RUNWAY_ACTS.length);
  const motion = previewMotion ?? act.motion;
  const label =
    RUNWAY_ACTS.find((item) => item.motion === motion)?.label ?? motion;

  return (
    <>
      <div className="runway-model absolute left-1/2 -translate-x-1/2 z-20 pointer-events-none">
        <div
          className={
            motion === 'catwalk_strut' && !previewMotion
              ? 'runway-entrance'
              : ''
          }
        >
          <Avatar2D
            equipped={equipped}
            gender={gender}
            buffs={buffs}
            mode={motion}
            size="lg"
            floorReflection
          />
        </div>
      </div>
      {!done ? (
        <div className="absolute inset-x-2.5 bottom-2.5 z-30 flex flex-wrap items-end justify-between gap-2">
          <div className="runway-caption">
            <span aria-live="polite">{t(label)}</span>
            {!previewMotion ? (
              <div className="runway-progress" aria-hidden="true">
                {RUNWAY_ACTS.map((item, index) => (
                  <span
                    key={item.motion}
                    className={index < actIndex ? 'is-complete' : ''}
                  >
                    {index === actIndex ? (
                      <i style={{ animationDuration: `${act.ms}ms` }} />
                    ) : null}
                  </span>
                ))}
              </div>
            ) : null}
          </div>
          {!previewMotion ? (
            <button type="button" className="runway-caption" onClick={skip}>
              {t('Skip performance')} →
            </button>
          ) : null}
        </div>
      ) : null}
    </>
  );
};
