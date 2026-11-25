'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ChevronRight,
  Phone,
  Plus,
  Inbox,
  Clock,
  TrendingUp,
  Smile,
  Star,
  MessageSquare,
  Search,
  Send,
  Paperclip,
  ShieldCheck,
  CheckCircle2,
  MoreVertical,
  Check,
  FileText,
  User,
  ExternalLink,
  Bot,
  MapPin,
  Headphones,
} from 'lucide-react';
import { useAdmin } from '../../../store/adminContext';

export default function SupportTicketsPage() {
  const { supportTickets, replyTicket, updateTicketStatus, showToast } = useAdmin();
  const [selectedTicketId, setSelectedTicketId] = useState(supportTickets[0]?.id || 'TCK-8841');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [activeChannel, setActiveChannel] = useState('whatsapp');
  const [replyText, setReplyText] = useState('');

  const activeTicket = supportTickets.find((t) => t.id === selectedTicketId) || supportTickets[0];

  const filteredTickets = supportTickets.filter((t) => {
    if (filterCategory === 'whatsapp' && !t.customerPhone) return false;
    if (filterCategory === 'returns' && !t.category?.toLowerCase().includes('return') && !t.subject?.toLowerCase().includes('return')) return false;
    if (filterCategory === 'payments' && !t.category?.toLowerCase().includes('refund') && !t.category?.toLowerCase().includes('payment')) return false;

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const match =
        t.id?.toLowerCase().includes(q) ||
        t.customerName?.toLowerCase().includes(q) ||
        t.customerPhone?.toLowerCase().includes(q) ||
        t.subject?.toLowerCase().includes(q);
      if (!match) return false;
    }

    return true;
  });

  const handleSendReply = (e) => {
    if (e) e.preventDefault();
    if (!replyText.trim() || !activeTicket) return;
    replyTicket(activeTicket.id, replyText.trim());
    showToast(`Reply dispatched to ${activeTicket.customerName} via ${activeChannel === 'whatsapp' ? 'WhatsApp API' : 'Direct Message'}!`);
    setReplyText('');
  };

  const handleQuickReconcile = () => {
    updateTicketStatus(activeTicket.id, 'Resolved');
    showToast(`Order payment reconciled and Ticket ${activeTicket.id} marked as Resolved!`);
  };

  const insertCanned = (val) => {
    if (val === 'upi-confirm') {
      setReplyText(
        'Namaste! The bank gateway just confirmed settlement UTR 431988291045. Your order is confirmed and currently packed at Bengaluru Hub BLR-01. Sending your invoice and delivery tracking link on WhatsApp now!'
      );
    } else if (val === 'rto-refund') {
      setReplyText(
        'Namaste! Your return has been verified by our last-mile logistics partner. The full refund has been credited back to your original source UPI/bank account within our 2-hour SLA.'
      );
    } else if (val === 'hub-delay') {
      setReplyText(
        'Namaste! Due to localized monsoon rainfall in Bengaluru, our delivery fleet is prioritizing water-safe tamper packs. Your order is safe and expected by 6:00 PM today.'
      );
    }
  };

  return (
    <div className="flex flex-col w-full">
      <div className="px-space-2xl py-space-xl flex flex-col gap-space-xl max-w-[1520px] mx-auto w-full">
        {/* Breadcrumb & Control Header */}
        <div className="flex flex-col gap-space-xs">
          <nav className="flex items-center gap-space-xs text-outline font-label-sm text-label-sm">
            <Link href="/" className="hover:text-primary transition-colors">
              Admin Console
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="hover:text-primary cursor-pointer transition-colors">Support Tickets</span>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-on-surface font-body-md-bold">Customer Care Inbox &amp; Omnichannel Desk</span>
          </nav>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-space-md mt-space-xs">
            <div>
              <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight">
                Support Tickets &amp; Customer Care
              </h1>
              <p className="font-body-md text-body-md text-on-surface-variant">
                Omnichannel hub resolution across WhatsApp Business API, In-App Chat, IVR Call Center, and Email for pan-India orders.
              </p>
            </div>
            <div className="flex items-center gap-space-md shrink-0">
              <button
                type="button"
                onClick={() => showToast('Connecting to Bangalore Hub IVR Telephony switchboard...')}
                className="inline-flex items-center gap-space-xs px-space-lg py-space-sm rounded-xl bg-surface-container-high text-on-surface hover:bg-surface-variant transition-colors shadow-sm font-label-md text-label-md"
              >
                <Phone className="w-4 h-4 text-tertiary" />
                <span>Connect Live Call Center</span>
                <span className="w-2 h-2 rounded-full bg-tertiary animate-pulse ml-space-xs"></span>
              </button>
              <button
                type="button"
                onClick={() => showToast('Opening manual grievance ticket creation form...')}
                className="inline-flex items-center gap-space-xs px-space-lg py-space-sm rounded-xl bg-primary text-on-primary hover:bg-primary-container transition-colors shadow-sm font-label-md text-label-md"
              >
                <Plus className="w-[18px] h-[18px]" />
                <span>Create Manual Ticket</span>
              </button>
            </div>
          </div>
        </div>

        {/* Top KPI Performance Cards (Row 1) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-space-lg">
          {/* KPI 1 */}
          <div className="bg-surface-container-lowest p-space-lg rounded-xl shadow-sm flex flex-col justify-between">
            <div className="flex items-center justify-between text-on-surface-variant">
              <span className="font-label-md text-label-md uppercase tracking-wider text-outline">
                Open Tickets Queue
              </span>
              <Inbox className="w-5 h-5 text-primary" />
            </div>
            <div className="mt-space-md">
              <div className="flex items-baseline gap-space-sm">
                <span className="font-price-lg text-price-lg text-on-surface">
                  {supportTickets.filter((t) => t.status !== 'Resolved').length} Active
                </span>
                <span className="inline-flex items-center px-space-xs py-0.5 rounded-full bg-error-container text-on-error-container font-label-sm text-label-sm">
                  4 Urgent SLA
                </span>
              </div>
              <div className="flex items-center justify-between text-outline font-label-sm text-label-sm mt-space-xs">
                <span>42 Resolved Today</span>
                <span className="text-tertiary flex items-center gap-0.5">
                  <TrendingUp className="w-3.5 h-3.5" /> +18.4% pace
                </span>
              </div>
            </div>
          </div>

          {/* KPI 2 */}
          <div className="bg-surface-container-lowest p-space-lg rounded-xl shadow-sm flex flex-col justify-between">
            <div className="flex items-center justify-between text-on-surface-variant">
              <span className="font-label-md text-label-md uppercase tracking-wider text-outline">
                First Response Time (FRT)
              </span>
              <Clock className="w-5 h-5 text-tertiary" />
            </div>
            <div className="mt-space-md">
              <div className="flex items-baseline gap-space-sm">
                <span className="font-price-lg text-price-lg text-on-surface">12m 40s</span>
                <span className="text-tertiary font-label-sm text-label-sm font-semibold">Target: &lt;30m</span>
              </div>
              <div className="w-full bg-surface-container-high h-1.5 rounded-full mt-space-xs overflow-hidden">
                <div className="bg-tertiary h-full rounded-full" style={{ width: '42%' }}></div>
              </div>
            </div>
          </div>

          {/* KPI 3 */}
          <div className="bg-surface-container-lowest p-space-lg rounded-xl shadow-sm flex flex-col justify-between">
            <div className="flex items-center justify-between text-on-surface-variant">
              <span className="font-label-md text-label-md uppercase tracking-wider text-outline">
                Customer Satisfaction (CSAT)
              </span>
              <Smile className="w-5 h-5 text-secondary" />
            </div>
            <div className="mt-space-md">
              <div className="flex items-baseline gap-space-sm">
                <span className="font-price-lg text-price-lg text-on-surface">96.2%</span>
                <span className="text-outline font-label-sm text-label-sm">Positive CSAT</span>
              </div>
              <div className="flex items-center gap-space-xs text-outline font-label-sm text-label-sm mt-space-xs">
                <Star className="w-3.5 h-3.5 text-tertiary fill-current" />
                <span className="text-on-surface font-semibold">4.82 / 5.0</span>
                <span>across 1,480 ratings</span>
              </div>
            </div>
          </div>

          {/* KPI 4 */}
          <div className="bg-surface-container-lowest p-space-lg rounded-xl shadow-sm flex flex-col justify-between">
            <div className="flex items-center justify-between text-on-surface-variant">
              <span className="font-label-md text-label-md uppercase tracking-wider text-outline">
                WhatsApp Channel Share
              </span>
              <MessageSquare className="w-5 h-5 text-tertiary" />
            </div>
            <div className="mt-space-md">
              <div className="flex items-baseline gap-space-sm">
                <span className="font-price-lg text-price-lg text-on-surface">74%</span>
                <span className="inline-flex items-center px-space-xs py-0.5 rounded-full bg-tertiary-container/10 text-tertiary font-label-sm text-label-sm">
                  Meta Official API
                </span>
              </div>
              <div className="flex items-center justify-between text-outline font-label-sm text-label-sm mt-space-xs">
                <span>26% In-App / Call / Mail</span>
                <span className="text-primary font-semibold">3.8x faster resolution</span>
              </div>
            </div>
          </div>
        </div>

        {/* Main Omnichannel Workspace: Split Screen Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start">
          {/* LEFT COLUMN: Ticket Queue & Filters (4 cols) */}
          <div className="lg:col-span-4 flex flex-col gap-space-md">
            {/* Search & Control Header */}
            <div className="bg-surface-container-lowest p-space-md rounded-xl shadow-sm flex flex-col gap-space-sm">
              <div className="relative">
                <Search className="w-[18px] h-[18px] text-outline absolute left-space-md top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by #TKT, phone (+91), or order..."
                  className="w-full h-10 pl-10 pr-space-md rounded-lg bg-surface-container-low text-on-surface placeholder:text-outline font-body-md text-body-md focus:outline-none focus:ring-1 focus:ring-primary shadow-inner"
                />
              </div>
              {/* Channel & Category Chips */}
              <div className="flex items-center gap-space-xs overflow-x-auto pb-1 pt-1 no-scrollbar">
                <button
                  type="button"
                  onClick={() => setFilterCategory('all')}
                  className={`px-space-md py-1 rounded-full font-label-sm text-label-sm shrink-0 transition-colors ${
                    filterCategory === 'all'
                      ? 'bg-primary-container text-on-primary font-body-md-bold shadow-sm'
                      : 'bg-surface-container-high text-on-surface-variant hover:bg-surface-variant'
                  }`}
                >
                  All ({supportTickets.length})
                </button>
                <button
                  type="button"
                  onClick={() => setFilterCategory('whatsapp')}
                  className={`px-space-md py-1 rounded-full font-label-sm text-label-sm shrink-0 transition-colors ${
                    filterCategory === 'whatsapp'
                      ? 'bg-primary-container text-on-primary font-body-md-bold shadow-sm'
                      : 'bg-surface-container-high text-on-surface-variant hover:bg-surface-variant'
                  }`}
                >
                  WhatsApp ({supportTickets.length})
                </button>
                <button
                  type="button"
                  onClick={() => setFilterCategory('returns')}
                  className={`px-space-md py-1 rounded-full font-label-sm text-label-sm shrink-0 transition-colors ${
                    filterCategory === 'returns'
                      ? 'bg-primary-container text-on-primary font-body-md-bold shadow-sm'
                      : 'bg-surface-container-high text-on-surface-variant hover:bg-surface-variant'
                  }`}
                >
                  Returns (4)
                </button>
                <button
                  type="button"
                  onClick={() => setFilterCategory('payments')}
                  className={`px-space-md py-1 rounded-full font-label-sm text-label-sm shrink-0 transition-colors ${
                    filterCategory === 'payments'
                      ? 'bg-primary-container text-on-primary font-body-md-bold shadow-sm'
                      : 'bg-surface-container-high text-on-surface-variant hover:bg-surface-variant'
                  }`}
                >
                  Payments (2)
                </button>
              </div>
            </div>

            {/* Ticket Cards Stream */}
            <div className="flex flex-col gap-space-sm">
              {filteredTickets.map((ticket) => {
                const isSelected = ticket.id === activeTicket?.id;
                const isUrgent = ticket.priority === 'Urgent';
                return (
                  <div
                    key={ticket.id}
                    onClick={() => setSelectedTicketId(ticket.id)}
                    className={`cursor-pointer rounded-xl p-space-md transition-all transform hover:-translate-y-0.5 relative overflow-hidden ${
                      isSelected
                        ? 'bg-surface-container-lowest shadow-md'
                        : 'bg-surface-container-lowest hover:bg-surface-container-low shadow-sm'
                    }`}
                  >
                    {isSelected && <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-primary"></div>}
                    <div className="flex items-center justify-between text-label-sm font-label-sm">
                      <div className="flex items-center gap-space-xs">
                        <span className={`font-body-md-bold ${isSelected ? 'text-primary' : 'text-on-surface'}`}>
                          #{ticket.id}
                        </span>
                        {isUrgent ? (
                          <span className="px-space-xs py-0.5 rounded bg-error-container text-on-error-container font-semibold">
                            URGENT
                          </span>
                        ) : (
                          <span className="px-space-xs py-0.5 rounded bg-surface-container-high text-on-surface-variant font-medium">
                            {ticket.priority || 'Normal'}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1 text-error font-semibold">
                        <Clock className="w-3.5 h-3.5" />
                        <span>SLA: 18m left</span>
                      </div>
                    </div>
                    <div className="mt-space-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-title-md text-title-md text-on-surface font-semibold">
                          {ticket.customerName}
                        </span>
                        <span className="font-label-sm text-label-sm text-outline">8m ago</span>
                      </div>
                      <p className="font-body-md text-body-md text-on-surface-variant line-clamp-2 mt-0.5">
                        {ticket.subject}
                      </p>
                    </div>
                    <div className="mt-space-md pt-space-xs flex items-center justify-between text-label-sm font-label-sm text-outline">
                      <div className="flex items-center gap-space-xs">
                        <span className="inline-flex items-center gap-1 px-space-xs py-0.5 rounded bg-tertiary-container/10 text-tertiary font-medium">
                          <MessageSquare className="w-3 h-3" />
                          <span>WhatsApp API</span>
                        </span>
                        <span className="px-space-xs py-0.5 rounded bg-surface-container-high text-on-surface-variant">
                          {ticket.category || 'General'}
                        </span>
                      </div>
                      <span className="text-outline">{ticket.customerPhone || '+91 98450 12345'}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* RIGHT COLUMN: Active Ticket Conversation & Context (8 cols) */}
          <div className="lg:col-span-8 flex flex-col gap-space-md">
            {/* Active Ticket Detail Top Bar */}
            <div className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col gap-space-md">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-md">
                <div className="flex items-center gap-space-md">
                  <div className="w-12 h-12 rounded-full bg-primary-fixed flex items-center justify-center text-primary font-bold text-headline-sm">
                    {activeTicket?.customerName
                      ?.split(' ')
                      .map((n) => n[0])
                      .join('')
                      .slice(0, 2)
                      .toUpperCase() || 'CU'}
                  </div>
                  <div>
                    <div className="flex items-center gap-space-sm flex-wrap">
                      <span className="font-headline-sm text-headline-sm text-on-surface font-bold">
                        #{activeTicket?.id}
                      </span>
                      <span className="inline-flex items-center gap-1 px-space-xs py-0.5 rounded bg-tertiary-container/10 text-tertiary font-label-sm text-label-sm font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        WhatsApp Verified Business
                      </span>
                      <span className="px-space-xs py-0.5 rounded bg-error-container text-on-error-container font-label-sm text-label-sm font-semibold">
                        {activeTicket?.priority || 'High'} Priority
                      </span>
                    </div>
                    <div className="flex items-center gap-space-md text-outline font-label-sm text-label-sm mt-0.5 flex-wrap">
                      <span className="text-on-surface font-medium">{activeTicket?.customerName}</span>
                      <span>•</span>
                      <span>{activeTicket?.customerPhone || '+91 98450 12345'}</span>
                      <span>•</span>
                      <span>Bengaluru, KA 560001 (Indiranagar)</span>
                    </div>
                  </div>
                </div>

                {/* Agent Assignment & Actions */}
                <div className="flex items-center gap-space-sm self-start sm:self-center">
                  <div className="flex items-center gap-space-xs px-space-md py-1.5 rounded-lg bg-surface-container-high text-on-surface font-label-md text-label-md">
                    <Headphones className="w-4 h-4 text-primary" />
                    <span>Agent: <strong>{activeTicket?.assignedTo || 'Rahul Verma'}</strong></span>
                  </div>
                  <button
                    type="button"
                    onClick={() => showToast('Opening ticket menu options...')}
                    className="p-space-sm rounded-lg text-outline hover:text-on-surface hover:bg-surface-container-high transition-colors"
                    title="Ticket Options"
                  >
                    <MoreVertical className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Customer Order & Live Telemetry Card */}
              <div className="bg-surface-container-low rounded-xl p-space-md flex flex-col md:flex-row items-stretch md:items-center justify-between gap-space-md">
                <div className="flex items-center gap-space-md min-w-0">
                  <div className="w-14 h-14 rounded-lg bg-surface-container-lowest flex items-center justify-center shrink-0 border border-slate-200">
                    <FileText className="w-6 h-6 text-primary" />
                  </div>
                  <div className="flex flex-col min-w-0">
                    <div className="flex items-center gap-space-xs flex-wrap">
                      <span className="font-label-sm text-label-sm text-outline">Associated Order:</span>
                      <span className="font-body-md-bold text-primary font-semibold">
                        #{activeTicket?.orderId || 'BM-98241'}
                      </span>
                      <span className="px-space-xs py-0.5 rounded bg-secondary-fixed text-on-secondary-fixed-variant font-label-sm text-label-sm">
                        Payment Pending on App
                      </span>
                    </div>
                    <div className="font-title-md text-title-md text-on-surface font-semibold truncate">
                      {activeTicket?.subject}
                    </div>
                    <div className="flex items-center gap-space-md text-label-sm font-label-sm text-outline mt-0.5">
                      <span className="font-price-sm text-price-sm text-on-surface font-bold">₹17,499</span>
                      <span>•</span>
                      <span className="text-tertiary flex items-center gap-1 font-medium">
                        <Check className="w-3.5 h-3.5" />
                        ICICI Gateway: Payment Captured (UTR: 431988291045)
                      </span>
                    </div>
                  </div>
                </div>

                {/* Quick Resolution Bar Action */}
                <div className="shrink-0 flex items-center">
                  <button
                    type="button"
                    onClick={handleQuickReconcile}
                    className="w-full md:w-auto inline-flex items-center justify-center gap-space-xs px-space-lg py-space-sm rounded-xl bg-tertiary text-on-tertiary hover:bg-tertiary-container transition-all shadow-sm font-label-md text-label-md"
                  >
                    <CheckCircle2 className="w-[18px] h-[18px]" />
                    <span>Auto-Reconcile &amp; Confirm Order</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Conversation Timeline & Chat Feed */}
            <div className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col gap-space-lg min-h-[440px]">
              {/* Date separator */}
              <div className="flex items-center justify-center my-space-xs">
                <span className="px-space-md py-0.5 rounded-full bg-surface-container-high text-outline font-label-sm text-label-sm">
                  Today • 24 October 2024
                </span>
              </div>

              {/* Dynamic messages from active ticket */}
              {activeTicket?.messages?.map((msg) => {
                const isCustomer = msg.sender === 'customer';
                return (
                  <div
                    key={msg.id}
                    className={`flex items-start gap-space-md max-w-2xl ${
                      isCustomer ? '' : 'ml-auto flex-row-reverse'
                    }`}
                  >
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 font-bold text-label-sm ${
                        isCustomer
                          ? 'bg-tertiary-container/20 text-tertiary'
                          : 'bg-primary-fixed text-primary'
                      }`}
                    >
                      {isCustomer
                        ? activeTicket.customerName
                            ?.split(' ')
                            .map((n) => n[0])
                            .join('')
                            .slice(0, 2)
                            .toUpperCase() || 'CU'
                        : 'RV'}
                    </div>
                    <div className={`flex flex-col gap-space-xs ${isCustomer ? '' : 'items-end'}`}>
                      <div className="flex items-center gap-space-xs">
                        <span className="font-body-md-bold text-on-surface">{msg.senderName}</span>
                        <span className="font-label-sm text-label-sm text-tertiary flex items-center gap-0.5 font-medium">
                          <MessageSquare className="w-3 h-3" /> via WhatsApp
                        </span>
                        <span className="font-label-sm text-label-sm text-outline">
                          {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <div
                        className={`p-space-md text-on-surface font-body-md text-body-md shadow-sm rounded-2xl ${
                          isCustomer
                            ? 'bg-surface-container-low rounded-tl-none'
                            : 'bg-surface-container-high text-on-surface rounded-tr-none'
                        }`}
                      >
                        <p>{msg.text}</p>
                      </div>
                      {!isCustomer && (
                        <span className="font-label-sm text-label-sm text-tertiary flex items-center gap-0.5">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Delivered &amp; Read on WhatsApp
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}

              {/* System Reconciliation Telemetry Banner */}
              <div className="bg-tertiary-container/10 p-space-md rounded-xl flex items-center justify-between text-tertiary font-label-md text-label-md">
                <div className="flex items-center gap-space-sm">
                  <CheckCircle2 className="w-5 h-5" />
                  <span>
                    Payment Webhook Auto-Match: ICICI Gateway Captured ₹17,499.00 against order ref #BM-98241 at 02:43 PM
                  </span>
                </div>
                <span className="font-label-sm text-label-sm uppercase font-semibold tracking-wider">
                  Settlement Verified
                </span>
              </div>
            </div>

            {/* Composer & Omnichannel Actions Toolbar */}
            <form onSubmit={handleSendReply} className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm flex flex-col gap-space-sm">
              {/* Communication Channel Tabs */}
              <div className="flex items-center justify-between border-b border-surface-container-high pb-space-xs">
                <div className="flex items-center gap-space-sm">
                  <button
                    type="button"
                    onClick={() => setActiveChannel('whatsapp')}
                    className={`inline-flex items-center gap-space-xs px-space-md py-1.5 rounded-lg font-label-md text-label-md font-semibold transition-colors ${
                      activeChannel === 'whatsapp'
                        ? 'bg-tertiary-container/10 text-tertiary'
                        : 'text-outline hover:text-on-surface hover:bg-surface-container-high'
                    }`}
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>WhatsApp Reply</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveChannel('note')}
                    className={`inline-flex items-center gap-space-xs px-space-md py-1.5 rounded-lg font-label-md text-label-md font-semibold transition-colors ${
                      activeChannel === 'note'
                        ? 'bg-primary-container text-on-primary'
                        : 'text-outline hover:text-on-surface hover:bg-surface-container-high'
                    }`}
                  >
                    <FileText className="w-4 h-4" />
                    <span>Internal Staff Note</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveChannel('sms')}
                    className={`inline-flex items-center gap-space-xs px-space-md py-1.5 rounded-lg font-label-md text-label-md font-semibold transition-colors ${
                      activeChannel === 'sms'
                        ? 'bg-secondary-fixed text-on-secondary-fixed'
                        : 'text-outline hover:text-on-surface hover:bg-surface-container-high'
                    }`}
                  >
                    <Phone className="w-4 h-4" />
                    <span>SMS Notification</span>
                  </button>
                </div>
                {/* Canned Templates Dropdown */}
                <div className="relative">
                  <select
                    onChange={(e) => insertCanned(e.target.value)}
                    className="h-8 px-space-sm rounded-lg bg-surface-container-low text-on-surface font-label-sm text-label-sm focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer"
                  >
                    <option value="">+ Insert Canned Response</option>
                    <option value="upi-confirm">UPI Confirmation &amp; Tax Invoice</option>
                    <option value="rto-refund">RTO / Return Refund Timeline (24h)</option>
                    <option value="hub-delay">Bengaluru Rain / Weather Logistics Delay</option>
                  </select>
                </div>
              </div>

              {/* Text Input Box */}
              <div className="relative">
                <textarea
                  rows={3}
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder={`Type ${activeChannel === 'whatsapp' ? 'WhatsApp' : 'support'} message to ${activeTicket?.customerName || 'Customer'}...`}
                  className="w-full p-space-md rounded-xl bg-surface-container-low text-on-surface placeholder:text-outline font-body-md text-body-md focus:outline-none focus:ring-1 focus:ring-primary resize-none"
                />
              </div>

              {/* Composer Bottom Controls */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-space-md pt-space-xs">
                <div className="flex items-center gap-space-xs self-start sm:self-center">
                  <button
                    type="button"
                    onClick={() => showToast('Attaching GST invoice PDF to reply...')}
                    className="p-space-sm rounded-lg hover:bg-surface-container-high text-outline hover:text-on-surface"
                    title="Attach Document / Invoice PDF"
                  >
                    <Paperclip className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => showToast('Generated GST Tax Invoice link!')}
                    className="p-space-sm rounded-lg hover:bg-surface-container-high text-outline hover:text-on-surface"
                    title="Generate GST Tax Invoice"
                  >
                    <FileText className="w-5 h-5" />
                  </button>
                </div>
                <div className="flex items-center gap-space-sm w-full sm:w-auto justify-end">
                  <button
                    type="submit"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-space-xs px-space-xl py-2.5 rounded-xl bg-primary text-on-primary hover:bg-primary-container transition-all shadow-md font-body-md-bold text-body-md"
                  >
                    <Send className="w-4 h-4" />
                    <span>Send via WhatsApp Desk</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
