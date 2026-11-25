'use client';

import React from 'react';
import InlineHelp from './InlineHelp';

/**
 * Standard Admin Form Field (Design System v2)
 * Label above input (14px font-medium), required marker (*), help text (13px), inline error (13px).
 */
export default function FormField({
  label,
  name,
  required = false,
  helpText,
  helpTooltip,
  error,
  children,
  className = '',
}) {
  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && (
        <label
          htmlFor={name}
          className="block text-[14px] font-medium text-on-surface"
        >
          <span>{label}</span>
          {required && (
            <span className="text-red-500 ml-1 font-bold" aria-hidden="true">
              *
            </span>
          )}
          {helpTooltip && <InlineHelp text={helpTooltip} />}
        </label>
      )}

      {children}

      {error ? (
        <p className="text-[13px] text-red-600 font-medium leading-normal flex items-center gap-1 mt-1" role="alert">
          <span>{error}</span>
        </p>
      ) : helpText ? (
        <p className="text-[13px] text-on-surface-variant leading-normal mt-1">
          {helpText}
        </p>
      ) : null}
    </div>
  );
}
