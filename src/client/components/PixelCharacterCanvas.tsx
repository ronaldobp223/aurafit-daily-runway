import { useEffect, useRef } from 'react';
import { getFashionItem } from '../../shared/fashionCatalog';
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
]);

const REAR_SUPPORTED_ACCESSORIES = new Set([
  ...LEFT_HAND_BAG_IDS,
  'acc_y2k_wings',
  'acc_meme_boba_banana',
]);

const PLUSH_3D_SHOE_IDS = new Set([
  'shoes_odd_chickens',
  'shoes_zh_cloud_slippers',
  'shoes_es_pointy_boots',
]);

const COVERED_EYES_HEAD_IDS = new Set([
  'head_meme_nonla',
  'head_vn_ninja_lead',
]);

const SHORT_SLEEVE_TOP_IDS = new Set([
  'top_daily_tee',
  'top_meme_jersey',
  'top_odd_asymmetric',
]);

const hexToRgb = (hex: string): [number, number, number] => {
  const clean = hex.replace('#', '');
  const n = Number.parseInt(clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean, 16);
  if (Number.isNaN(n)) return [96, 112, 128];
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

// Global in-memory image cache + offscreen darkened-tint cache so 12fps canvas drawing is 0-alloc & flicker-free
const IMG_CACHE = new Map<string, HTMLImageElement>();
const FAILED_URLS = new Set<string>();
const TINT_CACHE = new Map<string, HTMLCanvasElement>();
const LOAD_LISTENERS = new Set<() => void>();

const requestSpriteImage = (url: string): HTMLImageElement | null => {
  if (!url || FAILED_URLS.has(url)) return null;
  const existing = IMG_CACHE.get(url);
  if (existing) {
    return existing.complete && existing.naturalWidth > 0 ? existing : null;
  }
  const img = new Image();
  img.decoding = 'async';
  IMG_CACHE.set(url, img);
  img.onload = () => {
    for (const fn of LOAD_LISTENERS) fn();
  };
  img.onerror = () => {
    FAILED_URLS.add(url);
    IMG_CACHE.delete(url);
  };
  img.src = url;
  return null;
};

const getDarkenedCanvas = (url: string, img: HTMLImageElement, factor = 0.84): HTMLCanvasElement => {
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
        // Keep dark #18181b outlines crisp while shading interior garment pixels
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
 * Sleeves the bent 3/4 boba-holding right forearm (`x = 104..116, y = 90..118`) in the equipped
 * long-sleeve top's fabric palette so the holding arm matches Cardigan/Puffer/Blazer seamlessly!
 */
const getSleevedBobaQtrCanvas = (
  url: string,
  img: HTMLImageElement,
  topItem: FashionItem | undefined
): CanvasImageSource => {
  if (!topItem || SHORT_SLEEVE_TOP_IDS.has(topItem.id)) return img;
  const key = `boba_slv:${url}:${topItem.id}`;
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
    for (let y = 90; y <= 118; y += 1) {
      for (let x = 98; x <= 116; x += 1) {
        const idx = (y * GW + x) * 4;
        const a = d[idx + 3] ?? 0;
        if (a === 0) continue;
        const r = d[idx] ?? 0;
        const g = d[idx + 1] ?? 0;
        const b = d[idx + 2] ?? 0;
        // Replace warm bare forearm skin up to wrist x=116 with sleeve fabric + crisp cuff at x=116!
        if (r - b > 24 && r > 125 && g > 75) {
          if (x === 116) {
            d[idx] = 24;
            d[idx + 1] = 24;
            d[idx + 2] = 27;
          } else {
            const shade = y >= 111 ? 0.82 : 1.0;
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
 * Draw a full-grid sprite while clipping out a single replaced forearm rectangle `(clipX0..clipX1, clipY0..clipY1)`
 * so handheld props like Boba Tea NEVER leave a duplicate 3rd empty hand hanging next to them!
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
  // Top band above clipY0
  if (clipY0 > 0) {
    drawGridSlice(ctx, src, sw, sh, 0, 0, GW, clipY0, dx, dy, flipX);
  }
  // Middle band excluding [clipX0..clipX1)
  const midH = Math.max(0, clipY1 - clipY0);
  if (midH > 0) {
    if (clipX0 > 0) {
      drawGridSlice(ctx, src, sw, sh, 0, clipY0, clipX0, midH, dx, dy, flipX);
    }
    if (clipX1 < GW) {
      drawGridSlice(ctx, src, sw, sh, clipX1, clipY0, GW - clipX1, midH, dx, dy, flipX);
    }
  }
  // Bottom band below clipY1
  if (clipY1 < GH) {
    drawGridSlice(ctx, src, sw, sh, 0, clipY1, GW, GH - clipY1, dx, dy, flipX);
  }
};

/**
 * Render head sprite with true 16-FPS 8-frame pixel-art rainbow propeller rotation when `head_odd_propeller` is worn!
 */
const drawHeadWithPixelPropeller = (
  ctx: CanvasRenderingContext2D,
  headItem: FashionItem | undefined,
  headImg: HTMLImageElement | null,
  propStripImg: HTMLImageElement | null,
  propFrame8: number,
  dx: number,
  dy: number,
  flipX = false
) => {
  if (!headImg) return;
  if (headItem?.id === 'head_odd_propeller') {
    // Draw aviator helmet cap + pin base starting at y=11 (omitting static blade rows y=0..10!)
    drawGridSlice(ctx, headImg, headImg.naturalWidth, headImg.naturalHeight, 0, 11, GW, GH - 11, dx, dy, flipX);
    if (propStripImg) {
      const f = ((propFrame8 % 8) + 8) % 8;
      const fw = propStripImg.naturalWidth / 8;
      const fh = propStripImg.naturalHeight; // 24px tall top slice of 160x200 grid
      const ix = Math.round(dx);
      const iy = Math.round(dy);
      if (!flipX) {
        ctx.drawImage(propStripImg, f * fw, 0, fw, fh, ix, iy, GW, 24);
      } else {
        ctx.save();
        ctx.translate(GW, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(propStripImg, f * fw, 0, fw, fh, -ix, iy, GW, 24);
        ctx.restore();
      }
    }
    return;
  }

  // Always draw hat/hair as a single solid piece locked 1:1 to head (dx, dy) — never split horizontally!
  drawFullGrid(ctx, headImg, dx, dy, flipX);
};

const getStripFrameCount = (img: HTMLImageElement): number =>
  Math.max(1, Math.round((img.naturalWidth * GH) / Math.max(1, img.naturalHeight * GW)));

const drawStripPose = (
  ctx: CanvasRenderingContext2D,
  strip: HTMLImageElement | null,
  poseIndex: number,
  dx = 0,
  dy = 0
) => {
  if (!strip) return;
  const total = getStripFrameCount(strip);
  const idx = Math.min(total - 1, Math.max(0, poseIndex));
  const fw = strip.naturalWidth / total;
  ctx.drawImage(strip, idx * fw, 0, fw, strip.naturalHeight, Math.round(dx), Math.round(dy), GW, GH);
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

/**
 * Symmetrical fairy/butterfly wing flutter around the character's spine (`spineX`),
 * keeping the central crystal clasp anchored 1:1 on the back while both wings breathe inward/upward!
 */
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
      (item.id.includes('shades') || item.id.includes('glasses') || item.id.includes('visor'))
  );

// 24-beat High-Fashion Supermodel Runway Spotlight Routine (Editorial -> 3/4 Right -> 360° Twirl -> 3/4 Left -> Hero Front)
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

  useEffect(() => {
    const items = [head, top, bottom, shoes, accessory].filter(
      (x): x is FashionItem => Boolean(x)
    );

    // Preload all multi-angle & stride frames for equipped items + character bases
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
    ];

    for (const it of items) {
      urlsToWarm.push(it.assetPath);
      urlsToWarm.push(`/assets/items_qtr/${it.slot}/${it.id}.png`);
      if (
        it.slot !== 'shoes' &&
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
      requestSpriteImage(u);
    }
  }, [gender, head, top, bottom, shoes, accessory]);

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

    const img = (url: string | undefined): HTMLImageElement | null =>
      url ? requestSpriteImage(url) : null;

    const renderDirectionalIdle = (
      angle: CharacterViewAngle,
      tick: number,
      editorial = false,
      hopOffset = 0,
      propFrame8 = 0
    ) => {
      // 16-bit integer-pixel breathing: head, skull, and hat stay 100% locked together at chestDy!
      const breathePhase = tick % 4;
      const chestDy = (breathePhase === 1 || breathePhase === 2 ? -1 : 0) + hopOffset;
      const headDy = chestDy;
      const headTopClip = head ? 16 : 0;
      const wingFlutterPx = breathePhase === 1 || breathePhase === 3 ? 1 : 0;
      const blinkClosed = tick % 19 === 14;
      const isBackAccessory = accessory?.id === 'acc_y2k_wings';
      const isBoba = accessory?.id === 'acc_meme_boba_banana';
      const isLeftBag = Boolean(accessory && LEFT_HAND_BAG_IDS.has(accessory.id));
      const isPlushChickenShoe = Boolean(shoes && PLUSH_3D_SHOE_IDS.has(shoes.id));
      const eyewear = isEyewearAccessory(accessory);
      const propFront = head?.id === 'head_odd_propeller' ? img('/assets/vfx/propeller_spin_front.png') : null;
      const propQtr = head?.id === 'head_odd_propeller' ? img('/assets/vfx/propeller_spin_qtr.png') : null;

      // REAR & 3/4-REAR VIEWS (180°, 135°, 225°)
      if (angle === 180 || angle === 135 || angle === 225) {
        const flipRear = angle === 225;
        const qtrRearShift = angle === 135 ? 1 : angle === 225 ? -1 : 0;
        const backBase = img('/assets/character/stylist_back_base.png');
        const frontShoesUrl = shoes?.assetPath;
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
        const backAcc =
          accessory && REAR_SUPPORTED_ACCESSORIES.has(accessory.id)
            ? img(`/assets/items_back/accessory/${accessory.id}.png`)
            : null;

        if (backBase) {
          drawGridSlice(ctx, backBase, backBase.naturalWidth, backBase.naturalHeight, 0, 120, GW, 80, 0, hopOffset, flipRear);
          if (isBoba) {
            // Clip viewer-left lower empty hand (x < 53, y = 100..122) replaced by rear boba cup grip!
            drawGridSlice(ctx, backBase, backBase.naturalWidth, backBase.naturalHeight, 0, headTopClip, GW, 100 - headTopClip, qtrRearShift, chestDy, flipRear);
            drawGridSlice(ctx, backBase, backBase.naturalWidth, backBase.naturalHeight, 53, 100, GW - 53, 22, qtrRearShift, chestDy, flipRear);
          } else {
            drawGridSlice(ctx, backBase, backBase.naturalWidth, backBase.naturalHeight, 0, headTopClip, GW, 122 - headTopClip, qtrRearShift, chestDy, flipRear);
          }
        }
        if (frontShoes && frontShoesUrl) {
          const darkShoes = getDarkenedCanvas(frontShoesUrl, frontShoes, 0.88);
          drawFullGrid(ctx, darkShoes, 0, hopOffset, flipRear);
        }
        if (backBot) {
          drawFullGrid(ctx, backBot, 0, hopOffset, flipRear);
        }
        if (backTop) {
          if (isBoba) {
            drawFullGridClippedArm(ctx, backTop, qtrRearShift, chestDy, 0, 52, 102, 142, flipRear);
          } else {
            drawFullGrid(ctx, backTop, qtrRearShift, chestDy, flipRear);
          }
        }
        if (backHead) {
          drawHeadWithPixelPropeller(ctx, head, backHead, propFront, propFrame8, qtrRearShift, headDy, flipRear);
        }
        if (backAcc) {
          if (isBackAccessory) {
            drawFlutteringWings(ctx, backAcc, qtrRearShift, chestDy, wingFlutterPx, 80, flipRear);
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

        if (isBackAccessory && qtrAcc) {
          drawFlutteringWings(ctx, qtrAcc, 0, chestDy, wingFlutterPx, 74, flip);
        }
        if (qtrBase) {
          if (isBoba) {
            // Erase duplicate straight-hanging right forearm & empty hand (x >= 103, y = 93..141) so ONLY the boba-holding arm exists!
            drawGridSlice(ctx, qtrBase, qtrBase.naturalWidth, qtrBase.naturalHeight, 0, 141, GW, 59, 0, hopOffset, flip);
            drawGridSlice(ctx, qtrBase, qtrBase.naturalWidth, qtrBase.naturalHeight, 0, 118, 103, 23, 0, hopOffset, flip);
            drawGridSlice(ctx, qtrBase, qtrBase.naturalWidth, qtrBase.naturalHeight, 0, 93, 103, 25, 0, chestDy, flip);
            drawGridSlice(ctx, qtrBase, qtrBase.naturalWidth, qtrBase.naturalHeight, 0, headTopClip, GW, 93 - headTopClip, 0, chestDy, flip);
          } else {
            drawGridSlice(ctx, qtrBase, qtrBase.naturalWidth, qtrBase.naturalHeight, 0, 118, GW, 82, 0, hopOffset, flip);
            drawGridSlice(ctx, qtrBase, qtrBase.naturalWidth, qtrBase.naturalHeight, 0, headTopClip, GW, 120 - headTopClip, 0, chestDy, flip);
          }
        }
        if (isPlushChickenShoe) {
          // 3D Plush Chicken-Head Slippers: tuck pant cuffs neatly into ankle collar (y <= 170) BEHIND the 3D chicken head!
          if (qtrBot) {
            drawGridSlice(ctx, qtrBot, qtrBot.naturalWidth, qtrBot.naturalHeight, 0, 0, GW, 170, 0, hopOffset, flip);
          }
          if (qtrShoes) drawFullGrid(ctx, qtrShoes, 0, hopOffset, flip);
        } else {
          if (qtrShoes) drawFullGrid(ctx, qtrShoes, 0, hopOffset, flip);
          if (qtrBot) drawFullGrid(ctx, qtrBot, 0, hopOffset, flip);
        }
        if (qtrTop) {
          if (isBoba) {
            drawFullGridClippedArm(ctx, qtrTop, 0, chestDy, 103, GW, 92, 142, flip);
          } else {
            drawFullGrid(ctx, qtrTop, 0, chestDy, flip);
          }
        }

        if (blinkClosed && !eyewear && (!head || !COVERED_EYES_HEAD_IDS.has(head.id))) {
          ctx.fillStyle = '#e5a985';
          const ex = flip ? 58 : 74;
          ctx.fillRect(ex, 35 + headDy, 26, 4);
        }

        if (qtrHead) {
          drawHeadWithPixelPropeller(ctx, head, qtrHead, propQtr, propFrame8, 0, headDy, flip);
        }
        if (!isBackAccessory && qtrAcc) {
          const accSrc =
            isBoba && qtrAccUrl && IMG_CACHE.get(qtrAccUrl) === qtrAcc
              ? getSleevedBobaQtrCanvas(qtrAccUrl, qtrAcc, top)
              : qtrAcc;
          drawFullGrid(ctx, accSrc, 0, eyewear ? headDy : chestDy, flip);
          if (isLeftBag && accessory?.id !== 'acc_us_foam_finger' && qtrBase) {
            // Wrap palm/knuckles cleanly around the top handle of Tote Bag / Star Clutch!
            drawGridSlice(ctx, qtrBase, qtrBase.naturalWidth, qtrBase.naturalHeight, 37, 123, 13, 10, 0, chestDy, flip);
          }
        }
        return;
      }

      // FRONT VIEW (0°) & EDITORIAL CONTRAPPOSTO POSE
      // Keep viewer-left carrying arm down whenever holding Boba, Tote Bag, or Star Clutch so prop never floats!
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

      if (isBackAccessory && fAcc) {
        drawFlutteringWings(ctx, fAcc, useEditorial ? 1 : 0, chestDy, wingFlutterPx, 80, false);
      }
      if (frontBase) {
        if (isBoba) {
          // Clip viewer-left fingertips below boba cup (x < 53, y = 114..141)
          drawGridSlice(ctx, frontBase, frontBase.naturalWidth, frontBase.naturalHeight, 0, 141, GW, 59, 0, hopOffset);
          drawGridSlice(ctx, frontBase, frontBase.naturalWidth, frontBase.naturalHeight, 53, 118, GW - 53, 23, 0, hopOffset);
          drawGridSlice(ctx, frontBase, frontBase.naturalWidth, frontBase.naturalHeight, 53, 114, GW - 53, 6, 0, chestDy);
          drawGridSlice(ctx, frontBase, frontBase.naturalWidth, frontBase.naturalHeight, 0, headTopClip, GW, 114 - headTopClip, 0, chestDy);
        } else {
          drawGridSlice(ctx, frontBase, frontBase.naturalWidth, frontBase.naturalHeight, 0, 118, GW, 82, 0, hopOffset);
          drawGridSlice(ctx, frontBase, frontBase.naturalWidth, frontBase.naturalHeight, 0, headTopClip, GW, 120 - headTopClip, 0, chestDy);
        }
      }
      if (isPlushChickenShoe) {
        if (useEditorial && catBot && getStripFrameCount(catBot) >= 3) {
          drawStripPoseSlice(ctx, catBot, 2, 0, 0, GW, 170, 0, hopOffset);
        } else if (fBot) {
          drawGridSlice(ctx, fBot, fBot.naturalWidth, fBot.naturalHeight, 0, 0, GW, 170, useEditorial ? 1 : 0, hopOffset);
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
          drawFullGridClippedArm(ctx, fTop, 0, chestDy, 0, 53, 114, 142, false);
        } else {
          drawFullGrid(ctx, fTop, 0, chestDy);
        }
      }
      if (blinkClosed && !eyewear && (!head || !COVERED_EYES_HEAD_IDS.has(head.id))) {
        ctx.fillStyle = '#e5a985';
        ctx.fillRect(62, 36 + headDy, 36, 4);
      }
      if (fHead) {
        drawHeadWithPixelPropeller(ctx, head, fHead, propFront, propFrame8, useEditorial ? 1 : 0, headDy);
      }
      if (!isBackAccessory && fAcc) {
        drawFullGrid(ctx, fAcc, useEditorial ? 1 : 0, eyewear ? headDy : chestDy);
        if (isLeftBag && accessory?.id !== 'acc_us_foam_finger' && frontBase) {
          drawGridSlice(ctx, frontBase, frontBase.naturalWidth, frontBase.naturalHeight, 35, 118, 13, 12, 0, chestDy);
        }
      }
    };

    const renderWalkCycle8 = (frame8: number, propFrame8: number) => {
      // 8-Frame 12-FPS Side-Scrolling Street Walk Cycle:
      // Head, skull, hat, and carrying arm stay 100% locked with ZERO gap or detachment!
      const f = ((frame8 % 8) + 8) % 8;
      const poseIdx = Math.floor(f / 2); // 0: stride_a, 1: pass_a, 2: stride_b, 3: pass_b
      const footLiftDy = f === 3 || f === 7 ? -1 : 0;
      const torsoBounce = [0, 1, 0, -1, 0, 1, 0, -1][f] ?? 0;
      const headTopClip = head ? 16 : 0;
      const wingFlutterPx = [0, 1, 1, 0, 0, 1, 1, 0][f] ?? 0;

      const isBackAccessory = accessory?.id === 'acc_y2k_wings';
      const isBoba = accessory?.id === 'acc_meme_boba_banana';
      const isLeftBag = Boolean(accessory && LEFT_HAND_BAG_IDS.has(accessory.id));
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

      if (isBackAccessory && qtrAcc) {
        drawFlutteringWings(ctx, qtrAcc, 0, torsoBounce, wingFlutterPx, 74, false);
      }

      const activeBase =
        poseIdx === 0
          ? baseStrideA
          : poseIdx === 1
            ? basePassA
            : poseIdx === 2
              ? baseStrideB
              : basePassB;

      if (activeBase) {
        if (isBoba) {
          // Striding legs + swinging near-left arm from activeBase, welded seamlessly to baseIdle's steady far-right boba shoulder!
          drawGridSlice(ctx, activeBase, activeBase.naturalWidth, activeBase.naturalHeight, 0, 141, GW, 59, 0, footLiftDy);
          drawGridSlice(ctx, activeBase, activeBase.naturalWidth, activeBase.naturalHeight, 0, 118, 102, 23, 0, footLiftDy);
          drawGridSlice(ctx, activeBase, activeBase.naturalWidth, activeBase.naturalHeight, 0, headTopClip, 94, 118 - headTopClip, 0, torsoBounce);
          if (baseIdle) {
            drawGridSlice(ctx, baseIdle, baseIdle.naturalWidth, baseIdle.naturalHeight, 90, headTopClip, GW - 90, 93 - headTopClip, 0, torsoBounce);
          }
        } else if (isLeftBag) {
          // Striding legs + swinging far-right arm from activeBase, welded at (0, torsoBounce) to baseIdle's steady left carrying arm!
          drawGridSlice(ctx, activeBase, activeBase.naturalWidth, activeBase.naturalHeight, 0, 143, GW, 57, 0, footLiftDy);
          drawGridSlice(ctx, activeBase, activeBase.naturalWidth, activeBase.naturalHeight, 53, 118, GW - 53, 25, 0, footLiftDy);
          drawGridSlice(ctx, activeBase, activeBase.naturalWidth, activeBase.naturalHeight, 90, 42, GW - 90, 99, 0, torsoBounce);
          if (baseIdle) {
            drawGridSlice(ctx, baseIdle, baseIdle.naturalWidth, baseIdle.naturalHeight, 0, headTopClip, 92, 118 - headTopClip, 0, torsoBounce);
            drawGridSlice(ctx, baseIdle, baseIdle.naturalWidth, baseIdle.naturalHeight, 0, 118, 53, 24, 0, torsoBounce);
          } else {
            drawGridSlice(ctx, activeBase, activeBase.naturalWidth, activeBase.naturalHeight, 0, headTopClip, 92, 118 - headTopClip, 0, torsoBounce);
          }
        } else {
          drawGridSlice(ctx, activeBase, activeBase.naturalWidth, activeBase.naturalHeight, 0, 118, GW, 82, 0, footLiftDy);
          drawGridSlice(ctx, activeBase, activeBase.naturalWidth, activeBase.naturalHeight, 0, headTopClip, GW, 120 - headTopClip, 0, torsoBounce);
        }
      }

      // SHOES & BOTTOMS (3D Plush Chicken Slippers sit IN FRONT OF tucked pant cuffs!)
      if (isPlushChickenShoe) {
        if (strideBot) {
          drawStripPoseSlice(ctx, strideBot, poseIdx, 0, 123, GW, 47, 0, footLiftDy);
          drawStripPoseSlice(ctx, strideBot, poseIdx, 0, 100, GW, 26, 0, torsoBounce);
        }
        if (strideShoes) {
          drawStripPose(ctx, strideShoes, poseIdx, 0, footLiftDy);
        }
      } else {
        if (strideShoes) {
          drawStripPose(ctx, strideShoes, poseIdx, 0, footLiftDy);
        }
        if (strideBot) {
          drawStripPoseSlice(ctx, strideBot, poseIdx, 0, 123, GW, 77, 0, footLiftDy);
          drawStripPoseSlice(ctx, strideBot, poseIdx, 0, 100, GW, 26, 0, torsoBounce);
        }
      }

      // TOPS & SLEEVES (100% 0-px welded at torsoBounce to Boba / Left-Bag carrying arm!)
      if (strideTop) {
        if (isBoba) {
          drawStripPoseSlice(ctx, strideTop, poseIdx, 0, 0, 94, GH, 0, torsoBounce);
          if (qtrTop) {
            drawGridSlice(ctx, qtrTop, qtrTop.naturalWidth, qtrTop.naturalHeight, 90, 0, GW - 90, 92, 0, torsoBounce);
          }
        } else if (isLeftBag && qtrTop) {
          drawStripPoseSlice(ctx, strideTop, poseIdx, 90, 0, GW - 90, GH, 0, torsoBounce);
          drawGridSlice(ctx, qtrTop, qtrTop.naturalWidth, qtrTop.naturalHeight, 0, 0, 92, 144, 0, torsoBounce);
        } else {
          drawStripPose(ctx, strideTop, poseIdx, 0, torsoBounce);
        }
      }

      // HEAD & SPINNING PIXEL PROPELLER (100% locked 1:1 with head at (0, torsoBounce) — zero skull gap!)
      if (qtrHead) {
        drawHeadWithPixelPropeller(ctx, head, qtrHead, propQtr, propFrame8, 0, torsoBounce, false);
      }

      // FRONT ACCESSORIES (Welded 1:1 at (0, torsoBounce) with palm/finger grip!)
      if (!isBackAccessory && qtrAcc) {
        if (eyewear) {
          drawFullGrid(ctx, qtrAcc, 0, torsoBounce);
        } else if (isBoba) {
          const accSrc =
            qtrAccUrl && IMG_CACHE.get(qtrAccUrl) === qtrAcc
              ? getSleevedBobaQtrCanvas(qtrAccUrl, qtrAcc, top)
              : qtrAcc;
          drawFullGrid(ctx, accSrc, 0, torsoBounce);
        } else if (isLeftBag) {
          drawFullGrid(ctx, qtrAcc, 0, torsoBounce);
          if (baseIdle && accessory?.id !== 'acc_us_foam_finger') {
            drawGridSlice(ctx, baseIdle, baseIdle.naturalWidth, baseIdle.naturalHeight, 37, 123, 13, 10, 0, torsoBounce);
          }
        } else {
          drawFullGrid(ctx, qtrAcc, 0, torsoBounce);
        }
      }
    };

    const renderCatwalkStrut8 = (frame8: number, propFrame8: number) => {
      // 8-Frame 10-FPS Front Runway Tightrope Crossover Walk Toward Camera
      const f = ((frame8 % 8) + 8) % 8;
      const footLiftDy = f === 3 || f === 7 ? -1 : 0;
      const torsoBounce = [0, 1, 0, -1, 0, 1, 0, -1][f] ?? 0;
      const headTopClip = head ? 16 : 0;
      const hipSwayDx = [-1, -2, 0, 0, 1, 2, 0, 0][f] ?? 0;
      const shoulderCounterDx = [1, 1, 0, 0, -1, -1, 0, 0][f] ?? 0;
      const wingFlutterPx = [0, 1, 1, 0, 0, 1, 1, 0][f] ?? 0;

      const isBackAccessory = accessory?.id === 'acc_y2k_wings';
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

      if (isBackAccessory && fAcc) {
        drawFlutteringWings(ctx, fAcc, shoulderCounterDx, torsoBounce, wingFlutterPx, 80, false);
      }

      const activeBase =
        f === 0 || f === 1 ? catBaseL : f === 4 || f === 5 ? catBaseR : frontBase;
      if (activeBase) {
        // Legs & hips ONLY (x = 53..107, y >= 118; full width below hands y >= 143) sway by hipSwayDx!
        drawGridSlice(ctx, activeBase, activeBase.naturalWidth, activeBase.naturalHeight, 0, 143, GW, 57, hipSwayDx, footLiftDy);
        drawGridSlice(ctx, activeBase, activeBase.naturalWidth, activeBase.naturalHeight, 53, 118, 54, 25, hipSwayDx, footLiftDy);
        // Right arm & hand stay welded to upper torso at (shoulderCounterDx, torsoBounce) — ZERO wrist severing!
        drawGridSlice(ctx, activeBase, activeBase.naturalWidth, activeBase.naturalHeight, 107, 118, GW - 107, 25, shoulderCounterDx, torsoBounce);

        if (isBoba) {
          drawGridSlice(ctx, activeBase, activeBase.naturalWidth, activeBase.naturalHeight, 53, headTopClip, GW - 53, 118 - headTopClip, shoulderCounterDx, torsoBounce);
          const carrySrc = frontBase ?? activeBase;
          drawGridSlice(ctx, carrySrc, carrySrc.naturalWidth, carrySrc.naturalHeight, 0, headTopClip, 55, 114 - headTopClip, shoulderCounterDx, torsoBounce);
        } else if (isLeftBag) {
          drawGridSlice(ctx, activeBase, activeBase.naturalWidth, activeBase.naturalHeight, 53, headTopClip, GW - 53, 118 - headTopClip, shoulderCounterDx, torsoBounce);
          const carrySrc = frontBase ?? activeBase;
          drawGridSlice(ctx, carrySrc, carrySrc.naturalWidth, carrySrc.naturalHeight, 0, headTopClip, 55, 143 - headTopClip, shoulderCounterDx, torsoBounce);
        } else {
          drawGridSlice(ctx, activeBase, activeBase.naturalWidth, activeBase.naturalHeight, 0, 118, 53, 25, shoulderCounterDx, torsoBounce);
          drawGridSlice(ctx, activeBase, activeBase.naturalWidth, activeBase.naturalHeight, 0, headTopClip, GW, 120 - headTopClip, shoulderCounterDx, torsoBounce);
        }
      }

      if (f === 0 || f === 1) {
        if (isPlushChickenShoe) {
          if (catBot) {
            drawStripPoseSlice(ctx, catBot, 0, 0, 123, GW, 47, hipSwayDx, 0);
            drawStripPoseSlice(ctx, catBot, 0, 0, 100, GW, 26, hipSwayDx, torsoBounce);
          }
          if (catShoes) drawStripPose(ctx, catShoes, 0, hipSwayDx, 0);
        } else {
          if (catShoes) drawStripPose(ctx, catShoes, 0, hipSwayDx, 0);
          if (catBot) {
            drawStripPoseSlice(ctx, catBot, 0, 0, 123, GW, 77, hipSwayDx, 0);
            drawStripPoseSlice(ctx, catBot, 0, 0, 100, GW, 26, hipSwayDx, torsoBounce);
          }
        }
        if (catTop) {
          if (isBoba) {
            drawStripPoseSlice(ctx, catTop, 0, 53, 0, GW - 53, GH, shoulderCounterDx, torsoBounce);
            if (fTop) drawGridSlice(ctx, fTop, fTop.naturalWidth, fTop.naturalHeight, 0, 0, 55, 114, shoulderCounterDx, torsoBounce);
          } else if (isLeftBag && fTop) {
            drawStripPoseSlice(ctx, catTop, 0, 53, 0, GW - 53, GH, shoulderCounterDx, torsoBounce);
            drawGridSlice(ctx, fTop, fTop.naturalWidth, fTop.naturalHeight, 0, 0, 55, 143, shoulderCounterDx, torsoBounce);
          } else {
            drawStripPose(ctx, catTop, 0, shoulderCounterDx, torsoBounce);
          }
        }
      } else if (f === 4 || f === 5) {
        if (isPlushChickenShoe) {
          if (catBot) {
            drawStripPoseSlice(ctx, catBot, 1, 0, 123, GW, 47, hipSwayDx, 0);
            drawStripPoseSlice(ctx, catBot, 1, 0, 100, GW, 26, hipSwayDx, torsoBounce);
          }
          if (catShoes) drawStripPose(ctx, catShoes, 1, hipSwayDx, 0);
        } else {
          if (catShoes) drawStripPose(ctx, catShoes, 1, hipSwayDx, 0);
          if (catBot) {
            drawStripPoseSlice(ctx, catBot, 1, 0, 123, GW, 77, hipSwayDx, 0);
            drawStripPoseSlice(ctx, catBot, 1, 0, 100, GW, 26, hipSwayDx, torsoBounce);
          }
        }
        if (catTop) {
          if (isBoba) {
            drawStripPoseSlice(ctx, catTop, 1, 53, 0, GW - 53, GH, shoulderCounterDx, torsoBounce);
            if (fTop) drawGridSlice(ctx, fTop, fTop.naturalWidth, fTop.naturalHeight, 0, 0, 55, 114, shoulderCounterDx, torsoBounce);
          } else if (isLeftBag && fTop) {
            drawStripPoseSlice(ctx, catTop, 1, 53, 0, GW - 53, GH, shoulderCounterDx, torsoBounce);
            drawGridSlice(ctx, fTop, fTop.naturalWidth, fTop.naturalHeight, 0, 0, 55, 143, shoulderCounterDx, torsoBounce);
          } else {
            drawStripPose(ctx, catTop, 1, shoulderCounterDx, torsoBounce);
          }
        }
      } else {
        if (isPlushChickenShoe) {
          if (fBot) drawGridSlice(ctx, fBot, fBot.naturalWidth, fBot.naturalHeight, 0, 0, GW, 170, 0, footLiftDy);
          if (fShoes) drawFullGrid(ctx, fShoes, 0, footLiftDy);
        } else {
          if (fShoes) drawFullGrid(ctx, fShoes, 0, footLiftDy);
          if (fBot) drawFullGrid(ctx, fBot, 0, footLiftDy);
        }
        if (fTop) {
          if (isBoba) {
            drawFullGridClippedArm(ctx, fTop, shoulderCounterDx, torsoBounce, 0, 53, 114, 142, false);
          } else {
            drawFullGrid(ctx, fTop, shoulderCounterDx, torsoBounce);
          }
        }
      }

      if (fHead) {
        drawHeadWithPixelPropeller(ctx, head, fHead, propFront, propFrame8, shoulderCounterDx, torsoBounce);
      }
      if (!isBackAccessory && fAcc) {
        drawFullGrid(ctx, fAcc, shoulderCounterDx, torsoBounce);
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
      // Detailed 8-frame Rear / 3/4-Rear Walking Stride Away from Camera (used when ascending the Red Carpet into the Runway Hall!)
      const f = ((frame8 % 8) + 8) % 8;
      const flipRear = angle === 225;
      const qtrRearShift = angle === 135 ? 1 : angle === 225 ? -1 : 0;
      const torsoDy = [0, 1, 0, -1, 0, 1, 0, -1][f] ?? 0;
      const hipSway = [-1, -1, 0, 0, 1, 1, 0, 0][f] ?? 0;
      const leftLegLift = [0, -2, -4, -2, 0, 0, 0, 0][f] ?? 0;
      const rightLegLift = [0, 0, 0, 0, 0, -2, -4, -2][f] ?? 0;
      const leftArmSwingDy = [0, 1, 2, 1, 0, -1, -2, -1][f] ?? 0;
      const rightArmSwingDy = -leftArmSwingDy;
      const wingFlutterPx = [0, 1, 1, 0, 0, 1, 1, 0][f] ?? 0;
      const headTopClip = head ? 16 : 0;
      const isBackAccessory = accessory?.id === 'acc_y2k_wings';
      const isBoba = accessory?.id === 'acc_meme_boba_banana';
      const propFront =
        head?.id === 'head_odd_propeller' ? img('/assets/vfx/propeller_spin_front.png') : null;

      const backBase = img('/assets/character/stylist_back_base.png');
      const frontShoesUrl = shoes?.assetPath;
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
      const backAcc =
        accessory && REAR_SUPPORTED_ACCESSORIES.has(accessory.id)
          ? img(`/assets/items_back/accessory/${accessory.id}.png`)
          : null;

      if (backBase) {
        const bw = backBase.naturalWidth;
        const bh = backBase.naturalHeight;
        // Alternating Left & Right Stepping Legs (y = 122..200)
        drawGridSlice(ctx, backBase, bw, bh, 0, 122, 80, 78, hipSway, leftLegLift, flipRear);
        drawGridSlice(ctx, backBase, bw, bh, 80, 122, 80, 78, hipSway, rightLegLift, flipRear);
        // Counter-swinging Left & Right Arms (x < 53, x >= 107) + Center Torso & Head
        if (!isBoba) {
          drawGridSlice(ctx, backBase, bw, bh, 0, 62, 53, 60, qtrRearShift, torsoDy + leftArmSwingDy, flipRear);
        }
        drawGridSlice(ctx, backBase, bw, bh, 107, 62, 53, 60, qtrRearShift, torsoDy + rightArmSwingDy, flipRear);
        drawGridSlice(ctx, backBase, bw, bh, 51, headTopClip, 58, 123 - headTopClip, qtrRearShift, torsoDy, flipRear);
      }

      if (frontShoes && frontShoesUrl) {
        const darkShoes = getDarkenedCanvas(frontShoesUrl, frontShoes, 0.86);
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
          drawGridSlice(ctx, backTop, tw, th, 0, 60, 52, 82, qtrRearShift, torsoDy + leftArmSwingDy, flipRear);
        }
        drawGridSlice(ctx, backTop, tw, th, 108, 60, 52, 82, qtrRearShift, torsoDy + rightArmSwingDy, flipRear);
        drawGridSlice(ctx, backTop, tw, th, 50, 0, 60, GH, qtrRearShift, torsoDy, flipRear);
      }

      if (backHead) {
        drawHeadWithPixelPropeller(ctx, head, backHead, propFront, propFrame8, qtrRearShift, torsoDy, flipRear);
      }

      if (backAcc) {
        if (isBackAccessory) {
          drawFlutteringWings(ctx, backAcc, qtrRearShift, torsoDy, wingFlutterPx, 80, flipRear);
        } else {
          drawFullGrid(ctx, backAcc, qtrRearShift, torsoDy + (isBoba ? 0 : leftArmSwingDy), flipRear);
        }
      }
    };

    const tickLoop = (now: number) => {
      const elapsed = Math.max(0, now - startMs);
      const speedScale = Math.max(0.25, Math.min(2.0, walkSpeed));
      let bucket: number;

      if (mode === 'walk') {
        bucket = Math.floor((elapsed * speedScale) / 84); // 12 FPS (or slow-motion when walkSpeed < 1!)
      } else if (mode === 'catwalk_strut') {
        bucket = Math.floor((elapsed * speedScale) / 98); // 10.2 FPS poised runway crossover strut!
      } else if (mode === 'catwalk_pose') {
        bucket = Math.floor(elapsed / 220);
      } else if (mode === 'turntable') {
        bucket = Math.floor(elapsed / 195);
      } else {
        bucket = Math.floor(elapsed / 210); // ~5 FPS pixel idle breathing + blink
      }

      const hasPropeller = head?.id === 'head_odd_propeller';
      const propBucket = hasPropeller ? Math.floor(elapsed / 62) : 0; // 16 FPS crisp pixel propeller spin!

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
  }, [gender, mode, viewAngle, walkSpeed, empowerBurst, head, top, bottom, shoes, accessory]);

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
