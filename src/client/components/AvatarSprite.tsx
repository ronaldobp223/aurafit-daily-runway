import { useEffect, useRef } from 'react';
import { getFashionItem } from '../../shared/fashionCatalog';
import type { CharacterGender, EquippedOutfit } from '../../shared/types';
import {
  blendPose,
  deformSprite,
  getAvatarPose,
  HEIGHT,
  WIDTH,
} from '../utils/avatarMotion';
import type { AvatarMotionMode } from '../utils/avatarMotion';

import { buildRig, dances } from '../utils/danceRig';

const images = new Map<string, Promise<HTMLImageElement | null>>();
const loadImage = (path: string) => {
  const cached = images.get(path);
  if (cached) return cached;
  const pending = new Promise<HTMLImageElement | null>((resolve) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => {
      images.delete(path);
      resolve(null);
    };
    image.src = path;
  });
  images.set(path, pending);
  return pending;
};

export const AvatarSprite = ({
  equipped,
  gender,
  mode,
  rear = false,
  reflection = false,
}: {
  equipped: EquippedOutfit;
  gender: CharacterGender;
  mode: AvatarMotionMode;
  rear?: boolean;
  reflection?: boolean;
}) => {
  const { shoes, bottom, top, head, accessory } = equipped;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wingsRef = useRef<HTMLImageElement>(null);
  const reflectionRef = useRef<HTMLCanvasElement>(null);
  const motion = useRef(mode);
  useEffect(() => {
    motion.current = mode;
  }, [mode]);

  const wings = accessory === 'acc_y2k_wings';
  const itemPath = (id: string, back: boolean) => {
    const item = getFashionItem(id);
    if (!item) return '';
    return back
      ? item.assetPath.replace('/items/', '/items_back/')
      : item.assetPath;
  };

  useEffect(() => {
    const ctx = canvasRef.current?.getContext('2d');
    const mirror = reflectionRef.current?.getContext('2d');
    if (!ctx) return;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const base = rear ? 'stylist_back_base' : `base_${gender}`;
    const visibleAccessory =
      !wings && (!rear || !/shades|glasses|visor/.test(accessory));
    const paths = [
      `/assets/character/${base}.png`,
      itemPath(shoes, false),
      itemPath(bottom, rear),
      itemPath(top, rear),
      itemPath(head, rear),
      visibleAccessory ? itemPath(accessory, rear) : '',
      wings ? itemPath(accessory, rear) : '',
    ];
    let cancelled = false;
    let frame = 0;
    let restart: (() => void) | undefined;

    void Promise.all(paths.map((path) => (path ? loadImage(path) : null))).then(
      (layers) => {
        if (cancelled) return;
        const scratch = document.createElement('canvas');
        scratch.width = WIDTH;
        scratch.height = HEIGHT;
        const source = scratch.getContext('2d');
        if (!source) return;
        source.imageSmoothingEnabled = false;
        layers.slice(0, 6).forEach((image) => {
          if (image) source.drawImage(image, 0, 0, WIDTH, HEIGHT);
        });
        const rig = buildRig(
          layers,
          gender === 'female',
          /tote|clutch|banana/.test(accessory),
          rear
        );
        if (gender === 'female') rig(source, 'idle', 0, true);
        const original = source.getImageData(0, 0, WIDTH, HEIGHT);
        const pixels = new Uint32Array(original.data.buffer);
        const frameImage = ctx.createImageData(WIDTH, HEIGHT);
        const output = new Uint32Array(frameImage.data.buffer);
        let previousMode = motion.current;
        let pose = getAvatarPose('idle', 0);
        let transitionFrom = pose;
        let phaseStart = performance.now();
        let lastFrame = -Infinity;

        const draw = (now: number) => {
          if (now - lastFrame >= 1000 / 28 || reduced.matches) {
            const currentMode = motion.current;
            if (previousMode !== currentMode) {
              previousMode = currentMode;
              phaseStart = now;
              transitionFrom = pose;
            }
            const elapsed = (now - phaseStart) / 1000;
            const blend = Math.min(1, elapsed / 0.26);
            pose = blendPose(
              transitionFrom,
              getAvatarPose(currentMode, elapsed),
              blend * (2 - blend)
            );

            const dancing = !reduced.matches && Boolean(dances[currentMode]);
            if (wingsRef.current)
              wingsRef.current.style.visibility = dancing ? 'hidden' : '';
            if (reduced.matches) {
              ctx.putImageData(original, 0, 0);
              mirror?.putImageData(original, 0, 0);
              wingsRef.current?.style.removeProperty('transform');
            } else if (dancing) {
              rig(ctx, currentMode, elapsed);
              if (mirror && canvasRef.current) {
                mirror.clearRect(0, 0, WIDTH, HEIGHT);
                mirror.drawImage(canvasRef.current, 0, 0);
              }
            } else {
              deformSprite(pixels, output, pose);
              ctx.putImageData(frameImage, 0, 0);
              mirror?.putImageData(frameImage, 0, 0);
              if (wingsRef.current) {
                const flutter = Math.sin(elapsed * 7) * 0.045;
                wingsRef.current.style.transform = `translate(${pose.lean * 0.46}%, ${pose.dip * 0.4}%) scaleX(${1 + flutter})`;
              }
            }
            lastFrame = now;
          }
          if (!reduced.matches) frame = requestAnimationFrame(draw);
        };

        restart = () => {
          cancelAnimationFrame(frame);
          lastFrame = -Infinity;
          draw(performance.now());
        };
        reduced.addEventListener('change', restart);
        restart();
      }
    );

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      if (restart) reduced.removeEventListener('change', restart);
    };
  }, [gender, rear, reflection, shoes, bottom, top, head, accessory, wings]);

  const layerClass = 'absolute inset-0 w-full h-full pixelated object-contain';
  return (
    <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
      {wings && !rear ? (
        <img
          ref={wingsRef}
          src={itemPath(accessory, false)}
          alt=""
          className={layerClass}
        />
      ) : null}
      <canvas
        ref={canvasRef}
        width={WIDTH}
        height={HEIGHT}
        className={layerClass}
      />
      {wings && rear ? (
        <img
          ref={wingsRef}
          src={itemPath(accessory, true)}
          alt=""
          className={layerClass}
        />
      ) : null}
      {reflection ? (
        <canvas
          ref={reflectionRef}
          width={WIDTH}
          height={HEIGHT}
          className={`${layerClass} avatar-reflection`}
        />
      ) : null}
    </div>
  );
};
