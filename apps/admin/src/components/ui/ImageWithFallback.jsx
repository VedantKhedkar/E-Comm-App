'use client';

import React, { useState } from 'react';
import { Package, ImageOff } from 'lucide-react';

/**
 * Standard Admin Image with Fallback (Design System v2)
 * Never renders broken image alt text or native browser error icons.
 */
export default function ImageWithFallback({
  src,
  alt = 'Image preview',
  className = 'w-10 h-10 rounded-lg object-cover',
  fallbackIcon: FallbackIcon = Package,
  containerClassName = '',
  width,
  height,
  ...props
}) {
  const [hasError, setHasError] = useState(false);

  // If no source or error occurred, render neutral placeholder
  if (!src || hasError) {
    return (
      <div
        className={`bg-surface-container-high border border-outline/20 text-on-surface-variant flex items-center justify-center shrink-0 ${className} ${containerClassName}`}
        style={{ width, height }}
        title={alt}
        role="img"
        aria-label={alt}
      >
        <FallbackIcon className="w-1/2 h-1/2 text-on-surface-variant/60" />
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      className={`shrink-0 ${className}`}
      width={width}
      height={height}
      onError={() => setHasError(true)}
      loading="lazy"
      {...props}
    />
  );
}
