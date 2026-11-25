'use client';

import React from 'react';
import { Loader2 } from 'lucide-react';

/**
 * Standard Admin Button (Design System v2)
 * Heights:
 * - default: 40px (standard action)
 * - small: 32px (row actions inside table cells only)
 * - large: 48px (login and main form submit only)
 */
export default function Button({
  children,
  variant = 'primary',
  size = 'default',
  isLoading = false,
  disabled = false,
  type = 'button',
  onClick,
  className = '',
  icon: Icon,
  iconPosition = 'left',
  ...props
}) {
  const sizeClasses = {
    small: 'h-8 px-3 text-[13px] font-medium rounded-md gap-1.5',
    default: 'h-10 px-4 text-[14px] font-medium rounded-lg gap-2',
    large: 'h-12 px-6 text-[15px] font-medium rounded-xl gap-2.5',
  }[size] || 'h-10 px-4 text-[14px] font-medium rounded-lg gap-2';

  const variantClasses = {
    primary:
      'bg-primary hover:bg-primary-container text-white shadow-xs focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2',
    secondary:
      'bg-white hover:bg-surface-container-low border border-outline/30 text-on-surface shadow-xs focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2',
    ghost:
      'bg-transparent hover:bg-surface-container text-on-surface-variant hover:text-on-surface focus-visible:ring-2 focus-visible:ring-primary',
    danger:
      'bg-white hover:bg-red-50 border border-red-300 text-red-600 focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2',
    'danger-solid':
      'bg-red-600 hover:bg-red-700 text-white shadow-xs focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2',
  }[variant] || 'bg-primary hover:bg-primary-container text-white';

  const isDisabled = disabled || isLoading;

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={isDisabled}
      className={`inline-flex items-center justify-center font-sans transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed select-none ${sizeClasses} ${variantClasses} ${className}`}
      {...props}
    >
      {isLoading ? (
        <Loader2 className="w-4 h-4 animate-spin shrink-0" />
      ) : Icon && iconPosition === 'left' ? (
        <Icon className={size === 'small' ? 'w-3.5 h-3.5 shrink-0' : 'w-4 h-4 shrink-0'} />
      ) : null}

      <span>{children}</span>

      {!isLoading && Icon && iconPosition === 'right' ? (
        <Icon className={size === 'small' ? 'w-3.5 h-3.5 shrink-0' : 'w-4 h-4 shrink-0'} />
      ) : null}
    </button>
  );
}
