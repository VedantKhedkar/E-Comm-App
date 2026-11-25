'use client';

import React, { useState } from 'react';
import { FlaskConical } from 'lucide-react';

/**
 * Standard Demo Data Badge (Design System v2)
 * Indicates that a screen displays sample data pending future backend integration.
 */
export default function DemoDataBadge({ className = '' }) {
  const [showTooltip, setShowTooltip] = useState(false);

  return (
    <span className={`relative inline-flex items-center ${className}`}>
      <span
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
        className="h-6 px-2.5 bg-amber-50 text-amber-800 border border-amber-200/90 text-[13px] font-medium rounded-full inline-flex items-center gap-1.5 cursor-help select-none"
      >
        <FlaskConical className="w-3.5 h-3.5 text-amber-600" />
        <span>Sample data</span>
      </span>

      {showTooltip && (
        <span
          role="tooltip"
          className="absolute top-full left-0 mt-1.5 z-30 w-64 p-2 bg-slate-900 text-white text-[13px] leading-normal rounded-lg shadow-lg pointer-events-none"
        >
          This page shows sample data. It will be connected to real data in a later phase.
        </span>
      )}
    </span>
  );
}
