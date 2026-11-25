'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ChevronRight,
  Download,
  CheckCircle2,
  Star,
  Shield,
  Clock,
  Search,
  Filter,
  Check,
  X,
  MessageSquare,
  Pin,
  Camera,
  MapPin,
  AlertTriangle,
  Bot,
  Brain,
  ThumbsUp,
  ThumbsDown,
  Copy,
} from 'lucide-react';
import { useAdmin } from '../../../store/adminContext';

export default function CustomerReviewsModerationPage() {
  const { reviews, updateReviewStatus, showToast } = useAdmin();
  const [activeTab, setActiveTab] = useState('all');
  const [starFilter, setStarFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [replyOpenId, setReplyOpenId] = useState(null);
  const [replyText, setReplyText] = useState('');

  const filteredReviews = reviews.filter((r) => {
    if (activeTab === 'pending' && r.status !== 'Pending') return false;
    if (activeTab === 'published' && r.status !== 'Approved') return false;
    if (activeTab === 'flagged' && r.status !== 'Flagged') return false;
    if (activeTab === 'rejected' && r.status !== 'Rejected') return false;

    if (starFilter !== 'all') {
      if (r.rating !== parseInt(starFilter, 10)) return false;
    }

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const match =
        r.customerName?.toLowerCase().includes(q) ||
        r.productName?.toLowerCase().includes(q) ||
        r.reviewText?.toLowerCase().includes(q) ||
        r.orderId?.toLowerCase().includes(q);
      if (!match) return false;
    }

    return true;
  });

  const handleApprove = (id) => {
    updateReviewStatus(id, 'Approved');
  };

  const handleReject = (id) => {
    updateReviewStatus(id, 'Rejected', 'Policy violation / irrelevant review');
  };

  const handleReplySubmit = (id) => {
    if (!replyText.trim()) return;
    showToast(`Merchant reply sent for review ${id}: "${replyText}"`);
    setReplyOpenId(null);
    setReplyText('');
  };

  const handleBulkApprove5Star = () => {
    const fiveStarPending = reviews.filter((r) => r.rating === 5 && r.status === 'Pending');
    fiveStarPending.forEach((r) => updateReviewStatus(r.id, 'Approved'));
    showToast(`Bulk auto-approved ${fiveStarPending.length} 5-Star reviews!`);
  };

  return (
    <div className="flex flex-col w-full">
      <div className="px-space-xl py-space-xl flex flex-col gap-space-xl">
        {/* Breadcrumb & Top Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-space-md">
          <div className="flex flex-col gap-space-xs">
            <div className="flex items-center gap-space-xs text-outline font-label-sm text-label-sm">
              <Link href="/" className="hover:text-primary cursor-pointer transition-colors">
                Admin
              </Link>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="hover:text-primary cursor-pointer transition-colors">Customer Reviews</span>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="text-on-surface font-semibold">Moderation &amp; Sentiments</span>
            </div>
            <div className="flex items-baseline gap-space-md">
              <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight">
                Customer Reviews Moderation
              </h1>
              <span className="px-space-sm py-0.5 rounded-full bg-primary-fixed text-on-primary-fixed-variant font-label-sm text-label-sm font-semibold">
                Live Queue
              </span>
            </div>
            <p className="font-body-md text-body-md text-on-surface-variant max-w-3xl">
              Audit, verify, and moderate verified buyer ratings, customer media uploads, and sentiment trends across 648 store SKUs.
            </p>
          </div>
          {/* Action Buttons */}
          <div className="flex items-center gap-space-md shrink-0">
            <button
              type="button"
              onClick={() => showToast('Exporting Customer Reviews Log (CSV)...')}
              className="inline-flex items-center gap-space-xs px-space-md py-2.5 rounded-xl bg-surface-container-lowest text-on-surface font-title-md text-title-md shadow-sm hover:bg-surface-container transition-all"
            >
              <Download className="w-[18px] h-[18px] text-outline" />
              <span>Export Reviews Log (CSV)</span>
            </button>
            <button
              type="button"
              onClick={handleBulkApprove5Star}
              className="inline-flex items-center gap-space-xs px-space-md py-2.5 rounded-xl bg-primary text-on-primary font-title-md text-title-md shadow-sm hover:opacity-95 transition-opacity"
            >
              <CheckCircle2 className="w-[18px] h-[18px]" />
              <span>Bulk Auto-Approve 5-Star</span>
            </button>
          </div>
        </div>

        {/* Row 1: Top KPI & Sentiment Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-space-lg">
          {/* KPI 1: Store Average Rating */}
          <div className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col justify-between gap-space-md relative overflow-hidden">
            <div className="flex items-start justify-between">
              <div className="flex flex-col">
                <span className="font-label-md text-label-md text-outline uppercase tracking-wider">
                  Store Average Rating
                </span>
                <div className="flex items-baseline gap-space-xs mt-1">
                  <span className="font-display text-display text-on-surface leading-none">4.4</span>
                  <span className="font-title-md text-title-md text-outline">/ 5.0</span>
                </div>
              </div>
              <div className="flex items-center gap-0.5 px-space-sm py-1 rounded-lg bg-tertiary-container/15 text-tertiary">
                <Star className="w-4 h-4 fill-current" />
                <span className="font-label-sm text-label-sm font-bold">18,420 Ratings</span>
              </div>
            </div>
            {/* Rating Breakdown Bar Graphic */}
            <div className="flex flex-col gap-1.5 pt-space-xs">
              <div className="flex items-center gap-space-sm font-label-sm text-label-sm">
                <span className="w-4 text-outline font-medium">5★</span>
                <div className="flex-1 h-1.5 rounded-full bg-surface-container overflow-hidden">
                  <div className="h-full bg-tertiary rounded-full" style={{ width: '68%' }}></div>
                </div>
                <span className="w-8 text-right text-on-surface font-semibold">68%</span>
              </div>
              <div className="flex items-center gap-space-sm font-label-sm text-label-sm">
                <span className="w-4 text-outline font-medium">4★</span>
                <div className="flex-1 h-1.5 rounded-full bg-surface-container overflow-hidden">
                  <div className="h-full bg-tertiary-fixed-dim rounded-full" style={{ width: '19%' }}></div>
                </div>
                <span className="w-8 text-right text-on-surface font-semibold">19%</span>
              </div>
              <div className="flex items-center gap-space-sm font-label-sm text-label-sm">
                <span className="w-4 text-outline font-medium">3★</span>
                <div className="flex-1 h-1.5 rounded-full bg-surface-container overflow-hidden">
                  <div className="h-full bg-secondary-fixed-dim rounded-full" style={{ width: '6%' }}></div>
                </div>
                <span className="w-8 text-right text-on-surface font-semibold">6%</span>
              </div>
              <div className="flex items-center gap-space-sm font-label-sm text-label-sm">
                <span className="w-4 text-outline font-medium">2★</span>
                <div className="flex-1 h-1.5 rounded-full bg-surface-container overflow-hidden">
                  <div className="h-full bg-secondary-container rounded-full" style={{ width: '3%' }}></div>
                </div>
                <span className="w-8 text-right text-on-surface font-semibold">3%</span>
              </div>
              <div className="flex items-center gap-space-sm font-label-sm text-label-sm">
                <span className="w-4 text-outline font-medium">1★</span>
                <div className="flex-1 h-1.5 rounded-full bg-surface-container overflow-hidden">
                  <div className="h-full bg-error rounded-full" style={{ width: '4%' }}></div>
                </div>
                <span className="w-8 text-right text-on-surface font-semibold">4%</span>
              </div>
            </div>
          </div>

          {/* KPI 2: Moderation Queue */}
          <div className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col justify-between relative overflow-hidden">
            <div className="flex items-start justify-between">
              <div className="flex flex-col">
                <span className="font-label-md text-label-md text-outline uppercase tracking-wider">
                  Moderation Queue
                </span>
                <div className="flex items-baseline gap-space-xs mt-1">
                  <span className="font-display text-display text-primary leading-none">
                    {reviews.filter((r) => r.status === 'Pending').length}
                  </span>
                  <span className="font-title-md text-title-md text-on-surface">Pending</span>
                </div>
              </div>
              <div className="p-2 rounded-xl bg-primary-fixed/50 text-primary">
                <Clock className="w-5 h-5" />
              </div>
            </div>
            <div className="pt-space-md flex flex-col gap-space-xs">
              <div className="flex items-center justify-between text-body-md font-body-md">
                <span className="text-on-surface-variant flex items-center gap-1">
                  <Camera className="w-4 h-4 text-primary" />
                  14 With Photos / Videos
                </span>
                <span className="font-semibold text-on-surface">58%</span>
              </div>
              <div className="flex items-center justify-between text-body-md font-body-md">
                <span className="text-on-surface-variant flex items-center gap-1">
                  <Clock className="w-4 h-4 text-tertiary" />
                  Audit SLA Target
                </span>
                <span className="font-semibold text-tertiary">&lt; 6.0 hrs</span>
              </div>
              <div className="w-full bg-surface-container h-1.5 rounded-full mt-1 overflow-hidden">
                <div className="bg-primary h-full rounded-full" style={{ width: '42%' }}></div>
              </div>
            </div>
          </div>

          {/* KPI 3: Flagged & Suspicious */}
          <div className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col justify-between relative overflow-hidden">
            <div className="flex items-start justify-between">
              <div className="flex flex-col">
                <span className="font-label-md text-label-md text-outline uppercase tracking-wider">
                  Automated Safety Net
                </span>
                <div className="flex items-baseline gap-space-xs mt-1">
                  <span className="font-display text-display text-error leading-none">3</span>
                  <span className="font-title-md text-title-md text-on-surface">Flagged</span>
                </div>
              </div>
              <div className="p-2 rounded-xl bg-error-container text-on-error-container">
                <Shield className="w-5 h-5" />
              </div>
            </div>
            <div className="pt-space-md flex flex-col gap-space-xs">
              <div className="p-space-sm rounded-lg bg-surface-container-low flex flex-col gap-0.5">
                <div className="flex items-center justify-between text-label-sm font-label-sm">
                  <span className="text-on-surface-variant">Competitor Spam Keyword</span>
                  <span className="text-error font-bold">2 items</span>
                </div>
                <div className="flex items-center justify-between text-label-sm font-label-sm">
                  <span className="text-on-surface-variant">Profanity Threshold</span>
                  <span className="text-error font-bold">1 item</span>
                </div>
              </div>
              <span className="text-outline font-label-sm text-label-sm flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-tertiary" />
                AI filter accuracy 99.1%
              </span>
            </div>
          </div>

          {/* KPI 4: Merchant Response Rate */}
          <div className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col justify-between relative overflow-hidden">
            <div className="flex items-start justify-between">
              <div className="flex flex-col">
                <span className="font-label-md text-label-md text-outline uppercase tracking-wider">
                  Merchant Replies (≤ 3★)
                </span>
                <div className="flex items-baseline gap-space-xs mt-1">
                  <span className="font-display text-display text-tertiary leading-none">94.2%</span>
                </div>
              </div>
              <div className="p-2 rounded-xl bg-tertiary-container/15 text-tertiary">
                <MessageSquare className="w-5 h-5" />
              </div>
            </div>
            <div className="pt-space-md flex flex-col gap-space-xs">
              <div className="flex items-center justify-between font-body-md text-body-md">
                <span className="text-on-surface-variant">Avg. Response Time</span>
                <span className="font-semibold text-on-surface">3.4 hrs</span>
              </div>
              <div className="flex items-center justify-between font-body-md text-body-md">
                <span className="text-on-surface-variant">Grievances Closed Today</span>
                <span className="font-semibold text-tertiary">19 / 21</span>
              </div>
              <div className="w-full bg-surface-container h-1.5 rounded-full mt-1 overflow-hidden">
                <div className="bg-tertiary h-full rounded-full" style={{ width: '94%' }}></div>
              </div>
            </div>
          </div>
        </div>

        {/* Filter Bar & Search Workspace */}
        <div className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm flex flex-col gap-space-md">
          {/* Tabs */}
          <div className="flex items-center gap-space-xs overflow-x-auto pb-1 no-scrollbar">
            <button
              type="button"
              onClick={() => setActiveTab('all')}
              className={`px-space-md py-2 rounded-lg font-body-md text-body-md whitespace-nowrap transition-colors ${
                activeTab === 'all'
                  ? 'bg-primary-container text-on-primary font-body-md-bold shadow-sm'
                  : 'text-on-surface-variant hover:bg-surface-container-high'
              }`}
            >
              All Reviews ({reviews.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('pending')}
              className={`px-space-md py-2 rounded-lg font-body-md text-body-md whitespace-nowrap flex items-center gap-space-xs transition-colors ${
                activeTab === 'pending'
                  ? 'bg-primary-container text-on-primary font-body-md-bold shadow-sm'
                  : 'text-on-surface-variant hover:bg-surface-container-high'
              }`}
            >
              <span>Pending Moderation</span>
              <span className="px-1.5 py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed-variant font-label-sm text-label-sm font-bold">
                {reviews.filter((r) => r.status === 'Pending').length}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('published')}
              className={`px-space-md py-2 rounded-lg font-body-md text-body-md whitespace-nowrap transition-colors ${
                activeTab === 'published'
                  ? 'bg-primary-container text-on-primary font-body-md-bold shadow-sm'
                  : 'text-on-surface-variant hover:bg-surface-container-high'
              }`}
            >
              Published ({reviews.filter((r) => r.status === 'Approved').length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('flagged')}
              className={`px-space-md py-2 rounded-lg font-body-md text-body-md whitespace-nowrap flex items-center gap-space-xs transition-colors ${
                activeTab === 'flagged'
                  ? 'bg-primary-container text-on-primary font-body-md-bold shadow-sm'
                  : 'text-on-surface-variant hover:bg-surface-container-high'
              }`}
            >
              <span>Flagged / Spam</span>
              <span className="px-1.5 py-0.5 rounded-full bg-error-container text-on-error-container font-label-sm text-label-sm font-bold">
                {reviews.filter((r) => r.status === 'Flagged').length}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('rejected')}
              className={`px-space-md py-2 rounded-lg font-body-md text-body-md whitespace-nowrap transition-colors ${
                activeTab === 'rejected'
                  ? 'bg-primary-container text-on-primary font-body-md-bold shadow-sm'
                  : 'text-on-surface-variant hover:bg-surface-container-high'
              }`}
            >
              Rejected ({reviews.filter((r) => r.status === 'Rejected').length})
            </button>
          </div>

          {/* Filters & Search Controls */}
          <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-space-md pt-space-xs">
            <div className="relative flex-1 max-w-xl">
              <Search className="w-[18px] h-[18px] text-outline absolute left-space-md top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by customer name, phone, order ID (#BM-...), or SKU title..."
                className="w-full h-11 pl-10 pr-space-md rounded-xl bg-surface-container-low text-on-surface placeholder:text-outline font-body-md text-body-md border-0 focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
            <div className="flex flex-wrap items-center gap-space-sm">
              <select
                value={starFilter}
                onChange={(e) => setStarFilter(e.target.value)}
                className="h-11 px-space-md rounded-xl bg-surface-container-low text-on-surface font-body-md text-body-md border-0 focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer"
              >
                <option value="all">All Star Ratings</option>
                <option value="5">5 Stars ★★★★★</option>
                <option value="4">4 Stars ★★★★☆</option>
                <option value="3">3 Stars ★★★☆☆</option>
                <option value="2">2 Stars ★★☆☆☆</option>
                <option value="1">1 Star ★☆☆☆☆</option>
              </select>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setStarFilter('all');
                  setActiveTab('all');
                }}
                className="h-11 px-space-md rounded-xl bg-surface-container-low flex items-center gap-1 text-outline hover:text-on-surface hover:bg-surface-container transition-colors"
                title="Clear Filters"
              >
                <Filter className="w-4 h-4" />
                <span className="font-label-md text-label-md">Reset</span>
              </button>
            </div>
          </div>
        </div>

        {/* Main Workspace Columns: Left (8 cols) and Right (4 cols) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-xl items-start">
          {/* Left Column: Review Feed / Cards (8 of 12 cols) */}
          <div className="lg:col-span-8 flex flex-col gap-space-lg">
            {filteredReviews.length === 0 ? (
              <div className="p-space-2xl bg-surface-container-lowest rounded-xl shadow-sm text-center text-outline">
                No customer reviews match the selected filter criteria.
              </div>
            ) : (
              filteredReviews.map((review) => {
                const isPending = review.status === 'Pending';
                const isLowRating = review.rating <= 2;
                return (
                  <div
                    key={review.id}
                    className="bg-surface-container-lowest rounded-xl shadow-sm p-space-xl flex flex-col gap-space-md relative overflow-hidden transition-all hover:shadow-md"
                  >
                    {/* Status Ribbon */}
                    <div className="absolute top-0 right-0">
                      {isPending ? (
                        <span className="inline-flex items-center gap-1 px-space-md py-1 rounded-bl-xl bg-secondary-fixed text-on-secondary-fixed-variant font-label-sm text-label-sm font-bold">
                          <Clock className="w-3.5 h-3.5" />
                          Pending Audit • SLA: 4.2h left
                        </span>
                      ) : isLowRating ? (
                        <span className="inline-flex items-center gap-1 px-space-md py-1 rounded-bl-xl bg-error-container text-on-error-container font-label-sm text-label-sm font-bold">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          Low Rating Grievance (≤ 2★)
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-space-md py-1 rounded-bl-xl bg-tertiary-container/15 text-tertiary font-label-sm text-label-sm font-bold">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {review.status}
                        </span>
                      )}
                    </div>

                    {/* Header & User Meta */}
                    <div className="flex items-start gap-space-md pr-32">
                      <div className="w-11 h-11 rounded-full bg-primary-fixed flex items-center justify-center text-on-primary-fixed-variant font-headline-sm text-headline-sm shrink-0 font-bold">
                        {review.customerName
                          ?.split(' ')
                          .map((n) => n[0])
                          .join('')
                          .slice(0, 2)
                          .toUpperCase() || 'CU'}
                      </div>
                      <div className="flex flex-col min-w-0">
                        <div className="flex items-center gap-space-xs flex-wrap">
                          <span className="font-title-md text-title-md text-on-surface font-bold">
                            {review.customerName}
                          </span>
                          {review.verifiedPurchase && (
                            <span className="inline-flex items-center gap-0.5 px-space-xs py-0.5 rounded bg-tertiary-container/10 text-tertiary font-label-sm text-label-sm font-medium">
                              <CheckCircle2 className="w-3 h-3" />
                              Verified Buyer
                            </span>
                          )}
                          <span className="inline-flex items-center gap-0.5 px-space-xs py-0.5 rounded bg-secondary-container/20 text-secondary font-label-sm text-label-sm font-medium">
                            Gold Tier
                          </span>
                        </div>
                        <div className="flex items-center gap-space-sm text-outline font-label-sm text-label-sm mt-0.5 flex-wrap">
                          <span>Order #{review.orderId || 'BM-98240'}</span>
                          <span>•</span>
                          <span>{review.createdAt || '24 Oct 2024, 02:15 PM IST'}</span>
                          <span>•</span>
                          <span className="flex items-center gap-0.5">
                            <MapPin className="w-3 h-3" />
                            {review.location || 'Bengaluru, 560034'}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Product Association Banner */}
                    <div className="p-space-sm rounded-xl bg-surface-container-low flex items-center gap-space-md">
                      <img
                        src={review.productImage || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=200'}
                        alt={review.productName}
                        className="w-12 h-12 rounded-lg object-cover shrink-0"
                      />
                      <div className="flex flex-col min-w-0 flex-1">
                        <span className="font-label-sm text-label-sm text-outline">
                          SKU: {review.sku || 'BOAT-AIRD-141-BLK'}
                        </span>
                        <span className="font-title-md text-title-md text-primary truncate font-semibold">
                          {review.productName}
                        </span>
                        <span className="font-label-sm text-label-sm text-on-surface-variant">
                          Electronics &amp; Audio • Price: ₹{review.price || '1,299'}
                        </span>
                      </div>
                      <div className="hidden sm:flex items-center gap-space-xs text-outline font-label-sm text-label-sm shrink-0">
                        <span>Stock: 412 units</span>
                      </div>
                    </div>

                    {/* Review Content */}
                    <div className="flex flex-col gap-space-xs">
                      <div className="flex items-center gap-space-sm">
                        <div className="flex items-center text-[#fd9e00]">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <Star
                              key={s}
                              className={`w-[18px] h-[18px] ${
                                s <= review.rating ? 'fill-current' : 'text-gray-300'
                              }`}
                            />
                          ))}
                        </div>
                        <h2 className="font-title-md text-title-md text-on-surface font-bold">
                          {review.headline || 'Phenomenal bass and genuine product! Arrived in Bangalore in 24 hours.'}
                        </h2>
                      </div>
                      <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
                        {review.reviewText}
                      </p>
                    </div>

                    {/* Customer Uploaded Media (if any) */}
                    {review.images && review.images.length > 0 && (
                      <div className="flex flex-col gap-space-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold flex items-center gap-1">
                            <Camera className="w-3.5 h-3.5 text-tertiary" />
                            Customer Uploaded Media ({review.images.length} Photos Verified Safe)
                          </span>
                          <span className="font-label-sm text-label-sm text-outline">
                            EXIF Geo: Bengaluru, KA • No duplicate hashes
                          </span>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-space-md">
                          {review.images.map((img, i) => (
                            <div
                              key={i}
                              className="relative group rounded-xl overflow-hidden cursor-pointer aspect-square bg-surface-container"
                            >
                              <img
                                src={img}
                                alt={`Customer upload ${i + 1}`}
                                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Action Toolbars */}
                    <div className="pt-space-md mt-space-xs flex flex-wrap items-center justify-between gap-space-md bg-surface-container-low/50 p-space-md rounded-xl">
                      <div className="flex items-center gap-space-sm flex-wrap">
                        {review.status !== 'Approved' && (
                          <button
                            type="button"
                            onClick={() => handleApprove(review.id)}
                            className="inline-flex items-center gap-space-xs px-space-md py-2 rounded-lg bg-primary text-on-primary font-body-md-bold text-body-md shadow-sm hover:opacity-95 transition-opacity"
                          >
                            <Check className="w-[18px] h-[18px]" />
                            <span>Approve &amp; Publish</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => showToast(`Review ${review.id} pinned as Featured Store Testimonial!`)}
                          className="inline-flex items-center gap-space-xs px-space-md py-2 rounded-lg bg-surface-container-lowest text-on-surface hover:bg-surface-container font-body-md text-body-md transition-colors shadow-sm"
                        >
                          <Pin className="w-[18px] h-[18px] text-secondary" />
                          <span>Pin as Featured</span>
                        </button>
                        {review.status !== 'Rejected' && (
                          <button
                            type="button"
                            onClick={() => handleReject(review.id)}
                            className="inline-flex items-center gap-space-xs px-space-md py-2 rounded-lg bg-surface-container-lowest text-error hover:bg-error-container hover:text-on-error-container font-body-md text-body-md transition-colors shadow-sm"
                          >
                            <X className="w-[18px] h-[18px]" />
                            <span>Reject</span>
                          </button>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => setReplyOpenId(replyOpenId === review.id ? null : review.id)}
                        className="inline-flex items-center gap-space-xs px-space-md py-2 rounded-lg bg-surface-container text-on-surface hover:bg-surface-container-high font-body-md text-body-md transition-colors"
                      >
                        <MessageSquare className="w-[18px] h-[18px] text-outline" />
                        <span>Reply to Review</span>
                      </button>
                    </div>

                    {/* Inline Reply Box */}
                    {replyOpenId === review.id && (
                      <div className="p-space-md bg-surface-container-low rounded-xl flex flex-col gap-space-sm">
                        <textarea
                          rows={3}
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          placeholder="Write official merchant response from BharatMart Support..."
                          className="w-full p-space-md rounded-lg bg-surface-container-lowest text-on-surface text-body-md border-0 focus:outline-none focus:ring-1 focus:ring-primary"
                        />
                        <div className="flex justify-end gap-space-sm">
                          <button
                            type="button"
                            onClick={() => setReplyOpenId(null)}
                            className="px-space-md py-1.5 rounded-lg text-outline hover:text-on-surface text-label-md"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() => handleReplySubmit(review.id)}
                            className="px-space-md py-1.5 rounded-lg bg-primary text-on-primary font-body-md-bold text-label-md shadow-sm"
                          >
                            Send Public Reply
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}

            {/* Pagination Bar */}
            <div className="flex items-center justify-between p-space-md rounded-xl bg-surface-container-lowest shadow-sm">
              <span className="font-body-md text-body-md text-outline">
                Showing <span className="font-semibold text-on-surface">1 - {filteredReviews.length}</span> of{' '}
                <span className="font-semibold text-on-surface">{reviews.length}</span> reviews
              </span>
              <div className="flex items-center gap-space-xs">
                <button
                  type="button"
                  className="px-space-md py-1.5 rounded-lg bg-surface-container-low text-on-surface-variant hover:bg-surface-container transition-colors font-label-md text-label-md disabled:opacity-50"
                  disabled
                >
                  Previous
                </button>
                <button
                  type="button"
                  className="px-space-md py-1.5 rounded-lg bg-primary text-on-primary font-label-md text-label-md shadow-sm"
                >
                  1
                </button>
                <button
                  type="button"
                  className="px-space-md py-1.5 rounded-lg bg-surface-container-low text-on-surface hover:bg-surface-container transition-colors font-label-md text-label-md"
                >
                  2
                </button>
                <button
                  type="button"
                  className="px-space-md py-1.5 rounded-lg bg-surface-container-low text-on-surface hover:bg-surface-container transition-colors font-label-md text-label-md"
                >
                  Next
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Moderation Rules & AI Sentiment Inspector (4 of 12 cols) */}
          <div className="lg:col-span-4 flex flex-col gap-space-lg">
            {/* Widget 1: Auto-Moderation Policy Engine */}
            <div className="bg-surface-container-lowest rounded-xl shadow-sm p-space-xl flex flex-col gap-space-md">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-space-xs">
                  <Bot className="w-5 h-5 text-primary" />
                  <h2 className="font-title-md text-title-md text-on-surface font-bold">Auto-Moderation Engine</h2>
                </div>
                <span className="px-space-xs py-0.5 rounded bg-tertiary-container/15 text-tertiary font-label-sm text-label-sm font-semibold">
                  Active v2.1
                </span>
              </div>
              <p className="font-body-md text-body-md text-on-surface-variant">
                Automated heuristic filters applied prior to human hub agent verification.
              </p>
              <div className="flex flex-col gap-space-md pt-space-xs">
                {/* Rule 1 */}
                <div className="flex items-start justify-between gap-space-md p-space-sm rounded-xl bg-surface-container-low">
                  <div className="flex flex-col">
                    <span className="font-title-md text-title-md text-on-surface text-[14px]">
                      Auto-publish high ratings
                    </span>
                    <span className="font-label-sm text-label-sm text-outline">
                      Verified buyers with ≥ 4★ and 0 profanity hits
                    </span>
                  </div>
                  <div className="w-10 h-6 bg-primary rounded-full relative cursor-pointer p-0.5 shrink-0 flex items-center justify-end">
                    <div className="w-5 h-5 bg-on-primary rounded-full shadow-sm"></div>
                  </div>
                </div>
                {/* Rule 2 */}
                <div className="flex items-start justify-between gap-space-md p-space-sm rounded-xl bg-surface-container-low">
                  <div className="flex flex-col">
                    <span className="font-title-md text-title-md text-on-surface text-[14px]">
                      Hold customer media
                    </span>
                    <span className="font-label-sm text-label-sm text-outline">
                      Hold reviews with photos for human policy compliance
                    </span>
                  </div>
                  <div className="w-10 h-6 bg-primary rounded-full relative cursor-pointer p-0.5 shrink-0 flex items-center justify-end">
                    <div className="w-5 h-5 bg-on-primary rounded-full shadow-sm"></div>
                  </div>
                </div>
                {/* Rule 3 */}
                <div className="flex items-start justify-between gap-space-md p-space-sm rounded-xl bg-surface-container-low">
                  <div className="flex flex-col">
                    <span className="font-title-md text-title-md text-on-surface text-[14px]">
                      Low rating SLA alert
                    </span>
                    <span className="font-label-sm text-label-sm text-outline">
                      Trigger instant ticket for any reviews ≤ 2★
                    </span>
                  </div>
                  <div className="w-10 h-6 bg-primary rounded-full relative cursor-pointer p-0.5 shrink-0 flex items-center justify-end">
                    <div className="w-5 h-5 bg-on-primary rounded-full shadow-sm"></div>
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => showToast('Heuristic parameter policy drawer opened.')}
                className="w-full py-2 rounded-xl bg-surface-container text-on-surface font-label-md text-label-md hover:bg-surface-container-high transition-colors"
              >
                Configure Heuristic Parameters
              </button>
            </div>

            {/* Widget 2: Sentiment Trends */}
            <div className="bg-surface-container-lowest rounded-xl shadow-sm p-space-xl flex flex-col gap-space-md">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-space-xs">
                  <Brain className="w-5 h-5 text-tertiary" />
                  <h2 className="font-title-md text-title-md text-on-surface font-bold">Sentiment Trends</h2>
                </div>
                <span className="font-label-sm text-label-sm text-outline">Last 30 Days</span>
              </div>
              {/* Sentiment Polar Bar */}
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between font-label-sm text-label-sm">
                  <span className="text-tertiary font-bold">Positive (88%)</span>
                  <span className="text-secondary font-bold">Neutral (7%)</span>
                  <span className="text-error font-bold">Critical (5%)</span>
                </div>
                <div className="h-2 w-full rounded-full bg-surface-container flex overflow-hidden">
                  <div className="bg-tertiary h-full" style={{ width: '88%' }}></div>
                  <div className="bg-secondary-fixed-dim h-full" style={{ width: '7%' }}></div>
                  <div className="bg-error h-full" style={{ width: '5%' }}></div>
                </div>
              </div>
              {/* Positive Tags Cloud */}
              <div className="flex flex-col gap-space-xs pt-space-xs">
                <span className="font-label-sm text-label-sm text-outline font-semibold uppercase tracking-wider">
                  Top Praised Aspects
                </span>
                <div className="flex flex-wrap gap-space-xs">
                  <span className="px-space-sm py-1 rounded-lg bg-tertiary-container/10 text-tertiary font-label-sm text-label-sm font-semibold flex items-center gap-1">
                    Fast Delivery <span className="text-[10px] opacity-75">+4,210</span>
                  </span>
                  <span className="px-space-sm py-1 rounded-lg bg-tertiary-container/10 text-tertiary font-label-sm text-label-sm font-semibold flex items-center gap-1">
                    Original Genuine <span className="text-[10px] opacity-75">+2,840</span>
                  </span>
                  <span className="px-space-sm py-1 rounded-lg bg-tertiary-container/10 text-tertiary font-label-sm text-label-sm font-semibold flex items-center gap-1">
                    Value for Money <span className="text-[10px] opacity-75">+1,920</span>
                  </span>
                  <span className="px-space-sm py-1 rounded-lg bg-tertiary-container/10 text-tertiary font-label-sm text-label-sm font-semibold flex items-center gap-1">
                    Tamper Proof Box <span className="text-[10px] opacity-75">+890</span>
                  </span>
                </div>
              </div>
              {/* Negative Tags Cloud */}
              <div className="flex flex-col gap-space-xs pt-space-xs">
                <span className="font-label-sm text-label-sm text-outline font-semibold uppercase tracking-wider">
                  Top Customer Friction
                </span>
                <div className="flex flex-wrap gap-space-xs">
                  <span className="px-space-sm py-1 rounded-lg bg-error-container/60 text-on-error-container font-label-sm text-label-sm font-semibold flex items-center gap-1">
                    Packaging dent <span className="text-[10px] opacity-75">-84</span>
                  </span>
                  <span className="px-space-sm py-1 rounded-lg bg-error-container/60 text-on-error-container font-label-sm text-label-sm font-semibold flex items-center gap-1">
                    Delayed courier <span className="text-[10px] opacity-75">-42</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Widget 3: Store Reply Assistant (Canned Templates) */}
            <div className="bg-surface-container-lowest rounded-xl shadow-sm p-space-xl flex flex-col gap-space-md">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-space-xs">
                  <MessageSquare className="w-5 h-5 text-secondary" />
                  <h2 className="font-title-md text-title-md text-on-surface font-bold">Canned Reply Templates</h2>
                </div>
                <button
                  type="button"
                  onClick={() => showToast('New response macro composer opened.')}
                  className="text-primary font-label-sm text-label-sm font-semibold hover:underline"
                >
                  + New
                </button>
              </div>
              <p className="font-body-md text-body-md text-on-surface-variant">
                Standard operating response snippets certified by BharatMart Customer Experience desk.
              </p>
              <div className="flex flex-col gap-space-sm pt-space-xs">
                <div
                  onClick={() => {
                    setReplyText(
                      'Thank you for choosing BharatMart! We are thrilled to hear your family loved the product during Diwali celebrations.'
                    );
                    showToast('Copied "Thank You" macro to active reply buffer!');
                  }}
                  className="p-space-md rounded-xl bg-surface-container-low hover:bg-surface-container transition-colors cursor-pointer flex flex-col gap-1 group"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-title-md text-title-md text-on-surface text-[14px] font-bold">
                      Thank You for Festive Order
                    </span>
                    <Copy className="w-4 h-4 text-outline group-hover:text-primary transition-colors" />
                  </div>
                  <p className="font-label-sm text-label-sm text-on-surface-variant line-clamp-2">
                    "Thank you for choosing BharatMart! We are thrilled to hear your family loved the product during Diwali celebrations..."
                  </p>
                </div>

                <div
                  onClick={() => {
                    setReplyText(
                      'We sincerely regret the mishandling during courier transit. Our hub team is dispatching an immediate replacement.'
                    );
                    showToast('Copied "Apology for Damage" macro to active reply buffer!');
                  }}
                  className="p-space-md rounded-xl bg-surface-container-low hover:bg-surface-container transition-colors cursor-pointer flex flex-col gap-1 group"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-title-md text-title-md text-on-surface text-[14px] font-bold">
                      Apology for Transit Damage
                    </span>
                    <Copy className="w-4 h-4 text-outline group-hover:text-primary transition-colors" />
                  </div>
                  <p className="font-label-sm text-label-sm text-on-surface-variant line-clamp-2">
                    "We sincerely regret the mishandling during courier transit. Our hub team is dispatching an immediate replacement..."
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
