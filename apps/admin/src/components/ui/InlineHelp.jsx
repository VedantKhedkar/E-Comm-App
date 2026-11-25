'use client';

import React, { useState } from 'react';
import { HelpCircle } from 'lucide-react';

/**
 * Standard Admin Inline Help (Design System v2)
 * Accessible info tooltip for explaining regulatory terms (e.g. HSN, GST slabs)
 */
export default function InlineHelp({
  text,
  title = 'Information',
  className = '',
}) {
  const [isOpen, setIsOpen] = useState(false);

  if (!text) return null;

  return (
    <span className={`relative inline-flex items-center ml-1 align-middle ${className}`}>
      <button
        type="button"
        onMouseEnter={() => setIsOpen(true)}
        onMouseLeave={() => setIsOpen(false)}
        onFocus={() => setIsOpen(true)}
        onBlur={() => setIsOpen(false)}
        className="text-on-surface-variant/70 hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary rounded-full p-0.5 cursor-help"
        aria-label={title}
      >
        <HelpCircle className="w-3.5 h-3.5" />
      </button>

      {isOpen && (
        <span
          role="tooltip"
          className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 z-30 w-56 p-2.5 bg-slate-900 text-white text-[13px] leading-normal rounded-lg shadow-lg pointer-events-none transition-opacity"
        >
          {text}
          <span className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-slate-900" />
        </span>
      )}
    </span>
  );
}
