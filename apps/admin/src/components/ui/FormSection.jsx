'use client';

import React from 'react';

/**
 * Standard Admin Form Section (Design System v2)
 * Single-column grouped card with section title and explanatory notes.
 */
export default function FormSection({
  title,
  description,
  children,
  className = '',
}) {
  return (
    <section className={`bg-white rounded-xl border border-outline/20 p-6 shadow-xs space-y-6 ${className}`}>
      {(title || description) && (
        <div className="border-b border-outline/10 pb-4">
          {title && (
            <h2 className="text-[18px] font-semibold text-on-surface">
              {title}
            </h2>
          )}
          {description && (
            <p className="text-[13px] text-on-surface-variant mt-1 leading-relaxed">
              {description}
            </p>
          )}
        </div>
      )}

      <div className="space-y-5">
        {children}
      </div>
    </section>
  );
}
