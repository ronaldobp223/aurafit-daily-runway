import { useEffect, useRef } from 'react';

export type StreetTileKind = 'boutique' | 'plaza' | 'finale';

/**
 * Fixed 7-tile Fashion Boulevard layout (each tile = 16:9, 1280x720 -> 640x360 pixel grid).
 * Tile 5 ('finale') is the permanent Final Map Background with the Art-Deco "RUNWAY"
 * Fashion Theater & Red Carpet built directly into the city block architecture!
 */
const STREET_WORLD_TILES: ReadonlyArray<StreetTileKind> = [
  'boutique',
  'plaza',
  'boutique',
  'plaza',
  'boutique',
  'finale',
  'boutique',
];

type StreetWorldBackdropProps = {
  /** World horizontal camera offset in tile units (1.0 = 1 full 16:9 tile width) */
  cameraU: number;
  className?: string | undefined;
};

const IMAGE_CACHE = new Map<string, HTMLImageElement>();

const loadCachedImg = (src: string): HTMLImageElement | null => {
  if (typeof window === 'undefined') return null;
  const hit = IMAGE_CACHE.get(src);
  if (hit) return hit;
  const img = new Image();
  img.decoding = 'async';
  img.src = src;
  IMAGE_CACHE.set(src, img);
  return img;
};

const isReady = (img: HTMLImageElement | null): img is HTMLImageElement =>
  Boolean(img && img.complete && img.naturalWidth > 0);

const TILE_FRAME_PATHS: Record<StreetTileKind, [string, string, string, string]> = {
  boutique: [
    '/assets/backgrounds/anim/street_tile_boutique_f0.png',
    '/assets/backgrounds/anim/street_tile_boutique_f1.png',
    '/assets/backgrounds/anim/street_tile_boutique_f2.png',
    '/assets/backgrounds/anim/street_tile_boutique_f3.png',
  ],
  plaza: [
    '/assets/backgrounds/anim/street_tile_plaza_f0.png',
    '/assets/backgrounds/anim/street_tile_plaza_f1.png',
    '/assets/backgrounds/anim/street_tile_plaza_f2.png',
    '/assets/backgrounds/anim/street_tile_plaza_f3.png',
  ],
  finale: [
    '/assets/backgrounds/anim/street_tile_finale_f0.png',
    '/assets/backgrounds/anim/street_tile_finale_f1.png',
    '/assets/backgrounds/anim/street_tile_finale_f2.png',
    '/assets/backgrounds/anim/street_tile_finale_f3.png',
  ],
};

const TILE_FALLBACK_PATH: Record<StreetTileKind, string> = {
  boutique: '/assets/backgrounds/street_bg.png',
  plaza: '/assets/backgrounds/street_bg_plaza.png',
  finale: '/assets/backgrounds/street_bg_finale.png',
};

const SKY_CLOUDS_PATH = '/assets/backgrounds/anim/street_sky_clouds.png';
const CAT_STRIP_PATH = '/assets/backgrounds/anim/street_cat_strip.png';
const PIGEON_STRIP_PATH = '/assets/backgrounds/anim/street_pigeon_strip.png';
const BUTTERFLY_STRIP_PATH = '/assets/backgrounds/anim/street_butterfly_strip.png';
const COFFEE_STEAM_STRIP_PATH = '/assets/backgrounds/anim/street_coffee_steam_strip.png';

const BREEZE_PETALS: ReadonlyArray<{
  seedX: number;
  seedY: number;
  speedX: number;
  speedY: number;
  swayAmp: number;
  swayHz: number;
  color: string;
  w: number;
  h: number;
}> = [
  { seedX: 110, seedY: 88, speedX: 22, speedY: 9, swayAmp: 5, swayHz: 1.8, color: '#fbcfe8', w: 3, h: 2 },
  { seedX: 390, seedY: 132, speedX: 18, speedY: 11, swayAmp: 6, swayHz: 1.4, color: '#bbf7d0', w: 3, h: 2 },
  { seedX: 740, seedY: 96, speedX: 25, speedY: 8, swayAmp: 4, swayHz: 2.1, color: '#fde68a', w: 2, h: 2 },
  { seedX: 1090, seedY: 145, speedX: 20, speedY: 10, swayAmp: 6, swayHz: 1.6, color: '#f9a8d4', w: 3, h: 2 },
  { seedX: 1480, seedY: 114, speedX: 23, speedY: 9, swayAmp: 5, swayHz: 1.9, color: '#86efac', w: 3, h: 2 },
  { seedX: 1860, seedY: 92, speedX: 19, speedY: 12, swayAmp: 5, swayHz: 1.5, color: '#fbcfe8', w: 2, h: 2 },
  { seedX: 2230, seedY: 128, speedX: 24, speedY: 9, swayAmp: 6, swayHz: 1.7, color: '#fde047', w: 3, h: 2 },
  { seedX: 2650, seedY: 104, speedX: 21, speedY: 10, swayAmp: 5, swayHz: 2.0, color: '#f9a8d4', w: 3, h: 2 },
  { seedX: 3060, seedY: 138, speedX: 17, speedY: 8, swayAmp: 4, swayHz: 1.3, color: '#bbf7d0', w: 2, h: 2 },
  { seedX: 3520, seedY: 112, speedX: 22, speedY: 9, swayAmp: 6, swayHz: 1.8, color: '#fde68a', w: 3, h: 2 },
  { seedX: 3910, seedY: 122, speedX: 20, speedY: 10, swayAmp: 5, swayHz: 1.6, color: '#fbcfe8', w: 3, h: 2 },
];

const drawStripFrame = (
  ctx: CanvasRenderingContext2D,
  strip: HTMLImageElement | null,
  frameIdx: number,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
  flipX = false
) => {
  if (!isReady(strip)) return;
  const fw = Math.floor(strip.naturalWidth / 4);
  const fh = strip.naturalHeight;
  const sx = (Math.abs(frameIdx) % 4) * fw;
  const rx = Math.round(dx);
  const ry = Math.round(dy);

  if (!flipX) {
    ctx.drawImage(strip, sx, 0, fw, fh, rx, ry, dw, dh);
    return;
  }
  ctx.save();
  ctx.translate(rx + dw, ry);
  ctx.scale(-1, 1);
  ctx.drawImage(strip, sx, 0, fw, fh, 0, 0, dw, dh);
  ctx.restore();
};

export const StreetWorldBackdrop = ({ cameraU, className = '' }: StreetWorldBackdropProps) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cameraURef = useRef<number>(cameraU);

  useEffect(() => {
    cameraURef.current = cameraU;
  }, [cameraU]);

  useEffect(() => {
    // Eagerly warm cache for all animated street frames & creature strips
    loadCachedImg(SKY_CLOUDS_PATH);
    loadCachedImg(CAT_STRIP_PATH);
    loadCachedImg(PIGEON_STRIP_PATH);
    loadCachedImg(BUTTERFLY_STRIP_PATH);
    loadCachedImg(COFFEE_STEAM_STRIP_PATH);
    for (const kind of ['boutique', 'plaza', 'finale'] as const) {
      loadCachedImg(TILE_FALLBACK_PATH[kind]);
      for (const p of TILE_FRAME_PATHS[kind]) {
        loadCachedImg(p);
      }
    }

    let rafId = 0;
    const startMs = performance.now();

    const renderFrame = (now: number) => {
      const canvas = canvasRef.current;
      if (canvas) {
        const rect = canvas.getBoundingClientRect();
        const aspect = rect.height > 0 ? rect.width / rect.height : 2.8;
        // Native 360p pixel height (= exact 0.5x integer grid of 1280x720 source art -> 640x360 per tile!)
        const targetH = 360;
        const targetW = Math.max(320, Math.round(targetH * aspect));
        if (canvas.width !== targetW || canvas.height !== targetH) {
          canvas.width = targetW;
          canvas.height = targetH;
        }

        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.imageSmoothingEnabled = false;
          const elapsedMs = Math.max(0, now - startMs);
          const elapsedSec = elapsedMs / 1000;
          const tileW = 640;
          const tileH = 360;
          const camPx = cameraURef.current * tileW;

          // 1. Crisp Daylight Pixel Sky Base + Parallax Drifting Fluffy Clouds
          ctx.fillStyle = '#5bbcf6';
          ctx.fillRect(0, 0, targetW, 110);
          ctx.fillStyle = '#cbeefd';
          ctx.fillRect(0, 110, targetW, targetH - 110);

          const skyImg = loadCachedImg(SKY_CLOUDS_PATH);
          if (isReady(skyImg)) {
            const skyW = 640;
            const skyH = 96;
            const skyOffset = Math.floor(camPx * 0.28 + elapsedSec * 9) % skyW;
            const firstSkyX = -((skyOffset + skyW) % skyW);
            for (let sx = firstSkyX; sx < targetW + skyW; sx += skyW) {
              ctx.drawImage(skyImg, sx, 0, skyW, skyH);
            }
          }

          // 2. Distant Pixel Pigeon Gliding Gently Across the Sky Behind Rooflines
          const pigeonStrip = loadCachedImg(PIGEON_STRIP_PATH);
          if (isReady(pigeonStrip)) {
            const worldSpanPx = STREET_WORLD_TILES.length * tileW;
            const flyWorldX = (elapsedSec * 46 + 420) % worldSpanPx;
            const flyScreenX = flyWorldX - camPx * 0.55;
            if (flyScreenX > -40 && flyScreenX < targetW + 40) {
              const flyY = 34 + Math.round(Math.sin(elapsedSec * 2.6) * 3);
              const flapFrame = Math.floor(elapsedMs / 150) % 2 === 0 ? 2 : 3;
              drawStripFrame(ctx, pigeonStrip, flapFrame, flyScreenX, flyY, 20, 20, false);
            }
          }

          // 3. Unified 7-Tile World-Locked Boulevard + 4-Frame Pixel Wind/Lights/Marquee Chase
          const tileFrameIdx = Math.floor(elapsedMs / 250) % 4;
          const catStrip = loadCachedImg(CAT_STRIP_PATH);
          const butterflyStrip = loadCachedImg(BUTTERFLY_STRIP_PATH);
          const coffeeStrip = loadCachedImg(COFFEE_STEAM_STRIP_PATH);

          for (let tIdx = 0; tIdx < STREET_WORLD_TILES.length; tIdx += 1) {
            const tileScreenX = Math.round(tIdx * tileW - camPx);
            if (tileScreenX + tileW < -32 || tileScreenX > targetW + 32) continue;

            const kind = STREET_WORLD_TILES[tIdx]!;
            const animImg = loadCachedImg(TILE_FRAME_PATHS[kind][tileFrameIdx]!);
            const f0Img = loadCachedImg(TILE_FRAME_PATHS[kind][0]);
            const fallbackImg = loadCachedImg(TILE_FALLBACK_PATH[kind]);
            const chosenTile = isReady(animImg)
              ? animImg
              : isReady(f0Img)
                ? f0Img
                : fallbackImg;

            if (isReady(chosenTile)) {
              ctx.drawImage(chosenTile, tileScreenX, 0, tileW, tileH);
            }

            // 4. World-Locked Gemini 4-Frame Pixel Street Creatures & Props on Each Tile
            const catFrame = Math.floor((elapsedMs + tIdx * 310) / 380) % 4;
            const pigeonFrame = Math.floor((elapsedMs + tIdx * 230) / 310) % 4;
            const steamFrame = Math.floor((elapsedMs + tIdx * 180) / 230) % 4;
            const bflyFrame = Math.floor((elapsedMs + tIdx * 90) / 135) % 4;

            if (kind === 'plaza') {
              // Steaming Espresso Cup sitting right on the wooden sidewalk bistro table (x=565, y=554 in 1280x720)
              drawStripFrame(
                ctx,
                coffeeStrip,
                steamFrame,
                tileScreenX + 271,
                255,
                22,
                25
              );

              // Ginger Tabby Cat sitting on the wooden espresso takeout windowsill (x=285, y=512 in 1280x720)
              drawStripFrame(
                ctx,
                catStrip,
                catFrame,
                tileScreenX + 146,
                232,
                26,
                26
              );

              // City Pigeon pecking crumbs near the sidewalk bistro chair & perched on roof cornice
              drawStripFrame(
                ctx,
                pigeonStrip,
                pigeonFrame,
                tileScreenX + 326,
                282,
                24,
                24,
                true
              );
              drawStripFrame(
                ctx,
                pigeonStrip,
                (pigeonFrame + 1) % 4,
                tileScreenX + 206,
                61,
                22,
                22
              );

              // Golden Swallowtail Butterfly weaving gently above the tailor atelier flower boxes
              const bx = tileScreenX + 478 + Math.round(Math.sin(elapsedSec * 1.9 + tIdx) * 8);
              const by = 264 + Math.round(Math.cos(elapsedSec * 2.7 + tIdx) * 4);
              drawStripFrame(ctx, butterflyStrip, bflyFrame, bx, by, 18, 18);
            } else if (kind === 'boutique') {
              // Ginger Tabby Cat sitting cozily beside the sage plant/bookshop doorstep
              drawStripFrame(
                ctx,
                catStrip,
                catFrame,
                tileScreenX + 372,
                278,
                27,
                27,
                tIdx % 2 === 1
              );

              // Rooftop Pigeon perched on the pink striped-awning cafe cornice
              drawStripFrame(
                ctx,
                pigeonStrip,
                pigeonFrame,
                tileScreenX + 184,
                63,
                22,
                22
              );

              // Butterfly hovering around the lush potted monstera leaves
              const bx = tileScreenX + 258 + Math.round(Math.cos(elapsedSec * 1.7 + tIdx * 2) * 7);
              const by = 246 + Math.round(Math.sin(elapsedSec * 2.5 + tIdx) * 4);
              drawStripFrame(ctx, butterflyStrip, bflyFrame, bx, by, 17, 17, true);
            } else {
              // 'finale' (Map BG Cuối — Built-in Grand RUNWAY Theater):
              // Twin Golden Butterflies fluttering beside the left & right sculpted topiary urns!
              const bxL = tileScreenX + 332 + Math.round(Math.sin(elapsedSec * 2.0) * 6);
              const byL = 236 + Math.round(Math.cos(elapsedSec * 2.8) * 4);
              drawStripFrame(ctx, butterflyStrip, bflyFrame, bxL, byL, 18, 18);

              const bxR = tileScreenX + 558 + Math.round(Math.cos(elapsedSec * 1.8) * 6);
              const byR = 238 + Math.round(Math.sin(elapsedSec * 2.6) * 4);
              drawStripFrame(ctx, butterflyStrip, (bflyFrame + 2) % 4, bxR, byR, 18, 18, true);

              // Perched Pigeon on the adjoining pastel peach boutique roofline
              drawStripFrame(
                ctx,
                pigeonStrip,
                pigeonFrame,
                tileScreenX + 148,
                63,
                22,
                22
              );
            }
          }

          // 5. Crisp Breeze-Carried Pixel Blossom Petals & Leaves Drifting Across World Space
          const totalWorldPx = STREET_WORLD_TILES.length * tileW;
          for (let i = 0; i < BREEZE_PETALS.length; i += 1) {
            const p = BREEZE_PETALS[i]!;
            const wx = (p.seedX + elapsedSec * p.speedX) % totalWorldPx;
            const sx = Math.round(wx - camPx);
            if (sx < -8 || sx > targetW + 8) continue;
            const sy =
              68 +
              ((Math.round(
                p.seedY +
                  elapsedSec * p.speedY +
                  Math.sin(elapsedSec * p.swayHz + i) * p.swayAmp
              ) %
                238) +
                238) %
                238;
            ctx.fillStyle = '#18181b';
            ctx.fillRect(sx - 1, sy, p.w + 2, p.h);
            ctx.fillStyle = p.color;
            ctx.fillRect(sx, sy, p.w, p.h);
          }
        }
      }

      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none select-none pixelated ${className}`}
    />
  );
};
