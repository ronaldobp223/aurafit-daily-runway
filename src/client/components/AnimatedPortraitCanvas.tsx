import { useEffect, useRef } from 'react';

type AnimatedPortraitCanvasProps = {
  /** Base static fallback URL, e.g. `/assets/npcs/npc_barista.png` or `/assets/npcs/judge_officer_bob.png` */
  baseSrc: string;
  /** Animated horizontal strip URL (`N * 160` x `200`), e.g. `/assets/npcs/anim/npc_barista_strip.png` */
  stripSrc: string;
  alt: string;
  /** For Runway Judges: when true, cycles talking mouth & gesture frames [1, 2, 0, 2]; when false, breathes & blinks calmly [0, 0, 0, 3] */
  isSpeaking?: boolean | undefined;
  /** Frame interval in ms */
  frameMs?: number | undefined;
  className?: string | undefined;
};

const GW = 160;
const GH = 200;
const PORTRAIT_CACHE = new Map<string, HTMLImageElement>();
const FAILED_PORTRAITS = new Set<string>();
const PORTRAIT_LISTENERS = new Set<() => void>();

const requestPortraitImg = (url: string): HTMLImageElement | null => {
  if (!url || FAILED_PORTRAITS.has(url)) return null;
  const cached = PORTRAIT_CACHE.get(url);
  if (cached) {
    return cached.complete && cached.naturalWidth > 0 ? cached : null;
  }
  const im = new Image();
  im.decoding = 'async';
  PORTRAIT_CACHE.set(url, im);
  im.onload = () => {
    for (const fn of PORTRAIT_LISTENERS) fn();
  };
  im.onerror = () => {
    FAILED_PORTRAITS.add(url);
    PORTRAIT_CACHE.delete(url);
  };
  im.src = url;
  return null;
};

export const AnimatedPortraitCanvas = ({
  baseSrc,
  stripSrc,
  alt,
  isSpeaking,
  frameMs = 175,
  className = 'w-full h-full object-contain object-bottom pixelated',
}: AnimatedPortraitCanvasProps) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    requestPortraitImg(stripSrc);
    requestPortraitImg(baseSrc);
  }, [stripSrc, baseSrc]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let forceRedraw = true;
    let lastTick = -1;
    const startMs = performance.now();

    const onLoaded = () => {
      forceRedraw = true;
    };
    PORTRAIT_LISTENERS.add(onLoaded);

    const loop = (now: number) => {
      const elapsed = Math.max(0, now - startMs);
      const interval = isSpeaking ? 115 : frameMs;
      const tick = Math.floor(elapsed / interval);

      if (forceRedraw || tick !== lastTick) {
        forceRedraw = false;
        lastTick = tick;

        ctx.imageSmoothingEnabled = false;
        ctx.clearRect(0, 0, GW, GH);

        const strip = requestPortraitImg(stripSrc);
        if (strip) {
          const total = Math.max(
            1,
            Math.round((strip.naturalWidth * GH) / Math.max(1, strip.naturalHeight * GW))
          );
          let frameIdx: number;
          if (isSpeaking !== undefined && total === 4) {
            // 4-frame Judge strip: [0: Idle, 1: Talk A, 2: Talk B + Gesture, 3: Blink/Nod]
            if (isSpeaking) {
              const seq = [1, 2, 0, 1, 2, 1];
              frameIdx = seq[((tick % seq.length) + seq.length) % seq.length] ?? 1;
            } else {
              const idleSeq = [0, 0, 0, 0, 0, 3, 0, 0];
              frameIdx = idleSeq[((tick % idleSeq.length) + idleSeq.length) % idleSeq.length] ?? 0;
            }
          } else {
            // 6-frame Street NPC action loop (Milo pouring/steaming, Zara flashing camera, Hoot flipping pages!)
            frameIdx = ((tick % total) + total) % total;
          }
          const fw = strip.naturalWidth / total;
          ctx.drawImage(strip, frameIdx * fw, 0, fw, strip.naturalHeight, 0, 0, GW, GH);
        } else {
          const fallback = requestPortraitImg(baseSrc);
          if (fallback) {
            ctx.drawImage(fallback, 0, 0, GW, GH);
          }
        }
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(rafId);
      PORTRAIT_LISTENERS.delete(onLoaded);
    };
  }, [stripSrc, baseSrc, isSpeaking, frameMs]);

  return (
    <canvas
      ref={canvasRef}
      width={GW}
      height={GH}
      aria-label={alt}
      className={className}
      style={{ imageRendering: 'pixelated' }}
    />
  );
};
