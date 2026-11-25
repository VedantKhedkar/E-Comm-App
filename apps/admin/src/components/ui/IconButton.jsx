'use client';

import React from 'react';

/**
 * Standard Admin Icon Button (Design System v2)
 * Heights:
 * - default: 40px (h-10 w-10)
 * - small: 32px (h-8 w-8)
 * Accessible: Requires title & aria-label.
 */
export default function IconButton({
  icon: Icon,
  title,
  ariaLabel,
  size = 'default',
  variant = 'ghost',
  onClick,
  disabled = false,
  className = '',
  ...props
}) {
  const sizeClasses = {
    small: 'w-8 h-8 rounded-md p-1.5',
    default: 'w-10 h-10 rounded-lg p-2.5',
  }[size] || 'w-10 h-10 rounded-lg p-2.5';

  const iconSizes = {
    small: 'w-4 h-4',
    default: 'w-5 h-5',
  }[size] || 'w-5 h-5';

  const variantClasses = {
    ghost: 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors',
    secondary: 'bg-white hover:bg-surface-container border border-outline/30 text-on-surface shadow-xs',
    danger: 'text-red-600 hover:bg-red-50 hover:text-red-700 transition-colors',
  }[variant] || 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container';

  return (
    <button
      type="button"
      title={title}
      aria-label={ariaLabel || title}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center justify-center shrink-0 disabled:opacity-50 disabled:cursor-not-allowed focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none transition-colors ${sizeClasses} ${variantClasses} ${className}`}
      {...props}
    >
      {Icon && <Icon className={iconSizes} />}
    </button>
  );
}
