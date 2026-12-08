import type { ItemSlot } from '../../shared/types';
import { COLLECTION_BOUNDS } from './collectionBounds';

const GW = 160;
const GH = 200;

const TRIM_CACHE = new Map<string, HTMLCanvasElement>();
const WARDROBE_PIECE_CACHE = new Map<string, string>();

const SHORT_SLEEVE_COLLECTION_IDS = new Set([
  'collection_navy_polo',
  'collection_argyle_vest',
  'collection_sage_shirt',
]);

const BULKY_HEADGEAR_IDS = new Set([
  'head_cozy_frog',
  'head_odd_propeller',
  'head_us_dino_hood',
  'head_zh_panda_hood',
  'head_meme_nonla',
  'head_vn_ninja_lead',
  'head_odd_mushroom',
  'head_br_carnival_plume',
  'head_in_royal_pagri',
  'collection_clockwork_hat',
  'collection_khaki_bucket',
  'collection_iridescent_bucket',
  'collection_bunny_beanie',
]);

export const isShortSleeveCollectionTop = (id: string): boolean =>
  SHORT_SLEEVE_COLLECTION_IDS.has(id);

export const isBackCollectionAccessory = (id: string): boolean =>
  id === 'collection_butterfly_wings' || id === 'collection_black_backpack';

export const trimCollectionImage = (image: HTMLImageElement, id: string): HTMLCanvasElement => {
  const hit = TRIM_CACHE.get(id);
  if (hit) return hit;

  const candidate = COLLECTION_BOUNDS[id];
  const [left, top, width, height] =
    candidate &&
    candidate[0] + candidate[2] <= image.naturalWidth &&
    candidate[1] + candidate[3] <= image.naturalHeight
      ? candidate
      : [0, 0, image.naturalWidth, image.naturalHeight];
  const rawCanvas = document.createElement('canvas');
  rawCanvas.width = width;
  rawCanvas.height = height;
  const rawCtx = rawCanvas.getContext('2d', { willReadFrequently: true });
  if (!rawCtx) return rawCanvas;

  rawCtx.drawImage(image, left, top, width, height, 0, 0, width, height);
  const pixels = rawCtx.getImageData(0, 0, width, height);
  const d = pixels.data;

  // Strip low-alpha background haze and any tiny bottom-right corner sparkle watermark
  const cornerCutX = Math.floor(width * 0.89);
  const cornerCutY = Math.floor(height * 0.89);
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const idx = (y * width + x) * 4;
      const a = d[idx + 3] ?? 0;
      if (a < 112) {
        d[idx + 3] = 0;
        continue;
      }
      if (
        x >= cornerCutX &&
        y >= cornerCutY &&
        (d[idx] ?? 0) > 225 &&
        (d[idx + 1] ?? 0) > 225 &&
        (d[idx + 2] ?? 0) > 225
      ) {
        d[idx + 3] = 0;
        continue;
      }
      d[idx + 3] = 255;
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
    }
  }
  rawCtx.putImageData(pixels, 0, 0);

  if (maxX < minX || maxY < minY) {
    TRIM_CACHE.set(id, rawCanvas);
    return rawCanvas;
  }

  const tightW = Math.max(1, maxX - minX + 1);
  const tightH = Math.max(1, maxY - minY + 1);
  const tight = document.createElement('canvas');
  tight.width = tightW;
  tight.height = tightH;
  const tightCtx = tight.getContext('2d');
  tightCtx?.drawImage(rawCanvas, minX, minY, tightW, tightH, 0, 0, tightW, tightH);

  TRIM_CACHE.set(id, tight);
  return tight;
};

export const getCollectionTopCuffHands = (
  id: string,
  view: 'front' | 'quarter' | 'rear'
): { left: [number, number] | null; right: [number, number] | null } => {
  if (isShortSleeveCollectionTop(id)) {
    return { left: null, right: null };
  }
  // Cuffs of envelope-warped sleeves end exactly at the base character's wrists (y = 124)
  if (view === 'quarter') {
    return { left: [38, 123], right: [107, 123] };
  }
  return { left: [36, 124], right: [117, 124] };
};

// Measured outer silhouette (incl. 1px outline) of the 160x200 base body + arms: [y, left, right]
const FRONT_BODY_ENVELOPE: Array<[number, number, number]> = [
  [64, 65, 94], [66, 59, 100], [68, 55, 104], [70, 51, 108], [72, 49, 110], [76, 47, 112],
  [80, 45, 114], [86, 43, 116], [92, 41, 118], [98, 39, 120], [104, 37, 122], [112, 35, 124],
  [120, 33, 126], [126, 33, 126],
];
const QUARTER_BODY_ENVELOPE: Array<[number, number, number]> = [
  [64, 65, 92], [66, 59, 96], [68, 55, 100], [70, 51, 102], [72, 49, 104], [74, 49, 106],
  [84, 45, 108], [94, 41, 110], [102, 39, 112], [110, 37, 114], [120, 37, 116], [122, 35, 116],
  [126, 35, 116],
];
// Measured inner edges of the left & right arms (armpit gap to torso): [y, leftInner, rightInner]
const FRONT_ARM_INNER: Array<[number, number, number]> = [
  [66, 58, 103], [92, 57, 104], [94, 56, 105], [98, 54, 107], [102, 52, 109], [108, 50, 111],
  [112, 48, 113], [116, 46, 115], [122, 46, 115], [124, 48, 113], [126, 48, 113],
];
const QUARTER_ARM_INNER: Array<[number, number, number]> = [
  [66, 58, 101], [94, 57, 101], [96, 56, 101], [98, 54, 101], [102, 52, 101], [110, 50, 102],
  [112, 50, 103], [116, 48, 105], [120, 48, 105], [122, 50, 105], [124, 52, 105], [126, 52, 105],
];

const HOODIE_TOP_IDS = new Set([
  'collection_olive_windbreaker',
  'collection_star_hoodie',
]);

const STAND_COLLAR_TOP_IDS = new Set([
  'collection_cyber_hoodie',
  'collection_puffer_jacket',
  'collection_violet_bomber',
  'collection_racing_jacket',
]);

const DEEP_V_NECK_TOP_IDS = new Set([
  'collection_heritage_vest',
  'collection_royal_jacket',
  'collection_argyle_vest',
  'collection_sage_shirt',
  'collection_blue_overshirt',
  'collection_denim_jacket',
]);

const SHOULDER_Y = 71;
const WRIST_Y = 124;
const MIN_HEM_Y = 120;
const SHORT_HEM_Y = 122;
const TORSO_CENTER_X = 80;
const TORSO_WIDTH = 48;

const getNeckCutoutBounds = (
  id: string,
  ty: number,
  quarter: boolean
): [number, number] | null => {
  const cx = quarter ? 80.5 : 79.5;
  const isDeep = DEEP_V_NECK_TOP_IDS.has(id);
  const maxY = isDeep ? 72 : 70;
  if (ty > maxY) return null;

  let hw: number;
  if (ty <= 66) {
    hw = 9.5; // Exposes full bare neck width right below chin!
  } else if (ty === 67) {
    hw = 9.0;
  } else if (ty === 68) {
    hw = isDeep ? 8.5 : 8.0;
  } else if (ty === 69) {
    hw = isDeep ? 7.5 : 6.5;
  } else if (ty === 70) {
    hw = isDeep ? 6.0 : 4.5;
  } else if (ty === 71) {
    hw = 4.5;
  } else {
    hw = 2.5;
  }
  return [Math.round(cx - hw), Math.round(cx + hw)];
};

const lerpTable = (table: Array<[number, number, number]>, ty: number, col: 1 | 2): number => {
  const first = table[0]!;
  if (ty <= first[0]) return first[col];
  for (let i = 0; i < table.length - 1; i += 1) {
    const a = table[i]!;
    const b = table[i + 1]!;
    if (ty >= a[0] && ty <= b[0]) {
      const t = (ty - a[0]) / Math.max(1, b[0] - a[0]);
      return a[col] + (b[col] - a[col]) * t;
    }
  }
  return table[table.length - 1]![col];
};

type TopAnalysis = {
  data: Uint8ClampedArray;
  w: number;
  h: number;
  left: number[];
  right: number[];
  splitL: number[];
  splitR: number[];
  shoulderRow: number;
  cuffRow: number;
  hemRow: number;
  bottomRow: number;
  bodyW: number;
  bodyC: number;
};

const TOP_ANALYSIS_CACHE = new Map<string, TopAnalysis>();

/**
 * Reads a flat-lay garment and finds its true upper shoulder line, sleeve cuffs, torso hem, and
 * independent left/right armpit split columns so open plackets or flared cuffs never skew fitting.
 */
const analyzeTop = (trimmed: HTMLCanvasElement, id: string): TopAnalysis | null => {
  const hit = TOP_ANALYSIS_CACHE.get(id);
  if (hit) return hit;
  const w = trimmed.width;
  const h = trimmed.height;
  const tctx = trimmed.getContext('2d', { willReadFrequently: true });
  if (!tctx || w < 8 || h < 8) return null;
  const data = tctx.getImageData(0, 0, w, h).data;
  const opaque = (x: number, y: number) => (data[(y * w + x) * 4 + 3] ?? 0) > 0;

  const runs: Array<Array<[number, number]>> = [];
  const left: number[] = new Array<number>(h).fill(-1);
  const right: number[] = new Array<number>(h).fill(-1);
  let maxW = 1;
  let bottomRow = 0;
  for (let y = 0; y < h; y += 1) {
    const rowRuns: Array<[number, number]> = [];
    let x = 0;
    while (x < w) {
      if (opaque(x, y)) {
        const s = x;
        while (x < w && (opaque(x, y) || (x + 1 < w && opaque(x + 1, y)))) x += 1;
        rowRuns.push([s, x - 1]);
      } else {
        x += 1;
      }
    }
    runs.push(rowRuns);
    const firstRun = rowRuns[0];
    const lastRun = rowRuns[rowRuns.length - 1];
    if (firstRun && lastRun) {
      left[y] = firstRun[0];
      right[y] = lastRun[1];
      maxW = Math.max(maxW, lastRun[1] - firstRun[0] + 1);
      bottomRow = y;
    }
  }

  // Measure upperMaxW strictly in the top 38% so wide wrist ruffles (heritage_vest) never shift shoulderRow!
  const topBandEnd = Math.max(2, Math.floor(h * 0.38));
  let upperMaxW = 1;
  for (let y = 0; y < topBandEnd; y += 1) {
    if (left[y]! >= 0) {
      upperMaxW = Math.max(upperMaxW, right[y]! - left[y]! + 1);
    }
  }
  const shThresh = upperMaxW * (HOODIE_TOP_IDS.has(id) ? 0.78 : 0.72);
  let shoulderRow = 0;
  for (let y = 0; y < h; y += 1) {
    if (left[y]! >= 0 && right[y]! - left[y]! + 1 >= shThresh) {
      shoulderRow = y;
      break;
    }
  }

  const isShort = isShortSleeveCollectionTop(id);
  let cuffRow = bottomRow;
  for (let y = h - 1; y >= 0; y -= 1) {
    if (left[y]! < 0) continue;
    const hasSleeve = isShort
      ? right[y]! - left[y]! + 1 >= maxW * 0.75
      : left[y]! <= Math.floor(w * 0.22);
    if (hasSleeve) {
      cuffRow = y;
      break;
    }
  }
  cuffRow = Math.max(shoulderRow + 1, cuffRow);

  const c0 = Math.floor(w * 0.44);
  const c1 = Math.max(c0 + 1, Math.floor(w * 0.56));
  let hemRow = bottomRow;
  for (let y = h - 1; y >= 0; y -= 1) {
    let n = 0;
    for (let x = c0; x < c1; x += 1) if (opaque(x, y)) n += 1;
    if (n >= (c1 - c0) * 0.5) {
      hemRow = y;
      break;
    }
  }
  hemRow = Math.max(shoulderRow + 1, hemRow);

  // Detect left & right armpit split columns INDEPENDENTLY within true anatomical armpit bands
  const rawSplitL: Array<number | null> = new Array<number | null>(h).fill(null);
  const rawSplitR: Array<number | null> = new Array<number | null>(h).fill(null);
  const minL = w * 0.13;
  const maxL = w * 0.36;
  const minR = w * 0.64;
  const maxR = w * 0.87;
  for (let y = shoulderRow; y <= Math.min(h - 1, cuffRow); y += 1) {
    const big = runs[y]!.filter((r) => r[1] - r[0] >= 2);
    for (let i = 0; i < big.length - 1; i += 1) {
      const gapMid = (big[i]![1] + big[i + 1]![0]) / 2;
      if (gapMid >= minL && gapMid <= maxL && rawSplitL[y] === null) {
        rawSplitL[y] = gapMid;
      }
      if (gapMid >= minR && gapMid <= maxR) {
        rawSplitR[y] = gapMid;
      }
    }
  }

  const fillSplit = (arr: Array<number | null>, fallbackX: number): number[] => {
    const knownYs: number[] = [];
    for (let y = 0; y < h; y += 1) {
      if (arr[y] !== null) knownYs.push(y);
    }
    if (knownYs.length === 0) return new Array<number>(h).fill(fallbackX);
    const outArr: number[] = new Array<number>(h).fill(fallbackX);
    for (let y = 0; y < h; y += 1) {
      const cur = arr[y];
      if (cur !== null && cur !== undefined) {
        outArr[y] = cur;
        continue;
      }
      let prev = -1;
      let next = -1;
      for (const k of knownYs) {
        if (k < y) prev = k;
        if (k > y && next < 0) next = k;
      }
      if (prev < 0 && next >= 0) {
        outArr[y] = arr[next]!;
      } else if (next < 0 && prev >= 0) {
        outArr[y] = arr[prev]!;
      } else if (prev >= 0 && next >= 0) {
        const t = (y - prev) / Math.max(1, next - prev);
        outArr[y] = arr[prev]! + (arr[next]! - arr[prev]!) * t;
      }
    }
    return outArr;
  };

  const armW = upperMaxW * 0.21;
  const defL = Math.max(minL, Math.min(maxL, left[cuffRow]! >= 0 ? left[cuffRow]! + armW : w * 0.24));
  const defR = Math.max(minR, Math.min(maxR, right[cuffRow]! >= 0 ? right[cuffRow]! - armW : w * 0.76));
  const finalL = fillSplit(rawSplitL, defL);
  const finalR = fillSplit(rawSplitR, defR);

  const widths: number[] = [];
  const centers: number[] = [];
  for (let y = Math.floor(shoulderRow + (hemRow - shoulderRow) * 0.3); y <= hemRow; y += 1) {
    if (left[y]! < 0) continue;
    const bl = Math.max(left[y]!, finalL[y]!);
    const br = Math.min(right[y]!, finalR[y]!);
    if (br > bl) {
      widths.push(br - bl + 1);
      centers.push((bl + br) / 2);
    }
  }
  widths.sort((a, b) => a - b);
  centers.sort((a, b) => a - b);
  const bodyW = widths.length > 0 ? widths[Math.floor(widths.length / 2)]! : w * 0.56;
  const bodyC = centers.length > 0 ? centers[Math.floor(centers.length / 2)]! : w / 2;

  const analysis: TopAnalysis = {
    data,
    w,
    h,
    left,
    right,
    splitL: finalL,
    splitR: finalR,
    shoulderRow,
    cuffRow,
    hemRow,
    bottomRow,
    bodyW,
    bodyC,
  };
  TOP_ANALYSIS_CACHE.set(id, analysis);
  return analysis;
};

/**
 * Dresses a flat-lay `collection_*` top onto the base body with `top_cozy_cardigan`-grade neckline & shoulder
 * tailoring: exposes the character's real vertical neck stem & collarbone U/V scoop below the chin, clamps
 * shoulders flush to the trapezius slope, and finishes with a crisp 1px `#18181b` pixel-art outline.
 */
const drawFittedTop = (
  ctx: CanvasRenderingContext2D,
  trimmed: HTMLCanvasElement,
  id: string,
  view: 'front' | 'quarter' | 'rear'
) => {
  const a = analyzeTop(trimmed, id);
  if (!a) return;
  const quarter = view === 'quarter';
  const envTable = quarter ? QUARTER_BODY_ENVELOPE : FRONT_BODY_ENVELOPE;
  const armTable = quarter ? QUARTER_ARM_INNER : FRONT_ARM_INNER;
  const A = a.shoulderRow;
  const B = a.cuffRow;
  const H = a.hemRow;

  let srcY: (ty: number) => number;
  if (isShortSleeveCollectionTop(id)) {
    const s = (SHORT_HEM_Y - SHOULDER_Y) / Math.max(1, a.bottomRow - A);
    srcY = (ty) => A + (ty + 0.5 - SHOULDER_Y) / s;
  } else {
    const s = (WRIST_Y - SHOULDER_Y) / Math.max(1, B - A);
    const hemMapped = SHOULDER_Y + (H - A) * s;
    if (hemMapped >= MIN_HEM_Y || H >= B) {
      srcY = (ty) => A + (ty + 0.5 - SHOULDER_Y) / s;
    } else {
      // Cropped jackets: torso reaches the waistband while sleeve forearms still end at the wrists
      srcY = (ty) => {
        const t = ty + 0.5;
        if (t <= MIN_HEM_Y) return A + ((t - SHOULDER_Y) * (H - A)) / (MIN_HEM_Y - SHOULDER_Y);
        return H + ((t - MIN_HEM_Y) * (B - H)) / (WRIST_Y - MIN_HEM_Y);
      };
    }
  }

  const out = ctx.createImageData(GW, GH);
  const od = out.data;
  const put = (tx: number, ty: number, sxf: number, sr: number) => {
    const sx = Math.floor(sxf);
    if (tx < 0 || tx >= GW || sx < 0 || sx >= a.w) return;
    const si = (sr * a.w + sx) * 4;
    if ((a.data[si + 3] ?? 0) === 0) return;
    const di = (ty * GW + tx) * 4;
    od[di] = a.data[si] ?? 0;
    od[di + 1] = a.data[si + 1] ?? 0;
    od[di + 2] = a.data[si + 2] ?? 0;
    od[di + 3] = 255;
  };

  // Start at y = 65 (64 max for raised hood/stand-collar flanks) so y = 62..64 shows the real vertical neck stem!
  const topStartY =
    HOODIE_TOP_IDS.has(id) || STAND_COLLAR_TOP_IDS.has(id) ? 64 : 65;
  const kx = a.bodyW / TORSO_WIDTH;

  for (let ty = topStartY; ty < GH; ty += 1) {
    const sy = srcY(ty);
    if (sy < 0 || sy >= a.h) continue;
    const sr = Math.floor(sy);
    const Ls = a.left[sr]!;
    const Rs = a.right[sr]!;
    if (Ls < 0 || Rs < 0) continue;
    const splL = a.splitL[sr]!;
    const splR = a.splitR[sr]!;

    // Strict outer shoulder / collar clamp so NO pixels ever poke into empty air beside the chin/jaw!
    let clampL: number;
    let clampR: number;
    if (ty < 65) {
      if (HOODIE_TOP_IDS.has(id)) {
        clampL = quarter ? 61 : 60;
        clampR = quarter ? 98 : 99;
      } else {
        clampL = quarter ? 65 : 64;
        clampR = quarter ? 94 : 95;
      }
    } else {
      const yy = Math.min(126, ty);
      clampL = Math.round(lerpTable(envTable, yy, 1) - 1);
      clampR = Math.round(lerpTable(envTable, yy, 2) + 1);
    }

    // 1. TORSO (clamped tightly to the character's real shoulder slope)
    const txStart = Math.max(20, clampL);
    const txEnd = Math.min(140, clampR);
    for (let tx = txStart; tx <= txEnd; tx += 1) {
      const sx = a.bodyC + (tx + 0.5 - TORSO_CENTER_X) * kx;
      if (sx >= splL && sx <= splR) put(tx, ty, sx, sr);
    }

    // 2. SLEEVES: laid along the measured arm band from the outer arm edge to the armpit
    if (ty < 66 || sr > B) continue;
    const yy = Math.min(126, ty);
    const outL = lerpTable(envTable, yy, 1) - 1;
    const outR = lerpTable(envTable, yy, 2) + 1;
    const inL = lerpTable(armTable, yy, 1) + 1;
    const inR = lerpTable(armTable, yy, 2) - 1;
    if (Ls < splL - 1) {
      const span = Math.max(1, inL - outL + 1);
      for (let tx = Math.max(clampL, Math.floor(outL)); tx <= Math.floor(inL); tx += 1) {
        put(tx, ty, Ls + ((tx + 0.5 - outL) * (splL - Ls)) / span, sr);
      }
    }
    if (Rs > splR + 1) {
      const span = Math.max(1, outR - inR + 1);
      for (let tx = Math.floor(inR); tx <= Math.min(clampR, Math.floor(outR)); tx += 1) {
        put(tx, ty, splR + ((tx + 0.5 - inR) * (Rs - splR)) / span, sr);
      }
    }
  }

  const paintDark = (x: number, y: number) => {
    if (x < 0 || x >= GW || y < 0 || y >= GH) return;
    const di = (y * GW + x) * 4;
    od[di] = 24;
    od[di + 1] = 24;
    od[di + 2] = 27;
    od[di + 3] = 255;
  };

  // 3. CARVE GENUINE EXPOSED BARE-NECK & COLLARBONE OPENING + CRISP #18181b COLLAR OUTLINE!
  if (view !== 'rear') {
    const maxCutY = DEEP_V_NECK_TOP_IDS.has(id) ? 72 : 70;
    for (let ty = topStartY; ty <= maxCutY; ty += 1) {
      const bounds = getNeckCutoutBounds(id, ty, quarter);
      if (!bounds) continue;
      const [cL, cR] = bounds;
      for (let tx = cL; tx <= cR; tx += 1) {
        if (tx >= 0 && tx < GW) {
          const di = (ty * GW + tx) * 4;
          od[di + 3] = 0;
        }
      }
      if (cL - 1 >= 0 && (od[(ty * GW + (cL - 1)) * 4 + 3] ?? 0) > 0) paintDark(cL - 1, ty);
      if (cR + 1 < GW && (od[(ty * GW + (cR + 1)) * 4 + 3] ?? 0) > 0) paintDark(cR + 1, ty);
    }
    const botY = maxCutY + 1;
    const lastB = getNeckCutoutBounds(id, maxCutY, quarter);
    if (lastB && botY < GH) {
      for (let tx = lastB[0] - 1; tx <= lastB[1] + 1; tx += 1) {
        if (tx >= 0 && tx < GW && (od[(botY * GW + tx) * 4 + 3] ?? 0) > 0) {
          paintDark(tx, botY);
        }
      }
    }
  }

  // 4. Crisp 1px #18181b pixel-art outline around the ENTIRE outer garment silhouette
  const alphaCopy = new Uint8Array(GW * GH);
  for (let i = 0; i < GW * GH; i += 1) {
    alphaCopy[i] = od[i * 4 + 3] ?? 0;
  }
  for (let ty = topStartY; ty < GH - 1; ty += 1) {
    for (let tx = 25; tx < 135; tx += 1) {
      if ((alphaCopy[ty * GW + tx] ?? 0) === 0) continue;
      const touchesAir =
        (alphaCopy[(ty - 1) * GW + tx] ?? 0) === 0 ||
        (alphaCopy[(ty + 1) * GW + tx] ?? 0) === 0 ||
        (alphaCopy[ty * GW + tx - 1] ?? 0) === 0 ||
        (alphaCopy[ty * GW + tx + 1] ?? 0) === 0;
      if (touchesAir) {
        paintDark(tx, ty);
      }
    }
  }

  const layer = document.createElement('canvas');
  layer.width = GW;
  layer.height = GH;
  layer.getContext('2d')?.putImageData(out, 0, 0);
  ctx.drawImage(layer, 0, 0);
};

type ShoeFitSpec = {
  shoeY: number;
  shoeW: number;
  shoeH: number;
  leftX: number;
  rightX: number;
};

const getShoeFitSpec = (id: string): ShoeFitSpec => {
  // Tall white ankle-sock shoes
  if (/black_loafers|red_maryjanes|ribbon_shoes/.test(id)) {
    return { shoeY: 171, shoeW: 21, shoeH: 24, leftX: 48, rightX: 91 };
  }
  // Ankle & combat boots
  if (/boots/.test(id)) {
    return { shoeY: 172, shoeW: 22, shoeH: 23, leftX: 47, rightX: 91 };
  }
  // Sneakers & trainers
  if (/sneakers|trainers|runners/.test(id)) {
    return { shoeY: 178, shoeW: 22, shoeH: 17, leftX: 47, rightX: 91 };
  }
  // Loafers, heels, sandals, slippers
  return { shoeY: 180, shoeW: 21, shoeH: 15, leftX: 48, rightX: 91 };
};

const extractIndividualShoePair = (
  trimmed: HTMLCanvasElement
): [
  { x: number; y: number; w: number; h: number },
  { x: number; y: number; w: number; h: number },
] => {
  const mid = Math.floor(trimmed.width / 2);
  const ctx = trimmed.getContext('2d', { willReadFrequently: true });
  if (!ctx) {
    return [
      { x: 0, y: 0, w: mid, h: trimmed.height },
      { x: mid, y: 0, w: trimmed.width - mid, h: trimmed.height },
    ];
  }
  const d = ctx.getImageData(0, 0, trimmed.width, trimmed.height).data;
  const measureHalf = (x0: number, x1: number) => {
    let minX = x1;
    let minY = trimmed.height;
    let maxX = x0;
    let maxY = 0;
    for (let y = 0; y < trimmed.height; y += 1) {
      for (let x = x0; x < x1; x += 1) {
        if ((d[(y * trimmed.width + x) * 4 + 3] ?? 0) > 40) {
          if (x < minX) minX = x;
          if (y < minY) minY = y;
          if (x > maxX) maxX = x;
          if (y > maxY) maxY = y;
        }
      }
    }
    if (maxX <= minX || maxY <= minY) {
      return { x: x0, y: 0, w: Math.max(1, x1 - x0), h: trimmed.height };
    }
    return { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 };
  };
  return [measureHalf(0, mid), measureHalf(mid, trimmed.width)];
};

const getBottomFitRect = (
  id: string,
  view: 'front' | 'quarter' | 'rear'
): [number, number, number, number] => {
  const qShift = view === 'quarter' ? 1 : 0;
  if (id === 'collection_brown_cargo') return [51 + qShift, 110, 58, 52];
  if (/shorts/.test(id)) return [51 + qShift, 110, 58, 39];
  if (id === 'collection_plaid_maxi') return [48 + qShift, 109, 64, 73];
  if (id === 'collection_cream_skirt') return [49 + qShift, 109, 62, 57];
  if (/skirt/.test(id)) return [48 + qShift, 109, 64, 44];
  if (/skinny_jeans|khaki_trousers|navy_joggers/.test(id)) return [51 + qShift, 110, 58, 72];
  return [50 + qShift, 110, 60, 72];
};

const shadeRearSilhouette = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number
) => {
  const sy = Math.max(0, y);
  const sh = Math.min(GH - sy, height);
  if (width <= 0 || sh <= 0) return;
  const imgData = ctx.getImageData(x, sy, width, sh);
  const d = imgData.data;
  let rSum = 0;
  let gSum = 0;
  let bSum = 0;
  let count = 0;
  for (let i = 0; i < d.length; i += 4) {
    if ((d[i + 3] ?? 0) < 160) continue;
    const rr = d[i] ?? 0;
    const gg = d[i + 1] ?? 0;
    const bb = d[i + 2] ?? 0;
    if (rr + gg + bb < 105) continue;
    rSum += rr;
    gSum += gg;
    bSum += bb;
    count += 1;
  }
  const avgR = count > 0 ? rSum / count : 48;
  const avgG = count > 0 ? gSum / count : 56;
  const avgB = count > 0 ? bSum / count : 72;

  for (let i = 0; i < d.length; i += 4) {
    if ((d[i + 3] ?? 0) < 128) continue;
    const rr = d[i] ?? 0;
    const gg = d[i + 1] ?? 0;
    const bb = d[i + 2] ?? 0;
    // Preserve crisp dark pixel outlines while smoothing front buttons/zippers into natural rear cloth
    if (rr + gg + bb >= 95) {
      d[i] = Math.round((rr * 0.34 + avgR * 0.66) * 0.84);
      d[i + 1] = Math.round((gg * 0.34 + avgG * 0.66) * 0.84);
      d[i + 2] = Math.round((bb * 0.34 + avgB * 0.66) * 0.84);
    }
  }
  ctx.putImageData(imgData, x, sy);
};

const outlineSilhouette = (
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  w: number,
  h: number
) => {
  const sx = Math.max(0, Math.floor(x0) - 1);
  const sy = Math.max(0, Math.floor(y0) - 1);
  const ex = Math.min(GW, Math.ceil(x0 + w) + 1);
  const ey = Math.min(GH, Math.ceil(y0 + h) + 1);
  const bw = ex - sx;
  const bh = ey - sy;
  if (bw <= 2 || bh <= 2) return;

  const imgData = ctx.getImageData(sx, sy, bw, bh);
  const d = imgData.data;
  const alpha = new Uint8Array(bw * bh);
  for (let i = 0; i < bw * bh; i += 1) {
    alpha[i] = d[i * 4 + 3] ?? 0;
  }
  for (let y = 0; y < bh; y += 1) {
    for (let x = 0; x < bw; x += 1) {
      if ((alpha[y * bw + x] ?? 0) === 0) continue;
      const touchesAir =
        x === 0 ||
        x === bw - 1 ||
        y === 0 ||
        y === bh - 1 ||
        (alpha[(y - 1) * bw + x] ?? 0) === 0 ||
        (alpha[(y + 1) * bw + x] ?? 0) === 0 ||
        (alpha[y * bw + x - 1] ?? 0) === 0 ||
        (alpha[y * bw + x + 1] ?? 0) === 0;
      if (touchesAir) {
        const di = (y * bw + x) * 4;
        d[di] = 24;
        d[di + 1] = 24;
        d[di + 2] = 27;
        d[di + 3] = 255;
      }
    }
  }
  ctx.putImageData(imgData, sx, sy);
};

export const placeCollectionOnAvatar = (
  image: HTMLImageElement,
  slot: ItemSlot,
  id: string,
  view: 'front' | 'quarter' | 'rear' = 'front',
  equippedHeadId?: string
): HTMLCanvasElement => {
  const trimmed = trimCollectionImage(image, id);
  const canvas = document.createElement('canvas');
  canvas.width = GW;
  canvas.height = GH;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return canvas;
  ctx.imageSmoothingEnabled = false;

  if (slot === 'head') {
    if (id === 'collection_music_cap') {
      // Split-render at v=0.71 so the backwards cap sweatband sits cleanly at y=29..31 above eyebrows (y=34),
      // while both studio headphone earcups extend down to y=49 and 100% cover the real ears (y=37..47)!
      const splitSy = Math.round(trimmed.height * 0.71);
      const lowSh = Math.max(1, trimmed.height - splitSy);
      const halfSw = Math.floor(trimmed.width / 2);
      if (view === 'quarter') {
        ctx.drawImage(trimmed, 0, 0, trimmed.width, splitSy, 49, 5, 61, 27);
        ctx.drawImage(trimmed, 0, splitSy, halfSw, lowSh, 48, 32, 31, 17);
        ctx.drawImage(trimmed, halfSw, splitSy, trimmed.width - halfSw, lowSh, 93, 32, 17, 16);
      } else {
        ctx.drawImage(trimmed, 0, 0, trimmed.width, splitSy, 47, 5, 66, 27);
        ctx.drawImage(trimmed, 0, splitSy, trimmed.width, lowSh, 47, 32, 66, 17);
      }
      if (view === 'rear') {
        shadeRearSilhouette(ctx, 45, 4, 70, 47);
      }
      outlineSilhouette(ctx, 45, 4, 70, 47);
      return canvas;
    }

    let [x, y, width, height] =
      view === 'rear' ? [49, 4, 62, 33] : view === 'quarter' ? [51, 4, 59, 32] : [49, 4, 62, 32];
    if (id === 'collection_ruby_tiara') {
      [x, y, width, height] =
        view === 'quarter' ? [61, 3, 41, 18] : view === 'rear' ? [58, 4, 44, 17] : [58, 3, 44, 18];
    } else if (id === 'collection_clockwork_hat') {
      [x, y, width, height] =
        view === 'quarter' ? [49, 0, 63, 33] : view === 'rear' ? [47, 0, 66, 34] : [47, 0, 66, 33];
    } else if (id === 'collection_navy_cap') {
      [x, y, width, height] =
        view === 'quarter' ? [51, 3, 59, 32] : view === 'rear' ? [49, 3, 62, 33] : [49, 3, 62, 32];
    } else if (id === 'collection_bunny_beanie') {
      [x, y, width, height] =
        view === 'quarter' ? [46, 5, 68, 36] : view === 'rear' ? [45, 5, 70, 37] : [45, 5, 70, 36];
    } else if (id === 'collection_cream_beanie') {
      [x, y, width, height] =
        view === 'quarter' ? [51, 5, 59, 37] : view === 'rear' ? [49, 5, 62, 38] : [49, 5, 62, 37];
    } else if (id === 'collection_ruby_beret') {
      [x, y, width, height] =
        view === 'quarter' ? [51, 4, 59, 32] : view === 'rear' ? [49, 4, 62, 33] : [49, 4, 62, 32];
    } else if (/bucket/.test(id)) {
      [x, y, width, height] =
        view === 'quarter' ? [48, 4, 64, 38] : view === 'rear' ? [46, 4, 68, 39] : [46, 4, 68, 38];
    }
    ctx.drawImage(trimmed, x, y, width, height);
    if (view === 'rear') {
      shadeRearSilhouette(ctx, Math.max(0, x), Math.max(0, y), width, height);
    }
    outlineSilhouette(ctx, x, y, width, height);
    return canvas;
  }

  if (slot === 'top') {
    drawFittedTop(ctx, trimmed, id, view);
    if (view === 'rear') {
      shadeRearSilhouette(ctx, 34, 50, 92, 82);
    }
    return canvas;
  }

  if (slot === 'bottom') {
    const [bx, by, bw, bh] = getBottomFitRect(id, view);
    ctx.drawImage(trimmed, bx, by, bw, bh);
    if (view === 'rear') {
      shadeRearSilhouette(ctx, bx, by, bw, bh);
    }
    return canvas;
  }

  if (slot === 'shoes') {
    const spec = getShoeFitSpec(id);
    const [leftBox, rightBox] = extractIndividualShoePair(trimmed);
    const qLeftShift = view === 'quarter' ? 1 : 0;
    const qRightShift = view === 'quarter' ? 2 : 0;
    ctx.drawImage(
      trimmed,
      leftBox.x,
      leftBox.y,
      leftBox.w,
      leftBox.h,
      spec.leftX + qLeftShift,
      spec.shoeY,
      spec.shoeW,
      spec.shoeH
    );
    ctx.drawImage(
      trimmed,
      rightBox.x,
      rightBox.y,
      rightBox.w,
      rightBox.h,
      spec.rightX + qRightShift,
      spec.shoeY,
      spec.shoeW,
      spec.shoeH
    );
    return canvas;
  }

  // ACCESSORY SLOT
  if (id === 'collection_butterfly_wings') {
    const [wx, wy, ww, wh] = view === 'quarter' ? [28, 52, 102, 68] : [25, 52, 110, 68];
    ctx.drawImage(trimmed, wx, wy, ww, wh);
    return canvas;
  }

  if (id === 'collection_black_backpack') {
    if (view === 'rear') {
      ctx.drawImage(trimmed, 54, 66, 52, 58);
    } else {
      // Back silhouette peeking behind shoulders + crisp front shoulder straps!
      const shift = view === 'quarter' ? 1 : 0;
      ctx.drawImage(trimmed, 52 + shift, 64, 56, 54);
      ctx.fillStyle = '#18181b';
      ctx.fillRect(59 + shift, 65, 5, 27);
      ctx.fillRect(96 + shift, 65, 5, 27);
      ctx.fillStyle = '#2d3340';
      ctx.fillRect(60 + shift, 66, 3, 25);
      ctx.fillRect(97 + shift, 66, 3, 25);
    }
    return canvas;
  }

  if (id === 'collection_black_sling') {
    // True diagonal crossbody bag across torso from left shoulder to right hip!
    if (view === 'rear') {
      ctx.save();
      ctx.translate(GW, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(trimmed, 58, 65, 46, 66);
      ctx.restore();
      shadeRearSilhouette(ctx, 50, 64, 60, 70);
    } else {
      const sx = view === 'quarter' ? 60 : 58;
      ctx.drawImage(trimmed, sx, 65, 47, 67);
    }
    return canvas;
  }

  if (id === 'collection_canvas_tote') {
    const tx = view === 'quarter' ? 33 : 30;
    const ty = view === 'quarter' ? 118 : 117;
    ctx.drawImage(trimmed, tx, ty, 25, 35);
    return canvas;
  }

  if (id === 'collection_shiba_charms') {
    // Cute Shiba Inu shoe charms perched right on left & right shoes!
    const [leftCharm, rightCharm] = extractIndividualShoePair(trimmed);
    const qL = view === 'quarter' ? 1 : 0;
    const qR = view === 'quarter' ? 2 : 0;
    ctx.drawImage(trimmed, leftCharm.x, leftCharm.y, leftCharm.w, leftCharm.h, 50 + qL, 180, 17, 14);
    ctx.drawImage(
      trimmed,
      rightCharm.x,
      rightCharm.y,
      rightCharm.w,
      rightCharm.h,
      93 + qR,
      180,
      17,
      14
    );
    return canvas;
  }

  if (id === 'collection_cream_headphones') {
    if (equippedHeadId && BULKY_HEADGEAR_IDS.has(equippedHeadId)) {
      // Wear studio headphones draped coolly around the neck so frog/propeller/dino hats never clip!
      const nx = view === 'quarter' ? 60 : 58;
      ctx.drawImage(trimmed, nx, 53, 44, 22);
      outlineSilhouette(ctx, nx, 53, 44, 22);
    } else if (view === 'quarter') {
      const splitSy = Math.round(trimmed.height * 0.62);
      const lowSh = Math.max(1, trimmed.height - splitSy);
      const halfSw = Math.floor(trimmed.width / 2);
      ctx.drawImage(trimmed, 0, 0, trimmed.width, splitSy, 49, 7, 60, 26);
      ctx.drawImage(trimmed, 0, splitSy, halfSw, lowSh, 48, 33, 31, 16);
      ctx.drawImage(trimmed, halfSw, splitSy, trimmed.width - halfSw, lowSh, 93, 33, 17, 15);
      outlineSilhouette(ctx, 46, 6, 66, 45);
    } else {
      ctx.drawImage(trimmed, 47, 7, 66, 42);
      if (view === 'rear') {
        shadeRearSilhouette(ctx, 47, 7, 66, 42);
      }
      outlineSilhouette(ctx, 47, 7, 66, 42);
    }
    return canvas;
  }

  if (/glasses|visor|rounds/.test(id)) {
    const [gx, gy, gw, gh] = view === 'quarter' ? [65, 34, 37, 13] : [59, 34, 42, 13];
    ctx.drawImage(trimmed, gx, gy, gw, gh);
    return canvas;
  }

  ctx.drawImage(trimmed, 30, 114, 28, 38);
  return canvas;
};

/**
 * Generates a real 4-frame (640x200) 3/4 walking stride strip for any `collection_*` top, bottom, or shoe
 * so newly added garments walk and swing naturally in lockstep with the character's striding legs & arms!
 */
export const buildCollectionStrideStrip = (
  image: HTMLImageElement,
  slot: ItemSlot,
  id: string
): HTMLCanvasElement => {
  const strip = document.createElement('canvas');
  strip.width = GW * 4;
  strip.height = GH;
  const ctx = strip.getContext('2d');
  if (!ctx) return strip;
  ctx.imageSmoothingEnabled = false;

  const trimmed = trimCollectionImage(image, id);

  if (slot === 'shoes') {
    const spec = getShoeFitSpec(id);
    const [leftBox, rightBox] = extractIndividualShoePair(trimmed);
    const footPoses: Array<[[number, number], [number, number]]> = [
      [
        [41, 193],
        [114, 193],
      ],
      [
        [56, 195],
        [103, 194],
      ],
      [
        [48, 193],
        [110, 193],
      ],
      [
        [56, 195],
        [104, 195],
      ],
    ];
    footPoses.forEach(([lFoot, rFoot], fIdx) => {
      const ox = fIdx * GW;
      ctx.drawImage(
        trimmed,
        leftBox.x,
        leftBox.y,
        leftBox.w,
        leftBox.h,
        ox + Math.round(lFoot[0] - spec.shoeW / 2),
        lFoot[1] - spec.shoeH,
        spec.shoeW,
        spec.shoeH
      );
      ctx.drawImage(
        trimmed,
        rightBox.x,
        rightBox.y,
        rightBox.w,
        rightBox.h,
        ox + Math.round(rFoot[0] - spec.shoeW / 2),
        rFoot[1] - spec.shoeH,
        spec.shoeW,
        spec.shoeH
      );
    });
    return strip;
  }

  if (slot === 'bottom') {
    const qtrFrame = placeCollectionOnAvatar(image, 'bottom', id, 'quarter');
    const [bx, by, bw, bh] = getBottomFitRect(id, 'quarter');
    const isSkirt = /skirt|plaid_maxi/.test(id);
    const waistH = Math.min(20, Math.round(bh * 0.3));
    const legY = by + waistH;
    const legH = Math.max(8, bh - waistH);
    const midX = bx + Math.floor(bw / 2);

    // 4-frame leg stride horizontal offsets at hem (sheared smoothly from hip down to ankle!)
    const legSwings: Array<[number, number]> = [
      [-15, 16], // stride_a: back leg -15px, front leg +16px
      [-1, 1], // pass_a
      [-10, 11], // stride_b
      [0, 0], // pass_b
    ];

    legSwings.forEach(([lShift, rShift], fIdx) => {
      const ox = fIdx * GW;
      // Waistband stays locked to hips
      ctx.drawImage(qtrFrame, 0, by, GW, waistH, ox, by, GW, waistH);

      const bands = 8;
      for (let b = 0; b < bands; b += 1) {
        const y0 = legY + Math.floor((b * legH) / bands);
        const y1 = legY + Math.floor(((b + 1) * legH) / bands);
        const bandH = y1 - y0;
        if (bandH <= 0) continue;
        const t = (b + 0.5) / bands;

        if (isSkirt) {
          // Skirt flares & sways smoothly across the striding knees
          const flareW = Math.round(bw + Math.abs(rShift - lShift) * 0.55 * t);
          const flareX = Math.round(bx + ((lShift + rShift) * 0.4 * t) - (flareW - bw) / 2);
          ctx.drawImage(qtrFrame, bx, y0, bw, bandH, ox + flareX, y0, flareW, bandH);
        } else {
          // Left & right pant legs pivot cleanly from hip to striding ankles!
          const lDx = Math.round(lShift * t);
          const rDx = Math.round(rShift * t);
          ctx.drawImage(qtrFrame, 0, y0, midX, bandH, ox + lDx, y0, midX, bandH);
          ctx.drawImage(
            qtrFrame,
            midX,
            y0,
            GW - midX,
            bandH,
            ox + midX + rDx,
            y0,
            GW - midX,
            bandH
          );
        }
      }
    });
    return strip;
  }

  // TOP 4-frame arm-swing stride strip
  const qtrTop = placeCollectionOnAvatar(image, 'top', id, 'quarter');
  const armOffsets: Array<[number, number, number, number]> = [
    [3, -1, -1, 1],
    [0, 0, 0, 0],
    [-2, 1, 2, -1],
    [0, 0, 0, 0],
  ];
  armOffsets.forEach(([ldx, ldy, rdx, rdy], fIdx) => {
    const ox = fIdx * GW;
    // Far sleeve -> Near sleeve -> Core torso
    ctx.drawImage(qtrTop, 96, 0, GW - 96, GH, ox + 96 + rdx, rdy, GW - 96, GH);
    ctx.drawImage(qtrTop, 0, 0, 60, GH, ox + ldx, ldy, 60, GH);
    ctx.drawImage(qtrTop, 58, 0, 40, GH, ox + 58, 0, 40, GH);
  });
  return strip;
};

/**
 * Generates a real 3-frame (480x200) front runway crossover catwalk strip for `collection_*` tops, bottoms, and shoes!
 */
export const buildCollectionCatwalkStrip = (
  image: HTMLImageElement,
  slot: ItemSlot,
  id: string
): HTMLCanvasElement => {
  const strip = document.createElement('canvas');
  strip.width = GW * 3;
  strip.height = GH;
  const ctx = strip.getContext('2d');
  if (!ctx) return strip;
  ctx.imageSmoothingEnabled = false;

  const trimmed = trimCollectionImage(image, id);

  if (slot === 'shoes') {
    const spec = getShoeFitSpec(id);
    const [leftBox, rightBox] = extractIndividualShoePair(trimmed);
    const poses: Array<[[number, number], [number, number]]> = [
      [
        [62, 195],
        [98, 193],
      ],
      [
        [62, 193],
        [98, 195],
      ],
      [
        [58, 195],
        [102, 195],
      ],
    ];
    poses.forEach(([lF, rF], idx) => {
      const ox = idx * GW;
      ctx.drawImage(
        trimmed,
        leftBox.x,
        leftBox.y,
        leftBox.w,
        leftBox.h,
        ox + Math.round(lF[0] - spec.shoeW / 2),
        lF[1] - spec.shoeH,
        spec.shoeW,
        spec.shoeH
      );
      ctx.drawImage(
        trimmed,
        rightBox.x,
        rightBox.y,
        rightBox.w,
        rightBox.h,
        ox + Math.round(rF[0] - spec.shoeW / 2),
        rF[1] - spec.shoeH,
        spec.shoeW,
        spec.shoeH
      );
    });
    return strip;
  }

  const front = placeCollectionOnAvatar(image, slot, id, 'front');
  if (slot === 'bottom') {
    // Crossover hip & leg poise across 3 runway beats
    [1, -1, 0].forEach((sway, idx) => {
      ctx.drawImage(front, idx * GW + sway, 0);
    });
    return strip;
  }

  // Top runway shoulder counter-poise
  [-1, 1, 0].forEach((sway, idx) => {
    ctx.drawImage(front, idx * GW + sway, 0);
  });
  return strip;
};

/**
 * Renders ANY owned top or bottom (both classic catalog and 65-piece collection) suspended from a crisp
 * pixel-art wooden shoulder hanger or wooden clip-hanger with a silver metal J-hook (`y = 0..14`) that hooks
 * directly around the boutique wardrobe's grey metal hanging rod!
 */
export const renderWardrobeHangingDataUrl = (
  image: HTMLImageElement,
  slot: 'top' | 'bottom',
  id: string,
  pose: 'angled' | 'front'
): string => {
  const key = `${id}:${slot}:${pose}`;
  const cached = WARDROBE_PIECE_CACHE.get(key);
  if (cached) return cached;

  const CW = 96;
  const CH = 152;
  const c = document.createElement('canvas');
  c.width = CW;
  c.height = CH;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  if (!ctx) return '';
  ctx.imageSmoothingEnabled = false;

  // Crop source tightly so garment shoulders/waistband touch the wooden hanger with 0px air gap!
  let srcCanvas: HTMLCanvasElement;
  if (id.startsWith('collection_')) {
    srcCanvas = trimCollectionImage(image, id);
  } else {
    const tmp = document.createElement('canvas');
    tmp.width = image.naturalWidth;
    tmp.height = image.naturalHeight;
    const tctx = tmp.getContext('2d', { willReadFrequently: true });
    if (tctx) {
      tctx.drawImage(image, 0, 0);
      const d = tctx.getImageData(0, 0, tmp.width, tmp.height).data;
      let minX = tmp.width;
      let minY = tmp.height;
      let maxX = -1;
      let maxY = -1;
      for (let y = 0; y < tmp.height; y += 1) {
        for (let x = 0; x < tmp.width; x += 1) {
          if ((d[(y * tmp.width + x) * 4 + 3] ?? 0) > 32) {
            if (x < minX) minX = x;
            if (y < minY) minY = y;
            if (x > maxX) maxX = x;
            if (y > maxY) maxY = y;
          }
        }
      }
      if (maxX >= minX && maxY >= minY) {
        const tw = maxX - minX + 1;
        const th = maxY - minY + 1;
        const cropped = document.createElement('canvas');
        cropped.width = tw;
        cropped.height = th;
        cropped.getContext('2d')?.drawImage(tmp, minX, minY, tw, th, 0, 0, tw, th);
        srcCanvas = cropped;
      } else {
        srcCanvas = tmp;
      }
    } else {
      srcCanvas = tmp;
    }
  }

  const pxRect = (x: number, y: number, w: number, h: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  };

  // 1. Crisp Pixel-Art Silver Metal J-Hook (hooks over the grey metal rod at y = 3..9!)
  const hx = 48;
  pxRect(hx - 4, 1, 8, 2, '#18181b');
  pxRect(hx - 3, 2, 6, 2, '#f1f5f9');
  pxRect(hx - 5, 3, 3, 5, '#18181b');
  pxRect(hx - 4, 3, 2, 4, '#cbd5e1');
  pxRect(hx + 1, 3, 4, 11, '#18181b');
  pxRect(hx + 2, 3, 2, 10, '#e2e8f0');
  pxRect(hx - 1, 12, 4, 5, '#18181b');
  pxRect(hx, 12, 2, 4, '#94a3b8');

  if (pose === 'front') {
    if (slot === 'top') {
      // Wide Wooden Shoulder Hanger + Full Crisp Front Garment
      pxRect(20, 16, 56, 5, '#18181b');
      pxRect(21, 17, 54, 3, '#b45309');
      pxRect(24, 17, 48, 1, '#f59e0b');
      ctx.drawImage(srcCanvas, 10, 19, 76, 116);
    } else {
      // Wide Wooden Trouser Clip-Hanger + Full Crisp Front Pants/Skirt
      pxRect(22, 16, 52, 5, '#18181b');
      pxRect(23, 17, 50, 3, '#92400e');
      pxRect(24, 17, 48, 1, '#d97706');
      ctx.drawImage(srcCanvas, 18, 21, 60, 118);
      // Silver pinch-clips gripping waistband
      pxRect(27, 19, 5, 7, '#18181b');
      pxRect(28, 20, 3, 5, '#e2e8f0');
      pxRect(64, 19, 5, 7, '#18181b');
      pxRect(65, 20, 3, 5, '#e2e8f0');
    }
  } else {
    // ANGLED (~68° oblique compact side-hung profile inside the closet!)
    if (slot === 'top') {
      // Oblique foreshortened wooden hanger shoulder bar
      pxRect(35, 15, 24, 4, '#18181b');
      pxRect(36, 16, 22, 2, '#b45309');
      pxRect(37, 16, 12, 1, '#f59e0b');

      // Draw garment folded into compact oblique hanging slice with diagonal perspective shear
      const gw = 30;
      const gh = 118;
      const gx0 = 33;
      const gy0 = 18;
      const strips = 10;
      for (let s = 0; s < strips; s += 1) {
        const sx0 = Math.floor((s * srcCanvas.width) / strips);
        const sx1 = Math.floor(((s + 1) * srcCanvas.width) / strips);
        const sw = Math.max(1, sx1 - sx0);
        const dx0 = gx0 + Math.floor((s * gw) / strips);
        const dx1 = gx0 + Math.floor(((s + 1) * gw) / strips);
        const dw = Math.max(1, dx1 - dx0);
        const yShear = Math.round((s / strips) * 4) - 2;
        ctx.drawImage(srcCanvas, sx0, 0, sw, srcCanvas.height, dx0, gy0 + yShear, dw, gh);
      }
    } else {
      // Oblique foreshortened wooden trouser clip-hanger
      pxRect(36, 15, 22, 4, '#18181b');
      pxRect(37, 16, 20, 2, '#92400e');
      const gw = 24;
      const gh = 116;
      const gx0 = 36;
      const gy0 = 19;
      const strips = 8;
      for (let s = 0; s < strips; s += 1) {
        const sx0 = Math.floor((s * srcCanvas.width) / strips);
        const sx1 = Math.floor(((s + 1) * srcCanvas.width) / strips);
        const sw = Math.max(1, sx1 - sx0);
        const dx0 = gx0 + Math.floor((s * gw) / strips);
        const dx1 = gx0 + Math.floor(((s + 1) * gw) / strips);
        const dw = Math.max(1, dx1 - dx0);
        const yShear = Math.round((s / strips) * 3) - 1;
        ctx.drawImage(srcCanvas, sx0, 0, sw, srcCanvas.height, dx0, gy0 + yShear, dw, gh);
      }
      // Oblique front & rear clips gripping folded waistband
      pxRect(38, 17, 4, 6, '#18181b');
      pxRect(39, 18, 2, 4, '#cbd5e1');
      pxRect(52, 18, 4, 6, '#18181b');
      pxRect(53, 19, 2, 4, '#94a3b8');
    }

    // Subtle closet interior depth shading on the deeper right fold + crisp pixel outline
    const idata = ctx.getImageData(0, 18, CW, CH - 18);
    const d = idata.data;
    for (let y = 0; y < CH - 18; y += 1) {
      for (let x = 0; x < CW; x += 1) {
        const i = (y * CW + x) * 4;
        if ((d[i + 3] ?? 0) > 100) {
          const shade = x > 50 ? 0.78 : 0.92;
          if ((d[i] ?? 0) + (d[i + 1] ?? 0) + (d[i + 2] ?? 0) > 90) {
            d[i] = Math.round((d[i] ?? 0) * shade);
            d[i + 1] = Math.round((d[i + 1] ?? 0) * shade);
            d[i + 2] = Math.round((d[i + 2] ?? 0) * shade);
          }
        }
      }
    }
    ctx.putImageData(idata, 0, 18);
  }

  const url = c.toDataURL('image/png');
  WARDROBE_PIECE_CACHE.set(key, url);
  return url;
};
