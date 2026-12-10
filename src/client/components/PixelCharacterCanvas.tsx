import { useEffect, useRef } from 'react';
import { getFashionItem } from '../../shared/fashionCatalog';
import {
  buildCollectionCatwalkStrip,
  buildCollectionStrideStrip,
  getCollectionTopCuffHands,
  isBackCollectionAccessory,
  isShortSleeveCollectionTop,
  placeCollectionOnAvatar,
} from './collectionSprites';
import type {
  CharacterGender,
  EquippedOutfit,
  FashionItem,
  OutfitUpgradeLevels,
} from '../../shared/types';

export type PixelMotionMode =
  | 'idle'
  | 'idle_qtr'
  | 'mirror'
  | 'walk'
  | 'catwalk_strut'
  | 'catwalk_pose'
  | 'runway'
  | 'turntable';

/**
 * Discrete camera angles around the character (in degrees clockwise from Front = 0):
 * - 0: Front (0°)
 * - 45: 3/4 Front-Right (facing viewer's right)
 * - 135: 3/4 Back-Right
 * - 180: Rear / Back (facing away from camera)
 * - 225: 3/4 Back-Left
 * - 315: 3/4 Front-Left (facing viewer's left)
 */
export type CharacterViewAngle = 0 | 45 | 135 | 180 | 225 | 315;

type PixelCharacterCanvasProps = {
  equipped: EquippedOutfit;
  gender: CharacterGender;
  mode: PixelMotionMode;
  viewAngle?: CharacterViewAngle | undefined;
  walkSpeed?: number | undefined;
  empowerBurst?: boolean | undefined;
  slotLevels?: Partial<OutfitUpgradeLevels> | undefined;
  className?: string | undefined;
};

const GW = 160;
const GH = 200;

const LEFT_HAND_BAG_IDS = new Set([
  'acc_daily_tote',
  'acc_elegant_clutch',
  'acc_vn_plastic_stool',
  'acc_zh_sugar_hulu',
  'acc_us_foam_finger',
  'acc_es_taco_maraca',
  'acc_de_giant_pretzel',
  'acc_fr_baguette_tote',
  'acc_br_golden_coconut',
  'acc_in_masala_chai',
  'collection_canvas_tote',
]);

const REAR_SUPPORTED_ACCESSORIES = new Set([
  ...LEFT_HAND_BAG_IDS,
  'acc_y2k_wings',
  'acc_meme_boba_banana',
  'collection_butterfly_wings',
  'collection_black_backpack',
  'collection_black_sling',
  'collection_cream_headphones',
]);

const PLUSH_3D_SHOE_IDS = new Set([
  'shoes_odd_chickens',
  'shoes_zh_cloud_slippers',
  'shoes_es_pointy_boots',
  'collection_shiba_charms',
]);

const COVERED_EYES_HEAD_IDS = new Set([
  'head_meme_nonla',
  'head_vn_ninja_lead',
]);

const SHORT_SLEEVE_TOP_IDS = new Set([
  'top_daily_tee',
  'top_meme_jersey',
  'top_odd_asymmetric',
  'collection_navy_polo',
  'collection_argyle_vest',
  'collection_sage_shirt',
]);

const hexToRgb = (hex: string): [number, number, number] => {
  const clean = hex.replace('#', '');
  const n = Number.parseInt(
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean,
    16
  );
  if (Number.isNaN(n)) return [96, 112, 128];
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

// Global in-memory image cache + offscreen darkened-tint cache so 12fps canvas drawing is 0-alloc & flicker-free
const IMG_CACHE = new Map<string, HTMLImageElement>();
const RAW_COLLECTION_CACHE = new Map<string, HTMLImageElement>();
const PENDING_COLLECTION_KEYS = new Set<string>();
const FAILED_URLS = new Set<string>();
const TINT_CACHE = new Map<string, HTMLCanvasElement>();
const LOAD_LISTENERS = new Set<() => void>();
const FOOT_MASKED_BASE_CACHE = new WeakMap<HTMLImageElement, HTMLImageElement>();

/**
 * Masks bare foot overhang (`y >= 178`), upturned heel-strike bare stride toes (`x >= 113, y >= 170`),
 * and 1px outer ankle flare (`y = 172..177`) whenever ANY `collection_*` footwear is equipped, while keeping
 * `y = 120..177` knees, shins, and ankles intact for shorts & skirts!
 */
const getFootMaskedBase = (base: HTMLImageElement): HTMLImageElement | null => {
  const cached = FOOT_MASKED_BASE_CACHE.get(base);
  if (cached) return cached.complete && cached.naturalWidth > 0 ? cached : null;
  const canvas = document.createElement('canvas');
  canvas.width = base.naturalWidth;
  canvas.height = base.naturalHeight;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (ctx && canvas.width > 0 && canvas.height > 0) {
    ctx.drawImage(base, 0, 0);
    const sx = canvas.width / GW;
    const sy = canvas.height / GH;
    // 1. Clear full bare foot flare below the ankle joint (y >= 178)
    const footStart = Math.floor(178 * sy);
    ctx.clearRect(0, footStart, canvas.width, canvas.height - footStart);
    // 2. Clear upturned heel-strike bare front toes on stride_a / stride_b (x >= 113, y = 170..178)
    const strideToeX = Math.floor(113 * sx);
    const strideToeY = Math.floor(170 * sy);
    ctx.clearRect(strideToeX, strideToeY, canvas.width - strideToeX, footStart - strideToeY);
    // 3. Shave 1 grid pixel off outermost ankle boundaries (y = 172..177) so ankles tuck 100% inside shoe collars
    const ankleY0 = Math.floor(172 * sy);
    const ankleH = Math.max(1, footStart - ankleY0);
    const idata = ctx.getImageData(0, ankleY0, canvas.width, ankleH);
    const d = idata.data;
    const w = canvas.width;
    const trimPx = Math.max(1, Math.round(sx));
    for (let y = 0; y < ankleH; y += 1) {
      let x = 0;
      while (x < w) {
        while (x < w && (d[(y * w + x) * 4 + 3] ?? 0) <= 20) x += 1;
        if (x >= w) break;
        const runStart = x;
        while (x < w && (d[(y * w + x) * 4 + 3] ?? 0) > 20) x += 1;
        const runEnd = x - 1;
        if (runEnd - runStart + 1 > trimPx * 3) {
          for (let k = 0; k < trimPx; k += 1) {
            d[(y * w + (runStart + k)) * 4 + 3] = 0;
            d[(y * w + (runEnd - k)) * 4 + 3] = 0;
          }
        }
      }
    }
    ctx.putImageData(idata, 0, ankleY0);
  }
  const result = new Image();
  FOOT_MASKED_BASE_CACHE.set(base, result);
  result.onload = () => {
    for (const fn of LOAD_LISTENERS) fn();
  };
  result.src = canvas.toDataURL('image/png');
  return null;
};

const SPRITE_ASSET_VER = 'v=20261209a';

const requestSpriteImage = (url: string, equippedHeadId?: string): HTMLImageElement | null => {
  const collectionId = /\/(collection_[^/?#.]+)\.(?:png|webp)(?:\?.*)?$/i.exec(url)?.[1];
  const collectionItem = collectionId ? getFashionItem(collectionId) : undefined;
  const useBespokeCollectionRearTop = Boolean(
    collectionItem?.slot === 'top' && url.includes('/items_back/top/')
  );
  const headVariantSuffix =
    collectionItem?.id === 'collection_cream_headphones' ? `@h:${equippedHeadId ?? ''}` : '';
  const cacheKey = `${url}${headVariantSuffix}`;
  const rawAssetUrl = useBespokeCollectionRearTop ? url : (collectionItem?.assetPath ?? url);
  const assetUrl =
    (!collectionItem || useBespokeCollectionRearTop) &&
    (rawAssetUrl.includes('/items_back/') || rawAssetUrl.includes('/items_qtr/'))
      ? `${rawAssetUrl}?${SPRITE_ASSET_VER}`
      : rawAssetUrl;
  if (!assetUrl || FAILED_URLS.has(cacheKey)) return null;

  const existing = IMG_CACHE.get(cacheKey);
  if (existing) {
    return existing.complete && existing.naturalWidth > 0 ? existing : null;
  }

  // Collection WebP items MUST be anatomically fitted onto 160x200 / strip canvases BEFORE entering IMG_CACHE
  // (except `/items_back/top/collection_*.png`, which now use genuine bespoke 16-bit pixel-art rear sprites!)
  if (collectionItem && !useBespokeCollectionRearTop && assetUrl.includes('/items/collection/')) {
    if (PENDING_COLLECTION_KEYS.has(cacheKey)) return null;
    PENDING_COLLECTION_KEYS.add(cacheKey);

    const buildFittedFromRaw = (rawImg: HTMLImageElement) => {
      let fittedCanvas: HTMLCanvasElement;
      if (url.includes('/items_stride/')) {
        fittedCanvas = buildCollectionStrideStrip(rawImg, collectionItem.slot, collectionItem.id);
      } else if (url.includes('/items_catwalk/')) {
        fittedCanvas = buildCollectionCatwalkStrip(rawImg, collectionItem.slot, collectionItem.id);
      } else {
        const view = url.includes('/items_back/')
          ? 'rear'
          : url.includes('/items_qtr/')
            ? 'quarter'
            : 'front';
        fittedCanvas = placeCollectionOnAvatar(
          rawImg,
          collectionItem.slot,
          collectionItem.id,
          view,
          equippedHeadId
        );
      }

      const fittedImg = new Image();
      fittedImg.decoding = 'async';
      fittedImg.onload = () => {
        IMG_CACHE.set(cacheKey, fittedImg);
        PENDING_COLLECTION_KEYS.delete(cacheKey);
        for (const fn of LOAD_LISTENERS) fn();
      };
      fittedImg.onerror = () => {
        PENDING_COLLECTION_KEYS.delete(cacheKey);
        FAILED_URLS.add(cacheKey);
      };
      fittedImg.src = fittedCanvas.toDataURL('image/png');
    };

    const cachedRaw = RAW_COLLECTION_CACHE.get(assetUrl);
    if (cachedRaw && cachedRaw.complete && cachedRaw.naturalWidth > 0) {
      buildFittedFromRaw(cachedRaw);
      return null;
    }

    let rawLoader = cachedRaw;
    if (!rawLoader) {
      rawLoader = new Image();
      rawLoader.decoding = 'async';
      RAW_COLLECTION_CACHE.set(assetUrl, rawLoader);
      rawLoader.src = assetUrl;
    }
    rawLoader.addEventListener('load', () => {
      if (rawLoader && rawLoader.naturalWidth > 0) {
        buildFittedFromRaw(rawLoader);
      }
    });
    rawLoader.addEventListener('error', () => {
      PENDING_COLLECTION_KEYS.delete(cacheKey);
      FAILED_URLS.add(cacheKey);
      RAW_COLLECTION_CACHE.delete(assetUrl);
    });
    return null;
  }

  const img = new Image();
  img.decoding = 'async';
  IMG_CACHE.set(cacheKey, img);
  img.onload = () => {
    for (const fn of LOAD_LISTENERS) fn();
  };
  img.onerror = () => {
    FAILED_URLS.add(cacheKey);
    IMG_CACHE.delete(cacheKey);
  };
  img.src = assetUrl;
  return null;
};

const getDarkenedCanvas = (
  url: string,
  img: HTMLImageElement,
  factor = 0.84
): HTMLCanvasElement => {
  const key = `${url}@${factor}`;
  const cached = TINT_CACHE.get(key);
  if (cached) return cached;

  const c = document.createElement('canvas');
  c.width = GW;
  c.height = GH;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(img, 0, 0, GW, GH);
    const idata = ctx.getImageData(0, 0, GW, GH);
    const d = idata.data;
    for (let i = 0; i < d.length; i += 4) {
      if ((d[i + 3] ?? 0) > 0) {
        const r = d[i] ?? 0;
        const g = d[i + 1] ?? 0;
        const b = d[i + 2] ?? 0;
        if (r + g + b > 90) {
          d[i] = Math.round(r * factor);
          d[i + 1] = Math.round(g * factor);
          d[i + 2] = Math.round(b * factor);
        }
      }
    }
    ctx.putImageData(idata, 0, 0);
  }
  TINT_CACHE.set(key, c);
  return c;
};

/**
 * Dynamically sleeves the unified viewer-left boba-holding upper arm (`x = 42..52, y = 73..105`)
 * in the equipped top's fabric palette (full sleeve down to y=103 for long-sleeve tops, or short
 * sleeve down to y=89 for tees/polos) so the holding arm blends 1:1 with EVERY top!
 */
const getSleevedBobaCanvas = (
  url: string,
  img: HTMLImageElement,
  topItem: FashionItem | undefined
): CanvasImageSource => {
  if (!topItem) return img;
  const isShort = SHORT_SLEEVE_TOP_IDS.has(topItem.id);
  const sleeveBottomY = isShort ? 87 : 98;
  const key = `boba_unified:${url}:${topItem.id}`;
  const cached = TINT_CACHE.get(key);
  if (cached) return cached;

  const [sr, sg, sb] = hexToRgb(topItem.palette.primary);
  const c = document.createElement('canvas');
  c.width = GW;
  c.height = GH;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(img, 0, 0, GW, GH);
    const idata = ctx.getImageData(0, 0, GW, GH);
    const d = idata.data;
    for (let y = 72; y <= sleeveBottomY; y += 1) {
      for (let x = 45; x <= 59; x += 1) {
        const idx = (y * GW + x) * 4;
        const a = d[idx + 3] ?? 0;
        if (a === 0) continue;
        const r = d[idx] ?? 0;
        const g = d[idx + 1] ?? 0;
        const b = d[idx + 2] ?? 0;
        if (r - b > 20 && r > 125 && g > 75) {
          if (y === sleeveBottomY) {
            d[idx] = 24;
            d[idx + 1] = 24;
            d[idx + 2] = 27;
          } else {
            const shade = x >= 52 || y >= sleeveBottomY - 2 ? 0.84 : 1.0;
            d[idx] = Math.round(sr * shade);
            d[idx + 1] = Math.round(sg * shade);
            d[idx + 2] = Math.round(sb * shade);
          }
        }
      }
    }
    ctx.putImageData(idata, 0, 0);
  }
  TINT_CACHE.set(key, c);
  return c;
};

/**
 * Draw a full-grid sprite while clipping out a single replaced arm rectangle `(clipX0..clipX1, clipY0..clipY1)`
 * so handheld props like Boba Tea NEVER leave a duplicate 3rd empty hand or sleeve hanging next to them!
 */
const drawFullGridClippedArm = (
  ctx: CanvasRenderingContext2D,
  src: HTMLImageElement | null,
  dx: number,
  dy: number,
  clipX0: number,
  clipX1: number,
  clipY0: number,
  clipY1: number,
  flipX = false
) => {
  if (!src) return;
  const sw = src.naturalWidth;
  const sh = src.naturalHeight;
  if (clipY0 > 0) {
    drawGridSlice(ctx, src, sw, sh, 0, 0, GW, clipY0, dx, dy, flipX);
  }
  const midH = Math.max(0, clipY1 - clipY0);
  if (midH > 0) {
    if (clipX0 > 0) {
      drawGridSlice(ctx, src, sw, sh, 0, clipY0, clipX0, midH, dx, dy, flipX);
    }
    if (clipX1 < GW) {
      drawGridSlice(ctx, src, sw, sh, clipX1, clipY0, GW - clipX1, midH, dx, dy, flipX);
    }
  }
  if (clipY1 < GH) {
    drawGridSlice(ctx, src, sw, sh, 0, clipY1, GW, GH - clipY1, dx, dy, flipX);
  }
};

const COLLARBONE_SKIN_BASE_CACHE = new WeakMap<HTMLImageElement, HTMLCanvasElement>();

/**
 * Produces a cached 160x200 base canvas whose grey tank-top shoulder straps in the upper collarbone zone
 * (`y = 66..77, x = 64..95`) are recolored to natural shaded collarbone skin so open V/camp-collar
 * collection tops ALWAYS reveal real skin instead of grey tank-top triangles!
 */
const getCollarboneSkinBase = (base: HTMLImageElement): HTMLCanvasElement => {
  const cached = COLLARBONE_SKIN_BASE_CACHE.get(base);
  if (cached) return cached;

  const c = document.createElement('canvas');
  c.width = GW;
  c.height = GH;
  const bctx = c.getContext('2d', { willReadFrequently: true });
  if (bctx) {
    bctx.imageSmoothingEnabled = false;
    bctx.drawImage(base, 0, 0, GW, GH);
    const imgData = bctx.getImageData(0, 0, GW, GH);
    const d = imgData.data;
    for (let y = 66; y <= 77; y += 1) {
      for (let x = 64; x <= 95; x += 1) {
        const i = (y * GW + x) * 4;
        if ((d[i + 3] ?? 0) < 60) continue;
        const r = d[i] ?? 0;
        const g = d[i + 1] ?? 0;
        const b = d[i + 2] ?? 0;
        if (r > 85 && Math.abs(r - g) < 18 && Math.abs(g - b) < 18) {
          d[i] = 234;
          d[i + 1] = 176;
          d[i + 2] = 138;
          d[i + 3] = 255;
        }
      }
    }
    bctx.putImageData(imgData, 0, 0);
  }
  COLLARBONE_SKIN_BASE_CACHE.set(base, c);
  return c;
};

/**
 * Draws the character's base torso while masking bare upper-arm/shoulder overhang outside fitted `collection_*`
 * sleeves and keeping the vertical neck stem (`y = 64..66`) crisp & free of horizontal tank-top stubs!
 */
const drawBaseMaskedForCollectionTop = (
  ctx: CanvasRenderingContext2D,
  base: HTMLImageElement,
  topItem: FashionItem | undefined,
  headTopClip: number,
  upperEndY: number,
  dx: number,
  dy: number,
  flipX = false,
  clipLeftBobaArm = false
) => {
  const sw = base.naturalWidth;
  const sh = base.naturalHeight;
  const isCollectionTop = Boolean(topItem?.id.startsWith('collection_'));
  if (!isCollectionTop) {
    if (clipLeftBobaArm) {
      drawGridSlice(ctx, base, sw, sh, 0, headTopClip, GW, 70 - headTopClip, dx, dy, flipX);
      drawGridSlice(ctx, base, sw, sh, 54, 70, GW - 54, upperEndY - 70, dx, dy, flipX);
    } else {
      drawGridSlice(ctx, base, sw, sh, 0, headTopClip, GW, upperEndY - headTopClip, dx, dy, flipX);
    }
    return;
  }

  const skinBase = getCollarboneSkinBase(base);
  const isShort = Boolean(topItem && isShortSleeveCollectionTop(topItem.id));
  const armMaskEndY = isShort ? 86 : Math.min(upperEndY, 120);

  // 1. Head & chin down to neck top (y = headTopClip..64)
  drawGridSlice(ctx, skinBase, GW, GH, 0, headTopClip, GW, 64 - headTopClip, dx, dy, flipX);
  // 2. Clean vertical neck stem (y = 64..67, x = 69..90 -> 22px wide, zero horizontal tank-top stubs!)
  drawGridSlice(ctx, skinBase, GW, GH, 69, 64, 22, 3, dx, dy, flipX);
  // 3. Collarbone skin core (y = 67..72, x = 66..93 -> 28px wide, hides outer shoulder tank-top bumps!)
  drawGridSlice(ctx, skinBase, GW, GH, 66, 67, 28, 5, dx, dy, flipX);
  // 4. Central torso core (y = 72..armMaskEndY, x = 57..102 -> 46px wide)
  if (armMaskEndY > 72) {
    drawGridSlice(ctx, skinBase, GW, GH, 57, 72, 46, armMaskEndY - 72, dx, dy, flipX);
  }
  // 5. Forearms/hands & lower waist below sleeve mask (y = armMaskEndY..upperEndY)
  if (upperEndY > armMaskEndY) {
    if (clipLeftBobaArm) {
      drawGridSlice(
        ctx,
        skinBase,
        GW,
        GH,
        54,
        armMaskEndY,
        GW - 54,
        upperEndY - armMaskEndY,
        dx,
        dy,
        flipX
      );
    } else {
      drawGridSlice(ctx, skinBase, GW, GH, 0, armMaskEndY, GW, upperEndY - armMaskEndY, dx, dy, flipX);
    }
  }
};

/**
 * Neck opening is now genuinely carved with a crisp `#18181b` collar rim inside `placeCollectionOnAvatar`,
 * so the character's real chin and shaded neck show through directly underneath without pasting over the collar!
 */
const drawCollectionNeckCollarWrap = (
  _ctx: CanvasRenderingContext2D,
  _base: HTMLImageElement | null,
  _topItem: FashionItem | undefined,
  _quarter: boolean,
  _dx: number,
  _dy: number,
  _flipX = false
) => {
  // Handled directly by the open anatomical neck cutout in collectionSprites.ts
};

/**
 * Draws crisp pixel-art hands emerging right from the left & right sleeve cuffs of long-sleeve `collection_*` tops!
 */
const drawCollectionSleeveCuffHands = (
  ctx: CanvasRenderingContext2D,
  topItem: FashionItem | undefined,
  view: 'front' | 'quarter' | 'rear',
  dx: number,
  dy: number,
  flipX = false,
  skipLeftHand = false,
  leftSwing: [number, number] = [0, 0],
  rightSwing: [number, number] = [0, 0]
) => {
  if (!topItem?.id.startsWith('collection_') || isShortSleeveCollectionTop(topItem.id)) return;
  const cuffs = getCollectionTopCuffHands(topItem.id, view);

  const drawOneHand = (hx: number, hy: number) => {
    const rx = Math.round(hx);
    const ry = Math.round(hy);
    ctx.fillStyle = '#18181b';
    ctx.fillRect(rx, ry, 8, 9);
    ctx.fillStyle = view === 'rear' ? '#c98f6d' : '#efb38e';
    ctx.fillRect(rx + 1, ry + 1, 6, 6);
    ctx.fillStyle = '#d49572';
    ctx.fillRect(rx + 1, ry + 6, 6, 2);
    ctx.fillRect(rx + 5, ry + 3, 2, 4);
  };

  ctx.save();
  if (flipX) {
    ctx.translate(GW, 0);
    ctx.scale(-1, 1);
  }
  const effDx = flipX ? -dx : dx;
  if (cuffs.left && !skipLeftHand) {
    drawOneHand(cuffs.left[0] + effDx + leftSwing[0], cuffs.left[1] + dy + leftSwing[1]);
  }
  if (cuffs.right) {
    drawOneHand(cuffs.right[0] + effDx + rightSwing[0], cuffs.right[1] + dy + rightSwing[1]);
  }
  ctx.restore();
};

/**
 * Renders `head_odd_propeller` with its true 8-frame 16-bit integer-pixel 3D spinning 4-blade pinwheel strip!
 */
const drawHeadWithPixelPropeller = (
  ctx: CanvasRenderingContext2D,
  headItem: FashionItem | undefined,
  headImg: HTMLImageElement | null,
  propStripImg: HTMLImageElement | null,
  propFrame8: number,
  dx: number,
  dy: number,
  flipX = false,
  isQuarter = false
) => {
  if (!headImg) return;
  drawFullGrid(ctx, headImg, dx, dy, flipX);

  if (headItem?.id === 'head_odd_propeller') {
    if (propStripImg && getStripFrameCount(propStripImg) >= 8) {
      drawStripPose(ctx, propStripImg, ((propFrame8 % 8) + 8) % 8, dx, dy, flipX);
      return;
    }
    // Crisp integer-pixel fallback while strip image finishes decoding on frame 0
    const hubX = (isQuarter ? 78 : 80) + Math.round(dx);
    const hubY = 7 + Math.round(dy);
    ctx.save();
    if (flipX) {
      ctx.translate(GW, 0);
      ctx.scale(-1, 1);
    }
    const colors = ['#ff4d5a', '#facc15', '#34d399', '#38bdf8'];
    const step = propFrame8 % 8;
    for (let b = 0; b < 4; b += 1) {
      const ang = step * (Math.PI / 8) + b * (Math.PI / 2);
      const tipX = Math.round(hubX + Math.cos(ang) * 17);
      const tipY = Math.round(hubY + Math.sin(ang) * 4);
      const midX = Math.round((hubX + tipX) / 2);
      const midY = Math.round((hubY + tipY) / 2);
      ctx.fillStyle = '#18181b';
      ctx.fillRect(midX - 3, midY - 2, 7, 5);
      ctx.fillRect(tipX - 3, tipY - 2, 7, 5);
      ctx.fillStyle = colors[b]!;
      ctx.fillRect(midX - 2, midY - 1, 5, 3);
      ctx.fillRect(tipX - 2, tipY - 1, 5, 3);
    }
    ctx.fillStyle = '#18181b';
    ctx.fillRect(hubX - 2, hubY - 1, 4, 3);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(hubX - 1, hubY, 2, 1);
    ctx.restore();
  }
};

const getStripFrameCount = (img: HTMLImageElement): number =>
  Math.max(1, Math.round((img.naturalWidth * GH) / Math.max(1, img.naturalHeight * GW)));

const drawStripPose = (
  ctx: CanvasRenderingContext2D,
  strip: HTMLImageElement | null,
  poseIndex: number,
  dx = 0,
  dy = 0,
  flipX = false
) => {
  if (!strip) return;
  const total = getStripFrameCount(strip);
  const idx = Math.min(total - 1, Math.max(0, poseIndex));
  const fw = strip.naturalWidth / total;
  if (!flipX) {
    ctx.drawImage(
      strip,
      idx * fw,
      0,
      fw,
      strip.naturalHeight,
      Math.round(dx),
      Math.round(dy),
      GW,
      GH
    );
  } else {
    ctx.save();
    ctx.translate(GW, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(
      strip,
      idx * fw,
      0,
      fw,
      strip.naturalHeight,
      Math.round(-dx),
      Math.round(dy),
      GW,
      GH
    );
    ctx.restore();
  }
};

const drawStripPoseSlice = (
  ctx: CanvasRenderingContext2D,
  strip: HTMLImageElement | null,
  poseIndex: number,
  gx0: number,
  gy0: number,
  gw: number,
  gh: number,
  dx: number,
  dy: number
) => {
  if (!strip || gw <= 0 || gh <= 0) return;
  const total = getStripFrameCount(strip);
  const idx = Math.min(total - 1, Math.max(0, poseIndex));
  const fw = strip.naturalWidth / total;
  const sx = idx * fw + (gx0 / GW) * fw;
  const sy = (gy0 / GH) * strip.naturalHeight;
  const sw = (gw / GW) * fw;
  const sh = (gh / GH) * strip.naturalHeight;
  ctx.drawImage(strip, sx, sy, sw, sh, Math.round(gx0 + dx), Math.round(gy0 + dy), gw, gh);
};

const drawGridSlice = (
  ctx: CanvasRenderingContext2D,
  src: CanvasImageSource,
  srcW: number,
  srcH: number,
  gx0: number,
  gy0: number,
  gw: number,
  gh: number,
  dx: number,
  dy: number,
  flipX = false
) => {
  if (gw <= 0 || gh <= 0) return;
  const sx = (gx0 / GW) * srcW;
  const sy = (gy0 / GH) * srcH;
  const sw = (gw / GW) * srcW;
  const sh = (gh / GH) * srcH;

  if (!flipX) {
    ctx.drawImage(src, sx, sy, sw, sh, Math.round(gx0 + dx), Math.round(gy0 + dy), gw, gh);
  } else {
    ctx.save();
    ctx.translate(GW, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(src, sx, sy, sw, sh, Math.round(gx0 - dx), Math.round(gy0 + dy), gw, gh);
    ctx.restore();
  }
};

const drawFullGrid = (
  ctx: CanvasRenderingContext2D,
  img: CanvasImageSource | null,
  dx = 0,
  dy = 0,
  flipX = false
) => {
  if (!img) return;
  const ix = Math.round(dx);
  const iy = Math.round(dy);
  if (!flipX) {
    ctx.drawImage(img, ix, iy, GW, GH);
  } else {
    ctx.save();
    ctx.translate(GW, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(img, -ix, iy, GW, GH);
    ctx.restore();
  }
};

const drawFlutteringWings = (
  ctx: CanvasRenderingContext2D,
  wingImg: HTMLImageElement | null,
  centerDx: number,
  baseDy: number,
  flutterInwardPx: number,
  spineX = 80,
  flipX = false
) => {
  if (!wingImg) return;
  if (flutterInwardPx === 0) {
    drawFullGrid(ctx, wingImg, centerDx, baseDy, flipX);
    return;
  }
  const sw = wingImg.naturalWidth;
  const sh = wingImg.naturalHeight;
  const leftSplit = Math.max(8, spineX - 7);
  const rightSplit = Math.min(GW - 8, spineX + 7);
  const leftScreenDx = centerDx + (flipX ? -flutterInwardPx : flutterInwardPx);
  const rightScreenDx = centerDx + (flipX ? flutterInwardPx : -flutterInwardPx);

  drawGridSlice(ctx, wingImg, sw, sh, 0, 0, leftSplit + 1, GH, leftScreenDx, baseDy - 1, flipX);
  drawGridSlice(
    ctx,
    wingImg,
    sw,
    sh,
    rightSplit - 1,
    0,
    GW - (rightSplit - 1),
    GH,
    rightScreenDx,
    baseDy - 1,
    flipX
  );
  drawGridSlice(
    ctx,
    wingImg,
    sw,
    sh,
    leftSplit,
    0,
    rightSplit - leftSplit,
    GH,
    centerDx,
    baseDy,
    flipX
  );
};

const isEyewearAccessory = (item: FashionItem | undefined): boolean =>
  Boolean(
    item &&
      (item.id.includes('shades') ||
        item.id.includes('glasses') ||
        item.id.includes('visor') ||
        item.id.includes('rounds') ||
        item.id === 'collection_cream_headphones')
  );

const isBackMountedAccessory = (item: FashionItem | undefined): boolean =>
  Boolean(item && (item.id === 'acc_y2k_wings' || isBackCollectionAccessory(item.id)));

// 24-beat High-Fashion Supermodel Runway Spotlight Routine
const CATWALK_POSE_BEATS: Array<{
  angle: CharacterViewAngle;
  editorial?: boolean;
}> = [
  { angle: 0, editorial: true },
  { angle: 0, editorial: true },
  { angle: 0, editorial: true },
  { angle: 0, editorial: true },
  { angle: 0, editorial: true },
  { angle: 45 },
  { angle: 45 },
  { angle: 45 },
  { angle: 45 },
  { angle: 45 },
  { angle: 135 },
  { angle: 180 },
  { angle: 180 },
  { angle: 180 },
  { angle: 225 },
  { angle: 315 },
  { angle: 315 },
  { angle: 315 },
  { angle: 315 },
  { angle: 315 },
  { angle: 0 },
  { angle: 0 },
  { angle: 0 },
  { angle: 0 },
];

const TURNTABLE_ANGLES: CharacterViewAngle[] = [0, 45, 45, 135, 180, 180, 225, 315, 315, 0];

export const PixelCharacterCanvas = ({
  equipped,
  gender,
  mode,
  viewAngle,
  walkSpeed = 1,
  empowerBurst = false,
  className = 'w-full h-full object-contain pixelated',
}: PixelCharacterCanvasProps) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const scratchRef = useRef<HTMLCanvasElement | null>(null);

  const head = getFashionItem(equipped.head);
  const top = getFashionItem(equipped.top);
  const bottom = getFashionItem(equipped.bottom);
  const shoes = getFashionItem(equipped.shoes);
  const accessory = getFashionItem(equipped.accessory);
  const headId = head?.id;

  useEffect(() => {
    const items = [head, top, bottom, shoes, accessory].filter(
      (x): x is FashionItem => Boolean(x)
    );

    const urlsToWarm: string[] = [
      `/assets/character/base_${gender}.png`,
      '/assets/character/stylist_back_base.png',
      `/assets/character/anim/base_${gender}_qtr_idle.png`,
      `/assets/character/anim/base_${gender}_qtr_stride_a.png`,
      `/assets/character/anim/base_${gender}_qtr_pass_a.png`,
      `/assets/character/anim/base_${gender}_qtr_pass.png`,
      `/assets/character/anim/base_${gender}_qtr_stride_b.png`,
      `/assets/character/anim/base_${gender}_catwalk_l.png`,
      `/assets/character/anim/base_${gender}_catwalk_r.png`,
      `/assets/character/anim/base_${gender}_pose_editorial.png`,
      '/assets/items/head/head_daily_bob.png',
      '/assets/items_qtr/head/head_daily_bob.png',
      '/assets/items_back/head/head_daily_bob.png',
      '/assets/items/head/head_daily_messy.png',
      '/assets/items_qtr/head/head_daily_messy.png',
      '/assets/items_back/head/head_daily_messy.png',
    ];

    for (const it of items) {
      urlsToWarm.push(it.assetPath);
      urlsToWarm.push(`/assets/items_qtr/${it.slot}/${it.id}.png`);
      if (
        (it.slot !== 'shoes' || it.id === 'collection_shiba_charms') &&
        (it.slot !== 'accessory' || REAR_SUPPORTED_ACCESSORIES.has(it.id))
      ) {
        urlsToWarm.push(`/assets/items_back/${it.slot}/${it.id}.png`);
      }
      if (it.slot === 'top' || it.slot === 'bottom' || it.slot === 'shoes') {
        urlsToWarm.push(`/assets/items_stride/${it.slot}/${it.id}.png`);
        urlsToWarm.push(`/assets/items_catwalk/${it.slot}/${it.id}.png`);
      }
    }

    if (head?.id === 'head_odd_propeller') {
      urlsToWarm.push('/assets/vfx/propeller_spin_front.png');
      urlsToWarm.push('/assets/vfx/propeller_spin_qtr.png');
    }

    for (const u of urlsToWarm) {
      requestSpriteImage(u, headId);
    }
  }, [gender, head, top, bottom, shoes, accessory, headId]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const mainCtx = canvas.getContext('2d');
    if (!mainCtx) return;

    if (!scratchRef.current) {
      const sc = document.createElement('canvas');
      sc.width = GW;
      sc.height = GH;
      scratchRef.current = sc;
    }
    const workCanvas = scratchRef.current;
    const ctx = workCanvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let forceRedraw = true;
    let lastBucket = -1;
    let lastPropBucket = -1;
    const startMs = performance.now();

    const onImgLoaded = () => {
      forceRedraw = true;
    };
    LOAD_LISTENERS.add(onImgLoaded);

    const hasCollectionShoes = Boolean(shoes?.id.startsWith('collection_'));
    const isFullCollectionPants = Boolean(
      bottom?.id.startsWith('collection_') &&
        (!/shorts|skirt/.test(bottom.id) || bottom.id === 'collection_plaid_maxi')
    );

    const img = (url: string | undefined): HTMLImageElement | null => {
      if (!url) return null;
      const sprite = requestSpriteImage(url, headId);
      if (sprite && hasCollectionShoes && url.startsWith('/assets/character/')) {
        return getFootMaskedBase(sprite) ?? sprite;
      }
      return sprite;
    };

    const drawStandingLowerBase = (
      baseSprite: HTMLImageElement,
      startY: number,
      handEndY: number,
      legDy: number,
      handDx: number,
      handDy: number,
      flip: boolean,
      skipLeftHand: boolean,
      skipBothHands: boolean,
      isQuarter = false
    ) => {
      const bw = baseSprite.naturalWidth;
      const bh = baseSprite.naturalHeight;
      const hSpan = Math.max(0, handEndY - startY);
      const leftHandW = isQuarter ? 53 : 50;
      const rightHandX = isQuarter ? 105 : 109;
      if (hSpan > 0 && !skipBothHands) {
        if (!skipLeftHand) {
          drawGridSlice(ctx, baseSprite, bw, bh, 0, startY, leftHandW, hSpan, handDx, handDy, flip);
        }
        drawGridSlice(
          ctx,
          baseSprite,
          bw,
          bh,
          rightHandX,
          startY,
          GW - rightHandX,
          hSpan,
          handDx,
          handDy,
          flip
        );
      }
      if (!isFullCollectionPants) {
        if (hSpan > 0) {
          drawGridSlice(
            ctx,
            baseSprite,
            bw,
            bh,
            leftHandW,
            startY,
            rightHandX - leftHandW,
            hSpan,
            0,
            legDy,
            flip
          );
        }
        drawGridSlice(ctx, baseSprite, bw, bh, 0, handEndY, GW, GH - handEndY, 0, legDy, flip);
      } else if (!hasCollectionShoes) {
        // Wearing full collection pants + classic shoes: only draw foot pixels inside classic shoes (y >= 180)
        drawGridSlice(ctx, baseSprite, bw, bh, 0, 180, GW, GH - 180, 0, legDy, flip);
      }
    };

    const drawHairUnderCollectionHat = (
      dx: number,
      dy: number,
      view: 'front' | 'quarter' | 'rear' = 'front',
      flip = false
    ) => {
      if (!head?.id.startsWith('collection_')) return;
      const baseHairId = gender === 'female' ? 'head_daily_bob' : 'head_daily_messy';
      const hairUrl =
        view === 'rear'
          ? `/assets/items_back/head/${baseHairId}.png`
          : view === 'quarter'
            ? `/assets/items_qtr/head/${baseHairId}.png`
            : `/assets/items/head/${baseHairId}.png`;
      const hair = img(hairUrl);
      if (!hair) return;

      // Tiara perches royally atop a full head of hair (trimming only stray top spikes y < 13 so the gold ruby peak gleams cleanly above!)
      if (head.id === 'collection_ruby_tiara') {
        drawGridSlice(ctx, hair, hair.naturalWidth, hair.naturalHeight, 0, 13, GW, GH - 13, dx, dy, flip);
        return;
      }

      const hw = hair.naturalWidth;
      const hh = hair.naturalHeight;
      // Upper forehead/temple hair tucked strictly inside hat crowns (x=57..102) so tilted berets show hair without poking past top-hat cylinders
      drawGridSlice(ctx, hair, hw, hh, 57, 27, 46, 6, dx, dy, flip);
      // Lower sideburns, bob locks, and rear hair nape below the hat brim (y >= 33)
      if (head.id === 'collection_music_cap' && view !== 'rear') {
        drawGridSlice(ctx, hair, hw, hh, 56, 33, 48, GH - 33, dx, dy, flip);
      } else if (view === 'quarter') {
        drawGridSlice(ctx, hair, hw, hh, 47, 33, 59, GH - 33, dx, dy, flip);
      } else {
        drawGridSlice(ctx, hair, hw, hh, 47, 33, 66, GH - 33, dx, dy, flip);
      }
    };

    const renderDirectionalIdle = (
      angle: CharacterViewAngle,
      tick: number,
      editorial = false,
      hopOffset = 0,
      propFrame8 = 0
    ) => {
      const breathePhase = tick % 4;
      const chestDy = (breathePhase === 1 || breathePhase === 2 ? -1 : 0) + hopOffset;
      const headDy = chestDy;
      const headTopClip = !head ? 0 : head.id === 'collection_ruby_tiara' ? 14 : head.id.startsWith('collection_') ? 24 : 18;
      const isWings =
        accessory?.id === 'acc_y2k_wings' || accessory?.id === 'collection_butterfly_wings';
      const isBackAccessory = isBackMountedAccessory(accessory);
      const wingFlutterPx = isWings && (breathePhase === 1 || breathePhase === 3) ? 1 : 0;
      const blinkClosed = tick % 19 === 14;
      const isBoba = accessory?.id === 'acc_meme_boba_banana';
      const isLeftBag = Boolean(accessory && LEFT_HAND_BAG_IDS.has(accessory.id));
      const isPlushChickenShoe = Boolean(shoes && PLUSH_3D_SHOE_IDS.has(shoes.id));
      const plushPantClipY = shoes?.id === 'collection_shiba_charms' ? 178 : 170;
      const eyewear = isEyewearAccessory(accessory);
      const propFront =
        head?.id === 'head_odd_propeller' ? img('/assets/vfx/propeller_spin_front.png') : null;
      const propQtr =
        head?.id === 'head_odd_propeller' ? img('/assets/vfx/propeller_spin_qtr.png') : null;

      // REAR & 3/4-REAR VIEWS (180°, 135°, 225°)
      if (angle === 180 || angle === 135 || angle === 225) {
        const flipRear = angle === 225;
        const qtrRearShift = angle === 135 ? 1 : angle === 225 ? -1 : 0;
        const backBase = img('/assets/character/stylist_back_base.png');
        const frontShoesUrl =
          shoes?.id === 'collection_shiba_charms'
            ? `/assets/items_back/shoes/${shoes.id}.png`
            : shoes?.assetPath;
        const frontShoes = img(frontShoesUrl);
        const backBot = bottom ? img(`/assets/items_back/bottom/${bottom.id}.png`) : null;
        const backTop = top ? img(`/assets/items_back/top/${top.id}.png`) : null;
        const backHeadId =
          head?.id === 'head_daily_messy' && gender === 'female'
            ? 'head_daily_bob'
            : head?.id === 'head_daily_bob' && gender === 'male'
              ? 'head_daily_messy'
              : head?.id;
        const backHead = backHeadId ? img(`/assets/items_back/head/${backHeadId}.png`) : null;
        const backAccUrl =
          accessory && REAR_SUPPORTED_ACCESSORIES.has(accessory.id)
            ? `/assets/items_back/accessory/${accessory.id}.png`
            : undefined;
        const backAcc = backAccUrl ? img(backAccUrl) : null;

        if (backBase) {
          drawStandingLowerBase(
            backBase,
            120,
            142,
            hopOffset,
            qtrRearShift,
            chestDy,
            flipRear,
            isBoba,
            false
          );
          if (isBoba) {
            drawGridSlice(ctx, backBase, backBase.naturalWidth, backBase.naturalHeight, 0, headTopClip, GW, 70 - headTopClip, qtrRearShift, chestDy, flipRear);
            drawGridSlice(ctx, backBase, backBase.naturalWidth, backBase.naturalHeight, 54, 70, GW - 54, 52, qtrRearShift, chestDy, flipRear);
          } else {
            drawGridSlice(ctx, backBase, backBase.naturalWidth, backBase.naturalHeight, 0, headTopClip, GW, 122 - headTopClip, qtrRearShift, chestDy, flipRear);
          }
        }
        if (frontShoes && frontShoesUrl) {
          const darkShoes =
            shoes?.id === 'collection_shiba_charms'
              ? frontShoes
              : getDarkenedCanvas(frontShoesUrl, frontShoes, 0.88);
          drawFullGrid(ctx, darkShoes, 0, hopOffset, flipRear);
        }
        if (backBot) {
          drawFullGrid(ctx, backBot, 0, hopOffset, flipRear);
        }
        if (backTop) {
          if (isBoba) {
            drawFullGridClippedArm(ctx, backTop, qtrRearShift, chestDy, 0, 54, 70, 142, flipRear);
          } else {
            drawFullGrid(ctx, backTop, qtrRearShift, chestDy, flipRear);
          }
        }
        if (backHead) {
          drawHairUnderCollectionHat(qtrRearShift, headDy, 'rear', flipRear);
          drawHeadWithPixelPropeller(
            ctx,
            head,
            backHead,
            propFront,
            propFrame8,
            qtrRearShift,
            headDy,
            flipRear,
            false
          );
        }
        if (backAcc) {
          if (isWings) {
            drawFlutteringWings(ctx, backAcc, qtrRearShift, chestDy, wingFlutterPx, 80, flipRear);
          } else if (isBoba && backAccUrl) {
            const bobaRear = getSleevedBobaCanvas(backAccUrl, backAcc, top);
            drawFullGrid(ctx, bobaRear, qtrRearShift, chestDy, flipRear);
          } else {
            drawFullGrid(ctx, backAcc, qtrRearShift, chestDy, flipRear);
          }
        }
        return;
      }

      // 3/4 FRONT-RIGHT (45°) & 3/4 FRONT-LEFT (315°)
      if (angle === 45 || angle === 315) {
        const flip = angle === 315;
        const qtrBase =
          img(`/assets/character/anim/base_${gender}_qtr_idle.png`) ??
          img(`/assets/character/base_${gender}.png`);
        const qtrShoes =
          (shoes ? img(`/assets/items_qtr/shoes/${shoes.id}.png`) : null) ??
          img(shoes?.assetPath);
        const qtrBot =
          (bottom ? img(`/assets/items_qtr/bottom/${bottom.id}.png`) : null) ??
          img(bottom?.assetPath);
        const qtrTop =
          (top ? img(`/assets/items_qtr/top/${top.id}.png`) : null) ?? img(top?.assetPath);
        const qtrHead =
          (head ? img(`/assets/items_qtr/head/${head.id}.png`) : null) ?? img(head?.assetPath);
        const qtrAccUrl = accessory ? `/assets/items_qtr/accessory/${accessory.id}.png` : undefined;
        const qtrAcc = (qtrAccUrl ? img(qtrAccUrl) : null) ?? img(accessory?.assetPath);

        if (isBackAccessory && qtrAcc && accessory?.id !== 'collection_black_backpack') {
          drawFlutteringWings(ctx, qtrAcc, 0, chestDy, wingFlutterPx, 74, flip);
        } else if (accessory?.id === 'collection_black_backpack' && qtrAcc) {
          // Draw backpack body behind character first
          drawGridSlice(ctx, qtrAcc, qtrAcc.naturalWidth, qtrAcc.naturalHeight, 0, 0, 58, GH, 0, chestDy, flip);
          drawGridSlice(ctx, qtrAcc, qtrAcc.naturalWidth, qtrAcc.naturalHeight, 102, 0, GW - 102, GH, 0, chestDy, flip);
        }

        if (qtrBase) {
          drawStandingLowerBase(
            qtrBase,
            118,
            141,
            hopOffset,
            0,
            chestDy,
            flip,
            isBoba,
            false,
            true
          );
          drawBaseMaskedForCollectionTop(ctx, qtrBase, top, headTopClip, 120, 0, chestDy, flip, isBoba);
        }

        if (isPlushChickenShoe) {
          if (qtrBot) {
            drawGridSlice(ctx, qtrBot, qtrBot.naturalWidth, qtrBot.naturalHeight, 0, 0, GW, plushPantClipY, 0, hopOffset, flip);
          }
          if (qtrShoes) drawFullGrid(ctx, qtrShoes, 0, hopOffset, flip);
        } else {
          if (qtrShoes) drawFullGrid(ctx, qtrShoes, 0, hopOffset, flip);
          if (qtrBot) drawFullGrid(ctx, qtrBot, 0, hopOffset, flip);
        }

        if (qtrTop) {
          if (isBoba) {
            drawFullGridClippedArm(ctx, qtrTop, 0, chestDy, 0, 55, 70, 142, flip);
          } else {
            drawFullGrid(ctx, qtrTop, 0, chestDy, flip);
          }
        }
        drawCollectionNeckCollarWrap(ctx, qtrBase, top, true, 0, chestDy, flip);

        if (accessory?.id === 'collection_black_backpack' && qtrAcc) {
          // Front shoulder straps on top of jacket shoulders!
          drawGridSlice(ctx, qtrAcc, qtrAcc.naturalWidth, qtrAcc.naturalHeight, 58, 64, 44, 38, 0, chestDy, flip);
        }

        if (blinkClosed && !eyewear && (!head || !COVERED_EYES_HEAD_IDS.has(head.id))) {
          ctx.fillStyle = '#e5a985';
          const ex = flip ? 58 : 74;
          ctx.fillRect(ex, 35 + headDy, 26, 4);
        }

        if (qtrHead) {
          drawHairUnderCollectionHat(0, headDy, 'quarter', flip);
          drawHeadWithPixelPropeller(ctx, head, qtrHead, propQtr, propFrame8, 0, headDy, flip, true);
        }
        if (!isBackAccessory && qtrAcc) {
          const accSrc =
            isBoba && qtrAccUrl
              ? getSleevedBobaCanvas(qtrAccUrl, qtrAcc, top)
              : qtrAcc;
          drawFullGrid(ctx, accSrc, 0, eyewear ? headDy : chestDy, flip);
          if (isLeftBag && accessory?.id !== 'acc_us_foam_finger' && qtrBase) {
            drawGridSlice(ctx, qtrBase, qtrBase.naturalWidth, qtrBase.naturalHeight, 37, 122, 13, 10, 0, chestDy, flip);
          }
        }
        return;
      }

      // FRONT VIEW (0°) & EDITORIAL CONTRAPPOSTO POSE
      const useEditorial = editorial && !isBoba && !isLeftBag;
      const frontBase = useEditorial
        ? (img(`/assets/character/anim/base_${gender}_pose_editorial.png`) ??
          img(`/assets/character/base_${gender}.png`))
        : img(`/assets/character/base_${gender}.png`);
      const fShoes = img(shoes?.assetPath);
      const fBot = img(bottom?.assetPath);
      const fTop = img(top?.assetPath);
      const catBot = useEditorial && bottom ? img(`/assets/items_catwalk/bottom/${bottom.id}.png`) : null;
      const catTop = useEditorial && top ? img(`/assets/items_catwalk/top/${top.id}.png`) : null;
      const fHead = img(head?.assetPath);
      const fAcc = img(accessory?.assetPath);

      if (isBackAccessory && fAcc && accessory?.id !== 'collection_black_backpack') {
        drawFlutteringWings(ctx, fAcc, useEditorial ? 1 : 0, chestDy, wingFlutterPx, 80, false);
      } else if (accessory?.id === 'collection_black_backpack' && fAcc) {
        drawGridSlice(ctx, fAcc, fAcc.naturalWidth, fAcc.naturalHeight, 0, 0, 58, GH, useEditorial ? 1 : 0, chestDy);
        drawGridSlice(ctx, fAcc, fAcc.naturalWidth, fAcc.naturalHeight, 102, 0, GW - 102, GH, useEditorial ? 1 : 0, chestDy);
      }

      const isCollectionLongTopFront = Boolean(
        top?.id.startsWith('collection_') && !isShortSleeveCollectionTop(top.id)
      );
      if (frontBase) {
        drawStandingLowerBase(
          frontBase,
          118,
          141,
          hopOffset,
          useEditorial ? 1 : 0,
          chestDy,
          false,
          isBoba,
          Boolean(useEditorial && isCollectionLongTopFront)
        );
        drawBaseMaskedForCollectionTop(ctx, frontBase, top, headTopClip, 120, 0, chestDy, false, isBoba);
      }

      if (isPlushChickenShoe) {
        if (useEditorial && catBot && getStripFrameCount(catBot) >= 3) {
          drawStripPoseSlice(ctx, catBot, 2, 0, 0, GW, plushPantClipY, 0, hopOffset);
        } else if (fBot) {
          drawGridSlice(ctx, fBot, fBot.naturalWidth, fBot.naturalHeight, 0, 0, GW, plushPantClipY, useEditorial ? 1 : 0, hopOffset);
        }
        if (fShoes) drawFullGrid(ctx, fShoes, 0, hopOffset);
      } else {
        if (fShoes) drawFullGrid(ctx, fShoes, 0, hopOffset);
        if (useEditorial && catBot && getStripFrameCount(catBot) >= 3) {
          drawStripPose(ctx, catBot, 2, 0, hopOffset);
        } else if (fBot) {
          drawFullGrid(ctx, fBot, useEditorial ? 1 : 0, hopOffset);
        }
      }

      if (useEditorial && catTop && getStripFrameCount(catTop) >= 3) {
        drawStripPose(ctx, catTop, 2, 0, chestDy);
      } else if (fTop) {
        if (isBoba) {
          drawFullGridClippedArm(ctx, fTop, 0, chestDy, 0, 55, 70, 142, false);
        } else {
          drawFullGrid(ctx, fTop, 0, chestDy);
        }
      }
      drawCollectionNeckCollarWrap(ctx, frontBase, top, false, useEditorial ? 1 : 0, chestDy, false);
      if (useEditorial) {
        drawCollectionSleeveCuffHands(ctx, top, 'front', 1, chestDy, false, isBoba || isLeftBag, [5, -3], [2, -1]);
      }

      if (accessory?.id === 'collection_black_backpack' && fAcc) {
        drawGridSlice(ctx, fAcc, fAcc.naturalWidth, fAcc.naturalHeight, 58, 64, 44, 38, useEditorial ? 1 : 0, chestDy);
      }

      if (blinkClosed && !eyewear && (!head || !COVERED_EYES_HEAD_IDS.has(head.id))) {
        ctx.fillStyle = '#e5a985';
        ctx.fillRect(62, 36 + headDy, 36, 4);
      }
      if (fHead) {
        drawHairUnderCollectionHat(useEditorial ? 1 : 0, headDy);
        drawHeadWithPixelPropeller(ctx, head, fHead, propFront, propFrame8, useEditorial ? 1 : 0, headDy, false, false);
      }
      if (!isBackAccessory && fAcc) {
        const accSrc =
          isBoba && accessory?.assetPath
            ? getSleevedBobaCanvas(accessory.assetPath, fAcc, top)
            : fAcc;
        drawFullGrid(ctx, accSrc, useEditorial ? 1 : 0, eyewear ? headDy : chestDy);
        if (isLeftBag && accessory?.id !== 'acc_us_foam_finger' && frontBase) {
          drawGridSlice(ctx, frontBase, frontBase.naturalWidth, frontBase.naturalHeight, 35, 118, 13, 12, 0, chestDy);
        }
      }
    };

    const renderWalkCycle8 = (frame8: number, propFrame8: number) => {
      const f = ((frame8 % 8) + 8) % 8;
      const poseIdx = Math.floor(f / 2); // 0: stride_a, 1: pass_a, 2: stride_b, 3: pass_b
      const footLiftDy = f === 3 || f === 7 ? -1 : 0;
      const torsoBounce = [0, 1, 0, -1, 0, 1, 0, -1][f] ?? 0;
      const headTopClip = !head ? 0 : head.id === 'collection_ruby_tiara' ? 14 : head.id.startsWith('collection_') ? 24 : 18;
      const isWings =
        accessory?.id === 'acc_y2k_wings' || accessory?.id === 'collection_butterfly_wings';
      const isBackAccessory = isBackMountedAccessory(accessory);
      const wingFlutterPx = isWings ? ([0, 1, 1, 0, 0, 1, 1, 0][f] ?? 0) : 0;

      const isBoba = accessory?.id === 'acc_meme_boba_banana';
      const isLeftBag = Boolean(accessory && LEFT_HAND_BAG_IDS.has(accessory.id));
      const holdsLeftProp = isBoba || isLeftBag;
      const isPlushChickenShoe = Boolean(shoes && PLUSH_3D_SHOE_IDS.has(shoes.id));
      const eyewear = isEyewearAccessory(accessory);
      const propQtr =
        head?.id === 'head_odd_propeller' ? img('/assets/vfx/propeller_spin_qtr.png') : null;

      const baseIdle =
        img(`/assets/character/anim/base_${gender}_qtr_idle.png`) ??
        img(`/assets/character/base_${gender}.png`);
      const baseStrideA = img(`/assets/character/anim/base_${gender}_qtr_stride_a.png`) ?? baseIdle;
      const basePassB = img(`/assets/character/anim/base_${gender}_qtr_pass.png`) ?? baseIdle;
      const basePassA = img(`/assets/character/anim/base_${gender}_qtr_pass_a.png`) ?? basePassB;
      const baseStrideB = img(`/assets/character/anim/base_${gender}_qtr_stride_b.png`) ?? baseStrideA;

      const qtrHead = (head ? img(`/assets/items_qtr/head/${head.id}.png`) : null) ?? img(head?.assetPath);
      const qtrAccUrl = accessory ? `/assets/items_qtr/accessory/${accessory.id}.png` : undefined;
      const qtrAcc = (qtrAccUrl ? img(qtrAccUrl) : null) ?? img(accessory?.assetPath);
      const qtrTop = (top ? img(`/assets/items_qtr/top/${top.id}.png`) : null) ?? img(top?.assetPath);
      const strideTop = (top ? img(`/assets/items_stride/top/${top.id}.png`) : null) ?? qtrTop;
      const qtrBot =
        (bottom ? img(`/assets/items_qtr/bottom/${bottom.id}.png`) : null) ?? img(bottom?.assetPath);
      const strideBot =
        (bottom ? img(`/assets/items_stride/bottom/${bottom.id}.png`) : null) ?? qtrBot;
      const qtrShoes =
        (shoes ? img(`/assets/items_qtr/shoes/${shoes.id}.png`) : null) ?? img(shoes?.assetPath);
      const strideShoes =
        (shoes ? img(`/assets/items_stride/shoes/${shoes.id}.png`) : null) ?? qtrShoes;

      if (isBackAccessory && qtrAcc && accessory?.id !== 'collection_black_backpack') {
        drawFlutteringWings(ctx, qtrAcc, 0, torsoBounce, wingFlutterPx, 74, false);
      } else if (accessory?.id === 'collection_black_backpack' && qtrAcc) {
        drawGridSlice(ctx, qtrAcc, qtrAcc.naturalWidth, qtrAcc.naturalHeight, 0, 0, 58, GH, 0, torsoBounce);
        drawGridSlice(ctx, qtrAcc, qtrAcc.naturalWidth, qtrAcc.naturalHeight, 102, 0, GW - 102, GH, 0, torsoBounce);
      }

      const activeBase =
        poseIdx === 0
          ? baseStrideA
          : poseIdx === 1
            ? basePassA
            : poseIdx === 2
              ? baseStrideB
              : basePassB;

      const isCollectionLongTop = Boolean(
        top?.id.startsWith('collection_') && !isShortSleeveCollectionTop(top.id)
      );

      if (activeBase) {
        const legSliceY = isFullCollectionPants ? (hasCollectionShoes ? GH : 180) : 126;
        const legSliceH = Math.max(0, GH - legSliceY);
        if (holdsLeftProp) {
          if (legSliceH > 0) {
            drawGridSlice(ctx, activeBase, activeBase.naturalWidth, activeBase.naturalHeight, 0, legSliceY, GW, legSliceH, 0, footLiftDy);
          }
          if (!isCollectionLongTop) {
            drawGridSlice(ctx, activeBase, activeBase.naturalWidth, activeBase.naturalHeight, 96, 65, GW - 96, 73, 0, torsoBounce);
          }
          if (baseIdle) {
            drawBaseMaskedForCollectionTop(ctx, baseIdle, top, headTopClip, 126, 0, torsoBounce, false, isBoba);
            if (isLeftBag) {
              drawGridSlice(ctx, baseIdle, baseIdle.naturalWidth, baseIdle.naturalHeight, 0, 118, 53, 22, 0, torsoBounce);
            }
          }
        } else {
          if (isCollectionLongTop) {
            // Mask activeBase's bare swinging fists (y=120..140, x < 50 & x > 106) so ONLY cuff hands render at the jacket cuffs!
            if (!isFullCollectionPants) {
              drawGridSlice(ctx, activeBase, activeBase.naturalWidth, activeBase.naturalHeight, 48, 124, 60, 18, 0, footLiftDy);
              drawGridSlice(ctx, activeBase, activeBase.naturalWidth, activeBase.naturalHeight, 0, 142, GW, 58, 0, footLiftDy);
            } else if (!hasCollectionShoes) {
              drawGridSlice(ctx, activeBase, activeBase.naturalWidth, activeBase.naturalHeight, 0, 180, GW, 20, 0, footLiftDy);
            }
          } else {
            if (!isFullCollectionPants) {
              drawGridSlice(ctx, activeBase, activeBase.naturalWidth, activeBase.naturalHeight, 0, 124, GW, 76, 0, footLiftDy);
            } else {
              // Keep swinging forearms/hands (x < 52 & x >= 104 at y = 124..140) while masking all bare leg/foot pixels!
              drawGridSlice(ctx, activeBase, activeBase.naturalWidth, activeBase.naturalHeight, 0, 124, 52, 16, 0, torsoBounce);
              drawGridSlice(ctx, activeBase, activeBase.naturalWidth, activeBase.naturalHeight, 104, 124, GW - 104, 16, 0, torsoBounce);
              if (!hasCollectionShoes) {
                drawGridSlice(ctx, activeBase, activeBase.naturalWidth, activeBase.naturalHeight, 0, 180, GW, 20, 0, footLiftDy);
              }
            }
          }
          drawBaseMaskedForCollectionTop(ctx, activeBase, top, headTopClip, 125, 0, torsoBounce, false, false);
        }
      }

      // SHOES & BOTTOMS
      const walkPlushBotH = shoes?.id === 'collection_shiba_charms' ? 55 : 47;
      const walkPlushClipY = shoes?.id === 'collection_shiba_charms' ? 178 : 170;
      if (isPlushChickenShoe) {
        if (strideBot && getStripFrameCount(strideBot) >= 4) {
          drawStripPoseSlice(ctx, strideBot, poseIdx, 0, 123, GW, walkPlushBotH, 0, footLiftDy);
          drawStripPoseSlice(ctx, strideBot, poseIdx, 0, 100, GW, 26, 0, torsoBounce);
        } else if (qtrBot) {
          drawGridSlice(ctx, qtrBot, qtrBot.naturalWidth, qtrBot.naturalHeight, 0, 0, GW, walkPlushClipY, 0, footLiftDy);
        }
        if (strideShoes && getStripFrameCount(strideShoes) >= 4) {
          drawStripPose(ctx, strideShoes, poseIdx, 0, footLiftDy);
        } else if (qtrShoes) {
          drawFullGrid(ctx, qtrShoes, 0, footLiftDy);
        }
      } else {
        if (strideShoes && getStripFrameCount(strideShoes) >= 4) {
          drawStripPose(ctx, strideShoes, poseIdx, 0, footLiftDy);
        } else if (qtrShoes) {
          drawFullGrid(ctx, qtrShoes, 0, footLiftDy);
        }
        if (strideBot && getStripFrameCount(strideBot) >= 4) {
          drawStripPoseSlice(ctx, strideBot, poseIdx, 0, 123, GW, 77, 0, footLiftDy);
          drawStripPoseSlice(ctx, strideBot, poseIdx, 0, 100, GW, 26, 0, torsoBounce);
        } else if (qtrBot) {
          drawFullGrid(ctx, qtrBot, 0, footLiftDy);
        }
      }

      // TOPS & SLEEVES (2-arm guaranteed when holding Boba or Left-Hand Prop!)
      if (strideTop && getStripFrameCount(strideTop) >= 4) {
        if (isBoba) {
          // Far-right swinging sleeve + torso from strideTop, viewer-left down-hanging sleeve 100% clipped out!
          drawStripPoseSlice(ctx, strideTop, poseIdx, 55, 0, GW - 55, GH, 0, torsoBounce);
        } else if (isLeftBag && qtrTop) {
          drawStripPoseSlice(ctx, strideTop, poseIdx, 92, 0, GW - 92, GH, 0, torsoBounce);
          drawGridSlice(ctx, qtrTop, qtrTop.naturalWidth, qtrTop.naturalHeight, 0, 0, 94, 144, 0, torsoBounce);
        } else {
          drawStripPose(ctx, strideTop, poseIdx, 0, torsoBounce);
        }
      } else if (qtrTop) {
        if (isBoba) {
          drawFullGridClippedArm(ctx, qtrTop, 0, torsoBounce, 0, 55, 70, 142, false);
        } else {
          drawFullGrid(ctx, qtrTop, 0, torsoBounce);
        }
      }

      drawCollectionNeckCollarWrap(ctx, baseIdle ?? activeBase, top, true, 0, torsoBounce, false);
      const lSwing: [number, number] =
        poseIdx === 0 ? [13, -3] : poseIdx === 1 ? [2, 0] : poseIdx === 2 ? [-11, -3] : [-2, 0];
      const rSwing: [number, number] =
        poseIdx === 0 ? [-7, -2] : poseIdx === 1 ? [-1, 0] : poseIdx === 2 ? [11, -3] : [2, 0];
      drawCollectionSleeveCuffHands(
        ctx,
        top,
        'quarter',
        0,
        torsoBounce,
        false,
        holdsLeftProp,
        lSwing,
        rSwing
      );

      if (accessory?.id === 'collection_black_backpack' && qtrAcc) {
        drawGridSlice(ctx, qtrAcc, qtrAcc.naturalWidth, qtrAcc.naturalHeight, 58, 64, 44, 38, 0, torsoBounce);
      }

      // HEAD & SPINNING PIXEL PROPELLER
      if (qtrHead) {
        drawHairUnderCollectionHat(0, torsoBounce, 'quarter');
        drawHeadWithPixelPropeller(ctx, head, qtrHead, propQtr, propFrame8, 0, torsoBounce, false, true);
      }

      // FRONT ACCESSORIES (Welded 1:1 with carrying hand & striding feet!)
      if (!isBackAccessory && qtrAcc) {
        if (eyewear) {
          drawFullGrid(ctx, qtrAcc, 0, torsoBounce);
        } else if (isBoba) {
          const accSrc = qtrAccUrl
            ? getSleevedBobaCanvas(qtrAccUrl, qtrAcc, top)
            : qtrAcc;
          drawFullGrid(ctx, accSrc, 0, torsoBounce);
        } else if (isLeftBag) {
          const bagSwayDx = accessory?.id === 'collection_canvas_tote' ? ([2, 0, -2, 0][poseIdx] ?? 0) : 0;
          drawFullGrid(ctx, qtrAcc, bagSwayDx, torsoBounce);
          if (baseIdle && accessory?.id !== 'acc_us_foam_finger') {
            drawGridSlice(ctx, baseIdle, baseIdle.naturalWidth, baseIdle.naturalHeight, 37, 122, 13, 10, 0, torsoBounce);
          }
        } else {
          drawFullGrid(ctx, qtrAcc, 0, torsoBounce);
        }
      }
    };

    const renderCatwalkStrut8 = (frame8: number, propFrame8: number) => {
      const f = ((frame8 % 8) + 8) % 8;
      const footLiftDy = f === 3 || f === 7 ? -1 : 0;
      const torsoBounce = [0, 1, 0, -1, 0, 1, 0, -1][f] ?? 0;
      const headTopClip = !head ? 0 : head.id === 'collection_ruby_tiara' ? 14 : head.id.startsWith('collection_') ? 24 : 18;
      const hipSwayDx = [-1, -2, 0, 0, 1, 2, 0, 0][f] ?? 0;
      const shoulderCounterDx = [1, 1, 0, 0, -1, -1, 0, 0][f] ?? 0;
      const isWings =
        accessory?.id === 'acc_y2k_wings' || accessory?.id === 'collection_butterfly_wings';
      const isBackAccessory = isBackMountedAccessory(accessory);
      const wingFlutterPx = isWings ? ([0, 1, 1, 0, 0, 1, 1, 0][f] ?? 0) : 0;

      const isBoba = accessory?.id === 'acc_meme_boba_banana';
      const isLeftBag = Boolean(accessory && LEFT_HAND_BAG_IDS.has(accessory.id));
      const isPlushChickenShoe = Boolean(shoes && PLUSH_3D_SHOE_IDS.has(shoes.id));
      const propFront =
        head?.id === 'head_odd_propeller' ? img('/assets/vfx/propeller_spin_front.png') : null;

      const frontBase = img(`/assets/character/base_${gender}.png`);
      const catBaseL = img(`/assets/character/anim/base_${gender}_catwalk_l.png`) ?? frontBase;
      const catBaseR = img(`/assets/character/anim/base_${gender}_catwalk_r.png`) ?? frontBase;

      const fHead = img(head?.assetPath);
      const fAcc = img(accessory?.assetPath);
      const fTop = img(top?.assetPath);
      const catTop = (top ? img(`/assets/items_catwalk/top/${top.id}.png`) : null) ?? fTop;
      const fBot = img(bottom?.assetPath);
      const catBot = (bottom ? img(`/assets/items_catwalk/bottom/${bottom.id}.png`) : null) ?? fBot;
      const fShoes = img(shoes?.assetPath);
      const catShoes = (shoes ? img(`/assets/items_catwalk/shoes/${shoes.id}.png`) : null) ?? fShoes;

      if (isBackAccessory && fAcc && accessory?.id !== 'collection_black_backpack') {
        drawFlutteringWings(ctx, fAcc, shoulderCounterDx, torsoBounce, wingFlutterPx, 80, false);
      } else if (accessory?.id === 'collection_black_backpack' && fAcc) {
        drawGridSlice(ctx, fAcc, fAcc.naturalWidth, fAcc.naturalHeight, 0, 0, 58, GH, shoulderCounterDx, torsoBounce);
        drawGridSlice(ctx, fAcc, fAcc.naturalWidth, fAcc.naturalHeight, 102, 0, GW - 102, GH, shoulderCounterDx, torsoBounce);
      }

      const activeBase =
        f === 0 || f === 1 ? catBaseL : f === 4 || f === 5 ? catBaseR : frontBase;
      const isCollectionLongTop = Boolean(
        top?.id.startsWith('collection_') && !isShortSleeveCollectionTop(top.id)
      );

      if (activeBase) {
        if (isFullCollectionPants) {
          if (!hasCollectionShoes) {
            drawGridSlice(ctx, activeBase, activeBase.naturalWidth, activeBase.naturalHeight, 0, 180, GW, 20, hipSwayDx, footLiftDy);
          }
        } else {
          drawGridSlice(ctx, activeBase, activeBase.naturalWidth, activeBase.naturalHeight, 0, 143, GW, 57, hipSwayDx, footLiftDy);
          drawGridSlice(ctx, activeBase, activeBase.naturalWidth, activeBase.naturalHeight, 54, 118, 53, 25, hipSwayDx, footLiftDy);
        }
        if (!isCollectionLongTop) {
          drawGridSlice(ctx, activeBase, activeBase.naturalWidth, activeBase.naturalHeight, 107, 118, GW - 107, 25, shoulderCounterDx, torsoBounce);
        }

        if (isBoba) {
          drawBaseMaskedForCollectionTop(ctx, activeBase, top, headTopClip, 118, shoulderCounterDx, torsoBounce, false, true);
        } else if (isLeftBag) {
          drawBaseMaskedForCollectionTop(ctx, frontBase ?? activeBase, top, headTopClip, 118, shoulderCounterDx, torsoBounce, false, false);
          if (frontBase ?? activeBase) {
            const carrySrc = (frontBase ?? activeBase)!;
            drawGridSlice(ctx, carrySrc, carrySrc.naturalWidth, carrySrc.naturalHeight, 0, 118, 50, 23, shoulderCounterDx, torsoBounce);
          }
        } else {
          if (!isCollectionLongTop) {
            drawGridSlice(ctx, activeBase, activeBase.naturalWidth, activeBase.naturalHeight, 0, 118, 54, 25, shoulderCounterDx, torsoBounce);
          }
          drawBaseMaskedForCollectionTop(ctx, activeBase, top, headTopClip, 120, shoulderCounterDx, torsoBounce, false, false);
        }
      }

      const catPose = f === 0 || f === 1 ? 0 : f === 4 || f === 5 ? 1 : -1;
      const catPlushBotH = shoes?.id === 'collection_shiba_charms' ? 55 : 47;
      const catPlushClipY = shoes?.id === 'collection_shiba_charms' ? 178 : 170;
      if (catPose >= 0) {
        if (isPlushChickenShoe) {
          if (catBot && getStripFrameCount(catBot) >= 2) {
            drawStripPoseSlice(ctx, catBot, catPose, 0, 123, GW, catPlushBotH, hipSwayDx, 0);
            drawStripPoseSlice(ctx, catBot, catPose, 0, 100, GW, 26, hipSwayDx, torsoBounce);
          }
          if (catShoes && getStripFrameCount(catShoes) >= 2) drawStripPose(ctx, catShoes, catPose, hipSwayDx, 0);
        } else {
          if (catShoes && getStripFrameCount(catShoes) >= 2) drawStripPose(ctx, catShoes, catPose, hipSwayDx, 0);
          if (catBot && getStripFrameCount(catBot) >= 2) {
            drawStripPoseSlice(ctx, catBot, catPose, 0, 123, GW, 77, hipSwayDx, 0);
            drawStripPoseSlice(ctx, catBot, catPose, 0, 100, GW, 26, hipSwayDx, torsoBounce);
          }
        }
        if (catTop && getStripFrameCount(catTop) >= 2) {
          if (isBoba) {
            drawStripPoseSlice(ctx, catTop, catPose, 55, 0, GW - 55, GH, shoulderCounterDx, torsoBounce);
          } else if (isLeftBag && fTop) {
            drawStripPoseSlice(ctx, catTop, catPose, 54, 0, GW - 54, GH, shoulderCounterDx, torsoBounce);
            drawGridSlice(ctx, fTop, fTop.naturalWidth, fTop.naturalHeight, 0, 0, 55, 143, shoulderCounterDx, torsoBounce);
          } else {
            drawStripPose(ctx, catTop, catPose, shoulderCounterDx, torsoBounce);
          }
        }
      } else {
        if (isPlushChickenShoe) {
          if (fBot) drawGridSlice(ctx, fBot, fBot.naturalWidth, fBot.naturalHeight, 0, 0, GW, catPlushClipY, 0, footLiftDy);
          if (fShoes) drawFullGrid(ctx, fShoes, 0, footLiftDy);
        } else {
          if (fShoes) drawFullGrid(ctx, fShoes, 0, footLiftDy);
          if (fBot) drawFullGrid(ctx, fBot, 0, footLiftDy);
        }
        if (fTop) {
          if (isBoba) {
            drawFullGridClippedArm(ctx, fTop, shoulderCounterDx, torsoBounce, 0, 55, 70, 142, false);
          } else {
            drawFullGrid(ctx, fTop, shoulderCounterDx, torsoBounce);
          }
        }
      }

      drawCollectionNeckCollarWrap(ctx, frontBase ?? activeBase, top, false, shoulderCounterDx, torsoBounce, false);
      const catLSwing: [number, number] =
        catPose === 0 ? [-3, -1] : catPose === 1 ? [-5, -1] : [0, 0];
      const catRSwing: [number, number] =
        catPose === 0 ? [4, -1] : catPose === 1 ? [7, -2] : [0, 0];
      drawCollectionSleeveCuffHands(
        ctx,
        top,
        'front',
        shoulderCounterDx,
        torsoBounce,
        false,
        isBoba || isLeftBag,
        catLSwing,
        catRSwing
      );

      if (accessory?.id === 'collection_black_backpack' && fAcc) {
        drawGridSlice(ctx, fAcc, fAcc.naturalWidth, fAcc.naturalHeight, 58, 64, 44, 38, shoulderCounterDx, torsoBounce);
      }

      if (fHead) {
        drawHairUnderCollectionHat(shoulderCounterDx, torsoBounce);
        drawHeadWithPixelPropeller(ctx, head, fHead, propFront, propFrame8, shoulderCounterDx, torsoBounce, false, false);
      }
      if (!isBackAccessory && fAcc) {
        const accSrc =
          isBoba && accessory?.assetPath
            ? getSleevedBobaCanvas(accessory.assetPath, fAcc, top)
            : fAcc;
        drawFullGrid(ctx, accSrc, shoulderCounterDx, torsoBounce);
        if (isLeftBag && accessory?.id !== 'acc_us_foam_finger' && frontBase) {
          drawGridSlice(ctx, frontBase, frontBase.naturalWidth, frontBase.naturalHeight, 35, 118, 13, 12, shoulderCounterDx, torsoBounce);
        }
      }
    };

    const renderRearWalkCycle8 = (
      angle: 135 | 180 | 225,
      frame8: number,
      propFrame8: number
    ) => {
      const f = ((frame8 % 8) + 8) % 8;
      const flipRear = angle === 225;
      const qtrRearShift = angle === 135 ? 1 : angle === 225 ? -1 : 0;
      const torsoDy = [0, 1, 0, -1, 0, 1, 0, -1][f] ?? 0;
      const hipSway = [-1, -1, 0, 0, 1, 1, 0, 0][f] ?? 0;
      const leftLegLift = [0, -2, -4, -2, 0, 0, 0, 0][f] ?? 0;
      const rightLegLift = [0, 0, 0, 0, 0, -2, -4, -2][f] ?? 0;
      const leftArmSwingDy = [0, 1, 2, 1, 0, -1, -2, -1][f] ?? 0;
      const rightArmSwingDy = -leftArmSwingDy;
      const isWings =
        accessory?.id === 'acc_y2k_wings' || accessory?.id === 'collection_butterfly_wings';
      const wingFlutterPx = isWings ? ([0, 1, 1, 0, 0, 1, 1, 0][f] ?? 0) : 0;
      const headTopClip = !head ? 0 : head.id === 'collection_ruby_tiara' ? 14 : head.id.startsWith('collection_') ? 24 : 18;
      const isBoba = accessory?.id === 'acc_meme_boba_banana';
      const propFront =
        head?.id === 'head_odd_propeller' ? img('/assets/vfx/propeller_spin_front.png') : null;

      const backBase = img('/assets/character/stylist_back_base.png');
      const rearWalkShoesUrl =
        shoes?.id === 'collection_shiba_charms'
          ? `/assets/items_back/shoes/${shoes.id}.png`
          : shoes?.assetPath;
      const frontShoes = img(rearWalkShoesUrl);
      const backBot = bottom ? img(`/assets/items_back/bottom/${bottom.id}.png`) : null;
      const backTop = top ? img(`/assets/items_back/top/${top.id}.png`) : null;
      const backHeadId =
        head?.id === 'head_daily_messy' && gender === 'female'
          ? 'head_daily_bob'
          : head?.id === 'head_daily_bob' && gender === 'male'
            ? 'head_daily_messy'
            : head?.id;
      const backHead = backHeadId ? img(`/assets/items_back/head/${backHeadId}.png`) : null;
      const backAccUrl =
        accessory && REAR_SUPPORTED_ACCESSORIES.has(accessory.id)
          ? `/assets/items_back/accessory/${accessory.id}.png`
          : undefined;
      const backAcc = backAccUrl ? img(backAccUrl) : null;

      if (backBase) {
        const bw = backBase.naturalWidth;
        const bh = backBase.naturalHeight;
        if (!isFullCollectionPants) {
          drawGridSlice(ctx, backBase, bw, bh, 53, 122, 27, 78, hipSway, leftLegLift, flipRear);
          drawGridSlice(ctx, backBase, bw, bh, 80, 122, 27, 78, hipSway, rightLegLift, flipRear);
        } else if (!hasCollectionShoes) {
          drawGridSlice(ctx, backBase, bw, bh, 40, 180, 40, 20, hipSway, leftLegLift, flipRear);
          drawGridSlice(ctx, backBase, bw, bh, 80, 180, 40, 20, hipSway, rightLegLift, flipRear);
        }
        if (!isBoba) {
          drawGridSlice(ctx, backBase, bw, bh, 0, 65, 53, 73, qtrRearShift, torsoDy + leftArmSwingDy, flipRear);
        }
        drawGridSlice(ctx, backBase, bw, bh, 107, 65, 53, 73, qtrRearShift, torsoDy + rightArmSwingDy, flipRear);
        drawGridSlice(ctx, backBase, bw, bh, 51, headTopClip, 58, 123 - headTopClip, qtrRearShift, torsoDy, flipRear);
      }

      if (frontShoes && rearWalkShoesUrl) {
        const darkShoes =
          shoes?.id === 'collection_shiba_charms'
            ? frontShoes
            : getDarkenedCanvas(rearWalkShoesUrl, frontShoes, 0.86);
        drawGridSlice(ctx, darkShoes, GW, GH, 0, 122, 80, 78, hipSway, leftLegLift, flipRear);
        drawGridSlice(ctx, darkShoes, GW, GH, 80, 122, 80, 78, hipSway, rightLegLift, flipRear);
      }

      if (backBot) {
        const bw = backBot.naturalWidth;
        const bh = backBot.naturalHeight;
        drawGridSlice(ctx, backBot, bw, bh, 0, 126, 80, 74, hipSway, leftLegLift, flipRear);
        drawGridSlice(ctx, backBot, bw, bh, 80, 126, 80, 74, hipSway, rightLegLift, flipRear);
        drawGridSlice(ctx, backBot, bw, bh, 0, 96, GW, 32, hipSway, torsoDy, flipRear);
      }

      if (backTop) {
        const tw = backTop.naturalWidth;
        const th = backTop.naturalHeight;
        if (!isBoba) {
          drawGridSlice(ctx, backTop, tw, th, 0, 58, 54, 84, qtrRearShift, torsoDy + leftArmSwingDy, flipRear);
        }
        drawGridSlice(ctx, backTop, tw, th, 106, 58, 54, 84, qtrRearShift, torsoDy + rightArmSwingDy, flipRear);
        drawGridSlice(ctx, backTop, tw, th, 53, 0, 54, GH, qtrRearShift, torsoDy, flipRear);
      }

      if (backHead) {
        drawHairUnderCollectionHat(qtrRearShift, torsoDy, 'rear', flipRear);
        drawHeadWithPixelPropeller(ctx, head, backHead, propFront, propFrame8, qtrRearShift, torsoDy, flipRear, false);
      }

      if (backAcc) {
        if (isWings) {
          drawFlutteringWings(ctx, backAcc, qtrRearShift, torsoDy, wingFlutterPx, 80, flipRear);
        } else if (isBoba && backAccUrl) {
          const bobaRear = getSleevedBobaCanvas(backAccUrl, backAcc, top);
          drawFullGrid(ctx, bobaRear, qtrRearShift, torsoDy, flipRear);
        } else {
          const accDy =
            accessory?.id === 'collection_black_backpack' ||
            accessory?.id === 'collection_black_sling' ||
            isEyewearAccessory(accessory)
              ? torsoDy
              : torsoDy + leftArmSwingDy;
          drawFullGrid(ctx, backAcc, qtrRearShift, accDy, flipRear);
        }
      }
    };

    const tickLoop = (now: number) => {
      const elapsed = Math.max(0, now - startMs);
      const speedScale = Math.max(0.25, Math.min(2.0, walkSpeed));
      let bucket: number;

      if (mode === 'walk') {
        bucket = Math.floor((elapsed * speedScale) / 84);
      } else if (mode === 'catwalk_strut') {
        bucket = Math.floor((elapsed * speedScale) / 98);
      } else if (mode === 'catwalk_pose') {
        bucket = Math.floor(elapsed / 220);
      } else if (mode === 'turntable') {
        bucket = Math.floor(elapsed / 195);
      } else {
        bucket = Math.floor(elapsed / 210);
      }

      const hasPropeller = head?.id === 'head_odd_propeller';
      const propBucket = hasPropeller ? Math.floor(elapsed / 56) : 0; // ~18 FPS smooth real pixel pinwheel spin!

      if (forceRedraw || bucket !== lastBucket || propBucket !== lastPropBucket) {
        forceRedraw = false;
        lastBucket = bucket;
        lastPropBucket = propBucket;

        ctx.imageSmoothingEnabled = false;
        ctx.clearRect(0, 0, GW, GH);

        if (
          mode === 'walk' &&
          (viewAngle === 180 || viewAngle === 135 || viewAngle === 225)
        ) {
          renderRearWalkCycle8(viewAngle, bucket, propBucket);
        } else if (viewAngle !== undefined && mode !== 'turntable') {
          const hop = empowerBurst && bucket % 6 === 0 ? -2 : 0;
          renderDirectionalIdle(viewAngle, bucket, false, hop, propBucket);
        } else if (mode === 'walk') {
          renderWalkCycle8(bucket, propBucket);
        } else if (mode === 'catwalk_strut') {
          renderCatwalkStrut8(bucket, propBucket);
        } else if (mode === 'catwalk_pose') {
          const beatIdx =
            ((bucket % CATWALK_POSE_BEATS.length) + CATWALK_POSE_BEATS.length) %
            CATWALK_POSE_BEATS.length;
          const beat = CATWALK_POSE_BEATS[beatIdx] ?? { angle: 0 as CharacterViewAngle };
          renderDirectionalIdle(beat.angle, bucket, Boolean(beat.editorial), 0, propBucket);
        } else if (mode === 'turntable') {
          const turnIdx =
            ((bucket % TURNTABLE_ANGLES.length) + TURNTABLE_ANGLES.length) %
            TURNTABLE_ANGLES.length;
          const ang = TURNTABLE_ANGLES[turnIdx] ?? 0;
          renderDirectionalIdle(ang, bucket, false, 0, propBucket);
        } else if (mode === 'idle_qtr') {
          const hopIdx = ((bucket % 4) + 4) % 4;
          const hop = empowerBurst ? ([0, -3, -2, 0][hopIdx] ?? 0) : 0;
          renderDirectionalIdle(45, bucket, false, hop, propBucket);
        } else {
          renderDirectionalIdle(0, bucket, mode === 'runway' && bucket % 8 >= 4, 0, propBucket);
        }

        mainCtx.imageSmoothingEnabled = false;
        mainCtx.clearRect(0, 0, GW, GH);
        mainCtx.drawImage(workCanvas, 0, 0, GW, GH);
      }

      rafId = requestAnimationFrame(tickLoop);
    };

    rafId = requestAnimationFrame(tickLoop);
    return () => {
      cancelAnimationFrame(rafId);
      LOAD_LISTENERS.delete(onImgLoaded);
    };
  }, [gender, mode, viewAngle, walkSpeed, empowerBurst, head, top, bottom, shoes, accessory, headId]);

  return (
    <canvas
      ref={canvasRef}
      width={GW}
      height={GH}
      className={className}
      style={{ imageRendering: 'pixelated' }}
    />
  );
};
