'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft, Construction, Sparkles } from 'lucide-react';
import DemoDataBadge from './DemoDataBadge';
import Button from './Button';

export default function PlaceholderView({
  title,
  subtitle,
  category = 'Administrative Management',
  plannedPhase = 'Phase 06B',
  specDetails = [],
}) {
  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header Breadcrumb */}
      <div className="flex items-center gap-2 text-[13px] text-slate-500">
        <Link
          href="/dashboard"
          className="hover:text-blue-600 transition-colors flex items-center gap-1 font-medium"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Dashboard</span>
        </Link>
        <span>•</span>
        <span>{category}</span>
      </div>

      <div className="p-6 sm:p-8 rounded-2xl bg-white shadow-xs border border-slate-200 flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700 shrink-0">
              <Construction className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="font-semibold text-xl text-slate-900 tracking-tight">
                  {title}
                </h1>
                <DemoDataBadge />
              </div>
              <p className="text-sm text-slate-600 mt-1">
                {subtitle ||
                  `This module is cataloged in the roadmap and scheduled for implementation in ${plannedPhase}.`}
              </p>
            </div>
          </div>

          <Link href="/dashboard" className="shrink-0">
            <Button variant="secondary" size="md">
              Back to dashboard
            </Button>
          </Link>
        </div>

        {/* Feature Specification Checklist */}
        {specDetails && specDetails.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-blue-600" />
              Planned features for this module:
            </h3>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              {specDetails.map((spec, i) => (
                <li
                  key={i}
                  className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-2.5 text-[13px] text-slate-800 font-medium"
                >
                  <span className="w-2 h-2 rounded-full bg-blue-500 mt-1.5 shrink-0"></span>
                  <span>{spec}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-slate-500 text-[13px] flex items-center justify-between">
          <span>Module status: Roadmap preview</span>
          <span className="font-mono text-slate-700">Planned for {plannedPhase}</span>
        </div>
      </div>
    </div>
  );
}
