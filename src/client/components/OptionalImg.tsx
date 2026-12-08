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

/**
 * Renders an optional 2D PNG asset from /assets/... and falls back cleanly
 * to built-in 2D vector art if the custom PNG hasn't been added yet.
 */
export const OptionalImg = ({ src, alt, className, fallback }: OptionalImgProps) => {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (src.includes('/items/collection/')) {
    return <CollectionProductImage src={src} alt={alt} {...(className ? { className } : {})} fallback={fallback} />;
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

const CollectionProductImage = ({ src, alt, className, fallback }: OptionalImgProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let alive = true;
    const render = (trimmed: HTMLCanvasElement) => {
      const canvas = canvasRef.current;
      if (!alive || !canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      canvas.width = 160;
      canvas.height = 200;
      ctx.clearRect(0, 0, 160, 200);
      ctx.imageSmoothingEnabled = false;
      const scale = Math.min(152 / trimmed.width, 184 / trimmed.height);
      const width = Math.round(trimmed.width * scale);
      const height = Math.round(trimmed.height * scale);
      ctx.drawImage(trimmed, Math.round((160 - width) / 2), Math.round((200 - height) / 2), width, height);
    };
    const cached = PRODUCT_PREVIEW_CACHE.get(src);
    if (cached) {
      render(cached);
      return () => { alive = false; };
    }
    const image = new Image();
    image.onload = () => {
      if (!alive) return;
      const id = src.split('/').pop()?.replace(/\.webp$/, '') ?? '';
      const trimmed = trimCollectionImage(image, id);
      PRODUCT_PREVIEW_CACHE.set(src, trimmed);
      render(trimmed);
    };
    image.onerror = () => { if (alive) setFailed(true); };
    image.src = src;
    return () => { alive = false; };
  }, [src]);
  if (failed) return <>{fallback}</>;
  return <canvas ref={canvasRef} role="img" aria-label={alt} className={className} />;
};
