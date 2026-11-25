'use client';

import React from 'react';
import { ArrowUpRight, ArrowDownRight, AlertCircle, RefreshCw } from 'lucide-react';

/**
 * Standard Admin StatCard (Design System v2)
 * One number (28px bold), sentence case title, 13px note.
 * Never renders fake numbers on error: displays "-" with Retry action.
 */
export default function StatCard({
  title,
  value,
  note,
  change,
  isPositive = true,
  icon: Icon,
  isLoading = false,
  error = null,
  onRetry,
  className = '',
}) {
  if (isLoading) {
    return (
      <div className={`bg-white p-6 rounded-xl border border-outline/20 shadow-xs animate-pulse ${className}`}>
        <div className="flex items-center justify-between">
          <div className="h-4 w-28 bg-surface-container rounded" />
          <div className="w-10 h-10 rounded-lg bg-surface-container shrink-0" />
        </div>
        <div className="mt-4 h-8 w-24 bg-surface-container rounded" />
        <div className="mt-3 h-3.5 w-36 bg-surface-container rounded" />
      </div>
    );
  }

  if (error) {
    return (
      <div className={`bg-white p-6 rounded-xl border border-red-200 shadow-xs ${className}`}>
        <div className="flex items-center justify-between">
          <span className="text-[14px] font-semibold text-on-surface">{title}</span>
          <AlertCircle className="w-5 h-5 text-red-500 shrink-0" />
        </div>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-[28px] font-bold text-on-surface tracking-tight font-sans">-</span>
        </div>
        <div className="mt-2 flex items-center justify-between gap-2 text-[13px] text-red-600">
          <span>Failed to load</span>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center gap-1 text-[13px] font-medium text-primary hover:underline cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retry</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-white p-6 rounded-xl border border-outline/20 shadow-xs hover:shadow-sm transition-shadow ${className}`}>
      <div className="flex items-center justify-between">
        <span className="text-[14px] font-semibold text-on-surface">
          {title}
        </span>
        {Icon && (
          <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>

      <div className="mt-3 flex items-baseline gap-2">
        <span className="text-[28px] font-bold text-on-surface tracking-tight font-sans">
          {value !== undefined && value !== null ? value : '-'}
        </span>
      </div>

      <div className="mt-2 flex items-center gap-2 text-[13px] flex-wrap">
        {change && (
          <span
            className={`inline-flex items-center gap-0.5 font-medium ${
              isPositive ? 'text-emerald-700' : 'text-rose-700'
            }`}
          >
            {isPositive ? (
              <ArrowUpRight className="w-3.5 h-3.5" />
            ) : (
              <ArrowDownRight className="w-3.5 h-3.5" />
            )}
            {change}
          </span>
        )}
        {note && <span className="text-on-surface-variant">{note}</span>}
      </div>
    </div>
  );
}
