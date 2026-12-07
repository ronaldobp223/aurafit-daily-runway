import { useState } from 'react';
import {
  FASHION_CATALOG,
  DEFAULT_FEMALE_OUTFIT,
} from '../../shared/fashionCatalog';
import type {
  CharacterGender,
  EquippedOutfit,
  ItemSlot,
} from '../../shared/types';
import type { AvatarMotionMode } from '../utils/avatarMotion';
import { useLanguage } from '../utils/language';
import { RUNWAY_ACTS } from '../utils/runwayActs';
import { RunwayPerformance } from './RunwayPerformance';

const slots: Array<[ItemSlot, string]> = [
  ['head', 'Head'],
  ['top', 'Top'],
  ['bottom', 'Bottom'],
  ['shoes', 'Shoes'],
  ['accessory', 'Acc'],
];

export const DevMode = ({
  equipped,
  gender,
  onClose,
}: {
  equipped: EquippedOutfit;
  gender: CharacterGender;
  onClose: () => void;
}) => {
  const { t } = useLanguage();
  const [outfit, setOutfit] = useState(equipped);
  const [model, setModel] = useState(gender);
  const [motion, setMotion] = useState<AvatarMotionMode | undefined>('mirror');
  const [take, setTake] = useState(0);
  return (
    <section className="max-w-3xl mx-auto space-y-3">
      <div className="pixel-panel bg-[#fffbeb] p-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="font-pixel font-black">{t('Dev Mode')}</h1>
          <p className="text-xs">
            {t('Sandbox · changes stay in this preview')}
          </p>
        </div>
        <button
          type="button"
          className="pixel-btn bg-white px-3 py-1 text-xs font-bold cursor-pointer"
          onClick={onClose}
        >
          {t('Close')}
        </button>
      </div>
      <div className="pixel-panel relative overflow-hidden h-80 bg-[#111329]">
        <img
          className="absolute inset-0 w-full h-full object-cover pixelated"
          src="/assets/backgrounds/runway_catwalk_persp.png"
          alt=""
        />
        <RunwayPerformance
          key={take}
          equipped={outfit}
          gender={model}
          previewMotion={motion}
        />
      </div>
      <div className="pixel-panel bg-[#fffbeb] p-3 space-y-3">
        <div className="grid grid-cols-1 min-[360px]:grid-cols-2 sm:grid-cols-3 gap-2">
          <label className="grid gap-1 text-xs font-bold">
            {t('Model')}
            <select
              className="dev-select"
              value={model}
              onChange={(e) => setModel(e.target.value as CharacterGender)}
            >
              <option value="female">{t('♀ FEMALE')}</option>
              <option value="male">{t('♂ MALE')}</option>
            </select>
          </label>
          <label className="grid gap-1 text-xs font-bold">
            {t('Motion')}
            <select
              className="dev-select"
              value={motion ?? 'show'}
              onChange={(e) => {
                setMotion(
                  e.target.value === 'show'
                    ? undefined
                    : (e.target.value as AvatarMotionMode)
                );
                setTake((n) => n + 1);
              }}
            >
              <option value="mirror">{t('Mirror idle')}</option>
              <option value="walk">{t('Street walk')}</option>
              {RUNWAY_ACTS.map((act) => (
                <option key={act.motion} value={act.motion}>
                  {t(act.label)}
                </option>
              ))}
              <option value="show">{t('Full catwalk')}</option>
            </select>
          </label>
          {slots.map(([slot, label]) => (
            <label key={slot} className="grid gap-1 min-w-0 text-xs font-bold">
              {t(label)}
              <select
                className="dev-select"
                aria-label={t(label)}
                value={outfit[slot]}
                onChange={(e) =>
                  setOutfit((fit) => ({ ...fit, [slot]: e.target.value }))
                }
              >
                <option value="">{t('None')}</option>
                {FASHION_CATALOG.filter((item) => item.slot === slot).map(
                  (item) => (
                    <option key={item.id} value={item.id}>
                      {t(item.name)}
                    </option>
                  )
                )}
              </select>
            </label>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className="pixel-btn bg-amber-300 px-3 py-1 text-xs font-bold cursor-pointer"
            onClick={() => setTake((n) => n + 1)}
          >
            {t('▶ REPLAY')}
          </button>
          <button
            type="button"
            className="pixel-btn bg-white px-3 py-1 text-xs font-bold cursor-pointer"
            onClick={() => setOutfit({ ...DEFAULT_FEMALE_OUTFIT })}
          >
            {t('Starter outfit')}
          </button>
        </div>
      </div>
    </section>
  );
};
