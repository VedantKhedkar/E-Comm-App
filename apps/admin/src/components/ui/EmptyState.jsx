'use client';

import React from 'react';
import { PackageOpen } from 'lucide-react';
import Button from './Button';

/**
 * Standard Admin Empty State (Design System v2)
 * Clear, friendly empty message with actionable primary button.
 */
export default function EmptyState({
  icon: Icon = PackageOpen,
  title = 'No items found',
  description = 'There are no records matching your current view.',
  actionLabel,
  onAction,
  actionIcon,
  className = '',
}) {
  return (
    <div className={`flex flex-col items-center justify-center p-12 text-center bg-white rounded-xl border border-outline/20 ${className}`}>
      <div className="w-14 h-14 rounded-2xl bg-surface-container flex items-center justify-center mb-4 text-on-surface-variant/70">
        <Icon className="w-7 h-7" />
      </div>

      <h3 className="text-[16px] font-semibold text-on-surface mb-1">
        {title}
      </h3>

      <p className="text-[14px] text-on-surface-variant max-w-md mb-6 leading-relaxed">
        {description}
      </p>

      {actionLabel && onAction && (
        <Button onClick={onAction} icon={actionIcon} variant="primary">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
