import { useState } from 'react';
import type { ReactNode } from 'react';

type OptionalImgProps = {
  src: string;
  alt: string;
  className?: string;
  fallback: ReactNode;
};

/**
 * Renders an optional 2D PNG asset from /assets/... and falls back cleanly
 * to built-in 2D vector art if the custom PNG hasn't been added yet.
 */
export const OptionalImg = ({ src, alt, className, fallback }: OptionalImgProps) => {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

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
