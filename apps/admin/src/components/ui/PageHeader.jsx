'use client';

import React from 'react';
import DemoDataBadge from './DemoDataBadge';
import MoreMenu from './MoreMenu';

/**
 * Standard Admin Page Header (Design System v2)
 * Title: 28px semibold, Sentence case
 * Subtitle: 14px regular, plain language
 * Primary Action: at most one prominent button
 * Secondary Actions: grouped into MoreMenu
 */
export default function PageHeader({
  title,
  subtitle,
  isDemoData = false,
  primaryAction,
  actions,
  secondaryActions = [],
  children,
  className = '',
}) {
  return (
    <div className={`flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8 ${className}`}>
      <div className="space-y-1">
        <div className="flex items-center gap-3 flex-wrap">
          <h1 className="text-[28px] font-semibold text-on-surface tracking-tight leading-tight">
            {title}
          </h1>
          {isDemoData && <DemoDataBadge />}
        </div>
        {subtitle && (
          <p className="text-[14px] text-on-surface-variant leading-relaxed max-w-2xl">
            {subtitle}
          </p>
        )}
      </div>

      <div className="flex items-center gap-3 shrink-0">
        {actions}
        {children}

        {secondaryActions.length > 0 && (
          <MoreMenu items={secondaryActions} title="Page actions" />
        )}

        {primaryAction}
      </div>
    </div>
  );
}
