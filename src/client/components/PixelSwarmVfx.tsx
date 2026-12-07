import { useEffect, useRef } from 'react';
import type { RefObject } from 'react';
import type { GarmentElement } from '../../shared/types';

const ELEMENT_PALETTES: Record<GarmentElement, [string, string, string, string]> = {
  neon: ['#ff2a85', '#00f0ff', '#39ff14', '#ffffff'],
  water: ['#009dff', '#38bdf8', '#7dd3fc', '#ffffff'],
  electric: ['#facc15', '#00e5ff', '#fef08a', '#ffffff'],
  light: ['#fde047', '#f59e0b', '#fffbeb', '#38bdf8'],
  earth: ['#10b981', '#f59e0b', '#d97706', '#ecfccb'],
  sand: ['#facc15', '#eab308', '#f97316', '#fef3c7'],
  leaf: ['#22c55e', '#4ade80', '#f472b6', '#fde047'],
  creature: ['#22d3ee', '#c084fc', '#f472b6', '#fef08a'],
};

const JACKPOT_PALETTE = [
  '#facc15',
  '#fde047',
  '#00f0ff',
  '#ff2a85',
  '#4ade80',
  '#c084fc',
  '#fb923c',
  '#ffffff',
];

type OrbitRibbon = {
  element: GarmentElement;
  radiusX: number;
  radiusY: number;
  centerY: number;
  speed: number;
  vertFreq: number;
  figure8: boolean;
  phase: number;
  tilt: number;
  isSpiritDragon: boolean;
  trail: Array<{ x: number; y: number; z: number }>;
};

type OrbitMote = {
  element: GarmentElement;
  radiusX: number;
  radiusY: number;
  baseY: number;
  bobAmp: number;
  bobFreq: number;
  speed: number;
  angle: number;
  phase: number;
  colorIdx: number;
  trail: Array<{ x: number; y: number; z: number }>;
};

type BurstSpark = {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
  color: string;
  accent: string;
  kind: 'star' | 'coin' | 'petal' | 'butterfly';
  phase: number;
  trail: Array<{ x: number; y: number }>;
};

const px = (n: number): number => Math.round(n);

const drawPixelStar = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  color: string,
  core: string,
  twinklePhase: number,
  large = false
) => {
  const ix = px(x);
  const iy = px(y);
  const arm = large ? 3 : 2;
  const diag = Math.sin(twinklePhase) > 0.1;

  ctx.fillStyle = '#18181b';
  ctx.fillRect(ix - 1, iy - arm, 3, arm * 2 + 1);
  ctx.fillRect(ix - arm, iy - 1, arm * 2 + 1, 3);

  ctx.fillStyle = color;
  ctx.fillRect(ix, iy - arm, 1, arm * 2 + 1);
  ctx.fillRect(ix - arm, iy, arm * 2 + 1, 1);
  if (diag) {
    ctx.fillRect(ix - 1, iy - 1, 3, 3);
  }
  ctx.fillStyle = core;
  ctx.fillRect(ix, iy, 1, 1);
};

const drawPixelButterfly = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  wingColor: string,
  edgeColor: string,
  t: number,
  phase: number
) => {
  const ix = px(x);
  const iy = px(y);
  const flap = Math.sin(t * 14 + phase);

  ctx.fillStyle = '#18181b';
  if (flap > -0.2) {
    // Wide open wings (9x6 pixel butterfly)
    ctx.fillRect(ix - 4, iy - 3, 9, 6);
    ctx.fillStyle = wingColor;
    ctx.fillRect(ix - 3, iy - 2, 2, 2);
    ctx.fillRect(ix + 2, iy - 2, 2, 2);
    ctx.fillRect(ix - 3, iy + 1, 2, 1);
    ctx.fillRect(ix + 2, iy + 1, 2, 1);
    ctx.fillStyle = edgeColor;
    ctx.fillRect(ix - 2, iy - 1, 1, 2);
    ctx.fillRect(ix + 2, iy - 1, 1, 2);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(ix - 3, iy - 2, 1, 1);
    ctx.fillRect(ix + 3, iy - 2, 1, 1);
  } else {
    // Mid-flap folded wings
    ctx.fillRect(ix - 2, iy - 3, 5, 6);
    ctx.fillStyle = wingColor;
    ctx.fillRect(ix - 1, iy - 2, 3, 3);
    ctx.fillStyle = edgeColor;
    ctx.fillRect(ix, iy - 1, 1, 2);
  }
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(ix, iy - 1, 1, 3);
};

const drawPixelSpiritHead = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  mainColor: string,
  hornColor: string
) => {
  const ix = px(x);
  const iy = px(y);
  // Cute glowing 7x7 pixel dragonet / kitsune spirit wisp head with ears & bright eyes
  ctx.fillStyle = '#18181b';
  ctx.fillRect(ix - 3, iy - 3, 7, 6);
  // Ears / horns
  ctx.fillStyle = hornColor;
  ctx.fillRect(ix - 2, iy - 3, 1, 2);
  ctx.fillRect(ix + 2, iy - 3, 1, 2);
  // Glowing face
  ctx.fillStyle = mainColor;
  ctx.fillRect(ix - 2, iy - 1, 5, 3);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(ix - 1, iy - 1, 3, 2);
  // Eyes
  ctx.fillStyle = '#18181b';
  ctx.fillRect(ix - 1, iy, 1, 1);
  ctx.fillRect(ix + 1, iy, 1, 1);
};

const drawPixelSakuraOrLeaf = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  mainColor: string,
  hiColor: string,
  t: number,
  phase: number
) => {
  const ix = px(x);
  const iy = px(y);
  const spin = Math.floor(((t * 6.5 + phase) % (Math.PI * 2)) / (Math.PI / 2));
  ctx.fillStyle = '#18181b';
  ctx.fillRect(ix - 2, iy - 2, 5, 5);
  ctx.fillStyle = mainColor;
  if (spin % 2 === 0) {
    ctx.fillRect(ix - 1, iy - 2, 3, 1);
    ctx.fillRect(ix - 2, iy - 1, 5, 2);
    ctx.fillRect(ix - 1, iy + 1, 3, 1);
    ctx.fillStyle = hiColor;
    ctx.fillRect(ix, iy - 1, 1, 2);
  } else {
    ctx.fillRect(ix - 1, iy - 1, 3, 3);
    ctx.fillStyle = hiColor;
    ctx.fillRect(ix - 1, iy - 1, 2, 1);
  }
};

const drawPixelBubble = (ctx: CanvasRenderingContext2D, x: number, y: number, color: string) => {
  const ix = px(x);
  const iy = px(y);
  ctx.fillStyle = '#18181b';
  ctx.fillRect(ix - 2, iy - 3, 5, 7);
  ctx.fillRect(ix - 3, iy - 2, 7, 5);
  ctx.fillStyle = color;
  ctx.fillRect(ix - 1, iy - 2, 3, 1);
  ctx.fillRect(ix - 1, iy + 2, 3, 1);
  ctx.fillRect(ix - 2, iy - 1, 1, 3);
  ctx.fillRect(ix + 2, iy - 1, 1, 3);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(ix - 1, iy - 1, 1, 1);
};

const drawPixelCrystal = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  main: string,
  hi: string
) => {
  const ix = px(x);
  const iy = px(y);
  ctx.fillStyle = '#18181b';
  ctx.fillRect(ix - 1, iy - 3, 3, 7);
  ctx.fillRect(ix - 2, iy - 1, 5, 3);
  ctx.fillStyle = main;
  ctx.fillRect(ix, iy - 2, 1, 5);
  ctx.fillRect(ix - 1, iy - 1, 3, 3);
  ctx.fillStyle = hi;
  ctx.fillRect(ix - 1, iy - 1, 1, 2);
};

const drawPixelCoin = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  t: number,
  phase: number
) => {
  const ix = px(x);
  const iy = px(y);
  const frame = Math.floor((t * 14 + phase) % 4);
  if (frame === 0) {
    ctx.fillStyle = '#18181b';
    ctx.fillRect(ix - 2, iy - 2, 5, 5);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(ix - 1, iy - 2, 3, 5);
    ctx.fillRect(ix - 2, iy - 1, 5, 3);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(ix - 1, iy - 1, 2, 3);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(ix - 1, iy - 1, 1, 1);
  } else if (frame === 1 || frame === 3) {
    ctx.fillStyle = '#18181b';
    ctx.fillRect(ix - 1, iy - 2, 3, 5);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(ix, iy - 1, 1, 3);
  } else {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(ix, iy - 2, 1, 5);
  }
};

const drawBresenhamPixelBolt = (
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  glowColor: string
) => {
  const steps = 6;
  let prevX = px(x0);
  let prevY = px(y0);
  for (let s = 1; s <= steps; s += 1) {
    const frac = s / steps;
    const jitter = s < steps ? (Math.random() - 0.5) * 10 : 0;
    const nx = px(x0 + (x1 - x0) * frac + jitter);
    const ny = px(y0 + (y1 - y0) * frac + (s < steps ? (Math.random() - 0.5) * 6 : 0));

    let cx = prevX;
    let cy = prevY;
    const dx = Math.abs(nx - cx);
    const dy = Math.abs(ny - cy);
    const sx = cx < nx ? 1 : -1;
    const sy = cy < ny ? 1 : -1;
    let err = dx - dy;
    let guard = 0;
    while (guard < 72) {
      guard += 1;
      ctx.fillStyle = glowColor;
      ctx.fillRect(cx - 1, cy, 3, 1);
      ctx.fillRect(cx, cy - 1, 1, 3);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(cx, cy, 1, 1);
      if (cx === nx && cy === ny) break;
      const e2 = 2 * err;
      if (e2 > -dy) {
        err -= dy;
        cx += sx;
      }
      if (e2 < dx) {
        err += dx;
        cy += sy;
      }
    }
    prevX = nx;
    prevY = ny;
  }
};

/**
 * Dual-Plane (Back z<0 + Front z>=0) 3D Orbiting Pixel Galaxy & Familiar Swarm.
 * Sweeps wide elliptical & figure-8 pixel dragon-wisps, butterflies, sakura petals,
 * bubbles, crystals, lightning bolts, and spinning coins BEHIND and IN FRONT OF the character / prize!
 */
export const PixelDualPlaneSwarm = (params: {
  backCanvasRef: RefObject<HTMLCanvasElement | null>;
  frontCanvasRef: RefObject<HTMLCanvasElement | null>;
  activeElements: GarmentElement[];
  ambientColors: string[];
  intensity: number;
  burstKey: number;
  width?: number;
  height?: number;
}): null => {
  const {
    backCanvasRef,
    frontCanvasRef,
    activeElements,
    ambientColors,
    intensity,
    burstKey,
    width = 180,
    height = 190,
  } = params;

  const burstSparksRef = useRef<BurstSpark[]>([]);
  const prevBurstKeyRef = useRef<number>(burstKey);

  useEffect(() => {
    if (burstKey !== prevBurstKeyRef.current && burstKey > 0) {
      prevBurstKeyRef.current = burstKey;
      const palette =
        activeElements.length > 0
          ? activeElements.flatMap((e) => ELEMENT_PALETTES[e])
          : ambientColors.length > 0
            ? [...ambientColors, '#fde047', '#00f0ff', '#ffffff']
            : JACKPOT_PALETTE;

      const nextSparks: BurstSpark[] = [];
      const count = 26;
      const kinds: Array<BurstSpark['kind']> = ['star', 'coin', 'petal', 'butterfly'];
      for (let i = 0; i < count; i += 1) {
        const ang = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.25;
        const spd = 1.3 + Math.random() * 2.2;
        const c1 = palette[i % palette.length] ?? '#fde047';
        const c2 = palette[(i + 1) % palette.length] ?? '#ffffff';
        // Spawn on an outer ring around the outfit so the character stays crisp in the vortex eye!
        nextSparks.push({
          x: width * 0.5 + Math.cos(ang) * (width * 0.16),
          y: height * 0.48 + Math.sin(ang) * (height * 0.22),
          z: Math.sin(ang + i),
          vx: Math.cos(ang) * spd,
          vy: -1.0 - Math.random() * 2.2 + Math.sin(ang) * 0.8,
          vz: Math.cos(ang) * 0.09,
          life: 0,
          maxLife: 42 + Math.floor(Math.random() * 28),
          color: c1,
          accent: c2,
          kind: kinds[i % kinds.length]!,
          phase: Math.random() * Math.PI * 2,
          trail: [],
        });
      }
      burstSparksRef.current = [...burstSparksRef.current.slice(-80), ...nextSparks];
    }
  }, [burstKey, activeElements, ambientColors, width, height]);

  const elemsKey = activeElements.join(',') + '|' + ambientColors.join(',') + '|' + intensity;

  useEffect(() => {
    if (intensity <= 0 && burstSparksRef.current.length === 0) {
      const bCtx = backCanvasRef.current?.getContext('2d');
      const fCtx = frontCanvasRef.current?.getContext('2d');
      bCtx?.clearRect(0, 0, width, height);
      fCtx?.clearRect(0, 0, width, height);
      return;
    }

    const parsedElems = elemsKey.split('|')[0] ?? '';
    const elems: GarmentElement[] =
      parsedElems.length > 0
        ? (parsedElems.split(',') as GarmentElement[])
        : ['light', 'creature', 'neon'];

    // 3 to 5 Wide-Sweeping 3D Helical & Figure-8 Pixel Ribbons / Spirit Dragons!
    const ribbonCount = Math.min(5, Math.max(3, intensity + 2));
    const ribbons: OrbitRibbon[] = Array.from({ length: ribbonCount }, (_, idx) => ({
      element: elems[idx % elems.length]!,
      radiusX: width * (0.31 + (idx % 3) * 0.065),
      radiusY: height * (0.14 + (idx % 3) * 0.055),
      centerY: height * (0.28 + (idx % 4) * 0.14),
      speed: (idx % 2 === 0 ? 1 : -1) * (1.85 + idx * 0.32),
      vertFreq: 1.35 + idx * 0.38,
      figure8: idx % 2 === 1,
      phase: (idx * Math.PI * 2) / ribbonCount,
      tilt: (idx % 2 === 0 ? 1 : -1) * 0.22,
      isSpiritDragon: idx === 0 || elems[idx % elems.length] === 'creature',
      trail: [],
    }));

    // Lush Galaxy of 45 to 95 Orbiting Pixel Micro-Sprites!
    const hasSand = elems.includes('sand');
    const moteCount =
      intensity >= 3 ? (hasSand ? 96 : 72) : intensity === 2 ? (hasSand ? 68 : 48) : 28;

    const motes: OrbitMote[] = Array.from({ length: moteCount }, (_, idx) => {
      const el = elems[idx % elems.length]!;
      const band = idx / moteCount;
      return {
        element: el,
        radiusX: width * (0.24 + (idx % 6) * 0.042),
        radiusY: height * (0.06 + (idx % 4) * 0.032),
        baseY: height * (0.1 + band * 0.8),
        bobAmp: 5 + (idx % 4) * 3.8,
        bobFreq: 1.6 + (idx % 5) * 0.42,
        speed: (idx % 2 === 0 ? 1 : -1) * (1.25 + (idx % 6) * 0.26),
        angle: (idx * 2.39996) % (Math.PI * 2),
        phase: idx * 0.73,
        colorIdx: idx % 4,
        trail: [],
      };
    });

    let rafId = 0;
    const startTs = performance.now();

    const tick = (now: number) => {
      const backCanvas = backCanvasRef.current;
      const frontCanvas = frontCanvasRef.current;
      if (!backCanvas || !frontCanvas) {
        rafId = requestAnimationFrame(tick);
        return;
      }
      const bCtx = backCanvas.getContext('2d');
      const fCtx = frontCanvas.getContext('2d');
      if (!bCtx || !fCtx) return;

      bCtx.imageSmoothingEnabled = false;
      fCtx.imageSmoothingEnabled = false;
      bCtx.clearRect(0, 0, width, height);
      fCtx.clearRect(0, 0, width, height);

      const t = (now - startTs) / 1000;
      const cx = width * 0.5;

      // 1. Update & Render Wide 3D Helical & Figure-8 Ribbons + Spirit Dragon Heads
      if (intensity > 0) {
        for (const r of ribbons) {
          const theta = t * r.speed + r.phase;
          const z = Math.sin(theta);
          const x = cx + Math.cos(theta) * r.radiusX;
          const figY = r.figure8 ? Math.sin(theta * 2) * r.radiusY * 0.75 : 0;
          const y =
            r.centerY +
            Math.sin(t * r.vertFreq + r.phase) * r.radiusY +
            figY +
            Math.cos(theta) * r.radiusX * r.tilt;

          r.trail.unshift({ x, y, z });
          if (r.trail.length > 22) r.trail.pop();

          const pal = ELEMENT_PALETTES[r.element];
          for (let i = r.trail.length - 1; i >= 0; i -= 1) {
            const pt = r.trail[i]!;
            // If passing directly across the character's face/chest in front, route behind (`bCtx`) so character stays crisp!
            const inFrontCore =
              pt.z >= 0 &&
              Math.abs(pt.x - cx) < width * 0.14 &&
              pt.y > height * 0.12 &&
              pt.y < height * 0.62;
            const targetCtx = pt.z < 0 || inFrontCore ? bCtx : fCtx;
            const ageFrac = 1 - i / r.trail.length;
            const ix = px(pt.x);
            const iy = px(pt.y);

            targetCtx.globalAlpha = (pt.z < 0 ? 0.68 : 0.98) * ageFrac;
            if (i === 0) {
              if (r.isSpiritDragon) {
                drawPixelSpiritHead(targetCtx, pt.x, pt.y, pal[0], pal[3]);
              } else {
                drawPixelStar(targetCtx, pt.x, pt.y, pal[0], '#ffffff', t * 14, true);
              }
            } else {
              const size = i < 5 ? 3 : i < 12 ? 2 : 1;
              if (size >= 2) {
                targetCtx.fillStyle = '#18181b';
                targetCtx.fillRect(ix - 1, iy - 1, size + 2, size + 2);
              }
              targetCtx.fillStyle = i < 4 ? pal[3] : i < 11 ? pal[0] : pal[1];
              targetCtx.fillRect(ix, iy, size, size);
            }
          }
        }
      }

      bCtx.globalAlpha = 1;
      fCtx.globalAlpha = 1;

      // 2. Update & Render Orbiting Elemental Sprites (Butterflies, Leaves, Bubbles, Coins, Crystals, Stars!)
      const electricNodes: Array<{ x: number; y: number; z: number }> = [];

      if (intensity > 0) {
        for (let idx = 0; idx < motes.length; idx += 1) {
          const m = motes[idx]!;
          const theta = m.angle + t * m.speed;
          const z = Math.sin(theta);
          const x = cx + Math.cos(theta) * m.radiusX + Math.sin(t * 2.9 + m.phase) * 4.2;
          let y =
            m.baseY +
            Math.sin(t * m.bobFreq + m.phase) * m.bobAmp +
            Math.sin(theta * 2) * m.radiusY * 0.5;

          if (m.element === 'sand' || m.element === 'water') {
            const cycleY = ((m.baseY - t * 30 + height * 2) % (height * 0.84)) + height * 0.08;
            y = cycleY;
          }

          const inFrontCore =
            z >= 0 &&
            Math.abs(x - cx) < width * 0.14 &&
            y > height * 0.12 &&
            y < height * 0.65;
          const targetCtx = z < 0 || inFrontCore ? bCtx : fCtx;
          m.trail.unshift({ x, y, z });
          if (m.trail.length > 7) m.trail.pop();

          const pal = ELEMENT_PALETTES[m.element];
          const mainCol = pal[m.colorIdx % 3]!;
          const hiCol = pal[3];

          for (let ti = m.trail.length - 1; ti >= 1; ti -= 1) {
            const tp = m.trail[ti]!;
            const tCtx = tp.z < 0 ? bCtx : fCtx;
            tCtx.globalAlpha = (1 - ti / m.trail.length) * 0.5;
            tCtx.fillStyle = mainCol;
            tCtx.fillRect(px(tp.x), px(tp.y), 1, 1);
          }

          targetCtx.globalAlpha = z < 0 ? 0.75 : 1;

          switch (m.element) {
            case 'creature':
              if (idx % 2 === 0) {
                drawPixelButterfly(targetCtx, x, y, pal[0], pal[2], t, m.phase);
              } else {
                drawPixelStar(targetCtx, x, y, pal[1], pal[3], t * 9 + m.phase);
              }
              break;
            case 'leaf':
              drawPixelSakuraOrLeaf(
                targetCtx,
                x,
                y,
                idx % 2 === 0 ? pal[2] : pal[0],
                pal[3],
                t,
                m.phase
              );
              break;
            case 'water':
              if (idx % 2 === 0) {
                drawPixelBubble(targetCtx, x, y, pal[1]);
              } else {
                drawPixelStar(targetCtx, x, y, pal[0], '#ffffff', t * 10 + m.phase);
              }
              break;
            case 'electric':
              electricNodes.push({ x, y, z });
              drawPixelStar(targetCtx, x, y, pal[0], '#ffffff', t * 15 + m.phase, idx % 4 === 0);
              break;
            case 'earth':
              if (idx % 3 === 0) {
                drawPixelCrystal(targetCtx, x, y, pal[0], pal[1]);
              } else {
                drawPixelStar(targetCtx, x, y, pal[1], pal[3], t * 8 + m.phase);
              }
              break;
            case 'sand':
              if (idx % 7 === 0) {
                drawPixelCoin(targetCtx, x, y, t, m.phase);
              } else {
                targetCtx.fillStyle = mainCol;
                targetCtx.fillRect(px(x), px(y), idx % 2 === 0 ? 2 : 1, 2);
                if (idx % 4 === 0) {
                  targetCtx.fillStyle = hiCol;
                  targetCtx.fillRect(px(x), px(y) - 1, 1, 1);
                }
              }
              break;
            case 'neon':
              if (idx % 4 === 0) {
                drawPixelButterfly(targetCtx, x, y, pal[0], pal[1], t, m.phase);
              } else {
                drawPixelStar(targetCtx, x, y, mainCol, pal[1], t * 11 + m.phase, idx % 5 === 0);
              }
              break;
            case 'light':
              if (idx % 5 === 0) {
                drawPixelCoin(targetCtx, x, y, t, m.phase);
              } else {
                drawPixelStar(targetCtx, x, y, pal[0], '#ffffff', t * 10 + m.phase, idx % 3 === 0);
              }
              break;
          }
        }
      }

      if (electricNodes.length >= 2 && Math.floor(t * 22) % 2 === 0) {
        const boltCount = Math.min(4, Math.floor(electricNodes.length / 2));
        for (let b = 0; b < boltCount; b += 1) {
          const n1 = electricNodes[(b * 3 + Math.floor(t * 13)) % electricNodes.length]!;
          const n2 = electricNodes[(b * 3 + 1 + Math.floor(t * 13)) % electricNodes.length]!;
          const targetCtx = n1.z < 0 && n2.z < 0 ? bCtx : fCtx;
          targetCtx.globalAlpha = 0.95;
          drawBresenhamPixelBolt(targetCtx, n1.x, n1.y, n2.x, n2.y, '#00e5ff');
        }
      }

      // 3. Burst Sparks Swirling & Spiralling Around Subject
      const activeSparks: BurstSpark[] = [];
      for (const sp of burstSparksRef.current) {
        sp.life += 1;
        if (sp.life >= sp.maxLife) continue;

        sp.trail.unshift({ x: sp.x, y: sp.y });
        if (sp.trail.length > 9) sp.trail.pop();

        // Tangential orbital swirl force + gentle inward pull so sparks spiral instead of flying stiffly!
        const dx = sp.x - cx;
        const dy = sp.y - height * 0.45;
        const pullX = sp.life > 12 ? -dx * 0.015 - dy * 0.025 : 0;
        const pullY = sp.life > 12 ? -dy * 0.012 + dx * 0.018 : 0;

        sp.vx = sp.vx * 0.955 + pullX;
        sp.vy = sp.vy * 0.955 + pullY + (sp.kind === 'coin' ? 0.09 : -0.015);
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.z += sp.vz;

        const inFrontCore =
          sp.z >= 0 &&
          Math.abs(sp.x - cx) < width * 0.14 &&
          sp.y > height * 0.12 &&
          sp.y < height * 0.65;
        const targetCtx = sp.z < 0 || inFrontCore ? bCtx : fCtx;
        const lifeLeft = 1 - sp.life / sp.maxLife;

        for (let ti = sp.trail.length - 1; ti >= 1; ti -= 1) {
          const tp = sp.trail[ti]!;
          targetCtx.globalAlpha = lifeLeft * (1 - ti / sp.trail.length) * 0.65;
          targetCtx.fillStyle = ti < 3 ? '#ffffff' : sp.color;
          targetCtx.fillRect(px(tp.x), px(tp.y), ti < 3 ? 2 : 1, ti < 3 ? 2 : 1);
        }

        targetCtx.globalAlpha = Math.min(1, lifeLeft * 1.4);
        if (sp.kind === 'coin') {
          drawPixelCoin(targetCtx, sp.x, sp.y, t, sp.phase);
        } else if (sp.kind === 'butterfly') {
          drawPixelButterfly(targetCtx, sp.x, sp.y, sp.color, sp.accent, t, sp.phase);
        } else if (sp.kind === 'star') {
          drawPixelStar(targetCtx, sp.x, sp.y, sp.color, '#ffffff', t * 15 + sp.phase, true);
        } else {
          drawPixelSakuraOrLeaf(targetCtx, sp.x, sp.y, sp.color, sp.accent, t, sp.phase);
        }

        activeSparks.push(sp);
      }
      burstSparksRef.current = activeSparks;

      bCtx.globalAlpha = 1;
      fCtx.globalAlpha = 1;
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [elemsKey, intensity, backCanvasRef, frontCanvasRef, width, height]);

  return null;
};

// ================= FULL-STAGE CELEBRATION CANVAS (CORRECT ANSWER & JACKPOT REWARDS!) =================

type HomingComet = {
  p0x: number;
  p0y: number;
  p1x: number;
  p1y: number;
  p2x: number;
  p2y: number;
  progress: number;
  speed: number;
  color: string;
  core: string;
  trail: Array<{ x: number; y: number }>;
};

type StageParticle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  gravity: number;
  drag: number;
  bounceFloorY: number | null;
  life: number;
  maxLife: number;
  color: string;
  accent: string;
  kind: 'firework' | 'coin' | 'ribbon' | 'butterfly' | 'shockwave';
  phase: number;
  radius?: number;
  trail: Array<{ x: number; y: number }>;
};

export type StageCelebrationMode = 'street_quiz' | 'loot_jackpot' | 'runway_victory';

export const PixelStageCelebrationCanvas = ({
  mode,
  burstTick,
  slamTick = 0,
  overdrive = false,
  accentColor = '#fde047',
  continuousJackpot = false,
  width = 280,
  height = 140,
  className = '',
}: {
  mode: StageCelebrationMode;
  burstTick: number;
  slamTick?: number;
  overdrive?: boolean;
  accentColor?: string;
  continuousJackpot?: boolean;
  width?: number;
  height?: number;
  className?: string;
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cometsRef = useRef<HomingComet[]>([]);
  const particlesRef = useRef<StageParticle[]>([]);
  const prevBurstRef = useRef<number>(burstTick);
  const prevSlamRef = useRef<number>(slamTick);

  useEffect(() => {
    if (burstTick === prevBurstRef.current || burstTick <= 0) return;
    prevBurstRef.current = burstTick;

    const targetX = mode === 'street_quiz' ? width * 0.19 : width * 0.5;
    const targetY = mode === 'street_quiz' ? height * 0.56 : height * 0.44;
    const cometCount = mode === 'loot_jackpot' ? 14 : 6;

    const newComets: HomingComet[] = [];
    for (let i = 0; i < cometCount; i += 1) {
      const startX =
        mode === 'street_quiz'
          ? width * (0.44 + Math.random() * 0.5)
          : width * (0.06 + Math.random() * 0.88);
      const startY =
        mode === 'street_quiz'
          ? height * (0.68 + Math.random() * 0.28)
          : height * (0.78 + Math.random() * 0.2);
      const arcDir = i % 2 === 0 ? -1 : 1;
      const ctrlX = (startX + targetX) * 0.5 + (Math.random() - 0.5) * 80;
      const ctrlY = Math.min(startY, targetY) + arcDir * (26 + Math.random() * 48);
      const ringAng = (i / cometCount) * Math.PI * 2 + Math.random() * 0.5;
      const col = i % 3 === 0 ? accentColor : JACKPOT_PALETTE[i % JACKPOT_PALETTE.length]!;

      // Land on an orbital halo ring AROUND the character (radius ~22..34px) rather than covering the face!
      newComets.push({
        p0x: startX,
        p0y: startY,
        p1x: ctrlX,
        p1y: ctrlY,
        p2x: targetX + Math.cos(ringAng) * (22 + Math.random() * 14),
        p2y: targetY + Math.sin(ringAng) * (24 + Math.random() * 14),
        progress: -i * 0.028,
        speed: 0.03 + Math.random() * 0.018,
        color: col,
        core: '#ffffff',
        trail: [],
      });
    }
    cometsRef.current = [...cometsRef.current.slice(-55), ...newComets];
  }, [burstTick, mode, accentColor, width, height]);

  useEffect(() => {
    if (slamTick === prevSlamRef.current || slamTick <= 0) return;
    prevSlamRef.current = slamTick;

    const focusX = mode === 'street_quiz' ? width * 0.22 : width * 0.5;
    const focusY = mode === 'street_quiz' ? height * 0.52 : height * 0.44;
    const floorY = height - 6;

    const next: StageParticle[] = [];

    // 1. Twin Expanding Pixel Shockwave Rings
    for (let ring = 0; ring < 2; ring += 1) {
      next.push({
        x: focusX,
        y: focusY,
        vx: 0,
        vy: 0,
        gravity: 0,
        drag: 1,
        bounceFloorY: null,
        life: -ring * 5,
        maxLife: 26,
        color: ring === 0 ? accentColor : '#00f0ff',
        accent: '#fde047',
        kind: 'shockwave',
        phase: 0,
        radius: 3,
        trail: [],
      });
    }

    // 2. Bouncing Spinning Pixel Gold Coin Fountain!
    const coinCount = overdrive ? 28 : 16;
    for (let c = 0; c < coinCount; c += 1) {
      const spread = (Math.random() - 0.5) * 4.6;
      next.push({
        x: focusX + (Math.random() - 0.5) * 18,
        y: focusY + 6,
        vx: spread,
        vy: -2.2 - Math.random() * 2.6,
        gravity: 0.14,
        drag: 0.99,
        bounceFloorY: floorY,
        life: 0,
        maxLife: 72 + Math.floor(Math.random() * 25),
        color: '#facc15',
        accent: '#ffffff',
        kind: 'coin',
        phase: Math.random() * 6,
        trail: [],
      });
    }

    // 3. Multi-Center Double-Ring 32-Ray Pixel Chrysanthemum Fireworks!
    const centers = overdrive
      ? [
          { x: focusX, y: height * 0.26 },
          { x: width * 0.48, y: height * 0.22 },
          { x: width * 0.74, y: height * 0.28 },
        ]
      : [
          { x: focusX + 14, y: height * 0.26 },
          { x: width * 0.54, y: height * 0.24 },
        ];

    for (const ctr of centers) {
      const rays = 30;
      for (let r = 0; r < rays; r += 1) {
        const ang = (r / rays) * Math.PI * 2 + (Math.random() - 0.5) * 0.1;
        const spd = 0.95 + (r % 3) * 0.65 + Math.random() * 0.7;
        const col = JACKPOT_PALETTE[(r + Math.floor(ctr.x)) % JACKPOT_PALETTE.length]!;
        next.push({
          x: ctr.x,
          y: ctr.y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 0.3,
          gravity: 0.04,
          drag: 0.955,
          bounceFloorY: null,
          life: 0,
          maxLife: 44 + Math.floor(Math.random() * 22),
          color: col,
          accent: '#ffffff',
          kind: 'firework',
          phase: r * 0.4,
          trail: [],
        });
      }
    }

    // 4. Fluttering Sinusoidal Pixel Streamers & Flying Butterflies!
    const ribbonCount = overdrive ? 36 : 22;
    for (let rb = 0; rb < ribbonCount; rb += 1) {
      next.push({
        x: Math.random() * width,
        y: -4 - Math.random() * 30,
        vx: (Math.random() - 0.5) * 1.1,
        vy: 0.6 + Math.random() * 0.9,
        gravity: 0.007,
        drag: 0.995,
        bounceFloorY: null,
        life: 0,
        maxLife: 115 + Math.floor(Math.random() * 45),
        color: JACKPOT_PALETTE[rb % JACKPOT_PALETTE.length]!,
        accent: '#ffffff',
        kind: rb % 3 === 0 ? 'butterfly' : 'ribbon',
        phase: Math.random() * Math.PI * 2,
        trail: [],
      });
    }

    particlesRef.current = [...particlesRef.current.slice(-180), ...next];
  }, [slamTick, overdrive, mode, accentColor, width, height]);

  useEffect(() => {
    let rafId = 0;
    const startTs = performance.now();
    let nextAutoFireworkAt = 0.12;

    const render = (now: number) => {
      const canvas = canvasRef.current;
      if (!canvas) {
        rafId = requestAnimationFrame(render);
        return;
      }
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, width, height);
      const t = (now - startTs) / 1000;

      if (continuousJackpot && t >= nextAutoFireworkAt) {
        nextAutoFireworkAt = t + (mode === 'loot_jackpot' ? 0.38 : 0.56);
        const fx = width * (0.12 + Math.random() * 0.76);
        const fy = height * (0.14 + Math.random() * 0.36);
        const added: StageParticle[] = [];

        const rays = 24;
        for (let r = 0; r < rays; r += 1) {
          const ang = (r / rays) * Math.PI * 2;
          const spd = 0.9 + (r % 2) * 0.75 + Math.random() * 0.55;
          added.push({
            x: fx,
            y: fy,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd - 0.2,
            gravity: 0.038,
            drag: 0.955,
            bounceFloorY: null,
            life: 0,
            maxLife: 40 + Math.floor(Math.random() * 18),
            color: JACKPOT_PALETTE[(r + Math.floor(t * 7)) % JACKPOT_PALETTE.length]!,
            accent: '#ffffff',
            kind: 'firework',
            phase: r,
            trail: [],
          });
        }

        for (let c = 0; c < 7; c += 1) {
          added.push({
            x: width * 0.5 + (Math.random() - 0.5) * 32,
            y: mode === 'loot_jackpot' ? height * 0.64 : height * 0.78,
            vx: (Math.random() - 0.5) * 3.4,
            vy: -2.1 - Math.random() * 2.0,
            gravity: 0.12,
            drag: 0.99,
            bounceFloorY: height - 5,
            life: 0,
            maxLife: 68,
            color: JACKPOT_PALETTE[c % JACKPOT_PALETTE.length]!,
            accent: '#ffffff',
            kind: c % 3 === 0 ? 'butterfly' : 'coin',
            phase: Math.random() * 6,
            trail: [],
          });
        }

        for (let rb = 0; rb < 5; rb += 1) {
          added.push({
            x: Math.random() * width,
            y: -3,
            vx: (Math.random() - 0.5) * 0.9,
            vy: 0.65 + Math.random() * 0.7,
            gravity: 0.006,
            drag: 0.996,
            bounceFloorY: null,
            life: 0,
            maxLife: 120,
            color: JACKPOT_PALETTE[(rb + Math.floor(t * 5)) % JACKPOT_PALETTE.length]!,
            accent: '#ffffff',
            kind: 'ribbon',
            phase: Math.random() * 6,
            trail: [],
          });
        }

        particlesRef.current = [...particlesRef.current.slice(-220), ...added];
      }

      // 1. Update & Draw Curved Homing Bezier Pixel Comets
      const liveComets: HomingComet[] = [];
      for (const cm of cometsRef.current) {
        cm.progress += cm.speed;
        if (cm.progress < 0) {
          liveComets.push(cm);
          continue;
        }
        const u = Math.min(1, cm.progress);
        const inv = 1 - u;
        const x = inv * inv * cm.p0x + 2 * inv * u * cm.p1x + u * u * cm.p2x;
        const y = inv * inv * cm.p0y + 2 * inv * u * cm.p1y + u * u * cm.p2y;

        cm.trail.unshift({ x, y });
        if (cm.trail.length > 14) cm.trail.pop();

        for (let ti = cm.trail.length - 1; ti >= 0; ti -= 1) {
          const tp = cm.trail[ti]!;
          const frac = 1 - ti / cm.trail.length;
          ctx.globalAlpha = frac * 0.95;
          const sz = ti === 0 ? 3 : ti < 5 ? 2 : 1;
          if (ti === 0) {
            drawPixelStar(ctx, tp.x, tp.y, cm.color, cm.core, t * 18, true);
          } else {
            if (sz >= 2) {
              ctx.fillStyle = '#18181b';
              ctx.fillRect(px(tp.x) - 1, px(tp.y) - 1, sz + 2, sz + 2);
            }
            ctx.fillStyle = ti < 3 ? cm.core : cm.color;
            ctx.fillRect(px(tp.x), px(tp.y), sz, sz);
          }
        }

        if (cm.progress >= 1) {
          for (let k = 0; k < 10; k += 1) {
            const a = (k / 10) * Math.PI * 2 + Math.random() * 0.4;
            particlesRef.current.push({
              x: cm.p2x,
              y: cm.p2y,
              vx: Math.cos(a) * (0.9 + Math.random() * 1.6),
              vy: Math.sin(a) * (0.9 + Math.random() * 1.6) - 0.3,
              gravity: 0.045,
              drag: 0.93,
              bounceFloorY: null,
              life: 0,
              maxLife: 22 + Math.floor(Math.random() * 12),
              color: cm.color,
              accent: '#ffffff',
              kind: 'firework',
              phase: k,
              trail: [],
            });
          }
        } else {
          liveComets.push(cm);
        }
      }
      cometsRef.current = liveComets;

      // 2. Update & Draw Stage Fireworks, Bouncing Coins, Ribbons, Butterflies & Shockwaves
      const liveParts: StageParticle[] = [];
      for (const p of particlesRef.current) {
        p.life += 1;
        if (p.life < 0) {
          liveParts.push(p);
          continue;
        }
        if (p.life >= p.maxLife) continue;
        const lifeLeft = 1 - p.life / p.maxLife;

        if (p.kind === 'shockwave') {
          p.radius = (p.radius ?? 3) + 2.2;
          const rad = p.radius;
          ctx.globalAlpha = lifeLeft * 0.9;
          const dots = 28;
          for (let d = 0; d < dots; d += 1) {
            const a = (d / dots) * Math.PI * 2;
            const rx = px(p.x + Math.cos(a) * rad);
            const ry = px(p.y + Math.sin(a) * rad * 0.65);
            ctx.fillStyle = d % 2 === 0 ? p.color : p.accent;
            ctx.fillRect(rx, ry, 2, 2);
          }
          liveParts.push(p);
          continue;
        }

        p.trail.unshift({ x: p.x, y: p.y });
        if (p.trail.length > 8) p.trail.pop();

        if (p.kind === 'ribbon') {
          p.vx = Math.sin(t * 4.5 + p.phase) * 1.05;
        } else if (p.kind === 'butterfly') {
          p.vx = Math.cos(t * 3.2 + p.phase) * 1.3;
          p.vy = -0.5 + Math.sin(t * 5.0 + p.phase) * 0.7;
        } else {
          p.vx *= p.drag;
          p.vy = p.vy * p.drag + p.gravity;
        }

        p.x += p.vx;
        p.y += p.vy;

        if (p.bounceFloorY !== null && p.y >= p.bounceFloorY && p.vy > 0) {
          p.y = p.bounceFloorY;
          p.vy = -p.vy * 0.6;
          p.vx *= 0.84;
        }

        if (p.kind === 'firework') {
          for (let ti = p.trail.length - 1; ti >= 1; ti -= 1) {
            const tp = p.trail[ti]!;
            ctx.globalAlpha = lifeLeft * (1 - ti / p.trail.length) * 0.6;
            ctx.fillStyle = p.color;
            ctx.fillRect(px(tp.x), px(tp.y), 1, 1);
          }
          ctx.globalAlpha = Math.min(1, lifeLeft * 1.35);
          if (p.life < 16 || p.life % 3 === 0) {
            drawPixelStar(ctx, p.x, p.y, p.color, p.accent, t * 16 + p.phase);
          } else {
            ctx.fillStyle = p.color;
            ctx.fillRect(px(p.x), px(p.y), 2, 2);
          }
        } else if (p.kind === 'coin') {
          ctx.globalAlpha = Math.min(1, lifeLeft * 1.45);
          drawPixelCoin(ctx, p.x, p.y, t, p.phase);
        } else if (p.kind === 'butterfly') {
          ctx.globalAlpha = Math.min(1, lifeLeft * 1.35);
          drawPixelButterfly(ctx, p.x, p.y, p.color, '#ffffff', t, p.phase);
        } else {
          ctx.globalAlpha = Math.min(1, lifeLeft * 1.3);
          drawPixelSakuraOrLeaf(ctx, p.x, p.y, p.color, '#ffffff', t, p.phase);
        }

        liveParts.push(p);
      }
      particlesRef.current = liveParts;

      ctx.globalAlpha = 1;
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [continuousJackpot, mode, width, height]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      aria-hidden="true"
      className={`pointer-events-none select-none pixelated ${className}`}
    />
  );
};
