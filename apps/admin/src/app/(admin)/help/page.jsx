'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  HelpCircle,
  Search,
  BookOpen,
  Keyboard,
  Headphones,
  Phone,
  Mail,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
  FileText,
  Clock,
  Sparkles,
} from 'lucide-react';
import { useAdmin } from '../../../store/adminContext';
import { APP_CONFIG } from '../../../lib/config';

/**
 * Screen: Help and Documentation
 * Note: No reference screen in Stitch; built from existing admin patterns (/dashboard, /support).
 */
export default function HelpPage() {
  const { helpArticles, keyboardShortcuts, storeSettings } = useAdmin();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [openArticleId, setOpenArticleId] = useState(helpArticles[0]?.id || 'help-01');

  const categories = ['All', ...new Set(helpArticles.map((a) => a.category))];

  const filteredArticles = helpArticles.filter((item) => {
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.summary.toLowerCase().includes(q) ||
      item.content.toLowerCase().includes(q);
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Breadcrumb & Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-outline mb-1 font-medium">
            <Link href="/dashboard" className="hover:text-primary transition-colors">
              Console
            </Link>
            <span>/</span>
            <span className="text-on-surface">Store Owner Support</span>
            <span>/</span>
            <span className="text-primary font-semibold">Help & Documentation</span>
          </div>
          <h1 className="text-2xl font-bold text-on-surface tracking-tight">
            Store Owner Operational Documentation & Help Center
          </h1>
          <p className="text-sm text-on-surface-variant mt-0.5">
            Standard operating procedures, keyboard shortcuts, GST tax invoicing rules, and developer support contacts.
          </p>
        </div>
      </div>

      {/* Search Header Banner */}
      <div className="p-6 bg-gradient-to-r from-primary to-primary-dark rounded-2xl text-white shadow-md space-y-4">
        <div className="max-w-xl space-y-1">
          <span className="text-xs font-semibold uppercase tracking-wider text-white/80">
            {APP_CONFIG.brand.name} Knowledge Base
          </span>
          <h2 className="text-xl font-bold">How can we assist your store operations today?</h2>
          <p className="text-xs text-white/80">
            Search across order fulfillment guides, reverse courier workflows, and RBAC security policies.
          </p>
        </div>

        <div className="relative max-w-xl">
          <Search className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-outline" />
          <input
            type="text"
            placeholder="Search documentation (e.g., GST slabs, reverse pickup, COD limits)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-11 pr-4 py-3 bg-white text-slate-900 rounded-xl text-sm placeholder:text-slate-400 focus:outline-none shadow-sm font-medium"
          />
        </div>
      </div>

      {/* Category Filter Chips */}
      <div className="flex flex-wrap items-center gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              selectedCategory === cat
                ? 'bg-primary text-white shadow-sm'
                : 'bg-surface-container-lowest border border-outline-variant text-on-surface-variant hover:bg-surface-container-low'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* 2-Column Layout: Left Articles Accordion (8 Cols), Right Quick Help & Shortcuts (4 Cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Searchable Documentation Accordions (8 Cols) */}
        <div className="lg:col-span-8 space-y-4">
          <div className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm overflow-hidden divide-y divide-outline-variant">
            {filteredArticles.length === 0 ? (
              <div className="p-12 text-center text-on-surface-variant">
                <HelpCircle className="w-8 h-8 text-outline mx-auto mb-2" />
                <p className="font-semibold text-sm">No documentation articles match your query.</p>
                <p className="text-xs text-outline mt-0.5">Try searching with broader terms.</p>
              </div>
            ) : (
              filteredArticles.map((article) => {
                const isOpen = openArticleId === article.id;
                return (
                  <div key={article.id} className="transition-colors">
                    <button
                      onClick={() => setOpenArticleId(isOpen ? null : article.id)}
                      className="w-full text-left p-5 flex items-center justify-between gap-4 hover:bg-surface-container-low/50"
                    >
                      <div className="space-y-1 flex-1">
                        <span className="text-[10px] font-bold text-primary uppercase tracking-wider bg-primary/10 px-2 py-0.5 rounded">
                          {article.category}
                        </span>
                        <h3 className="font-bold text-base text-on-surface">{article.title}</h3>
                        <p className="text-xs text-on-surface-variant">{article.summary}</p>
                      </div>
                      <div className="p-1.5 text-outline">
                        {isOpen ? <ChevronDown className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
                      </div>
                    </button>

                    {isOpen && (
                      <div className="p-5 pt-0 text-sm text-on-surface-variant leading-relaxed border-t border-outline-variant/40 bg-surface-container-low/20">
                        <div className="prose prose-sm max-w-none pt-4 whitespace-pre-line font-normal text-on-surface">
                          {article.content}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Column: Shortcuts & Support Contacts (4 Cols) */}
        <div className="lg:col-span-4 space-y-6">
          {/* Keyboard Shortcuts Card */}
          <div className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm p-5 space-y-4">
            <h3 className="font-bold text-sm text-on-surface flex items-center gap-2">
              <Keyboard className="w-4 h-4 text-primary" />
              <span>Console Keyboard Shortcuts</span>
            </h3>

            <div className="space-y-2.5">
              {keyboardShortcuts.map((sc, i) => (
                <div key={i} className="flex items-center justify-between text-xs">
                  <span className="text-on-surface-variant">{sc.action}</span>
                  <kbd className="px-2 py-1 bg-surface-container-low border border-outline-variant rounded font-mono font-bold text-[11px] text-on-surface">
                    {sc.key}
                  </kbd>
                </div>
              ))}
            </div>
          </div>

          {/* Dedicated Support Card */}
          <div className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm p-5 space-y-4">
            <h3 className="font-bold text-sm text-on-surface flex items-center gap-2">
              <Headphones className="w-4 h-4 text-primary" />
              <span>Dedicated Merchant Support</span>
            </h3>

            <div className="space-y-3 text-xs">
              <div className="p-3 bg-surface-container-low rounded-xl border border-outline-variant flex items-center gap-3">
                <Phone className="w-4 h-4 text-primary shrink-0" />
                <div>
                  <span className="text-outline block">Merchant Helpline (Toll-Free):</span>
                  <strong className="text-sm text-on-surface">
                    {storeSettings.customerCareNumber || '1800-889-4500'}
                  </strong>
                </div>
              </div>

              <div className="p-3 bg-surface-container-low rounded-xl border border-outline-variant flex items-center gap-3">
                <Mail className="w-4 h-4 text-primary shrink-0" />
                <div>
                  <span className="text-outline block">Escalation Email:</span>
                  <strong className="text-xs text-on-surface">
                    {storeSettings.contactEmail || 'support@bharatecommerce.in'}
                  </strong>
                </div>
              </div>
            </div>

            <div className="p-3 bg-blue-50/60 rounded-xl border border-blue-200 text-xs text-blue-900 space-y-1">
              <div className="flex items-center gap-1.5 font-bold">
                <ShieldCheck className="w-4 h-4 text-blue-600" />
                <span>Priority Enterprise SLA</span>
              </div>
              <p className="text-[11px] text-blue-800">
                Guaranteed 15-minute response on critical payment gateway or dispatch outages.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
