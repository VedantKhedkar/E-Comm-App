'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  ChevronUp,
  ChevronDown,
  GripVertical,
  PlusCircle,
  RefreshCw,
  AlertCircle,
  Eye,
  Sliders,
  Sparkles,
} from 'lucide-react';
import { useAdmin } from '../../../store/adminContext';
import { homepageSectionService } from '../../../lib/api';
import {
  PageHeader,
  Button,
  StatusBadge,
  EmptyState,
} from '../../../components/ui';

export default function HomepageSectionManagerPage() {
  const { showToast } = useAdmin();
  const [sections, setSections] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  const fetchSections = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await homepageSectionService.getSections();
      setSections(data);
    } catch (err) {
      setError(err.message || 'Failed to load homepage sections');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSections();
  }, []);

  const toggleSection = async (id) => {
    const section = sections.find((s) => s.id === id);
    if (!section) return;
    const nextVis = !section.active;
    setIsSaving(true);
    try {
      await homepageSectionService.toggleSectionVisibility(id, nextVis);
      setSections((prev) =>
        prev.map((s) => (s.id === id ? { ...s, active: nextVis, isVisible: nextVis } : s))
      );
      showToast(`Section "${section.name}" visibility updated.`);
    } catch (err) {
      showToast(err.message || 'Failed to toggle section visibility', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleMoveSection = (index, direction) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= sections.length) return;
    setSections((prev) => {
      const next = [...prev];
      const [moved] = next.splice(index, 1);
      next.splice(targetIndex, 0, moved);
      return next.map((s, idx) => ({ ...s, num: idx + 1, position: idx + 1 }));
    });
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const orderedIds = sections.map((s) => s.id);
      await homepageSectionService.reorderSections(orderedIds);
      showToast('Homepage layout order saved and published.');
    } catch (err) {
      showToast(err.message || 'Failed to save layout order', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleReset = () => {
    fetchSections();
    showToast('Reordered layout reset from database.');
  };

  const publishedCount = sections.filter((s) => s.active).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <PageHeader
        title="Homepage sections"
        subtitle="Arrange the display sequence and visibility of homepage blocks on web and mobile storefronts."
        actions={
          <div className="flex items-center gap-3">
            <Button
              variant="secondary"
              size="md"
              onClick={handleReset}
            >
              Reset order
            </Button>
            <Button
              variant="primary"
              size="md"
              disabled={isSaving}
              loading={isSaving}
              onClick={handleSave}
            >
              Save &amp; Publish Layout
            </Button>
          </div>
        }
      />

      {/* Summary Info Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-3 text-[13px] text-slate-600">
          <span className="font-semibold text-slate-900">{sections.length} total sections</span>
          <span className="text-slate-300">•</span>
          <span className="text-emerald-700 font-medium">{publishedCount} visible</span>
          <span className="text-slate-300">•</span>
          <span className="text-slate-500">{sections.length - publishedCount} hidden</span>
        </div>
        <p className="text-[13px] text-slate-500">
          Use the arrow buttons to change display order on the customer storefront.
        </p>
      </div>

      {/* Sections List */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        {/* Table header */}
        <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-[13px] font-medium text-slate-500 uppercase tracking-wider select-none">
          <div className="flex items-center gap-4 flex-1">
            <span className="w-16 text-center">Order</span>
            <span>Section details</span>
          </div>
          <div className="flex items-center gap-8 shrink-0">
            <span className="w-28 text-center">Channels</span>
            <span className="w-24 text-center">Visibility</span>
          </div>
        </div>

        {/* Loading state */}
        {isLoading && (
          <div className="py-16 flex flex-col items-center justify-center text-slate-400">
            <RefreshCw className="w-8 h-8 animate-spin text-blue-600 mb-2" />
            <p className="text-sm font-medium text-slate-600">Loading homepage layout...</p>
          </div>
        )}

        {/* Error state */}
        {!isLoading && error && (
          <div className="p-6 text-center text-rose-600">
            <p className="text-sm mb-3">{error}</p>
            <Button variant="secondary" size="sm" onClick={fetchSections}>
              Retry loading
            </Button>
          </div>
        )}

        {/* Empty state */}
        {!isLoading && !error && sections.length === 0 && (
          <div className="p-12">
            <EmptyState
              icon={Sliders}
              title="No homepage sections"
              description="No homepage blocks configured in the database."
            />
          </div>
        )}

        {/* Section list rows */}
        {!isLoading && !error && (
          <div className="divide-y divide-slate-100">
            {sections.map((section, idx) => {
              const isFirst = idx === 0;
              const isLast = idx === sections.length - 1;

              return (
                <div
                  key={section.id}
                  className={`flex items-center justify-between p-4 min-h-[56px] transition-colors ${
                    section.active
                      ? 'hover:bg-slate-50/70'
                      : 'bg-slate-50/40 opacity-70 hover:opacity-100'
                  }`}
                >
                  {/* Left: Reorder controls + Position + Name */}
                  <div className="flex items-center gap-4 min-w-0 flex-1">
                    {/* Up / Down Controls */}
                    <div className="flex items-center gap-1 shrink-0">
                      <div className="flex flex-col">
                        <button
                          type="button"
                          disabled={isFirst}
                          onClick={() => handleMoveSection(idx, -1)}
                          className="p-1 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-100 disabled:opacity-20 transition-colors"
                          title="Move section up"
                          aria-label={`Move ${section.name} up`}
                        >
                          <ChevronUp className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          disabled={isLast}
                          onClick={() => handleMoveSection(idx, 1)}
                          className="p-1 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-100 disabled:opacity-20 transition-colors"
                          title="Move section down"
                          aria-label={`Move ${section.name} down`}
                        >
                          <ChevronDown className="w-4 h-4" />
                        </button>
                      </div>
                      <span className="p-1 text-slate-300">
                        <GripVertical className="w-4 h-4" />
                      </span>
                    </div>

                    {/* Number Badge */}
                    <div className="w-8 h-8 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-sm font-semibold text-slate-700 shrink-0">
                      {idx + 1}
                    </div>

                    {/* Section Information */}
                    <div className="flex flex-col min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`font-semibold text-sm truncate ${
                            section.active ? 'text-slate-900' : 'text-slate-500 line-through'
                          }`}
                        >
                          {section.name}
                        </span>
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-[13px] font-medium bg-blue-50 text-blue-700">
                          {section.type || 'Custom block'}
                        </span>
                      </div>
                      {section.description && (
                        <p className="text-[13px] text-slate-500 truncate mt-0.5">
                          {section.description}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Right: Channels + Active Toggle */}
                  <div className="flex items-center gap-8 shrink-0">
                    <span className="w-28 text-center text-[13px] text-slate-600">
                      {section.responsive || 'Web & Mobile'}
                    </span>

                    <div className="w-24 flex items-center justify-center gap-2">
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(section.active)}
                          onChange={() => toggleSection(section.id)}
                          className="sr-only peer"
                        />
                        <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-600"></div>
                      </label>
                      <span className="text-[13px] font-medium text-slate-600 min-w-[42px] text-left">
                        {section.active ? 'Visible' : 'Hidden'}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
