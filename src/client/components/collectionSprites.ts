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

const OPEN_TOE_COLLECTION_SHOES = new Set([
  'collection_golden_heels',
  'collection_brown_sandals',
  'collection_tan_slippers',
]);

const WIDE_BRIM_OR_TALL_CROWN_HEAD_IDS = new Set([
  'head_meme_nonla',
  'head_odd_mushroom',
  'head_br_carnival_plume',
  'head_odd_propeller',
  'collection_clockwork_hat',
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
  // 3D Plush Shiba Inu Slippers
  if (id === 'collection_shiba_charms') {
    return { shoeY: 171, shoeW: 24, shoeH: 22, leftX: 47, rightX: 89 };
  }
  // Tall white ankle-sock shoes
  if (/black_loafers|red_maryjanes|ribbon_shoes/.test(id)) {
    return { shoeY: 169, shoeW: 23, shoeH: 24, leftX: 48, rightX: 89 };
  }
  // Ankle & combat boots
  if (/boots/.test(id)) {
    return { shoeY: 170, shoeW: 23, shoeH: 23, leftX: 48, rightX: 89 };
  }
  // Sneakers & trainers
  if (/sneakers|trainers|runners/.test(id)) {
    return { shoeY: 175, shoeW: 23, shoeH: 18, leftX: 48, rightX: 89 };
  }
  // Loafers, heels, sandals, slippers
  return { shoeY: 176, shoeW: 22, shoeH: 17, leftX: 48, rightX: 90 };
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

const getBottomEndY = (id: string): number => {
  if (/shorts/.test(id)) return 150;
  if (id === 'collection_plaid_maxi') return 182;
  if (id === 'collection_cream_skirt') return 166;
  if (/skirt/.test(id)) return 149;
  return 182;
};

const getBottomFitRect = (
  id: string,
  view: 'front' | 'quarter' | 'rear'
): [number, number, number, number] => {
  const qShift = view === 'quarter' ? 1 : 0;
  const endY = getBottomEndY(id);
  return [49 + qShift, 114, 62, endY - 114 + 1];
};

const FRONT_LEG_OUTER: Array<[number, number, number]> = [
  [114, 58, 101],
  [122, 58, 101],
  [128, 56, 103],
  [136, 55, 104],
  [150, 53, 106],
  [164, 52, 107],
  [174, 50, 109],
  [182, 50, 109],
];

const WIDE_LEG_OUTER: Array<[number, number, number]> = [
  [114, 58, 101],
  [122, 58, 101],
  [127, 56, 103],
  [136, 54, 105],
  [152, 51, 108],
  [172, 49, 110],
  [182, 49, 110],
];

const LEG_INNER_GAP: Array<[number, number, number]> = [
  [136, 78, 81],
  [144, 77, 82],
  [152, 75, 84],
  [168, 70, 89],
  [182, 69, 90],
];

/**
 * Tailors all 15 `collection_*` trousers, joggers, cargos, jeans, shorts, and skirts onto the base lower body:
 * locks the waistband (`y = 114..122`) to `x = 58..101` (`44px`) so it sits 100% flush under every shirt hem
 * with zero hip bulge, aligns left & right pant legs to the A-stance leg silhouette, and adds a crisp 1px `#18181b` outline.
 */
const drawFittedBottom = (
  ctx: CanvasRenderingContext2D,
  trimmed: HTMLCanvasElement,
  id: string,
  view: 'front' | 'quarter' | 'rear'
) => {
  const sw = trimmed.width;
  const sh = trimmed.height;
  const tctx = trimmed.getContext('2d', { willReadFrequently: true });
  if (!tctx || sw < 6 || sh < 6) return;
  const sd = tctx.getImageData(0, 0, sw, sh).data;
  const opaque = (x: number, y: number) => (sd[(y * sw + x) * 4 + 3] ?? 0) > 40;

  const rowL = new Array<number>(sh).fill(-1);
  const rowR = new Array<number>(sh).fill(-1);
  const splitLEnd = new Array<number>(sh).fill(-1);
  const splitRStart = new Array<number>(sh).fill(-1);
  const midX = Math.floor(sw / 2);

  for (let y = 0; y < sh; y += 1) {
    let l = -1;
    let r = -1;
    for (let x = 0; x < sw; x += 1) {
      if (opaque(x, y)) {
        if (l < 0) l = x;
        r = x;
      }
    }
    rowL[y] = l;
    rowR[y] = r;
    if (l >= 0 && r > l) {
      // Detect inner leg gap near horizontal center for pants/shorts
      let bestGapW = 0;
      let bestGapL = -1;
      let bestGapR = -1;
      const band0 = Math.max(l + 4, Math.floor(sw * 0.3));
      const band1 = Math.min(r - 4, Math.ceil(sw * 0.7));
      let x = band0;
      while (x <= band1) {
        if (!opaque(x, y)) {
          const gs = x;
          while (x <= band1 && !opaque(x, y)) x += 1;
          const gw = x - gs;
          if (gw > bestGapW && gs > l + 3 && x - 1 < r - 3) {
            bestGapW = gw;
            bestGapL = gs - 1;
            bestGapR = x;
          }
        } else {
          x += 1;
        }
      }
      if (bestGapW >= 2) {
        splitLEnd[y] = bestGapL;
        splitRStart[y] = bestGapR;
      } else {
        splitLEnd[y] = Math.max(l + 1, Math.min(r - 1, midX - 1));
        splitRStart[y] = Math.min(r - 1, Math.max(l + 1, midX + 1));
      }
    }
  }

  // Smooth rowL/rowR slightly so pocket flaps don't create jagged horizontal jumps
  let topSrcY = 0;
  let botSrcY = sh - 1;
  while (topSrcY < sh && rowL[topSrcY]! < 0) topSrcY += 1;
  while (botSrcY > topSrcY && rowL[botSrcY]! < 0) botSrcY -= 1;
  const activeSrcH = Math.max(1, botSrcY - topSrcY + 1);

  const topY = 114;
  const endY = getBottomEndY(id);
  const targetH = Math.max(1, endY - topY + 1);
  const isSkirt = /skirt|plaid_maxi/.test(id);
  const isWidePant = /cargo|star_jeans/.test(id);
  const qShift = view === 'quarter' ? 0 : 0;

  const out = ctx.createImageData(GW, GH);
  const od = out.data;
  const sampleNearestOpaque = (sxf: number, sr: number, minX: number, maxX: number): number => {
    const base = Math.max(minX, Math.min(maxX, Math.floor(sxf)));
    if (opaque(base, sr)) return base;
    for (let d = 1; d <= 5; d += 1) {
      if (base - d >= minX && opaque(base - d, sr)) return base - d;
      if (base + d <= maxX && opaque(base + d, sr)) return base + d;
    }
    return -1;
  };

  const put = (tx: number, ty: number, sx: number, sr: number) => {
    if (tx < 0 || tx >= GW || ty < 0 || ty >= GH || sx < 0 || sx >= sw) return;
    const si = (sr * sw + sx) * 4;
    if ((sd[si + 3] ?? 0) <= 40) return;
    const di = (ty * GW + tx) * 4;
    od[di] = sd[si] ?? 0;
    od[di + 1] = sd[si + 1] ?? 0;
    od[di + 2] = sd[si + 2] ?? 0;
    od[di + 3] = 255;
  };

  for (let ty = topY; ty <= endY; ty += 1) {
    const v = (ty - topY) / Math.max(1, targetH - 1);
    const sr = Math.min(botSrcY, topSrcY + Math.floor(v * (activeSrcH - 1) + 0.5));
    const sL = rowL[sr]!;
    const sR = rowR[sr]!;
    if (sL < 0 || sR <= sL) continue;

    if (isSkirt) {
      const hemHalfW =
        id === 'collection_plaid_maxi' || id === 'collection_cream_skirt' ? 30.5 : 28.5;
      const flareT = ty <= 121 ? 0 : (ty - 121) / Math.max(1, endY - 121);
      const halfW = 21.5 + flareT * (hemHalfW - 21.5);
      const cx = 79.5 + qShift;
      const tL = Math.round(cx - halfW);
      const tR = Math.round(cx + halfW);
      const spanT = Math.max(1, tR - tL);
      const spanS = Math.max(1, sR - sL);
      for (let tx = tL; tx <= tR; tx += 1) {
        const sxf = sL + ((tx - tL) * spanS) / spanT;
        const sx = sampleNearestOpaque(sxf, sr, sL, sR);
        if (sx >= 0) put(tx, ty, sx, sr);
      }
      continue;
    }

    // Trousers, Jeans, Cargos, Joggers, Shorts
    const outerTable = isWidePant ? WIDE_LEG_OUTER : FRONT_LEG_OUTER;
    const tOutL = Math.round(lerpTable(outerTable, ty, 1)) + qShift;
    const tOutR = Math.round(lerpTable(outerTable, ty, 2)) + qShift;

    if (ty < 136) {
      // Solid waist & hip block strictly clamped to torso width (x = 58..101 at y = 114..122)
      const spanT = Math.max(1, tOutR - tOutL);
      const spanS = Math.max(1, sR - sL);
      for (let tx = tOutL; tx <= tOutR; tx += 1) {
        const sxf = sL + ((tx - tOutL) * spanS) / spanT;
        const sx = sampleNearestOpaque(sxf, sr, sL, sR);
        if (sx >= 0) put(tx, ty, sx, sr);
      }
    } else {
      // Separated left & right A-stance legs aligned 1:1 with character's real legs!
      const rawInL = Math.round(lerpTable(LEG_INNER_GAP, ty, 1)) + qShift;
      const rawInR = Math.round(lerpTable(LEG_INNER_GAP, ty, 2)) + qShift;
      const tInL = isWidePant ? Math.min(79, rawInL + 1) : rawInL;
      const tInR = isWidePant ? Math.max(80, rawInR - 1) : rawInR;

      const sLEnd = Math.max(sL + 1, splitLEnd[sr]!);
      const sRStart = Math.min(sR - 1, splitRStart[sr]!);

      const spanTL = Math.max(1, tInL - tOutL);
      const spanSL = Math.max(1, sLEnd - sL);
      for (let tx = tOutL; tx <= tInL; tx += 1) {
        const sxf = sL + ((tx - tOutL) * spanSL) / spanTL;
        const sx = sampleNearestOpaque(sxf, sr, sL, sLEnd);
        if (sx >= 0) put(tx, ty, sx, sr);
      }

      const spanTR = Math.max(1, tOutR - tInR);
      const spanSR = Math.max(1, sR - sRStart);
      for (let tx = tInR; tx <= tOutR; tx += 1) {
        const sxf = sRStart + ((tx - tInR) * spanSR) / spanTR;
        const sx = sampleNearestOpaque(sxf, sr, sRStart, sR);
        if (sx >= 0) put(tx, ty, sx, sr);
      }
    }
  }

  const layer = document.createElement('canvas');
  layer.width = GW;
  layer.height = GH;
  layer.getContext('2d')?.putImageData(out, 0, 0);
  ctx.drawImage(layer, 0, 0);
  if (view === 'rear') {
    shadeRearSilhouette(ctx, 45, topY - 1, 70, targetH + 3);
  }
  outlineSilhouette(ctx, 45, topY - 1, 70, targetH + 3);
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

/**
 * Sculpts a crisp L-shaped 3/4 right-facing side-profile pixel shoe (`dw x dh`) from `rightBox`:
 * - Ankle collar / sock / boot shaft (`dx = 1..16`, center `8.5`) aligns 1:1 under the character's ankle & pant cuff.
 * - Vamp, tongue, laces, or straps slope diagonally forward-right into a rounded right-pointing toe & full outsole.
 * - Open-toe sandals/slippers/heels enclose a natural right-pointing foot instep & toes inside the straps!
 */
const buildRightFacing34ShoeCanvas = (
  trimmed: HTMLCanvasElement,
  id: string,
  rightBox: { x: number; y: number; w: number; h: number },
  dw: number,
  dh: number,
  shade = 1.0
): HTMLCanvasElement => {
  const out = document.createElement('canvas');
  out.width = dw;
  out.height = dh;
  const octx = out.getContext('2d', { willReadFrequently: true });
  const sctx = trimmed.getContext('2d', { willReadFrequently: true });
  if (!octx || !sctx || dw < 8 || dh < 6) return out;

  const sw = trimmed.width;
  const sd = sctx.getImageData(0, 0, sw, trimmed.height).data;
  const imgData = octx.createImageData(dw, dh);
  const od = imgData.data;

  const isTall = /boots|black_loafers|red_maryjanes|ribbon_shoes/.test(id);
  const isOpenToe = OPEN_TOE_COLLECTION_SHOES.has(id);
  const collarEnd = isTall ? 0.46 : isOpenToe ? 0.28 : 0.34;
  const collarRight = Math.min(dw - 4, 16);

  const bx0 = rightBox.x;
  const bx1 = Math.min(sw - 1, rightBox.x + rightBox.w - 1);
  const by0 = rightBox.y;
  const by1 = Math.min(trimmed.height - 1, rightBox.y + rightBox.h - 1);

  const rowMinX = new Int32Array(rightBox.h).fill(-1);
  const rowMaxX = new Int32Array(rightBox.h).fill(-1);
  for (let ry = 0; ry < rightBox.h; ry += 1) {
    const sy = Math.min(by1, by0 + ry);
    let l = -1;
    let r = -1;
    for (let sx = bx0; sx <= bx1; sx += 1) {
      if ((sd[(sy * sw + sx) * 4 + 3] ?? 0) > 45) {
        if (l < 0) l = sx;
        r = sx;
      }
    }
    rowMinX[ry] = l;
    rowMaxX[ry] = r;
  }

  for (let ty = 0; ty < dh; ty += 1) {
    const v = ty / Math.max(1, dh - 1);
    let tL: number;
    let tR: number;
    if (v <= collarEnd) {
      tL = 1;
      tR = collarRight;
    } else if (v <= 0.8) {
      const p = (v - collarEnd) / Math.max(0.01, 0.8 - collarEnd);
      tL = 0;
      tR = Math.round(collarRight + (dw - 1 - collarRight) * Math.pow(p, 0.72));
    } else {
      tL = v > 0.93 ? 1 : 0;
      tR = v > 0.93 ? dw - 2 : dw - 1;
    }

    const ry = Math.min(rightBox.h - 1, Math.max(0, Math.round(v * (rightBox.h - 1))));
    let sL = rowMinX[ry] ?? -1;
    let sR = rowMaxX[ry] ?? -1;
    let sy = by0 + ry;
    if (sL < 0 || sR <= sL) {
      for (let d = 1; d <= 6; d += 1) {
        if (ry - d >= 0 && (rowMinX[ry - d] ?? -1) >= 0) {
          sL = rowMinX[ry - d]!;
          sR = rowMaxX[ry - d]!;
          sy = by0 + ry - d;
          break;
        }
        if (ry + d < rightBox.h && (rowMinX[ry + d] ?? -1) >= 0) {
          sL = rowMinX[ry + d]!;
          sR = rowMaxX[ry + d]!;
          sy = by0 + ry + d;
          break;
        }
      }
    }

    // For open-toe footwear, paint an enclosed anatomical right-facing foot instep & toes underneath the straps!
    if (isOpenToe && ty >= 1 && ty <= dh - 3) {
      const footL = Math.max(1, tL + 1);
      const footR = Math.max(footL, tR - 1);
      for (let tx = footL; tx <= footR; tx += 1) {
        const di = (ty * dw + tx) * 4;
        const isToeCrease = tx >= dw - 5 && ty >= dh - 6;
        od[di] = Math.round((isToeCrease ? 212 : 239) * shade);
        od[di + 1] = Math.round((isToeCrease ? 149 : 179) * shade);
        od[di + 2] = Math.round((isToeCrease ? 114 : 142) * shade);
        od[di + 3] = 255;
      }
    }

    if (sL < 0 || sR < sL) continue;
    const spanT = Math.max(1, tR - tL);
    const spanS = Math.max(1, sR - sL);
    for (let tx = tL; tx <= tR; tx += 1) {
      const sxf = sL + ((tx - tL) * spanS) / spanT;
      let sx = Math.max(sL, Math.min(sR, Math.round(sxf)));
      if (!isOpenToe && (sd[(sy * sw + sx) * 4 + 3] ?? 0) <= 45) {
        for (let d = 1; d <= 5; d += 1) {
          if (sx - d >= sL && (sd[(sy * sw + (sx - d)) * 4 + 3] ?? 0) > 45) {
            sx -= d;
            break;
          }
          if (sx + d <= sR && (sd[(sy * sw + (sx + d)) * 4 + 3] ?? 0) > 45) {
            sx += d;
            break;
          }
        }
      }
      const si = (sy * sw + sx) * 4;
      if ((sd[si + 3] ?? 0) <= 45) continue;
      const di = (ty * dw + tx) * 4;
      const rr = sd[si] ?? 0;
      const gg = sd[si + 1] ?? 0;
      const bb = sd[si + 2] ?? 0;
      if (rr + gg + bb > 90) {
        od[di] = Math.round(rr * shade);
        od[di + 1] = Math.round(gg * shade);
        od[di + 2] = Math.round(bb * shade);
      } else {
        od[di] = rr;
        od[di + 1] = gg;
        od[di + 2] = bb;
      }
      od[di + 3] = 255;
    }
  }

  // Crisp 1px `#18181b` pixel-art silhouette border around the sculpted 3/4 right-facing shoe
  const alpha = new Uint8Array(dw * dh);
  for (let i = 0; i < dw * dh; i += 1) {
    alpha[i] = od[i * 4 + 3] ?? 0;
  }
  for (let y = 0; y < dh; y += 1) {
    for (let x = 0; x < dw; x += 1) {
      if ((alpha[y * dw + x] ?? 0) === 0) continue;
      const edge =
        x === 0 ||
        x === dw - 1 ||
        y === 0 ||
        y === dh - 1 ||
        (alpha[(y - 1) * dw + x] ?? 0) === 0 ||
        (alpha[(y + 1) * dw + x] ?? 0) === 0 ||
        (alpha[y * dw + x - 1] ?? 0) === 0 ||
        (alpha[y * dw + x + 1] ?? 0) === 0;
      if (edge) {
        const di = (y * dw + x) * 4;
        od[di] = 24;
        od[di + 1] = 24;
        od[di + 2] = 27;
        od[di + 3] = 255;
      }
    }
  }

  octx.putImageData(imgData, 0, 0);
  return out;
};

const paintEnclosedFrontOpenToeFoot = (
  ctx: CanvasRenderingContext2D,
  dx: number,
  dy: number,
  dw: number,
  dh: number
) => {
  ctx.fillStyle = '#efb38e';
  ctx.fillRect(dx + 3, dy + 1, Math.max(4, dw - 6), Math.max(4, dh - 3));
  ctx.fillStyle = '#d49572';
  ctx.fillRect(dx + 4, dy + dh - 5, Math.max(2, dw - 8), 2);
};

/**
 * Strips the outer bowing flat-lay shoulder straps from `collection_black_backpack.webp` so rear view
 * shows ONLY the sleek rounded backpack dome + front zippered pocket + top carry handle on the wearer's back!
 */
const extractBackpackDomeOnly = (trimmed: HTMLCanvasElement): HTMLCanvasElement => {
  const sw = trimmed.width;
  const sh = trimmed.height;
  const out = document.createElement('canvas');
  out.width = sw;
  out.height = sh;
  const sctx = trimmed.getContext('2d', { willReadFrequently: true });
  const octx = out.getContext('2d');
  if (!sctx || !octx || sw < 8 || sh < 8) return trimmed;

  const imgData = sctx.getImageData(0, 0, sw, sh);
  const d = imgData.data;
  const midX = Math.floor(sw / 2);
  const handleEndRow = Math.floor(sh * 0.14);
  const handleMinX = Math.floor(sw * 0.39);
  const handleMaxX = Math.ceil(sw * 0.61);

  for (let y = 0; y < sh; y += 1) {
    if (y < handleEndRow) {
      for (let x = 0; x < sw; x += 1) {
        if (x < handleMinX || x > handleMaxX) {
          d[(y * sw + x) * 4 + 3] = 0;
        }
      }
      continue;
    }

    // Walk left & right from midX across the connected central backpack body (bridging 1-2px zipper gaps)
    let bodyL = midX;
    while (bodyL > 0) {
      const a1 = d[(y * sw + (bodyL - 1)) * 4 + 3] ?? 0;
      const a2 = bodyL >= 2 ? (d[(y * sw + (bodyL - 2)) * 4 + 3] ?? 0) : 0;
      if (a1 > 40 || a2 > 40) bodyL -= 1;
      else break;
    }
    let bodyR = midX;
    while (bodyR < sw - 1) {
      const a1 = d[(y * sw + (bodyR + 1)) * 4 + 3] ?? 0;
      const a2 = bodyR + 2 < sw ? (d[(y * sw + (bodyR + 2)) * 4 + 3] ?? 0) : 0;
      if (a1 > 40 || a2 > 40) bodyR += 1;
      else break;
    }

    for (let x = 0; x < sw; x += 1) {
      if (x < bodyL || x > bodyR) {
        d[(y * sw + x) * 4 + 3] = 0;
      }
    }
  }
  octx.putImageData(imgData, 0, 0);
  return out;
};

const drawMirrored = (
  ctx: CanvasRenderingContext2D,
  src: CanvasImageSource,
  sx: number,
  sy: number,
  sw: number,
  sh: number,
  dx: number,
  dy: number,
  dw: number,
  dh: number
) => {
  ctx.save();
  ctx.translate(dx * 2 + dw, 0);
  ctx.scale(-1, 1);
  ctx.drawImage(src, sx, sy, sw, sh, dx, dy, dw, dh);
  ctx.restore();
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
      const splitSy = Math.round(trimmed.height * 0.71);
      const lowSh = Math.max(1, trimmed.height - splitSy);
      const halfSw = Math.floor(trimmed.width / 2);
      if (view === 'rear') {
        // Rear view of backwards cap + headphones: crisp silver/black earcups & headband + black curved bill pointing backward!
        drawMirrored(ctx, trimmed, 0, 0, trimmed.width, splitSy, 47, 5, 66, 27);
        drawMirrored(ctx, trimmed, 0, splitSy, trimmed.width, lowSh, 47, 32, 66, 17);
        // Replace front white sweatband & front logo (x=60..100, y=14..31) with dark rear cap panels + curved rear visor bill!
        for (let ty = 13; ty <= 25; ty += 1) {
          const hw = Math.round(17 + ((ty - 13) / 12) * 3);
          ctx.fillStyle = ty === 13 ? '#18181b' : '#232730';
          ctx.fillRect(80 - hw, ty, hw * 2, 1);
        }
        // Curved backwards cap bill projecting toward viewer (y=23..32, x=62..98)
        for (let ty = 23; ty <= 32; ty += 1) {
          const t = (ty - 23) / 9;
          const hw = Math.round(18 - t * t * 4);
          ctx.fillStyle = '#18181b';
          ctx.fillRect(80 - hw - 1, ty, (hw + 1) * 2, 1);
          if (ty > 23 && ty < 32) {
            ctx.fillStyle = ty <= 26 ? '#353b47' : '#262b34';
            ctx.fillRect(80 - hw, ty, hw * 2, 1);
          }
        }
        outlineSilhouette(ctx, 45, 4, 70, 47);
        return canvas;
      }
      if (view === 'quarter') {
        ctx.drawImage(trimmed, 0, 0, trimmed.width, splitSy, 49, 5, 61, 27);
        ctx.drawImage(trimmed, 0, splitSy, halfSw, lowSh, 48, 32, 31, 17);
        ctx.drawImage(trimmed, halfSw, splitSy, trimmed.width - halfSw, lowSh, 93, 32, 17, 16);
      } else {
        ctx.drawImage(trimmed, 0, 0, trimmed.width, splitSy, 47, 5, 66, 27);
        ctx.drawImage(trimmed, 0, splitSy, trimmed.width, lowSh, 47, 32, 66, 17);
      }
      outlineSilhouette(ctx, 45, 4, 70, 47);
      return canvas;
    }

    if (view === 'rear') {
      if (id === 'collection_ruby_tiara') {
        // From behind: only the top gleaming gold & ruby spire peeks above the hair crown + dainty gold rear circlet clasp!
        const peakSh = Math.max(1, Math.round(trimmed.height * 0.56));
        drawMirrored(ctx, trimmed, 0, 0, trimmed.width, peakSh, 64, 3, 32, 10);
        // Dainty gold rear headband clasp nestled across the back of the hair (y=20..22)
        ctx.fillStyle = '#18181b';
        ctx.fillRect(61, 20, 38, 4);
        ctx.fillStyle = '#d97706';
        ctx.fillRect(62, 21, 36, 2);
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(77, 21, 6, 1);
        outlineSilhouette(ctx, 62, 2, 36, 12);
        return canvas;
      }

      if (id === 'collection_navy_cap') {
        // Rear of a front-facing baseball cap: rounded navy dome (no front visor!), snapback keyhole cutout + strap!
        const domeSh = Math.max(1, Math.round(trimmed.height * 0.72));
        drawMirrored(ctx, trimmed, 0, 0, trimmed.width, domeSh, 50, 4, 60, 25);
        // Carve half-moon snapback keyhole (x=75..85, y=22..27) so brown rear hair peeks through naturally!
        for (let ty = 22; ty <= 27; ty += 1) {
          const hw = ty === 22 ? 3 : ty === 23 ? 4 : 5;
          ctx.clearRect(80 - hw, ty, hw * 2, 1);
          ctx.fillStyle = '#18181b';
          ctx.fillRect(80 - hw - 1, ty, 1, 1);
          ctx.fillRect(80 + hw, ty, 1, 1);
          if (ty === 22) ctx.fillRect(80 - hw, ty - 1, hw * 2, 1);
        }
        // Rear adjustable strap & brass slider across base of keyhole (y=27..29)
        ctx.fillStyle = '#18181b';
        ctx.fillRect(73, 26, 14, 4);
        ctx.fillStyle = '#2a3d59';
        ctx.fillRect(74, 27, 12, 2);
        ctx.fillStyle = '#eab308';
        ctx.fillRect(79, 27, 2, 2);
        outlineSilhouette(ctx, 49, 3, 62, 28);
        return canvas;
      }

      if (id === 'collection_clockwork_hat') {
        // Rear of steampunk top hat: keep crisp rich leather & brass gears, replace front goggles with dark leather rear strap & brass buckle!
        drawMirrored(ctx, trimmed, 0, 0, trimmed.width, trimmed.height, 47, 0, 66, 34);
        ctx.fillStyle = '#18181b';
        ctx.fillRect(58, 17, 44, 9);
        ctx.fillStyle = '#4a2c18';
        ctx.fillRect(59, 18, 42, 7);
        ctx.fillStyle = '#6b3f22';
        ctx.fillRect(60, 19, 40, 2);
        // Neat rear brass strap buckle
        ctx.fillStyle = '#18181b';
        ctx.fillRect(77, 17, 6, 9);
        ctx.fillStyle = '#d97706';
        ctx.fillRect(78, 18, 4, 7);
        ctx.fillStyle = '#4a2c18';
        ctx.fillRect(79, 20, 2, 3);
        outlineSilhouette(ctx, 47, 0, 66, 34);
        return canvas;
      }

      if (id === 'collection_ruby_beret') {
        // Horizontally mirror so tilted beret slopes left from behind, and smooth over the front gold star badge!
        drawMirrored(ctx, trimmed, 0, 0, trimmed.width, trimmed.height, 49, 4, 62, 33);
        const idata = ctx.getImageData(84, 15, 22, 14);
        const bd = idata.data;
        for (let i = 0; i < bd.length; i += 4) {
          if ((bd[i + 3] ?? 0) > 100 && (bd[i] ?? 0) > 170 && (bd[i + 1] ?? 0) > 110) {
            bd[i] = 152;
            bd[i + 1] = 22;
            bd[i + 2] = 48;
          }
        }
        ctx.putImageData(idata, 84, 15);
        outlineSilhouette(ctx, 49, 4, 62, 33);
        return canvas;
      }

      // Beanies & Bucket Hats: mirror horizontally while keeping 100% crisp original pixel colors, knit ribs & holographic sheen!
      const [rx, ry, rw, rh] =
        id === 'collection_bunny_beanie'
          ? [45, 5, 70, 37]
          : id === 'collection_cream_beanie'
            ? [49, 5, 62, 38]
            : /bucket/.test(id)
              ? [46, 4, 68, 39]
              : [49, 4, 62, 33];
      drawMirrored(ctx, trimmed, 0, 0, trimmed.width, trimmed.height, rx, ry, rw, rh);
      if (id === 'collection_bunny_beanie') {
        // Patch the tiny mirrored front cuff pin on bunny beanie with matching dark charcoal knit
        const pdata = ctx.getImageData(54, 23, 12, 10);
        const pd = pdata.data;
        for (let i = 0; i < pd.length; i += 4) {
          if ((pd[i + 3] ?? 0) > 100 && (pd[i] ?? 0) + (pd[i + 1] ?? 0) + (pd[i + 2] ?? 0) > 380) {
            pd[i] = 42;
            pd[i + 1] = 42;
            pd[i + 2] = 48;
          }
        }
        ctx.putImageData(pdata, 54, 23);
      }
      outlineSilhouette(ctx, rx, ry, rw, rh);
      return canvas;
    }

    let [x, y, width, height] = view === 'quarter' ? [51, 4, 59, 32] : [49, 4, 62, 32];
    if (id === 'collection_ruby_tiara') {
      [x, y, width, height] = view === 'quarter' ? [61, 3, 41, 18] : [58, 3, 44, 18];
    } else if (id === 'collection_clockwork_hat') {
      [x, y, width, height] = view === 'quarter' ? [49, 0, 63, 33] : [47, 0, 66, 33];
    } else if (id === 'collection_navy_cap') {
      [x, y, width, height] = view === 'quarter' ? [51, 3, 59, 32] : [49, 3, 62, 32];
    } else if (id === 'collection_bunny_beanie') {
      [x, y, width, height] = view === 'quarter' ? [46, 5, 68, 36] : [45, 5, 70, 36];
    } else if (id === 'collection_cream_beanie') {
      [x, y, width, height] = view === 'quarter' ? [51, 5, 59, 37] : [49, 5, 62, 37];
    } else if (id === 'collection_ruby_beret') {
      [x, y, width, height] = view === 'quarter' ? [51, 4, 59, 32] : [49, 4, 62, 32];
    } else if (/bucket/.test(id)) {
      [x, y, width, height] = view === 'quarter' ? [48, 4, 64, 38] : [46, 4, 68, 38];
    }
    ctx.drawImage(trimmed, x, y, width, height);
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
    drawFittedBottom(ctx, trimmed, id, view);
    return canvas;
  }

  if (slot === 'shoes') {
    const spec = getShoeFitSpec(id);
    const [leftBox, rightBox] = extractIndividualShoePair(trimmed);
    if (id === 'collection_shiba_charms') {
      if (view === 'quarter') {
        ctx.drawImage(trimmed, rightBox.x, rightBox.y, rightBox.w, rightBox.h, 50, 172, 23, 21);
        ctx.drawImage(trimmed, rightBox.x, rightBox.y, rightBox.w, rightBox.h, 90, 172, 24, 21);
        return canvas;
      }
      ctx.drawImage(
        trimmed,
        leftBox.x,
        leftBox.y,
        leftBox.w,
        leftBox.h,
        spec.leftX,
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
        spec.rightX,
        spec.shoeY,
        spec.shoeW,
        spec.shoeH
      );
      if (view === 'rear') {
        shadeRearSilhouette(ctx, spec.leftX, spec.shoeY, spec.shoeW, spec.shoeH);
        shadeRearSilhouette(ctx, spec.rightX, spec.shoeY, spec.shoeW, spec.shoeH);
        // Cute cream curled Shiba tail puffs on the back of each plush slipper
        for (const cx of [spec.leftX + 11, spec.rightX + 11]) {
          ctx.fillStyle = '#18181b';
          ctx.fillRect(cx - 1, spec.shoeY + 11, 5, 5);
          ctx.fillStyle = '#fef3c7';
          ctx.fillRect(cx, spec.shoeY + 12, 3, 3);
        }
      }
      return canvas;
    }
    if (view === 'quarter') {
      // Sculpt crisp 3/4 right-facing side-profile shoes so BOTH shoes point right along the 3/4 character facing/run direction
      // and weld their 16px ankle collars (52..67 & 92..107) directly under the character's ankles & pant cuffs!
      const dh = spec.shoeH;
      const backShoe = buildRightFacing34ShoeCanvas(trimmed, id, rightBox, 25, dh, 0.9);
      const frontShoe = buildRightFacing34ShoeCanvas(trimmed, id, rightBox, 26, dh, 1.0);
      const topY = 193 - dh;
      ctx.drawImage(backShoe, 51, topY);
      ctx.drawImage(frontShoe, 91, topY);
      return canvas;
    }

    const isOpenToe = OPEN_TOE_COLLECTION_SHOES.has(id);
    if (isOpenToe && view === 'front') {
      paintEnclosedFrontOpenToeFoot(ctx, spec.leftX, spec.shoeY, spec.shoeW, spec.shoeH);
      paintEnclosedFrontOpenToeFoot(ctx, spec.rightX, spec.shoeY, spec.shoeW, spec.shoeH);
    }
    ctx.drawImage(
      trimmed,
      leftBox.x,
      leftBox.y,
      leftBox.w,
      leftBox.h,
      spec.leftX,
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
      spec.rightX,
      spec.shoeY,
      spec.shoeW,
      spec.shoeH
    );
    outlineSilhouette(ctx, spec.leftX - 1, spec.shoeY - 1, spec.shoeW + 2, spec.shoeH + 2);
    outlineSilhouette(ctx, spec.rightX - 1, spec.shoeY - 1, spec.shoeW + 2, spec.shoeH + 2);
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
      // Extract ONLY the sleek rounded central backpack dome + pocket (stripping out the wide bowing flat-lay shoulder straps!)
      const domeOnly = extractBackpackDomeOnly(trimmed);
      // 1. Snug top shoulder-strap roots hooking cleanly over the wearer's left & right shoulders (y=65..72)
      ctx.fillStyle = '#18181b';
      ctx.fillRect(63, 65, 5, 8);
      ctx.fillRect(92, 65, 5, 8);
      ctx.fillStyle = '#2d3340';
      ctx.fillRect(64, 66, 3, 7);
      ctx.fillRect(93, 66, 3, 7);
      // 2. Neat lower corner strap tabs wrapping forward under the armpits (y=104..108)
      ctx.fillStyle = '#18181b';
      ctx.fillRect(59, 104, 4, 5);
      ctx.fillRect(97, 104, 4, 5);
      ctx.fillStyle = '#272b36';
      ctx.fillRect(60, 105, 2, 3);
      ctx.fillRect(98, 105, 2, 3);
      // 3. Sleek central backpack dome + pocket centered squarely inside the rear torso (x=61..99, y=68..115)
      ctx.drawImage(domeOnly, 61, 68, 38, 47);
      outlineSilhouette(ctx, 58, 64, 44, 53);
    } else {
      // Front & 3/4 view: ONLY two padded black shoulder straps + silver buckles crossing the front shoulders
      // and curving neatly under the armpits (zero boxy grey side blocks sticking out past short sleeves!).
      const q = view === 'quarter';
      const lx = q ? 62 : 60;
      const rx = 95;
      ctx.fillStyle = '#18181b';
      ctx.fillRect(lx, 66, 5, 27);
      ctx.fillRect(rx, 66, 5, 27);
      ctx.fillStyle = '#2d3340';
      ctx.fillRect(lx + 1, 67, 3, 25);
      ctx.fillRect(rx + 1, 67, 3, 25);
      ctx.fillStyle = '#475569';
      ctx.fillRect(lx + 2, 68, 1, 18);
      ctx.fillRect(rx + 2, 68, 1, 18);
      // Silver strap-adjuster buckles (y = 87..89)
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(lx + 1, 87, 3, 2);
      ctx.fillRect(rx + 1, 87, 3, 2);
      // Lower webbing curving outward under left & right armpits (y = 93..98)
      ctx.fillStyle = '#18181b';
      ctx.fillRect(lx - 1, 93, 4, 5);
      ctx.fillRect(rx + 2, 93, 4, 5);
      ctx.fillStyle = '#272b36';
      ctx.fillRect(lx, 93, 2, 4);
      ctx.fillRect(rx + 3, 93, 2, 4);
    }
    return canvas;
  }

  if (id === 'collection_black_sling') {
    // True 3D crossbody sling bag: ONE single diagonal strap across chest + crescent pouch at hip (back strap hidden behind torso!)
    if (view === 'rear') {
      // Back half of the single diagonal crossbody strap running from back-right shoulder (98,66) to back-left hip (58,102)
      for (let ty = 66; ty <= 102; ty += 1) {
        const t = (ty - 66) / 36;
        const cx = Math.round(97 - t * 38);
        ctx.fillStyle = '#18181b';
        ctx.fillRect(cx - 2, ty, 5, 1);
        ctx.fillStyle = '#262b38';
        ctx.fillRect(cx - 1, ty, 3, 1);
      }
    } else {
      const q = view === 'quarter' ? 2 : 0;
      // 1. Single front diagonal strap from left shoulder (62,66) down-right into left clip of crescent pouch (76,104)
      for (let ty = 66; ty <= 104; ty += 1) {
        const t = (ty - 66) / 38;
        const cx = Math.round(62 + q + t * 15);
        ctx.fillStyle = '#18181b';
        ctx.fillRect(cx - 2, ty, 5, 1);
        ctx.fillStyle = '#2d3340';
        ctx.fillRect(cx - 1, ty, 3, 1);
        if (ty >= 70 && ty <= 94) {
          ctx.fillStyle = '#475569';
          ctx.fillRect(cx, ty, 1, 1);
        }
      }
      // Crisp silver strap buckle at upper chest
      const bx = Math.round(62 + q + ((81 - 66) / 38) * 15);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(bx - 1, 81, 3, 2);

      // 2. Crop ONLY the crescent bag pouch (bottom 36% of trimmed, stripping out the flat-lay double-strap loop!)
      const pouchSx = Math.floor(trimmed.width * 0.25);
      const pouchSy = Math.floor(trimmed.height * 0.64);
      const pouchSw = Math.max(1, trimmed.width - pouchSx);
      const pouchSh = Math.max(1, trimmed.height - pouchSy);
      const px = 72 + q;
      const py = 99;
      const pw = 31;
      const ph = 19;
      ctx.drawImage(trimmed, pouchSx, pouchSy, pouchSw, pouchSh, px, py, pw, ph);
      // Right hip wrap tab tucking cleanly around the right waist edge
      ctx.fillStyle = '#18181b';
      ctx.fillRect(px + pw - 2, py + 1, 3, 5);
      outlineSilhouette(ctx, px - 1, py - 1, pw + 3, ph + 2);
    }
    return canvas;
  }

  if (id === 'collection_canvas_tote') {
    const tx = view === 'quarter' ? 33 : 30;
    const ty = view === 'quarter' ? 118 : 117;
    ctx.drawImage(trimmed, tx, ty, 25, 35);
    return canvas;
  }

  if (id === 'collection_cream_headphones') {
    const isHairOnly =
      !equippedHeadId ||
      equippedHeadId === 'head_daily_messy' ||
      equippedHeadId === 'head_daily_bob' ||
      equippedHeadId === 'head_elegant_pearl' ||
      equippedHeadId === 'collection_ruby_tiara';
    const hideTopArchUnderWideBrim = Boolean(
      equippedHeadId && WIDE_BRIM_OR_TALL_CROWN_HEAD_IDS.has(equippedHeadId)
    );
    const archH = Math.max(1, Math.round(trimmed.height * 0.55));
    const cupY0 = Math.round(trimmed.height * 0.53);
    const cupSh = Math.max(1, trimmed.height - cupY0);
    const cupLw = Math.max(1, Math.round(trimmed.width * 0.26));
    const cupRx0 = Math.round(trimmed.width * 0.74);
    const cupRw = Math.max(1, trimmed.width - cupRx0);

    if (view === 'quarter') {
      const topY = isHairOnly ? 6 : 3;
      if (!hideTopArchUnderWideBrim) {
        ctx.drawImage(trimmed, 0, 0, trimmed.width, archH, 46, topY, 63, 32 - topY);
      }
      // Near-left cushioned earcup clamped squarely onto near-left ear (x=52..58, y=35..45)
      ctx.drawImage(trimmed, 0, cupY0, cupLw, cupSh, 46, 31, 15, 17);
      // Foreshortened far-right earcup peeking behind right cheek edge (x=101..108, y=32..47)
      ctx.drawImage(trimmed, cupRx0, cupY0, cupRw, cupSh, 101, 32, 7, 15);
      outlineSilhouette(ctx, 45, topY - 1, 65, 49 - topY);
      return canvas;
    }

    const topY = isHairOnly ? 6 : 3;
    const archX = isHairOnly ? 46 : 44;
    const archW = isHairOnly ? 68 : 72;
    const leftCupX = isHairOnly ? 46 : 44;
    const rightCupX = isHairOnly ? 100 : 102;
    if (!hideTopArchUnderWideBrim) {
      ctx.drawImage(trimmed, 0, 0, trimmed.width, archH, archX, topY, archW, 32 - topY);
    }
    // Left & right cushioned earcups clamped directly onto left & right ears (y=31..48)
    ctx.drawImage(trimmed, 0, cupY0, cupLw, cupSh, leftCupX, 31, 14, 17);
    ctx.drawImage(trimmed, cupRx0, cupY0, cupRw, cupSh, rightCupX, 31, 14, 17);
    if (view === 'rear') {
      shadeRearSilhouette(ctx, archX, topY, archW, 49 - topY);
    }
    outlineSilhouette(ctx, archX - 1, topY - 1, archW + 2, 50 - topY);
    return canvas;
  }

  if (/glasses|visor|rounds/.test(id)) {
    // Strip folded flat-lay temple arms sticking up above the top rim (`v < vStart`) so zero antennae poke into hair!
    const vStart =
      id === 'collection_neon_visor' ? 0 : id === 'collection_gold_rounds' ? 0.16 : 0.29;
    const sy0 = Math.round(trimmed.height * vStart);
    const sh = Math.max(1, trimmed.height - sy0);
    const armCore =
      id === 'collection_gold_rounds'
        ? '#eab308'
        : id === 'collection_prism_glasses'
          ? '#c084fc'
          : id === 'collection_neon_visor'
            ? '#38bdf8'
            : '#78350f';

    if (view === 'quarter') {
      // 3/4 Front-Right eye anatomy: near-left eye x=71..85, nose bridge x=88, far-right eye x=92..100, near ear x=55..58!
      const halfW = Math.floor(trimmed.width / 2);
      // Crisp temple arm hooking straight from near-left frame hinge (70,39) onto near-left ear (56,38)
      ctx.fillStyle = '#18181b';
      ctx.fillRect(56, 37, 15, 3);
      ctx.fillStyle = armCore;
      ctx.fillRect(57, 38, 14, 1);
      // Near-left lens (70..88) + foreshortened far-right lens (88..102) centered squarely over both 3/4 eyes (y=36..46)!
      ctx.drawImage(trimmed, 0, sy0, halfW, sh, 70, 36, 18, 10);
      ctx.drawImage(trimmed, halfW, sy0, trimmed.width - halfW, sh, 88, 36, 14, 10);
      if (id !== 'collection_gold_rounds') {
        outlineSilhouette(ctx, 69, 35, 34, 12);
      }
    } else {
      // Front view eye anatomy: left eye x=64..75, nose bridge x=79.5, right eye x=84..95, ears x=55 & 104!
      ctx.fillStyle = '#18181b';
      ctx.fillRect(56, 38, 5, 3);
      ctx.fillRect(99, 38, 5, 3);
      ctx.fillStyle = armCore;
      ctx.fillRect(57, 39, 4, 1);
      ctx.fillRect(99, 39, 4, 1);
      ctx.drawImage(trimmed, 0, sy0, trimmed.width, sh, 60, 36, 40, 10);
      if (id !== 'collection_gold_rounds') {
        outlineSilhouette(ctx, 59, 35, 42, 12);
      }
    }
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
  const ctx = strip.getContext('2d', { willReadFrequently: true });
  if (!ctx) return strip;
  ctx.imageSmoothingEnabled = false;

  const trimmed = trimCollectionImage(image, id);

  // True 4-beat 3/4 walk cycle ankle joint positions & pitch angles locked 1:1 to base_male_qtr_{stride_a, pass_a, stride_b, pass}!
  // Positive Canvas2D rotation = clockwise (heel lifted, right-pointing toe pushing off ground);
  // Negative Canvas2D rotation = counter-clockwise (heel strike forward, right-pointing toe angled dynamically upward!).
  const WALK_ANKLE_JOINTS: Array<
    [
      { ankleX: number; ankleY: number; rot: number },
      { ankleX: number; ankleY: number; rot: number },
      boolean, // drawRightFirst (far leg behind near leg during crossover)
    ]
  > = [
    [
      { ankleX: 39, ankleY: 176, rot: 0.24 }, // stride_a: trailing foot pushing off toe (heel lifted)
      { ankleX: 106, ankleY: 176, rot: -0.22 }, // stride_a: leading foot heel-strike forward (toe tilted up-right)
      false,
    ],
    [
      { ankleX: 70, ankleY: 178, rot: 0 }, // pass_a: planted center foot
      { ankleX: 84, ankleY: 171, rot: 0.2 }, // pass_a: lifted passing foot crossing ankle!
      false,
    ],
    [
      { ankleX: 45, ankleY: 176, rot: 0.2 }, // stride_b: trailing foot pushing off
      { ankleX: 102, ankleY: 176, rot: -0.18 }, // stride_b: leading foot heel-strike
      true,
    ],
    [
      { ankleX: 60, ankleY: 178, rot: 0 }, // pass_b: planted foot
      { ankleX: 90, ankleY: 171, rot: 0.22 }, // pass_b: lifted passing foot swinging forward!
      false,
    ],
  ];

  if (slot === 'shoes') {
    const [, rightBox] = extractIndividualShoePair(trimmed);

    if (id === 'collection_shiba_charms') {
      const drawShibaSlipper = (ankleX: number, ankleY: number, rot: number, sw: number) => {
        ctx.save();
        ctx.translate(Math.round(ankleX), Math.round(ankleY));
        if (rot !== 0) ctx.rotate(rot * 0.65);
        ctx.drawImage(trimmed, rightBox.x, rightBox.y, rightBox.w, rightBox.h, -10, -5, sw, 21);
        ctx.restore();
      };
      WALK_ANKLE_JOINTS.forEach(([lAnkle, rAnkle, rightFirst], fIdx) => {
        const ox = fIdx * GW;
        if (rightFirst) {
          drawShibaSlipper(ox + rAnkle.ankleX, rAnkle.ankleY, rAnkle.rot, 24);
          drawShibaSlipper(ox + lAnkle.ankleX, lAnkle.ankleY, lAnkle.rot, 23);
        } else {
          drawShibaSlipper(ox + lAnkle.ankleX, lAnkle.ankleY, lAnkle.rot, 23);
          drawShibaSlipper(ox + rAnkle.ankleX, rAnkle.ankleY, rAnkle.rot, 24);
        }
      });
      return strip;
    }

    const spec = getShoeFitSpec(id);
    const dh = spec.shoeH;
    // Pivot directly around the shoe's ankle collar opening (pivotX = 8.5, pivotY = dh - 15) so the collar
    // stays 100% welded inside the pant cuff / ankle across every stride & passing rotation!
    const pivotX = 8.5;
    const pivotY = Math.max(1, dh - 15);
    const backShoe34 = buildRightFacing34ShoeCanvas(trimmed, id, rightBox, 25, dh, 0.9);
    const frontShoe34 = buildRightFacing34ShoeCanvas(trimmed, id, rightBox, 26, dh, 1.0);

    const drawPivoted34Shoe = (
      shoeCanvas: HTMLCanvasElement,
      ankleX: number,
      ankleY: number,
      rot: number
    ) => {
      ctx.save();
      ctx.translate(Math.round(ankleX), Math.round(ankleY));
      if (rot !== 0) ctx.rotate(rot);
      ctx.drawImage(shoeCanvas, Math.round(-pivotX), Math.round(-pivotY));
      ctx.restore();
    };

    WALK_ANKLE_JOINTS.forEach(([lAnkle, rAnkle, rightFirst], fIdx) => {
      const ox = fIdx * GW;
      if (rightFirst) {
        drawPivoted34Shoe(frontShoe34, ox + rAnkle.ankleX, rAnkle.ankleY, rAnkle.rot);
        drawPivoted34Shoe(backShoe34, ox + lAnkle.ankleX, lAnkle.ankleY, lAnkle.rot);
      } else {
        drawPivoted34Shoe(backShoe34, ox + lAnkle.ankleX, lAnkle.ankleY, lAnkle.rot);
        drawPivoted34Shoe(frontShoe34, ox + rAnkle.ankleX, rAnkle.ankleY, rAnkle.rot);
      }
    });
    return strip;
  }

  if (slot === 'bottom') {
    const qtrFrame = placeCollectionOnAvatar(image, 'bottom', id, 'quarter');
    const [bx, by, bw, bh] = getBottomFitRect(id, 'quarter');
    const isSkirt = /skirt|plaid_maxi/.test(id);
    const waistH = Math.min(14, Math.round(bh * 0.22));
    const legY = by + waistH;
    const legH = Math.max(8, bh - waistH);
    const midX = 80;

    // 4-frame 3/4 walk cycle locked 1:1 to WALK_ANKLE_JOINTS (idle cuff centers: left 59.5, right 99.5, y=178)
    // so pant cuffs & shorts stay permanently welded to the right-facing 3/4 shoes and character legs!
    const legPoses: Array<[number, number, number, number, boolean]> = [
      [-20, -2, 7, -2, false], // stride_a: left cuff -> 39.5, right cuff -> 106.5
      [10, 0, -15, -7, false], // pass_a: planted left cuff -> 69.5, lifted passing right cuff -> 84.5!
      [-15, -2, 3, -2, true], // stride_b: trailing left cuff -> 44.5, leading right cuff -> 102.5
      [0, 0, -9, -7, false], // pass_b: planted left cuff -> 59.5, lifted passing right cuff -> 90.5!
    ];

    legPoses.forEach(([lShift, lLift, rShift, rLift, rightFirst], fIdx) => {
      const ox = fIdx * GW;
      const hipTwist = fIdx === 0 ? 1 : fIdx === 2 ? -1 : 0;
      ctx.drawImage(qtrFrame, 0, by, GW, waistH + 1, ox + hipTwist, by, GW, waistH + 1);

      const bands = 14;
      for (let b = 0; b < bands; b += 1) {
        const y0 = legY + Math.floor((b * legH) / bands);
        const y1 = legY + Math.floor(((b + 1) * legH) / bands);
        const bandH = y1 - y0;
        if (bandH <= 0) continue;
        const t = (b + 0.5) / bands;

        if (isSkirt) {
          // Lively 4-beat skirt billow on strides & graceful gather on passing beats!
          const flareDelta = fIdx === 0 ? 10 : fIdx === 2 ? 8 : fIdx === 1 ? -5 : -4;
          const swayDx = fIdx === 0 ? 3 : fIdx === 2 ? -2 : fIdx === 3 ? 1 : 0;
          const hemLift = (fIdx === 0 || fIdx === 2 ? -1 : 0) * Math.round(t);
          const flareW = Math.max(24, Math.round(bw + flareDelta * t));
          const flareX = Math.round(bx + swayDx * t - (flareW - bw) / 2);
          ctx.drawImage(qtrFrame, bx, y0, bw, bandH, ox + flareX, y0 + hemLift, flareW, bandH);
        } else {
          // Bent-knee arc on lifted passing leg + crisp ankle stride!
          const kneeArc = Math.sin(t * Math.PI);
          const lDx = Math.round(lShift * t);
          const lDy = Math.round(lLift * t);
          const rDx = Math.round(rShift * t + (fIdx === 1 || fIdx === 3 ? 3 * kneeArc : 0));
          const rDy = Math.round(rLift * (0.45 * kneeArc + 0.55 * t));

          const drawLeftBand = () =>
            ctx.drawImage(qtrFrame, 0, y0, midX, bandH, ox + lDx, y0 + lDy, midX, bandH);
          const drawRightBand = () =>
            ctx.drawImage(
              qtrFrame,
              midX,
              y0,
              GW - midX,
              bandH,
              ox + midX + rDx,
              y0 + rDy,
              GW - midX,
              bandH
            );

          if (rightFirst) {
            drawRightBand();
            drawLeftBand();
          } else {
            drawLeftBand();
            drawRightBand();
          }
        }
      }
      outlineSilhouette(ctx, ox + 24, by - 1, 114, bh + 4);
    });
    return strip;
  }

  // TOP 4-frame pivoted shoulder-to-wrist arm-swing strip matching activeBase's real swinging arms!
  const qtrTop = placeCollectionOnAvatar(image, 'top', id, 'quarter');
  const isShort = isShortSleeveCollectionTop(id);
  // [nearWristDx, nearWristDy, farWristDx, farWristDy]
  const armSwings: Array<[number, number, number, number]> = [
    [13, -3, -7, -2], // stride_a: near-left arm swings FORWARD across body, far-right arm tucks BACK
    [2, 0, -1, 0], // pass_a: arms pass neutral
    [-11, -3, 11, -3], // stride_b: near-left arm swings BACK behind hip, far-right arm swings FORWARD!
    [-2, 0, 2, 0], // pass_b: arms pass neutral
  ];

  const shoulderPivotY = 70;
  const sleeveEndY = isShort ? 96 : 125;
  const sleeveSpan = Math.max(1, 124 - shoulderPivotY);
  const nearSplitX = 59;
  const farSplitX = 97;

  armSwings.forEach(([lWristDx, lWristDy, rWristDx, rWristDy], fIdx) => {
    const ox = fIdx * GW;
    const torsoTwist = fIdx === 0 ? 1 : fIdx === 2 ? -1 : 0;

    const drawShearedSleeve = (
      sx0: number,
      sw: number,
      wristDx: number,
      wristDy: number
    ) => {
      const bands = 11;
      const totalH = sleeveEndY - shoulderPivotY;
      for (let b = 0; b < bands; b += 1) {
        const y0 = shoulderPivotY + Math.floor((b * totalH) / bands);
        const y1 = shoulderPivotY + Math.floor(((b + 1) * totalH) / bands);
        const bh = y1 - y0;
        if (bh <= 0) continue;
        const t = Math.max(0, ((y0 + y1) * 0.5 - shoulderPivotY) / sleeveSpan);
        const dx = Math.round(wristDx * t);
        const dy = Math.round(wristDy * t * t);
        ctx.drawImage(qtrTop, sx0, y0, sw, bh, ox + sx0 + dx, y0 + dy, sw, bh);
      }
    };

    // 1. Far-right sleeve (behind torso)
    drawShearedSleeve(farSplitX, GW - farSplitX, rWristDx, rWristDy);
    // 2. Core collar & torso (with subtle counter-rotation twist)
    ctx.drawImage(qtrTop, 0, 0, GW, shoulderPivotY, ox, 0, GW, shoulderPivotY);
    ctx.drawImage(
      qtrTop,
      nearSplitX - 1,
      shoulderPivotY,
      farSplitX - nearSplitX + 2,
      GH - shoulderPivotY,
      ox + nearSplitX - 1 + torsoTwist,
      shoulderPivotY,
      farSplitX - nearSplitX + 2,
      GH - shoulderPivotY
    );
    // 3. Near-left foreground sleeve (swings freely in front of hip on stride_a & behind hip on stride_b!)
    drawShearedSleeve(0, nearSplitX, lWristDx, lWristDy);
    outlineSilhouette(ctx, ox + 18, 60, 124, 72);
  });
  return strip;
};

/**
 * Generates a real 3-frame (480x200) front runway crossover catwalk strip for `collection_*` tops, bottoms, shoes, and shoe charms!
 */
export const buildCollectionCatwalkStrip = (
  image: HTMLImageElement,
  slot: ItemSlot,
  id: string
): HTMLCanvasElement => {
  const strip = document.createElement('canvas');
  strip.width = GW * 3;
  strip.height = GH;
  const ctx = strip.getContext('2d', { willReadFrequently: true });
  if (!ctx) return strip;
  ctx.imageSmoothingEnabled = false;

  const trimmed = trimCollectionImage(image, id);

  if (slot === 'shoes') {
    const isPlushShiba = id === 'collection_shiba_charms';
    const spec = getShoeFitSpec(id);
    const pw = spec.shoeW;
    const ph = spec.shoeH;
    const isOpenToe = !isPlushShiba && OPEN_TOE_COLLECTION_SHOES.has(id);
    const [leftBox, rightBox] = extractIndividualShoePair(trimmed);
    const poses: Array<[[number, number], [number, number]]> = [
      [
        [72, 193], // catwalk_l crossover
        [90, 191],
      ],
      [
        [76, 191], // catwalk_r crossover
        [86, 193],
      ],
      [
        [58, 193], // editorial contrapposto poise
        [101, 193],
      ],
    ];
    poses.forEach(([lF, rF], idx) => {
      const ox = idx * GW;
      const lx = ox + Math.round(lF[0] - pw / 2);
      const ly = lF[1] - ph;
      const rx = ox + Math.round(rF[0] - pw / 2);
      const ry = rF[1] - ph;
      if (isOpenToe) {
        paintEnclosedFrontOpenToeFoot(ctx, lx, ly, pw, ph);
        paintEnclosedFrontOpenToeFoot(ctx, rx, ry, pw, ph);
      }
      ctx.drawImage(trimmed, leftBox.x, leftBox.y, leftBox.w, leftBox.h, lx, ly, pw, ph);
      ctx.drawImage(trimmed, rightBox.x, rightBox.y, rightBox.w, rightBox.h, rx, ry, pw, ph);
      if (!isPlushShiba) {
        outlineSilhouette(ctx, lx - 1, ly - 1, pw + 2, ph + 2);
        outlineSilhouette(ctx, rx - 1, ry - 1, pw + 2, ph + 2);
      }
    });
    return strip;
  }

  const front = placeCollectionOnAvatar(image, slot, id, 'front');
  if (slot === 'bottom') {
    const [bx, by, bw, bh] = getBottomFitRect(id, 'front');
    const isSkirt = /skirt|plaid_maxi/.test(id);
    const waistH = Math.min(14, Math.round(bh * 0.22));
    const legY = by + waistH;
    const legH = Math.max(8, bh - waistH);
    const midX = 80;

    // Pose 0: catwalk_l scissor crossover | Pose 1: catwalk_r scissor crossover | Pose 2: editorial poise
    const catPoses: Array<[number, number, number, boolean]> = [
      [13, -11, -1, false],
      [17, -14, 1, true],
      [-1, 1, 0, false],
    ];

    catPoses.forEach(([lShift, rShift, hipSway, rightFirst], idx) => {
      const ox = idx * GW;
      ctx.drawImage(front, 0, by, GW, waistH + 1, ox + hipSway, by, GW, waistH + 1);
      const bands = 12;
      for (let b = 0; b < bands; b += 1) {
        const y0 = legY + Math.floor((b * legH) / bands);
        const y1 = legY + Math.floor(((b + 1) * legH) / bands);
        const bandH = y1 - y0;
        if (bandH <= 0) continue;
        const t = (b + 0.5) / bands;
        if (isSkirt) {
          const taper = idx < 2 ? -4 * t : 2 * t;
          const sway = (idx === 0 ? -3 : idx === 1 ? 3 : 0) * t;
          const fw = Math.max(24, Math.round(bw + taper));
          const fx = Math.round(bx + sway - (fw - bw) / 2);
          ctx.drawImage(front, bx, y0, bw, bandH, ox + fx, y0, fw, bandH);
        } else {
          const lDx = Math.round(lShift * t);
          const rDx = Math.round(rShift * t);
          const drawL = () => ctx.drawImage(front, 0, y0, midX, bandH, ox + lDx, y0, midX, bandH);
          const drawR = () =>
            ctx.drawImage(front, midX, y0, GW - midX, bandH, ox + midX + rDx, y0, GW - midX, bandH);
          if (rightFirst) {
            drawR();
            drawL();
          } else {
            drawL();
            drawR();
          }
        }
      }
      outlineSilhouette(ctx, ox + 36, by - 1, 88, bh + 4);
    });
    return strip;
  }

  // TOP 3-pose runway shoulder counter-poise & graceful arm swing
  const isShort = isShortSleeveCollectionTop(id);
  const shoulderPivotY = 70;
  const sleeveEndY = isShort ? 96 : 125;
  const sleeveSpan = Math.max(1, 124 - shoulderPivotY);
  const leftSplit = 58;
  const rightSplit = 102;
  const catArms: Array<[number, number, number, number, number]> = [
    [-3, -1, 4, -1, 1], // catwalk_l
    [-5, -1, 7, -2, -1], // catwalk_r
    [6, -3, 3, -1, 0], // editorial contrapposto
  ];

  catArms.forEach(([lDx, lDy, rDx, rDy, torsoDx], idx) => {
    const ox = idx * GW;
    ctx.drawImage(front, 0, 0, GW, shoulderPivotY, ox + torsoDx, 0, GW, shoulderPivotY);
    ctx.drawImage(
      front,
      leftSplit - 1,
      shoulderPivotY,
      rightSplit - leftSplit + 2,
      GH - shoulderPivotY,
      ox + leftSplit - 1 + torsoDx,
      shoulderPivotY,
      rightSplit - leftSplit + 2,
      GH - shoulderPivotY
    );
    const bands = 10;
    const totalH = sleeveEndY - shoulderPivotY;
    for (let b = 0; b < bands; b += 1) {
      const y0 = shoulderPivotY + Math.floor((b * totalH) / bands);
      const y1 = shoulderPivotY + Math.floor(((b + 1) * totalH) / bands);
      const bh = y1 - y0;
      if (bh <= 0) continue;
      const t = Math.max(0, ((y0 + y1) * 0.5 - shoulderPivotY) / sleeveSpan);
      ctx.drawImage(
        front,
        0,
        y0,
        leftSplit,
        bh,
        ox + Math.round(lDx * t),
        y0 + Math.round(lDy * t),
        leftSplit,
        bh
      );
      ctx.drawImage(
        front,
        rightSplit,
        y0,
        GW - rightSplit,
        bh,
        ox + rightSplit + Math.round(rDx * t),
        y0 + Math.round(rDy * t),
        GW - rightSplit,
        bh
      );
    }
    outlineSilhouette(ctx, ox + 20, 60, 120, 72);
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
