'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ChevronRight,
  History,
  BookOpen,
  MailCheck,
  Eye,
  Wallet,
  CheckCircle2,
  Bell,
  Smartphone,
  MessageSquare,
  Users,
  Send,
  Calendar,
  Sparkles,
  Check,
  ShoppingBag,
  ExternalLink,
} from 'lucide-react';
import { useAdmin } from '../../../store/adminContext';

export default function NotificationAlertsComposerPage() {
  const { showToast } = useAdmin();

  // Channels
  const [waSelected, setWaSelected] = useState(true);
  const [pushSelected, setPushSelected] = useState(true);
  const [smsSelected, setSmsSelected] = useState(false);
  const [inAppSelected, setInAppSelected] = useState(false);

  // Audience
  const [audience, setAudience] = useState('cart_abandon');

  // Message content
  const [headline, setHeadline] = useState(
    'Diwali Dhamaka Alert: Your cart items are selling out fast!'
  );
  const [bodyText, setBodyText] = useState(
    'Namaste {{customer_name}}, items in your BharatMart cart (including {{cart_item_name}}) are on high festive demand. Complete your order in next 2 hours and use code DIWALI300 for flat ₹300 OFF! Free express delivery to {{pincode}}.'
  );
  const [primaryCta, setPrimaryCta] = useState('Checkout with ₹300 OFF');
  const [secondaryCta, setSecondaryCta] = useState('Chat on WhatsApp');
  const [scheduleMode, setScheduleMode] = useState('peak'); // 'now' | 'peak'

  // Phone preview mode
  const [previewTab, setPreviewTab] = useState('wa'); // 'wa' | 'push'

  const insertToken = (token) => {
    setBodyText((prev) => `${prev} ${token}`);
  };

  const handleTestSend = () => {
    showToast('Test notification dispatched to Admin phone (+91 98201 54321)!');
  };

  const handleBroadcast = (e) => {
    e.preventDefault();
    const audienceLabel =
      audience === 'cart_abandon'
        ? '342 Cart Abandoners'
        : audience === 'festive_shoppers'
        ? '1,280 Festive Shoppers'
        : audience === 'blr_pincodes'
        ? '4,890 Bengaluru Shoppers'
        : 'All Registered Shoppers';
    showToast(`Campaign broadcast scheduled for ${audienceLabel} at 07:30 PM IST!`);
  };

  return (
    <div className="flex flex-col w-full">
      {/* Upper Header & Command Bar */}
      <div className="px-margin-desktop pt-space-xl pb-space-lg bg-surface-container-lowest shadow-sm">
        <div className="max-w-[1440px] mx-auto flex flex-col gap-space-md">
          {/* Breadcrumb Navigation */}
          <nav className="flex items-center gap-space-xs text-on-surface-variant font-label-md text-label-md">
            <Link href="/" className="hover:text-primary cursor-pointer transition-colors">
              Admin
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-outline" />
            <span className="hover:text-primary cursor-pointer transition-colors">Notifications &amp; Alerts</span>
            <ChevronRight className="w-3.5 h-3.5 text-outline" />
            <span className="text-on-surface font-body-md-bold">Campaign Dispatcher</span>
          </nav>
          {/* Page Title & Operational Controls */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-space-lg">
            <div className="flex flex-col gap-space-xs max-w-3xl">
              <div className="flex items-center gap-space-sm">
                <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight">
                  Notification &amp; Alerts Composer
                </h1>
                <span className="inline-flex items-center gap-1 px-space-xs py-0.5 rounded-full bg-tertiary-container/10 text-tertiary font-label-sm text-label-sm">
                  <span className="w-1.5 h-1.5 rounded-full bg-tertiary"></span>
                  Omnichannel Gateway Active
                </span>
              </div>
              <p className="font-body-md text-body-md text-on-surface-variant">
                Compose and dispatch omnichannel push notifications, WhatsApp transactional alerts, SMS, and promotional broadcasts across Indian shopper segments.
              </p>
            </div>
            <div className="flex items-center gap-space-md shrink-0">
              <button
                type="button"
                onClick={() => showToast('Opening Broadcast History & Delivery Logs...')}
                className="inline-flex items-center gap-space-sm px-space-md py-space-sm rounded-xl bg-surface-container-low hover:bg-surface-container-high text-on-surface font-title-md text-title-md transition-colors shadow-sm"
              >
                <History className="w-[18px] h-[18px]" />
                <span>Broadcast History &amp; Logs</span>
              </button>
              <button
                type="button"
                onClick={() => showToast('Opening DLT Approved Template Library...')}
                className="inline-flex items-center gap-space-sm px-space-md py-space-sm rounded-xl bg-surface-container-low hover:bg-surface-container-high text-on-surface font-title-md text-title-md transition-colors shadow-sm"
              >
                <BookOpen className="w-[18px] h-[18px]" />
                <span>Template Library</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Viewport Body */}
      <div className="px-margin-desktop py-space-xl max-w-[1440px] mx-auto w-full flex flex-col gap-space-xl">
        {/* Row 1: High-Priority Operational Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-space-lg">
          {/* Metric 1 */}
          <div className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col justify-between relative overflow-hidden group">
            <div className="flex items-start justify-between">
              <div className="flex flex-col gap-1">
                <span className="font-label-sm text-label-sm text-outline uppercase tracking-wider">
                  Delivered Volume (M-T-D)
                </span>
                <div className="flex items-baseline gap-space-xs mt-1">
                  <span className="font-price-lg text-price-lg text-on-surface">1,42,800</span>
                  <span className="font-label-md text-label-md text-outline">Sent</span>
                </div>
              </div>
              <div className="w-10 h-10 rounded-xl bg-primary-fixed flex items-center justify-center text-primary shrink-0">
                <MailCheck className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-space-md pt-space-xs flex items-center justify-between">
              <div className="inline-flex items-center gap-1 font-label-sm text-label-sm text-tertiary">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>98.6% delivery success</span>
              </div>
              <span className="font-label-sm text-label-sm text-outline">All Channels</span>
            </div>
          </div>

          {/* Metric 2 */}
          <div className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col justify-between relative overflow-hidden">
            <div className="flex items-start justify-between">
              <div className="flex flex-col gap-1">
                <span className="font-label-sm text-label-sm text-outline uppercase tracking-wider">
                  Avg. Open / Read Rate
                </span>
                <div className="flex items-baseline gap-space-xs mt-1">
                  <span className="font-price-lg text-price-lg text-on-surface">72.4%</span>
                  <span className="font-label-sm text-label-sm text-tertiary font-body-md-bold">WhatsApp</span>
                </div>
              </div>
              <div className="w-10 h-10 rounded-xl bg-tertiary-fixed flex items-center justify-center text-on-tertiary-fixed-variant shrink-0">
                <Eye className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-space-md pt-space-xs flex items-center justify-between">
              <span className="font-label-sm text-label-sm text-outline">vs 14.2% Web Push</span>
              <span className="font-label-sm text-label-sm text-tertiary font-medium">5.1x higher engagement</span>
            </div>
          </div>

          {/* Metric 3 */}
          <div className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col justify-between relative overflow-hidden">
            <div className="flex items-start justify-between">
              <div className="flex flex-col gap-1">
                <span className="font-label-sm text-label-sm text-outline uppercase tracking-wider">
                  Direct Attributed GMV
                </span>
                <div className="flex items-baseline gap-space-xs mt-1">
                  <span className="font-price-lg text-price-lg text-on-surface">₹6,40,250</span>
                </div>
              </div>
              <div className="w-10 h-10 rounded-xl bg-secondary-fixed flex items-center justify-center text-on-secondary-fixed-variant shrink-0 font-bold">
                ₹
              </div>
            </div>
            <div className="mt-space-md pt-space-xs flex items-center justify-between">
              <span className="font-label-sm text-label-sm text-tertiary font-medium">+18.4% WoW lift</span>
              <span className="font-label-sm text-label-sm text-outline">Cart Recovery + Diwali Flash</span>
            </div>
          </div>

          {/* Metric 4 */}
          <div className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col justify-between relative overflow-hidden">
            <div className="flex items-start justify-between">
              <div className="flex flex-col gap-1">
                <span className="font-label-sm text-label-sm text-outline uppercase tracking-wider">
                  WhatsApp Business Balance
                </span>
                <div className="flex items-baseline gap-space-xs mt-1">
                  <span className="font-price-lg text-price-lg text-on-surface">₹14,250</span>
                  <span className="font-label-sm text-label-sm text-outline">Credits</span>
                </div>
              </div>
              <div className="w-10 h-10 rounded-xl bg-primary-container/10 flex items-center justify-center text-primary shrink-0">
                <Wallet className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-space-md pt-space-xs flex items-center justify-between">
              <span className="font-label-sm text-label-sm text-outline">Synced with Meta API</span>
              <button
                type="button"
                onClick={() => showToast('Redirecting to Meta Business payment portal...')}
                className="font-label-sm text-label-sm text-primary font-body-md-bold hover:underline"
              >
                Recharge
              </button>
            </div>
          </div>
        </div>

        {/* Row 2: Campaign Composer & Realistic Handset Preview */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-xl items-start">
          {/* Left Column: Step-by-Step Composer (7 of 12 cols) */}
          <form onSubmit={handleBroadcast} className="lg:col-span-7 flex flex-col gap-space-xl">
            {/* Step 1: Channel Matrix */}
            <div className="bg-surface-container-lowest rounded-xl p-space-xl shadow-sm flex flex-col gap-space-md">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-space-sm">
                  <span className="w-6 h-6 rounded-full bg-primary-container text-on-primary font-label-sm text-label-sm flex items-center justify-center font-bold">
                    1
                  </span>
                  <h2 className="font-title-md text-title-md text-on-surface">Channel Selection</h2>
                </div>
                <span className="font-label-sm text-label-sm text-outline">Multi-channel routing available</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-md pt-space-xs">
                {/* Channel Option: WhatsApp */}
                <label className="relative flex items-start gap-space-md p-space-md rounded-xl bg-primary-container/10 cursor-pointer shadow-sm">
                  <input
                    type="checkbox"
                    checked={waSelected}
                    onChange={(e) => setWaSelected(e.target.checked)}
                    className="mt-1 w-4 h-4 rounded text-primary focus:ring-primary accent-primary"
                  />
                  <div className="flex flex-col gap-0.5">
                    <div className="flex items-center gap-1">
                      <span className="font-body-md-bold text-body-md-bold text-on-surface">WhatsApp Business API</span>
                      <CheckCircle2 className="w-4 h-4 text-tertiary" />
                    </div>
                    <span className="font-label-sm text-label-sm text-on-surface-variant">
                      Meta Verified Green Tick tier • ₹0.55 / msg
                    </span>
                  </div>
                </label>

                {/* Channel Option: Web Push */}
                <label className="relative flex items-start gap-space-md p-space-md rounded-xl bg-primary-container/10 cursor-pointer shadow-sm">
                  <input
                    type="checkbox"
                    checked={pushSelected}
                    onChange={(e) => setPushSelected(e.target.checked)}
                    className="mt-1 w-4 h-4 rounded text-primary focus:ring-primary accent-primary"
                  />
                  <div className="flex flex-col gap-0.5">
                    <div className="flex items-center gap-1">
                      <span className="font-body-md-bold text-body-md-bold text-on-surface">Mobile Web Push</span>
                      <Bell className="w-4 h-4 text-outline" />
                    </div>
                    <span className="font-label-sm text-label-sm text-on-surface-variant">
                      Instant browser notifications • ₹0.00 / msg
                    </span>
                  </div>
                </label>

                {/* Channel Option: SMS DLT */}
                <label className="relative flex items-start gap-space-md p-space-md rounded-xl bg-surface-container-low hover:bg-surface-container cursor-pointer transition-colors">
                  <input
                    type="checkbox"
                    checked={smsSelected}
                    onChange={(e) => setSmsSelected(e.target.checked)}
                    className="mt-1 w-4 h-4 rounded text-primary focus:ring-primary accent-primary"
                  />
                  <div className="flex flex-col gap-0.5">
                    <div className="flex items-center gap-1">
                      <span className="font-body-md-bold text-body-md-bold text-on-surface">Transactional SMS</span>
                      <span className="font-label-sm text-label-sm px-1 rounded bg-surface-container-high text-outline">
                        DLT Approved
                      </span>
                    </div>
                    <span className="font-label-sm text-label-sm text-outline">Header: BHRTMART • ₹0.12 / msg</span>
                  </div>
                </label>

                {/* Channel Option: In-App Center */}
                <label className="relative flex items-start gap-space-md p-space-md rounded-xl bg-surface-container-low hover:bg-surface-container cursor-pointer transition-colors">
                  <input
                    type="checkbox"
                    checked={inAppSelected}
                    onChange={(e) => setInAppSelected(e.target.checked)}
                    className="mt-1 w-4 h-4 rounded text-primary focus:ring-primary accent-primary"
                  />
                  <div className="flex flex-col gap-0.5">
                    <div className="flex items-center gap-1">
                      <span className="font-body-md-bold text-body-md-bold text-on-surface">
                        In-App Notification Center
                      </span>
                    </div>
                    <span className="font-label-sm text-label-sm text-outline">PWA &amp; Native Inbox sync • ₹0.00 / msg</span>
                  </div>
                </label>
              </div>
            </div>

            {/* Step 2: Target Audience & Indian Regional Segments */}
            <div className="bg-surface-container-lowest rounded-xl p-space-xl shadow-sm flex flex-col gap-space-md">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-space-sm">
                  <span className="w-6 h-6 rounded-full bg-primary-container text-on-primary font-label-sm text-label-sm flex items-center justify-center font-bold">
                    2
                  </span>
                  <h2 className="font-title-md text-title-md text-on-surface">
                    Target Audience &amp; Regional Segments
                  </h2>
                </div>
                <div className="flex items-center gap-1 text-tertiary font-label-sm text-label-sm">
                  <span>Hub Node: BLR-01 South</span>
                </div>
              </div>
              <div className="flex flex-col gap-space-md pt-space-xs">
                <div className="flex flex-col gap-space-xs">
                  <label className="font-label-md text-label-md text-on-surface-variant">Customer Cohort Filter</label>
                  <div className="relative">
                    <select
                      value={audience}
                      onChange={(e) => setAudience(e.target.value)}
                      className="w-full h-11 px-space-md rounded-xl bg-surface-container-low text-on-surface font-body-md text-body-md appearance-none focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer pr-10"
                    >
                      <option value="cart_abandon">Cart Abandoners in last 24h (342 users)</option>
                      <option value="festive_shoppers">Festive Diwali Shoppers (&gt;₹2,000 spend in 30d)</option>
                      <option value="blr_pincodes">Bengaluru Hub PIN codes (Same-day delivery eligible)</option>
                      <option value="all">All Registered Customers (28,450 users)</option>
                    </select>
                  </div>
                </div>

                {/* Audience Calculation Callout Banner */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between p-space-md rounded-xl bg-surface-container-low gap-space-sm">
                  <div className="flex items-center gap-space-md">
                    <div className="w-9 h-9 rounded-lg bg-surface-container-high flex items-center justify-center text-primary shrink-0">
                      <Users className="w-5 h-5" />
                    </div>
                    <div className="flex flex-col">
                      <div className="flex items-center gap-2">
                        <span className="font-body-md-bold text-body-md-bold text-on-surface">
                          {audience === 'cart_abandon'
                            ? '342 Shoppers Selected'
                            : audience === 'festive_shoppers'
                            ? '1,280 Shoppers Selected'
                            : audience === 'blr_pincodes'
                            ? '4,890 Shoppers Selected'
                            : '28,450 Shoppers Selected'}
                        </span>
                        <span className="px-1.5 py-0.5 rounded text-[10px] bg-tertiary-container/10 text-tertiary font-label-sm">
                          High Purchase Intent
                        </span>
                      </div>
                      <span className="font-label-sm text-label-sm text-outline">
                        Cart value avg: ₹1,870 • Cart staleness &lt; 24h
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-space-md shrink-0 sm:border-l sm:border-surface-container-high sm:pl-space-md">
                    <div className="flex flex-col sm:text-right">
                      <span className="font-label-sm text-label-sm text-outline">Estimated Dispatch Cost</span>
                      <span className="font-body-md-bold text-body-md-bold text-on-surface">₹188.10</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Step 3: Message Content & Personalization */}
            <div className="bg-surface-container-lowest rounded-xl p-space-xl shadow-sm flex flex-col gap-space-md">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-space-sm">
                  <span className="w-6 h-6 rounded-full bg-primary-container text-on-primary font-label-sm text-label-sm flex items-center justify-center font-bold">
                    3
                  </span>
                  <h2 className="font-title-md text-title-md text-on-surface">
                    Message Content &amp; Personalization
                  </h2>
                </div>
                <span className="font-label-sm text-label-sm text-tertiary flex items-center gap-1 font-body-md-bold">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  DLT &amp; Meta Pre-Approved
                </span>
              </div>

              <div className="flex flex-col gap-space-md pt-space-xs">
                {/* Template Picker */}
                <div className="flex flex-col gap-space-xs">
                  <label className="font-label-md text-label-md text-on-surface-variant flex items-center justify-between">
                    <span>Registered Communication Template</span>
                    <span className="font-label-sm text-label-sm text-outline">TRAI Template ID: #TL-902183</span>
                  </label>
                  <select className="w-full h-11 px-space-md rounded-xl bg-surface-container-low text-on-surface font-body-md text-body-md appearance-none focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer pr-10">
                    <option>diwali_cart_recovery_v2 (Approved by Meta &amp; DLT)</option>
                    <option>festive_flash_sale_announcement_v1</option>
                    <option>order_shipped_live_tracking_v4</option>
                  </select>
                </div>

                {/* Campaign Title Input */}
                <div className="flex flex-col gap-space-xs">
                  <div className="flex items-center justify-between">
                    <label className="font-label-md text-label-md text-on-surface-variant">Notification Headline</label>
                    <span className="font-label-sm text-label-sm text-outline">
                      Char count: {headline.length} / 65
                    </span>
                  </div>
                  <input
                    type="text"
                    value={headline}
                    onChange={(e) => setHeadline(e.target.value)}
                    className="w-full h-11 px-space-md rounded-xl bg-surface-container-low text-on-surface font-body-md text-body-md focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>

                {/* Message Body Textarea with Tokens */}
                <div className="flex flex-col gap-space-xs">
                  <div className="flex items-center justify-between">
                    <label className="font-label-md text-label-md text-on-surface-variant">
                      Message Body (Indianized Personalization Tokens)
                    </label>
                    <div className="flex items-center gap-space-xs">
                      <button
                        type="button"
                        onClick={() => insertToken('{{customer_name}}')}
                        className="px-space-xs py-0.5 rounded bg-surface-container-high text-primary font-label-sm text-label-sm hover:bg-primary hover:text-on-primary transition-colors"
                      >
                        + customer_name
                      </button>
                      <button
                        type="button"
                        onClick={() => insertToken('{{pincode}}')}
                        className="px-space-xs py-0.5 rounded bg-surface-container-high text-primary font-label-sm text-label-sm hover:bg-primary hover:text-on-primary transition-colors"
                      >
                        + pincode
                      </button>
                      <button
                        type="button"
                        onClick={() => insertToken('{{cart_item_name}}')}
                        className="px-space-xs py-0.5 rounded bg-surface-container-high text-primary font-label-sm text-label-sm hover:bg-primary hover:text-on-primary transition-colors"
                      >
                        + cart_item_name
                      </button>
                    </div>
                  </div>
                  <textarea
                    rows={4}
                    value={bodyText}
                    onChange={(e) => setBodyText(e.target.value)}
                    className="w-full p-space-md rounded-xl bg-surface-container-low text-on-surface font-body-md text-body-md focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                  />
                  <span className="font-label-sm text-label-sm text-outline">
                    Parameters auto-hydrate dynamically based on individual shopper checkout session.
                  </span>
                </div>

                {/* Media Attachment Strip */}
                <div className="flex flex-col gap-space-xs">
                  <label className="font-label-md text-label-md text-on-surface-variant">
                    Promotional Header Banner (WebP / 800x400 max 2MB)
                  </label>
                  <div className="flex items-center gap-space-md p-space-sm rounded-xl bg-surface-container-low">
                    <div className="w-20 h-12 rounded-lg bg-surface-container-high overflow-hidden shrink-0 relative">
                      <img
                        src="https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=400"
                        alt="Promo Banner"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex flex-col flex-1 min-w-0">
                      <span className="font-body-md-bold text-body-md-bold text-on-surface truncate">
                        diwali_dhamaka_offer_800x400.webp
                      </span>
                      <span className="font-label-sm text-label-sm text-outline">184 KB • Uploaded and CDN Synced</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => showToast('Banner uploaded.')}
                      className="px-space-sm py-1 rounded-lg bg-surface-container-high hover:bg-surface-container-highest text-on-surface font-label-md text-label-md transition-colors shrink-0"
                    >
                      Replace
                    </button>
                  </div>
                </div>

                {/* Interactive CTA Buttons */}
                <div className="flex flex-col gap-space-xs pt-space-xs">
                  <label className="font-label-md text-label-md text-on-surface-variant">
                    Interactive Quick Action Buttons
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-sm">
                    <div className="flex flex-col gap-1 p-space-sm rounded-xl bg-surface-container-low">
                      <span className="font-label-sm text-label-sm text-outline">Primary Button CTA</span>
                      <div className="flex items-center gap-2">
                        <ShoppingBag className="w-4 h-4 text-primary" />
                        <input
                          type="text"
                          value={primaryCta}
                          onChange={(e) => setPrimaryCta(e.target.value)}
                          className="w-full bg-transparent text-on-surface font-body-md-bold text-body-md-bold focus:outline-none"
                        />
                      </div>
                      <span className="font-label-sm text-label-sm text-outline truncate">
                        Link: bharatmart.in/checkout?code=DIWALI300
                      </span>
                    </div>
                    <div className="flex flex-col gap-1 p-space-sm rounded-xl bg-surface-container-low">
                      <span className="font-label-sm text-label-sm text-outline">Secondary Button CTA</span>
                      <div className="flex items-center gap-2">
                        <MessageSquare className="w-4 h-4 text-tertiary" />
                        <input
                          type="text"
                          value={secondaryCta}
                          onChange={(e) => setSecondaryCta(e.target.value)}
                          className="w-full bg-transparent text-on-surface font-body-md-bold text-body-md-bold focus:outline-none"
                        />
                      </div>
                      <span className="font-label-sm text-label-sm text-outline truncate">
                        Action: Open live concierge chat
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Step 4: Dispatch Scheduling & Launch */}
            <div className="bg-surface-container-lowest rounded-xl p-space-xl shadow-sm flex flex-col gap-space-md">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-space-sm">
                  <span className="w-6 h-6 rounded-full bg-primary-container text-on-primary font-label-sm text-label-sm flex items-center justify-center font-bold">
                    4
                  </span>
                  <h2 className="font-title-md text-title-md text-on-surface">
                    Dispatch Scheduling &amp; Final Triggers
                  </h2>
                </div>
                <span className="font-label-sm text-label-sm text-outline">All times in Indian Standard Time (IST)</span>
              </div>
              <div className="flex flex-col gap-space-md pt-space-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-md">
                  <label
                    onClick={() => setScheduleMode('now')}
                    className={`flex items-start gap-space-sm p-space-md rounded-xl cursor-pointer transition-colors ${
                      scheduleMode === 'now' ? 'bg-primary-container/10' : 'bg-surface-container-low'
                    }`}
                  >
                    <input
                      type="radio"
                      name="dispatch_schedule"
                      checked={scheduleMode === 'now'}
                      onChange={() => setScheduleMode('now')}
                      className="mt-1 text-primary focus:ring-primary accent-primary"
                    />
                    <div className="flex flex-col">
                      <span className="font-body-md-bold text-body-md-bold text-on-surface">Send Immediately</span>
                      <span className="font-label-sm text-label-sm text-outline">Dispatch queue begins instant fan-out</span>
                    </div>
                  </label>
                  <label
                    onClick={() => setScheduleMode('peak')}
                    className={`flex items-start gap-space-sm p-space-md rounded-xl cursor-pointer transition-colors ${
                      scheduleMode === 'peak' ? 'bg-primary-container/10' : 'bg-surface-container-low'
                    }`}
                  >
                    <input
                      type="radio"
                      name="dispatch_schedule"
                      checked={scheduleMode === 'peak'}
                      onChange={() => setScheduleMode('peak')}
                      className="mt-1 text-primary focus:ring-primary accent-primary"
                    />
                    <div className="flex flex-col">
                      <div className="flex items-center gap-2">
                        <span className="font-body-md-bold text-body-md-bold text-on-surface">Schedule for Peak IST</span>
                        <span className="px-1.5 py-0.2 rounded bg-secondary-fixed text-on-secondary-fixed font-label-sm text-[10px]">
                          Optimal
                        </span>
                      </div>
                      <span className="font-label-sm text-label-sm text-on-surface-variant">
                        Today at 07:30 PM IST (Evening Indian traffic peak)
                      </span>
                    </div>
                  </label>
                </div>
                {/* Action Buttons Footer */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-space-md pt-space-md">
                  <button
                    type="button"
                    onClick={handleTestSend}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-space-sm px-space-md py-space-sm rounded-xl bg-surface-container-low hover:bg-surface-container-high text-on-surface font-title-md text-title-md transition-colors shadow-sm"
                  >
                    <Smartphone className="w-[18px] h-[18px]" />
                    <span>Test Send to Admin Phone (+91 98201 54321)</span>
                  </button>
                  <button
                    type="submit"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-space-sm px-space-xl py-space-sm rounded-xl bg-primary hover:bg-primary-container text-on-primary font-title-md text-title-md transition-all shadow-md"
                  >
                    <Send className="w-5 h-5" />
                    <span>Schedule Festive Broadcast (342 Users)</span>
                  </button>
                </div>
              </div>
            </div>
          </form>

          {/* Right Column: Live Dual Preview Handset Simulation (5 of 12 cols) */}
          <div className="lg:col-span-5 flex flex-col gap-space-lg sticky top-20">
            {/* Preview Switcher Header */}
            <div className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm flex items-center justify-between">
              <div className="flex items-center gap-space-xs">
                <Smartphone className="w-5 h-5 text-primary" />
                <span className="font-body-md-bold text-body-md-bold text-on-surface">Client Viewport Simulation</span>
              </div>
              <div className="flex items-center bg-surface-container-low p-1 rounded-xl">
                <button
                  type="button"
                  onClick={() => setPreviewTab('wa')}
                  className={`px-space-md py-1 rounded-lg font-label-md text-label-md transition-all ${
                    previewTab === 'wa'
                      ? 'bg-surface-container-lowest shadow-sm text-primary font-body-md-bold'
                      : 'text-outline hover:text-on-surface'
                  }`}
                >
                  WhatsApp
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewTab('push')}
                  className={`px-space-md py-1 rounded-lg font-label-md text-label-md transition-all ${
                    previewTab === 'push'
                      ? 'bg-surface-container-lowest shadow-sm text-primary font-body-md-bold'
                      : 'text-outline hover:text-on-surface'
                  }`}
                >
                  Lockscreen Push
                </button>
              </div>
            </div>

            {/* Realistic Handset Shell */}
            <div className="bg-surface-container-lowest rounded-2xl p-space-lg shadow-md flex flex-col items-center">
              <div className="w-full max-w-[340px] rounded-[36px] bg-[#1a1c1e] p-3 shadow-2xl relative">
                {/* Notch */}
                <div className="w-28 h-4 bg-[#1a1c1e] rounded-full mx-auto mb-2 flex items-center justify-center gap-2">
                  <div className="w-8 h-1 rounded-full bg-gray-700"></div>
                  <div className="w-2 h-2 rounded-full bg-gray-700"></div>
                </div>

                {/* Inner Screen */}
                <div className="w-full rounded-[26px] overflow-hidden min-h-[520px] bg-[#0c1317] flex flex-col justify-between text-white relative">
                  {previewTab === 'wa' ? (
                    /* WhatsApp View */
                    <div className="flex flex-col h-full">
                      {/* WhatsApp Header */}
                      <div className="bg-[#1f2c34] px-3 py-2 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full bg-[#0056c3] flex items-center justify-center text-[10px] font-bold text-white">
                            BM
                          </div>
                          <div className="flex flex-col">
                            <span className="font-bold text-[12px] flex items-center gap-1">
                              BharatMart
                              <CheckCircle2 className="w-3 h-3 text-[#25d366]" />
                            </span>
                            <span className="text-[9px] text-gray-400">Official Business Account</span>
                          </div>
                        </div>
                      </div>

                      {/* WhatsApp Message Balloon */}
                      <div className="p-3 flex flex-col gap-2 flex-1 justify-start">
                        <div className="bg-[#1f2c34] rounded-xl rounded-tl-none p-3 flex flex-col gap-2 max-w-[280px] shadow">
                          <img
                            src="https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=400"
                            alt="Banner Preview"
                            className="w-full h-28 object-cover rounded-lg"
                          />
                          <h4 className="font-bold text-[12px] text-white leading-tight">{headline}</h4>
                          <p className="text-[11px] text-gray-300 leading-snug">
                            {bodyText
                              .replace('{{customer_name}}', 'Ananya')
                              .replace('{{cart_item_name}}', 'Kanchipuram Silk Saree')
                              .replace('{{pincode}}', '560001')}
                          </p>
                          <div className="pt-2 border-t border-gray-700 flex flex-col gap-1.5 text-center">
                            <button
                              type="button"
                              className="w-full py-1.5 rounded-lg bg-[#25d366] text-black font-bold text-[11px] shadow-sm flex items-center justify-center gap-1"
                            >
                              <ShoppingBag className="w-3 h-3" />
                              <span>{primaryCta}</span>
                            </button>
                            <button
                              type="button"
                              className="w-full py-1.5 rounded-lg bg-gray-800 text-white font-medium text-[11px] hover:bg-gray-700 transition-colors"
                            >
                              {secondaryCta}
                            </button>
                          </div>
                          <span className="text-[9px] text-gray-400 text-right">07:30 PM • ✓✓</span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    /* Lockscreen Push Notification View */
                    <div className="flex flex-col h-full p-4 justify-start gap-4 bg-gradient-to-b from-gray-900 to-black">
                      <div className="text-center pt-6">
                        <div className="text-3xl font-light">19:30</div>
                        <div className="text-xs text-gray-400">Thursday, 24 October</div>
                      </div>

                      {/* Notification Card */}
                      <div className="bg-gray-800/90 backdrop-blur-md rounded-2xl p-3 flex flex-col gap-2 shadow-lg border border-gray-700">
                        <div className="flex items-center justify-between text-[11px] text-gray-400">
                          <div className="flex items-center gap-1.5">
                            <div className="w-4 h-4 rounded bg-[#0056c3] flex items-center justify-center text-[8px] font-bold text-white">
                              BM
                            </div>
                            <span className="font-semibold text-white">BHARATMART</span>
                          </div>
                          <span>now</span>
                        </div>
                        <div className="flex flex-col">
                          <span className="font-bold text-[12px] text-white leading-tight">{headline}</span>
                          <span className="text-[11px] text-gray-300 line-clamp-2 mt-0.5">
                            {bodyText
                              .replace('{{customer_name}}', 'Ananya')
                              .replace('{{cart_item_name}}', 'Kanchipuram Silk Saree')
                              .replace('{{pincode}}', '560001')}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
