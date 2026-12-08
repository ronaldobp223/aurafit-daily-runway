import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { trimCollectionImage } from './collectionSprites';

type OptionalImgProps = {
  src: string;
  alt: string;
  className?: string;
  fallback: ReactNode;
};

const PRODUCT_PREVIEW_CACHE = new Map<string, HTMLCanvasElement>();

const isItemProductAsset = (src: string): boolean =>
  src.startsWith('/assets/items/') || src.includes('/assets/items/');

const trimTightItemCanvas = (image: HTMLImageElement, src: string): HTMLCanvasElement => {
  if (src.includes('/items/collection/')) {
    const id = src.split('/').pop()?.replace(/\.(?:webp|png)$/i, '') ?? '';
    return packSplitPairIfNeeded(trimCollectionImage(image, id), src);
  }

  const w = image.naturalWidth;
  const h = image.naturalHeight;
  const raw = document.createElement('canvas');
  raw.width = Math.max(1, w);
  raw.height = Math.max(1, h);
  const rctx = raw.getContext('2d', { willReadFrequently: true });
  if (!rctx || w <= 0 || h <= 0) return raw;

  rctx.imageSmoothingEnabled = false;
  rctx.drawImage(image, 0, 0);
  const d = rctx.getImageData(0, 0, w, h).data;
  let minX = w;
  let minY = h;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      if ((d[(y * w + x) * 4 + 3] ?? 0) > 32) {
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX < minX || maxY < minY) return raw;

  const tw = Math.max(1, maxX - minX + 1);
  const th = Math.max(1, maxY - minY + 1);
  const tight = document.createElement('canvas');
  tight.width = tw;
  tight.height = th;
  const tctx = tight.getContext('2d');
  if (tctx) {
    tctx.imageSmoothingEnabled = false;
    tctx.drawImage(raw, minX, minY, tw, th, 0, 0, tw, th);
  }
  return packSplitPairIfNeeded(tight, src);
};

/**
 * Classic full-body shoe pairs and shoe charms have a wide empty A-stance leg gap between left & right shoes.
 * Packing the pair neatly side-by-side makes shoe/charm previews just as bold and large as single garments!
 */
const packSplitPairIfNeeded = (tight: HTMLCanvasElement, src: string): HTMLCanvasElement => {
  if (!src.includes('/shoes/') && !src.includes('shiba_charms')) {
    return tight;
  }
  const w = tight.width;
  const h = tight.height;
  const ctx = tight.getContext('2d', { willReadFrequently: true });
  if (!ctx || w < 16 || h < 8) return tight;

  const d = ctx.getImageData(0, 0, w, h).data;
  const mid = Math.floor(w / 2);

  const measureHalf = (x0: number, x1: number) => {
    let minX = x1;
    let minY = h;
    let maxX = x0 - 1;
    let maxY = -1;
    for (let y = 0; y < h; y += 1) {
      for (let x = x0; x < x1; x += 1) {
        if ((d[(y * w + x) * 4 + 3] ?? 0) > 32) {
          if (x < minX) minX = x;
          if (y < minY) minY = y;
          if (x > maxX) maxX = x;
          if (y > maxY) maxY = y;
        }
      }
    }
    return maxX >= minX && maxY >= minY
      ? { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 }
      : null;
  };

  const left = measureHalf(0, mid);
  const right = measureHalf(mid, w);
  if (!left || !right) return tight;

  const currentGap = right.x - (left.x + left.w);
  const desiredGap = Math.max(4, Math.round(Math.max(left.w, right.w) * 0.16));
  if (currentGap <= desiredGap + 4) return tight;

  const packedW = left.w + desiredGap + right.w;
  const packedH = Math.max(left.h, right.h);
  const packed = document.createElement('canvas');
  packed.width = Math.max(1, packedW);
  packed.height = Math.max(1, packedH);
  const pctx = packed.getContext('2d');
  if (pctx) {
    pctx.imageSmoothingEnabled = false;
    pctx.drawImage(
      tight,
      left.x,
      left.y,
      left.w,
      left.h,
      0,
      packedH - left.h,
      left.w,
      left.h
    );
    pctx.drawImage(
      tight,
      right.x,
      right.y,
      right.w,
      right.h,
      left.w + desiredGap,
      packedH - right.h,
      right.w,
      right.h
    );
  }
  return packed;
};

/**
 * Renders an optional 2D PNG/WebP asset from /assets/... and auto-normalizes all 150
 * fashion item thumbnails (both classic full-canvas PNGs and collection WebPs) to a
 * uniform, large, centered product preview scale.
 */
export const OptionalImg = ({ src, alt, className, fallback }: OptionalImgProps) => {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (isItemProductAsset(src)) {
    return (
      <UniformItemPreviewImage
        src={src}
        alt={alt}
        {...(className ? { className } : {})}
        fallback={fallback}
      />
    );
  }

  if (failedSrc === src) {
    return <>{fallback}</>;
  }

  return (
    <img
      src={src}
      alt={alt}
      onError={() => setFailedSrc(src)}
      className={className}
    />
  );
};

const UniformItemPreviewImage = ({ src, alt, className, fallback }: OptionalImgProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    const CW = 160;
    const CH = 144;

    const render = (trimmed: HTMLCanvasElement) => {
      const canvas = canvasRef.current;
      if (!alive || !canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      canvas.width = CW;
      canvas.height = CH;
      ctx.clearRect(0, 0, CW, CH);
      ctx.imageSmoothingEnabled = false;
      const scale = Math.min(148 / Math.max(1, trimmed.width), 134 / Math.max(1, trimmed.height));
      const width = Math.max(1, Math.round(trimmed.width * scale));
      const height = Math.max(1, Math.round(trimmed.height * scale));
      ctx.drawImage(
        trimmed,
        Math.round((CW - width) / 2),
        Math.round((CH - height) / 2),
        width,
        height
      );
    };

    const cached = PRODUCT_PREVIEW_CACHE.get(src);
    if (cached) {
      render(cached);
      return () => {
        alive = false;
      };
    }

    const image = new Image();
    image.decoding = 'async';
    image.onload = () => {
      if (!alive) return;
      const trimmed = trimTightItemCanvas(image, src);
      PRODUCT_PREVIEW_CACHE.set(src, trimmed);
      render(trimmed);
    };
    image.onerror = () => {
      if (alive) setFailedSrc(src);
    };
    image.src = src;
    return () => {
      alive = false;
    };
  }, [src]);

  if (failedSrc === src) return <>{fallback}</>;
  return <canvas ref={canvasRef} role="img" aria-label={alt} className={className} />;
};
