'use client';

import React from 'react';

/**
 * Standard Admin Status Badge (Design System v2)
 * Unified size: h-6 px-2.5 text-[13px] font-medium rounded-full
 * Semantic palette: green, amber, red, slate, blue
 */
export default function StatusBadge({
  status,
  label,
  variant,
  className = '',
}) {
  // Infer variant from status if not explicitly passed
  let resolvedVariant = variant;
  const normalized = String(status || label || '').toLowerCase().trim();

  if (!resolvedVariant) {
    if (
      normalized.includes('active') ||
      normalized.includes('publish') ||
      normalized.includes('in_stock') ||
      normalized.includes('in stock') ||
      normalized.includes('delivered') ||
      normalized.includes('paid') ||
      normalized.includes('completed') ||
      normalized.includes('verified')
    ) {
      resolvedVariant = 'success';
    } else if (
      normalized.includes('low_stock') ||
      normalized.includes('low stock') ||
      normalized.includes('pending') ||
      normalized.includes('processing') ||
      normalized.includes('in_transit') ||
      normalized.includes('dispatched')
    ) {
      resolvedVariant = 'warning';
    } else if (
      normalized.includes('out_of_stock') ||
      normalized.includes('out of stock') ||
      normalized.includes('cancel') ||
      normalized.includes('fail') ||
      normalized.includes('reject') ||
      normalized.includes('locked') ||
      normalized.includes('delete')
    ) {
      resolvedVariant = 'danger';
    } else if (
      normalized.includes('draft') ||
      normalized.includes('inactive') ||
      normalized.includes('archived') ||
      normalized.includes('disabled')
    ) {
      resolvedVariant = 'neutral';
    } else {
      resolvedVariant = 'info';
    }
  }

  const colorStyles = {
    success: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
    warning: 'bg-amber-50 text-amber-700 border-amber-200/80',
    danger: 'bg-rose-50 text-rose-700 border-rose-200/80',
    neutral: 'bg-slate-100 text-slate-700 border-slate-200/80',
    info: 'bg-blue-50 text-blue-700 border-blue-200/80',
  }[resolvedVariant] || 'bg-slate-100 text-slate-700 border-slate-200/80';

  const dotColors = {
    success: 'bg-emerald-500',
    warning: 'bg-amber-500',
    danger: 'bg-rose-500',
    neutral: 'bg-slate-400',
    info: 'bg-blue-500',
  }[resolvedVariant] || 'bg-slate-400';

  // Capitalize sentence case label
  const displayLabel = label || status || 'Unknown';
  const formattedLabel =
    displayLabel.charAt(0).toUpperCase() + displayLabel.slice(1).replace(/_/g, ' ');

  return (
    <span
      className={`h-6 px-2.5 text-[13px] font-medium rounded-full border inline-flex items-center gap-1.5 shrink-0 select-none ${colorStyles} ${className}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotColors}`} />
      <span>{formattedLabel}</span>
    </span>
  );
}
