import { useEffect, useRef } from 'react';
import { getFashionItem } from '../../shared/fashionCatalog';
import type { CharacterGender, EquippedOutfit } from '../../shared/types';

type BackStylist2DProps = {
  equipped: EquippedOutfit;
  gender: CharacterGender;
  className?: string;
};

const loadImg = (src: string): Promise<HTMLImageElement | null> =>
  new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });

const hexToRgb = (hex: string): [number, number, number] => {
  const clean = hex.replace('#', '');
  const num = Number.parseInt(clean.length === 3 ? clean.replace(/(.)/g, '$1$1') : clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
};

/**
 * Renders an authentic 160x200 pixel-art REAR VIEW of the dressed stylist standing
 * in front of the boutique mirror:
 * - Uses real back-of-head/body base (`stylist_back_base.png`)
 * - Closes front V-necks/collars & removes front-only chest logos on the spine
 * - Converts front hats/hair into true rear views (e.g. hides front eyewear/shades,
 *   turns aviator goggles into rear helmet strap, turns frog eyes into green rear bumps)
 * - Mounts back-wings (`acc_y2k_wings`) visibly on the character's back!
 */
export const BackStylist2D = ({ equipped, gender, className = '' }: BackStylist2DProps) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    let cancelled = false;

    const renderBack = async () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) return;

      const head = getFashionItem(equipped.head);
      const top = getFashionItem(equipped.top);
      const bottom = getFashionItem(equipped.bottom);
      const shoes = getFashionItem(equipped.shoes);
      const accessory = getFashionItem(equipped.accessory);

      const [backBaseImg, frontBaseImg, shoesImg, botImg, topImg, headImg, accImg] =
        await Promise.all([
          loadImg('/assets/character/stylist_back_base.png'),
          loadImg(
            gender === 'male'
              ? '/assets/character/base_male.png'
              : '/assets/character/base_female.png'
          ),
          shoes ? loadImg(shoes.assetPath) : Promise.resolve(null),
          bottom ? loadImg(bottom.assetPath) : Promise.resolve(null),
          top ? loadImg(top.assetPath) : Promise.resolve(null),
          head ? loadImg(head.assetPath) : Promise.resolve(null),
          accessory ? loadImg(accessory.assetPath) : Promise.resolve(null),
        ]);

      if (cancelled) return;
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, 160, 200);

      // 1. Draw Back-View Base Body (fallback to silhouette-shaded front base if missing)
      const baseToUse = backBaseImg ?? frontBaseImg;
      if (baseToUse) {
        ctx.drawImage(baseToUse, 0, 0, 160, 200);
      }

      // Snapshot the clean back-of-head hair & nape region from `stylist_back_base`
      const backHeadPatch = ctx.getImageData(0, 0, 160, 72);

      // 2. Shoes & Bottom from behind
      if (shoesImg) {
        ctx.drawImage(shoesImg, 0, 0, 160, 200);
      }
      if (botImg) {
        ctx.drawImage(botImg, 0, 0, 160, 200);
      }

      // 3. Top / Jacket converted to Rear View (close front necklines + clean back fabric)
      if (top && topImg) {
        const off = document.createElement('canvas');
        off.width = 160;
        off.height = 200;
        const octx = off.getContext('2d', { willReadFrequently: true })!;
        octx.imageSmoothingEnabled = false;
        octx.drawImage(topImg, 0, 0, 160, 200);

        const imgData = octx.getImageData(0, 0, 160, 200);
        const d = imgData.data;
        const [pr, pg, pb] = hexToRgb(top.palette.primary);

        // Close front V-neck / collar opening on upper back (`x: 68..92, y: 58..72`)
        for (let y = 58; y <= 72; y += 1) {
          for (let x = 68; x <= 92; x += 1) {
            const idx = (y * 160 + x) * 4;
            if (d[idx + 3]! < 128) {
              if (y === 58) {
                d[idx] = 24;
                d[idx + 1] = 24;
                d[idx + 2] = 27;
                d[idx + 3] = 255;
              } else {
                d[idx] = Math.max(0, pr - 12);
                d[idx + 1] = Math.max(0, pg - 12);
                d[idx + 2] = Math.max(0, pb - 12);
                d[idx + 3] = 255;
              }
            }
          }
        }

        // Clean front-only chest text/lapels/buttons (`x: 62..98, y: 66..112`) on non-floral tops
        const keepPattern = top.id === 'top_cozy_sakura' || top.id === 'top_odd_asymmetric';
        if (!keepPattern) {
          for (let y = 66; y <= 112; y += 1) {
            for (let x = 62; x <= 98; x += 1) {
              const idx = (y * 160 + x) * 4;
              if (d[idx + 3]! > 180) {
                const r = d[idx]!;
                const g = d[idx + 1]!;
                const b = d[idx + 2]!;
                const isOutline = r < 42 && g < 42 && b < 48;
                const dist = Math.hypot(r - pr, g - pg, b - pb);
                if (!isOutline && dist > 68) {
                  // Replace front chest logo/inner-shirt contrast with shaded back fabric
                  const shade = x < 78 ? 0.96 : 0.9;
                  d[idx] = Math.round(pr * shade);
                  d[idx + 1] = Math.round(pg * shade);
                  d[idx + 2] = Math.round(pb * shade);
                }
              }
            }
          }
        }

        octx.putImageData(imgData, 0, 0);
        ctx.drawImage(off, 0, 0);
      }

      // 4. Hair & Hat converted to Rear View (zero face/eyes/shades on back of head!)
      if (head && headImg) {
        const off = document.createElement('canvas');
        off.width = 160;
        off.height = 200;
        const octx = off.getContext('2d', { willReadFrequently: true })!;
        octx.imageSmoothingEnabled = false;
        octx.drawImage(headImg, 0, 0, 160, 200);

        const hd = octx.getImageData(0, 0, 160, 90);
        const d = hd.data;
        const bh = backHeadPatch.data;

        const isLongHair = head.id === 'head_daily_bob' || head.id === 'head_elegant_pearl';
        const [hr, hg, hb] =
          head.id === 'head_elegant_pearl' ? [30, 27, 75] : [74, 46, 31];

        for (let y = 0; y < 86; y += 1) {
          for (let x = 30; x < 130; x += 1) {
            const idx = (y * 160 + x) * 4;

            // Frog Beanie: turn front white/black googly frog pupils into green rear frog bumps
            if (head.id === 'head_cozy_frog' && y < 24 && d[idx + 3]! > 180) {
              const r = d[idx]!;
              const g = d[idx + 1]!;
              const b = d[idx + 2]!;
              const isOutline = r < 45 && g < 45 && b < 50 && !(x > 55 && x < 105 && y > 6 && y < 18);
              if (!isOutline && (r > 190 || (r < 50 && g < 50 && y >= 7 && y <= 17))) {
                d[idx] = 104;
                d[idx + 1] = 195;
                d[idx + 2] = 68;
              }
            }

            // Propeller Aviator Cap: convert front goggle lenses into rear dark elastic strap
            if (head.id === 'head_odd_propeller' && y >= 17 && y <= 33 && x >= 52 && x <= 108) {
              if (d[idx + 3]! > 180) {
                const isRim = y === 21 || y === 28;
                if (y >= 21 && y <= 28) {
                  d[idx] = isRim ? 24 : 55;
                  d[idx + 1] = isRim ? 24 : 65;
                  d[idx + 2] = isRim ? 27 : 81;
                } else {
                  d[idx] = 235;
                  d[idx + 1] = 158;
                  d[idx + 2] = 186;
                }
              }
            }

            // Mask front face / Deal-With-It shades cutout (`x: 54..106, y: 33..58`) with back hair!
            const inFaceCutout =
              x >= 55 &&
              x <= 105 &&
              y >= (head.id === 'head_meme_nonla' ? 35 : 31) &&
              y <= 57;

            if (inFaceCutout) {
              if (isLongHair) {
                // Solid curtain of bob/updo hair covering back of head & neck
                if (bh[idx + 3]! > 128 || d[idx + 3]! > 128) {
                  const isEdge = x === 55 || x === 105 || y === 57;
                  const stripe = x % 7 === 0 ? 0.88 : 1;
                  d[idx] = isEdge ? 24 : Math.round(hr * stripe);
                  d[idx + 1] = isEdge ? 24 : Math.round(hg * stripe);
                  d[idx + 2] = isEdge ? 27 : Math.round(hb * stripe);
                  d[idx + 3] = 255;
                }
              } else if (bh[idx + 3]! > 128) {
                // Restore authentic back-of-head hair & ears from `stylist_back_base`
                d[idx] = bh[idx]!;
                d[idx + 1] = bh[idx + 1]!;
                d[idx + 2] = bh[idx + 2]!;
                d[idx + 3] = bh[idx + 3]!;
              }
            }
          }
        }

        octx.putImageData(hd, 0, 0);
        ctx.drawImage(off, 0, 0);
      }

      // 5. Accessories from behind:
      // - Eyewear (`shades`, `glasses`, `visor`) sits on the front face -> hidden from rear!
      // - Fairy Wings (`acc_y2k_wings`) & Handheld Bags/Boba render on top/beside!
      if (
        accessory &&
        accImg &&
        !accessory.id.includes('shades') &&
        !accessory.id.includes('glasses') &&
        !accessory.id.includes('visor')
      ) {
        ctx.drawImage(accImg, 0, 0, 160, 200);
      }
    };

    void renderBack();
    return () => {
      cancelled = true;
    };
  }, [equipped, gender]);

  return (
    <canvas
      ref={canvasRef}
      width={160}
      height={200}
      className={`pixelated pointer-events-none select-none ${className}`}
    />
  );
};
