'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  FileText,
  Search,
  CheckCircle2,
  Clock,
  Eye,
  Save,
  Send,
  Plus,
  Trash2,
  Smartphone,
  Edit3,
  HelpCircle,
  ExternalLink,
  Bold,
  Italic,
  List,
  Heading2,
  Globe,
  ShieldAlert,
} from 'lucide-react';
import { useAdmin } from '../../../store/adminContext';

/**
 * Screen: Content and Policy Pages CMS
 * Note: No reference screen in Stitch; built from existing admin patterns (/homepage-cms, /banners/new, /support).
 */
export default function ContentPagesPage() {
  const { contentPages, saveContentPage, publishContentPage } = useAdmin();

  const [selectedPageId, setSelectedPageId] = useState(contentPages[0]?.id || 'page-about');
  const [searchQuery, setSearchQuery] = useState('');
  const [showMobilePreview, setShowMobilePreview] = useState(false);

  const selectedPage = contentPages.find((p) => p.id === selectedPageId) || contentPages[0];

  // Editor State
  const [titleInput, setTitleInput] = useState(selectedPage?.title || '');
  const [slugInput, setSlugInput] = useState(selectedPage?.slug || '');
  const [contentInput, setContentInput] = useState(selectedPage?.content || '');
  const [faqsList, setFaqsList] = useState(selectedPage?.faqs || []);

  // Update editor state when selection changes
  const handleSelectPage = (page) => {
    setSelectedPageId(page.id);
    setTitleInput(page.title);
    setSlugInput(page.slug);
    setContentInput(page.content);
    setFaqsList(page.faqs || []);
  };

  const handleSaveDraft = () => {
    saveContentPage(selectedPage.id, {
      title: titleInput,
      slug: slugInput,
      content: contentInput,
      faqs: faqsList,
      status: 'Draft',
    });
  };

  const handlePublish = () => {
    saveContentPage(selectedPage.id, {
      title: titleInput,
      slug: slugInput,
      content: contentInput,
      faqs: faqsList,
    });
    publishContentPage(selectedPage.id);
  };

  // FAQ Editor helpers
  const handleAddFaq = () => {
    setFaqsList((prev) => [...prev, { q: 'New question title', a: 'Answer text...' }]);
  };

  const handleUpdateFaq = (index, field, value) => {
    setFaqsList((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item))
    );
  };

  const handleRemoveFaq = (index) => {
    setFaqsList((prev) => prev.filter((_, i) => i !== index));
  };

  // Textarea formatting helper
  const handleInsertFormat = (tag) => {
    if (tag === 'bold') {
      setContentInput((prev) => prev + '\n**Bold Text**\n');
    } else if (tag === 'italic') {
      setContentInput((prev) => prev + '\n*Italicized Note*\n');
    } else if (tag === 'heading') {
      setContentInput((prev) => prev + '\n\n### New Section Heading\n');
    } else if (tag === 'list') {
      setContentInput((prev) => prev + '\n- Item bullet point\n- Second point\n');
    }
  };

  const filteredPages = contentPages.filter(
    (p) =>
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.slug.toLowerCase().includes(searchQuery.toLowerCase())
  );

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
            <span className="text-on-surface">Storefront CMS</span>
            <span>/</span>
            <span className="text-primary font-semibold">Content & Policy Pages</span>
          </div>
          <h1 className="text-2xl font-bold text-on-surface tracking-tight">
            Content, Legal & Policy Pages CMS
          </h1>
          <p className="text-sm text-on-surface-variant mt-0.5">
            Manage legal disclosures, Indian Consumer Protection compliance policies, and customer FAQs.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowMobilePreview(!showMobilePreview)}
            className={`px-4 py-2 text-sm font-semibold rounded-lg border transition-colors flex items-center gap-2 ${
              showMobilePreview
                ? 'bg-primary text-white border-primary shadow-sm'
                : 'bg-surface-container-lowest text-on-surface border-outline-variant hover:bg-surface-container-low'
            }`}
          >
            <Smartphone className="w-4 h-4" />
            <span>{showMobilePreview ? 'Hide Preview' : 'Mobile View Preview'}</span>
          </button>
        </div>
      </div>

      {/* 2-Column Split: Left Page Directory, Right Editor Workbench */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Page Directory (4 Cols) */}
        <div className="lg:col-span-4 bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm overflow-hidden flex flex-col">
          <div className="p-4 border-b border-outline-variant">
            <h3 className="font-bold text-sm text-on-surface mb-2">Storefront Legal & Info Pages</h3>
            <div className="relative w-full">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-outline" />
              <input
                type="text"
                placeholder="Filter pages..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 bg-surface-container-low border border-outline-variant rounded-lg text-xs text-on-surface focus:outline-none focus:border-primary"
              />
            </div>
          </div>

          <div className="divide-y divide-outline-variant/60 overflow-y-auto max-h-[640px]">
            {filteredPages.map((page) => {
              const active = page.id === selectedPage.id;
              return (
                <button
                  key={page.id}
                  onClick={() => handleSelectPage(page)}
                  className={`w-full text-left p-4 transition-colors flex flex-col gap-1.5 ${
                    active
                      ? 'bg-primary/5 border-l-4 border-primary'
                      : 'hover:bg-surface-container-low border-l-4 border-transparent'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <h4
                      className={`text-sm font-bold truncate ${
                        active ? 'text-primary' : 'text-on-surface'
                      }`}
                    >
                      {page.title}
                    </h4>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                        page.status === 'Published'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}
                    >
                      {page.status}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-outline">
                    <span className="font-mono">/{page.slug}</span>
                    <span>{page.lastUpdated?.split('T')[0]}</span>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="p-4 bg-surface-container-low border-t border-outline-variant text-xs text-on-surface-variant flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-primary shrink-0" />
            <span>Compliant with IT Act 2000 & Consumer Protection (E-Commerce) Rules.</span>
          </div>
        </div>

        {/* Right Column: Editor Workbench (8 Cols) */}
        <div
          className={`${
            showMobilePreview ? 'lg:col-span-5' : 'lg:col-span-8'
          } bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm p-6 space-y-6`}
        >
          {/* Header Controls */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-outline-variant gap-3">
            <div>
              <span className="text-xs font-mono font-semibold text-primary uppercase tracking-wider block mb-1">
                Editing: {selectedPage.slug}
              </span>
              <h2 className="text-xl font-bold text-on-surface">{selectedPage.title}</h2>
              <p className="text-xs text-outline mt-0.5">
                Last updated by {selectedPage.updatedBy || 'Store Admin'} on{' '}
                {new Date(selectedPage.lastUpdated).toLocaleDateString('en-IN')}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleSaveDraft}
                className="px-3.5 py-2 text-xs font-semibold text-on-surface bg-surface-container-low hover:bg-surface-container-high rounded-lg border border-outline-variant transition-colors flex items-center gap-1.5"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Draft</span>
              </button>
              <button
                onClick={handlePublish}
                className="px-4 py-2 text-xs font-semibold text-white bg-primary hover:bg-primary-dark rounded-lg shadow-sm transition-colors flex items-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Publish Live</span>
              </button>
            </div>
          </div>

          {/* Form Fields: Title & URL Slug */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-on-surface uppercase tracking-wider mb-1">
                Page Document Title
              </label>
              <input
                type="text"
                value={titleInput}
                onChange={(e) => setTitleInput(e.target.value)}
                className="w-full p-2.5 bg-surface-container-low border border-outline-variant rounded-lg text-sm text-on-surface font-medium focus:outline-none focus:border-primary"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-on-surface uppercase tracking-wider mb-1">
                Storefront URL Slug
              </label>
              <div className="flex items-center bg-surface-container-low border border-outline-variant rounded-lg overflow-hidden">
                <span className="px-3 text-xs text-outline bg-surface-container-high py-2.5">
                  /pages/
                </span>
                <input
                  type="text"
                  value={slugInput}
                  onChange={(e) => setSlugInput(e.target.value)}
                  className="w-full p-2.5 bg-transparent text-sm text-on-surface font-mono focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Content Body Editor with Formatting Bar */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-on-surface uppercase tracking-wider">
                Page Body Content (Markdown Supported)
              </label>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => handleInsertFormat('heading')}
                  className="p-1.5 text-xs text-on-surface-variant hover:bg-surface-container-high rounded"
                  title="Insert Section Heading"
                >
                  <Heading2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleInsertFormat('bold')}
                  className="p-1.5 text-xs text-on-surface-variant hover:bg-surface-container-high rounded"
                  title="Insert Bold Text"
                >
                  <Bold className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleInsertFormat('italic')}
                  className="p-1.5 text-xs text-on-surface-variant hover:bg-surface-container-high rounded"
                  title="Insert Italic Text"
                >
                  <Italic className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleInsertFormat('list')}
                  className="p-1.5 text-xs text-on-surface-variant hover:bg-surface-container-high rounded"
                  title="Insert Bullet List"
                >
                  <List className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <textarea
              rows={12}
              value={contentInput}
              onChange={(e) => setContentInput(e.target.value)}
              className="w-full p-3.5 bg-surface-container-low border border-outline-variant rounded-xl text-sm text-on-surface font-mono leading-relaxed focus:outline-none focus:border-primary"
            />
          </div>

          {/* Specialized FAQ Editor if this is the FAQ page */}
          {selectedPage.id === 'page-faq' && (
            <div className="space-y-4 pt-4 border-t border-outline-variant">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-sm text-on-surface flex items-center gap-2">
                    <HelpCircle className="w-4 h-4 text-primary" />
                    <span>Structured FAQ Q&A Pairs ({faqsList.length})</span>
                  </h3>
                  <p className="text-xs text-outline">
                    Rendered as native accordion drawers on customer mobile and web storefronts.
                  </p>
                </div>
                <button
                  onClick={handleAddFaq}
                  className="px-3 py-1.5 text-xs font-semibold text-primary bg-primary/10 hover:bg-primary/20 rounded-lg transition-colors flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Question</span>
                </button>
              </div>

              <div className="space-y-3">
                {faqsList.map((faq, idx) => (
                  <div
                    key={idx}
                    className="p-4 bg-surface-container-low rounded-xl border border-outline-variant space-y-2 relative"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-outline">Q{idx + 1}.</span>
                      <input
                        type="text"
                        value={faq.q}
                        onChange={(e) => handleUpdateFaq(idx, 'q', e.target.value)}
                        placeholder="Customer question..."
                        className="w-full p-2 bg-surface-container-lowest border border-outline-variant rounded-lg text-xs font-semibold text-on-surface focus:outline-none focus:border-primary"
                      />
                      <button
                        onClick={() => handleRemoveFaq(idx)}
                        className="p-1.5 text-outline hover:text-rose-600 rounded-lg transition-colors"
                        title="Delete Question"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <textarea
                      rows={2}
                      value={faq.a}
                      onChange={(e) => handleUpdateFaq(idx, 'a', e.target.value)}
                      placeholder="Official store answer..."
                      className="w-full p-2 bg-surface-container-lowest border border-outline-variant rounded-lg text-xs text-on-surface focus:outline-none focus:border-primary"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Optional 3rd Column: Interactive Mobile Viewphone Simulator */}
        {showMobilePreview && (
          <div className="lg:col-span-3 bg-slate-900 p-4 rounded-3xl shadow-xl border-4 border-slate-700 flex flex-col items-center">
            <div className="w-20 h-4 bg-slate-800 rounded-full mb-3" />
            <div className="w-full bg-white rounded-2xl p-4 text-slate-900 min-h-[500px] max-h-[600px] overflow-y-auto space-y-3">
              <div className="flex items-center justify-between border-b pb-2 text-[11px] font-bold text-slate-500">
                <span>BharatEcommerce</span>
                <span>Policy View</span>
              </div>
              <h2 className="text-base font-bold text-slate-900">{titleInput || 'Page Title'}</h2>
              <div className="text-[11px] text-slate-700 leading-relaxed whitespace-pre-wrap">
                {contentInput}
              </div>

              {selectedPage.id === 'page-faq' && faqsList.length > 0 && (
                <div className="space-y-2 pt-2 border-t">
                  <h4 className="text-xs font-bold text-slate-900">Frequently Asked Questions</h4>
                  {faqsList.map((f, i) => (
                    <details key={i} className="text-[11px] bg-slate-50 p-2 rounded border">
                      <summary className="font-semibold text-slate-900 cursor-pointer">
                        {f.q}
                      </summary>
                      <p className="text-slate-600 mt-1 pl-2 border-l-2 border-primary">{f.a}</p>
                    </details>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
