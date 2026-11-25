'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  RefreshCw,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  Clock,
  Truck,
  IndianRupee,
  AlertCircle,
  Eye,
  ChevronRight,
  X,
  Package,
  Calendar,
  User,
  Phone,
  MapPin,
  Camera,
  ShieldCheck,
  ArrowUpRight,
  RotateCcw,
} from 'lucide-react';
import { useAdmin } from '../../../store/adminContext';
import { formatINR } from '../../../lib/formatters';

/**
 * Screen: Returns, Refunds and Reverse Logistics
 * Note: No reference screen in Stitch; built from existing admin patterns (/orders, /customers, /delivery-partners).
 */
export default function ReturnsPage() {
  const {
    returns,
    deliveryPartners,
    approveReturn,
    rejectReturn,
    scheduleReturnPickup,
    markReturnReceived,
    issueReturnRefund,
  } = useAdmin();

  // Filters & Search
  const [activeTab, setActiveTab] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedReturn, setSelectedReturn] = useState(null);

  // Modal / Drawer Action Inputs
  const [rejectReasonInput, setRejectReasonInput] = useState('');
  const [showRejectModal, setShowRejectModal] = useState(false);

  const [selectedPartnerId, setSelectedPartnerId] = useState('');
  const [pickupDateInput, setPickupDateInput] = useState('Tomorrow (10 AM - 2 PM)');
  const [showScheduleModal, setShowScheduleModal] = useState(false);

  const [refundMethodInput, setRefundMethodInput] = useState('UPI');
  const [refundAmountInput, setRefundAmountInput] = useState('');
  const [showRefundModal, setShowRefundModal] = useState(false);

  const tabs = ['All', 'Requested', 'Approved', 'Pickup Scheduled', 'Received', 'Refunded', 'Rejected'];

  // Filtering
  const filteredReturns = returns.filter((item) => {
    const matchesTab = activeTab === 'All' || item.status === activeTab;
    const query = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !query ||
      item.id.toLowerCase().includes(query) ||
      item.orderId.toLowerCase().includes(query) ||
      item.customerName.toLowerCase().includes(query) ||
      item.reason.toLowerCase().includes(query);
    return matchesTab && matchesSearch;
  });

  // KPI calculations
  const totalRequests = returns.length;
  const pendingPickupCount = returns.filter((r) => r.status === 'Pickup Scheduled').length;
  const inInspectionCount = returns.filter((r) => r.status === 'Received').length;
  const totalRefundedMtd = returns
    .filter((r) => r.status === 'Refunded')
    .reduce((acc, r) => acc + (Number(r.refundAmount) || 0), 0);

  // Status color styles matching Stitch tokens
  const getStatusBadge = (status) => {
    switch (status) {
      case 'Requested':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'Approved':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'Pickup Scheduled':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'Received':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200';
      case 'Refunded':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Rejected':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      default:
        return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  const handleOpenDrawer = (item) => {
    setSelectedReturn(item);
    setRefundAmountInput(String(item.refundAmount || 0));
  };

  const handleApprove = (retId) => {
    approveReturn(retId);
    setSelectedReturn((prev) => (prev ? { ...prev, status: 'Approved' } : null));
  };

  const handleRejectConfirm = () => {
    if (!selectedReturn || !rejectReasonInput.trim()) return;
    rejectReturn(selectedReturn.id, rejectReasonInput);
    setSelectedReturn((prev) =>
      prev ? { ...prev, status: 'Rejected', rejectReason: rejectReasonInput } : null
    );
    setShowRejectModal(false);
    setRejectReasonInput('');
  };

  const handleScheduleConfirm = () => {
    if (!selectedReturn) return;
    const partner = deliveryPartners.find((p) => p.id === selectedPartnerId) || {
      id: 'DP-DEL',
      name: 'Delhivery Surface Reverse',
    };
    scheduleReturnPickup(selectedReturn.id, partner.id, partner.name, pickupDateInput);
    setSelectedReturn((prev) =>
      prev
        ? {
            ...prev,
            status: 'Pickup Scheduled',
            assignedPartner: { id: partner.id, name: partner.name, scheduledDate: pickupDateInput },
          }
        : null
    );
    setShowScheduleModal(false);
  };

  const handleMarkReceived = (retId) => {
    markReturnReceived(retId, 'Item arrived at Bangalore Hub; QC verification passed.');
    setSelectedReturn((prev) => (prev ? { ...prev, status: 'Received' } : null));
  };

  const handleRefundConfirm = () => {
    if (!selectedReturn) return;
    const amount = Number(refundAmountInput) || selectedReturn.refundAmount;
    issueReturnRefund(selectedReturn.id, refundMethodInput, amount);
    setSelectedReturn((prev) =>
      prev
        ? {
            ...prev,
            status: 'Refunded',
            refundMethod: refundMethodInput,
            refundAmount: amount,
            refundUtr: `UPI-REF-${Date.now().toString().slice(-8)}`,
          }
        : null
    );
    setShowRefundModal(false);
  };

  return (
    <div className="space-y-6">
      {/* Breadcrumb & Screen Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-outline mb-1 font-medium">
            <Link href="/dashboard" className="hover:text-primary transition-colors">
              Console
            </Link>
            <span>/</span>
            <span className="text-on-surface">Logistics & Patrons</span>
            <span>/</span>
            <span className="text-primary font-semibold">Returns & Reverse Logistics</span>
          </div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-2xl font-bold text-on-surface tracking-tight">
              Returns, Refunds & Reverse Logistics
            </h1>
          </div>
          <p className="text-sm text-on-surface-variant mt-0.5">
            Customer return requests, inspection queue, reverse courier pickup dispatch, and instant UPI refund disbursement.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              const csvData = returns.map(
                (r) => `${r.id},${r.orderId},"${r.customerName}",${r.status},₹${r.refundAmount}`
              );
              const blob = new Blob([['ID,Order,Customer,Status,RefundAmount', ...csvData].join('\n')], {
                type: 'text/csv',
              });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = `returns-export-${new Date().toISOString().split('T')[0]}.csv`;
              a.click();
            }}
            className="px-4 py-2 text-sm font-semibold text-primary bg-primary/10 hover:bg-primary/20 rounded-lg transition-colors flex items-center gap-2"
          >
            <ArrowUpRight className="w-4 h-4" />
            Export Manifest
          </button>
        </div>
      </div>

      {/* 4 KPI Telemetry Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-surface-container-lowest p-5 rounded-xl border border-outline-variant shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">
              Total Returns (MTD)
            </p>
            <h3 className="text-2xl font-bold text-on-surface mt-1">{totalRequests}</h3>
            <p className="text-xs text-emerald-600 mt-1 font-medium flex items-center gap-1">
              <span>3.1% return rate (Within 4% SLA target)</span>
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <RefreshCw className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-surface-container-lowest p-5 rounded-xl border border-outline-variant shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">
              Pickup Scheduled
            </p>
            <h3 className="text-2xl font-bold text-on-surface mt-1">{pendingPickupCount}</h3>
            <p className="text-xs text-purple-600 mt-1 font-medium">
              Delhivery & BlueDart Reverse Hub
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
            <Truck className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-surface-container-lowest p-5 rounded-xl border border-outline-variant shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">
              In QC Inspection
            </p>
            <h3 className="text-2xl font-bold text-on-surface mt-1">{inInspectionCount}</h3>
            <p className="text-xs text-amber-600 mt-1 font-medium">Warehouse Gatekeeping</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <Clock className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-surface-container-lowest p-5 rounded-xl border border-outline-variant shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">
              Refunds Disbursed
            </p>
            <h3 className="text-2xl font-bold text-on-surface mt-1">{formatINR(totalRefundedMtd)}</h3>
            <p className="text-xs text-emerald-600 mt-1 font-medium flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Instant UPI UTR settlements</span>
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <IndianRupee className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Filter Tabs & Search Bar */}
      <div className="bg-surface-container-lowest p-4 rounded-xl border border-outline-variant shadow-sm space-y-4">
        <div className="flex flex-wrap items-center gap-2 border-b border-outline-variant pb-3">
          {tabs.map((tab) => {
            const count =
              tab === 'All' ? returns.length : returns.filter((r) => r.status === tab).length;
            const active = activeTab === tab;
            return (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-2 ${
                  active
                    ? 'bg-primary text-white shadow-sm'
                    : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container-high'
                }`}
              >
                <span>{tab}</span>
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                    active ? 'bg-white/20 text-white' : 'bg-outline-variant/60 text-on-surface'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-outline" />
            <input
              type="text"
              placeholder="Search by Return ID, Order #, customer name, SKU or reason..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-surface-container-low border border-outline-variant rounded-lg text-sm text-on-surface placeholder:text-outline focus:outline-none focus:border-primary"
            />
          </div>
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="px-3 py-2 text-xs font-medium text-on-surface-variant hover:bg-surface-container-high rounded-lg"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Returns Data Table */}
      <div className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-on-surface">
            <thead className="bg-surface-container-low text-xs font-semibold text-on-surface-variant uppercase tracking-wider border-b border-outline-variant">
              <tr>
                <th className="px-4 py-3.5">Return ID</th>
                <th className="px-4 py-3.5">Order Link</th>
                <th className="px-4 py-3.5">Customer</th>
                <th className="px-4 py-3.5">Item & Reason</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Refund (INR)</th>
                <th className="px-4 py-3.5">Date</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {filteredReturns.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center text-on-surface-variant">
                    <AlertCircle className="w-8 h-8 text-outline mx-auto mb-2" />
                    <p className="font-medium">No return requests found</p>
                    <p className="text-xs text-outline mt-0.5">Try adjusting your tab or search filters.</p>
                  </td>
                </tr>
              ) : (
                filteredReturns.map((item) => {
                  const firstItem = item.items[0] || {};
                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-surface-container-low/60 transition-colors cursor-pointer"
                      onClick={() => handleOpenDrawer(item)}
                    >
                      <td className="px-4 py-3 font-semibold text-primary">{item.id}</td>
                      <td className="px-4 py-3">
                        <span className="font-mono text-xs font-medium text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
                          {item.orderId}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-on-surface">{item.customerName}</div>
                        <div className="text-xs text-outline">
                          {item.city} ({item.pincode})
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2 max-w-xs">
                          {firstItem.image && (
                            <img
                              src={firstItem.image}
                              alt={firstItem.title}
                              className="w-8 h-8 rounded object-cover border border-outline-variant shrink-0"
                            />
                          )}
                          <div className="truncate">
                            <div className="font-medium text-xs truncate">{firstItem.title}</div>
                            <div className="text-[11px] text-on-surface-variant truncate">
                              Reason: {item.reason}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getStatusBadge(
                            item.status
                          )}`}
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-current" />
                          {item.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-semibold text-on-surface">
                        {formatINR(item.refundAmount)}
                      </td>
                      <td className="px-4 py-3 text-xs text-on-surface-variant">
                        {item.requestedAt.split('T')[0]}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenDrawer(item);
                          }}
                          className="px-3 py-1 text-xs font-semibold text-primary hover:bg-primary/10 rounded-lg transition-colors flex items-center gap-1 ml-auto"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Inspect</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Slide-in Detail Drawer */}
      {selectedReturn && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/50 backdrop-blur-xs animate-fade-in">
          <div
            className="w-full max-w-xl bg-surface-container-lowest h-full shadow-2xl flex flex-col border-l border-outline-variant overflow-y-auto animate-slide-left"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drawer Header */}
            <div className="p-5 border-b border-outline-variant flex items-center justify-between sticky top-0 bg-surface-container-lowest z-10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center font-bold">
                  <RefreshCw className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-on-surface flex items-center gap-2">
                    {selectedReturn.id}
                    <span
                      className={`text-xs px-2.5 py-0.5 rounded-full font-semibold border ${getStatusBadge(
                        selectedReturn.status
                      )}`}
                    >
                      {selectedReturn.status}
                    </span>
                  </h3>
                  <p className="text-xs text-outline">
                    Raised on {new Date(selectedReturn.requestedAt).toLocaleString('en-IN')}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedReturn(null)}
                className="p-1.5 rounded-lg hover:bg-surface-container-high text-on-surface-variant"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Drawer Body Content */}
            <div className="p-5 space-y-6 flex-1">
              {/* Linked Order & Customer Context */}
              <div className="bg-surface-container-low p-4 rounded-xl border border-outline-variant space-y-2">
                <div className="flex items-center justify-between text-xs text-outline">
                  <span>Linked Order Reference</span>
                  <Link
                    href={`/orders`}
                    className="font-mono text-primary font-semibold hover:underline flex items-center gap-1"
                  >
                    {selectedReturn.orderId}
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
                <div className="border-t border-outline-variant/60 pt-2 flex items-center justify-between">
                  <div>
                    <h4 className="font-semibold text-sm text-on-surface">
                      {selectedReturn.customerName}
                    </h4>
                    <p className="text-xs text-on-surface-variant">{selectedReturn.customerPhone}</p>
                    <p className="text-xs text-outline">
                      {selectedReturn.city}, PIN {selectedReturn.pincode}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-semibold text-outline uppercase block">
                      Refund Due
                    </span>
                    <span className="text-lg font-bold text-emerald-600">
                      {formatINR(selectedReturn.refundAmount)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Items in Return */}
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-outline mb-2">
                  Items to Return ({selectedReturn.items.length})
                </h4>
                <div className="space-y-2">
                  {selectedReturn.items.map((it, idx) => (
                    <div
                      key={idx}
                      className="p-3 bg-surface-container-lowest border border-outline-variant rounded-xl flex items-center gap-3"
                    >
                      <img
                        src={it.image}
                        alt={it.title}
                        className="w-12 h-12 rounded-lg object-cover border border-outline-variant shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <h5 className="font-semibold text-sm text-on-surface truncate">{it.title}</h5>
                        <div className="flex items-center gap-3 text-xs text-on-surface-variant mt-0.5">
                          <span className="font-mono text-outline">SKU: {it.sku}</span>
                          <span>•</span>
                          <span>Qty: {it.qty}</span>
                          <span>•</span>
                          <span className="font-bold text-on-surface">{formatINR(it.price)}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Customer Reason & Uploaded Photos */}
              <div className="bg-amber-50/60 p-4 rounded-xl border border-amber-200 space-y-2">
                <div className="flex items-center gap-2 text-amber-800 font-semibold text-xs uppercase tracking-wide">
                  <AlertCircle className="w-4 h-4" />
                  <span>Customer Reason for Return</span>
                </div>
                <p className="font-bold text-sm text-amber-950">{selectedReturn.reason}</p>
                {selectedReturn.customerComment && (
                  <p className="text-xs text-amber-900 bg-white/60 p-2.5 rounded-lg border border-amber-200/60 italic">
                    "{selectedReturn.customerComment}"
                  </p>
                )}

                {selectedReturn.photos && selectedReturn.photos.length > 0 && (
                  <div className="pt-2">
                    <span className="text-[11px] font-semibold text-amber-800 uppercase block mb-1.5">
                      Customer Defect Photos ({selectedReturn.photos.length})
                    </span>
                    <div className="flex gap-2">
                      {selectedReturn.photos.map((ph, i) => (
                        <a
                          key={i}
                          href={ph}
                          target="_blank"
                          rel="noreferrer"
                          className="relative group rounded-lg overflow-hidden border border-amber-300 w-16 h-16 shrink-0 block"
                        >
                          <img
                            src={ph}
                            alt="Proof"
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                          />
                          <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <Eye className="w-4 h-4 text-white" />
                          </div>
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Reverse Logistics Assignment info if scheduled */}
              {selectedReturn.assignedPartner && (
                <div className="p-4 bg-purple-50 rounded-xl border border-purple-200 space-y-2 text-xs">
                  <div className="flex items-center gap-2 text-purple-900 font-bold">
                    <Truck className="w-4 h-4" />
                    <span>Reverse Courier Assigned</span>
                  </div>
                  <p className="font-semibold text-purple-950">
                    {selectedReturn.assignedPartner.name}
                  </p>
                  <p className="text-purple-800">
                    Slot: {selectedReturn.assignedPartner.scheduledDate}
                  </p>
                </div>
              )}

              {/* Status Stepper History */}
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-outline mb-3">
                  Return Status Lifecycle History
                </h4>
                <div className="space-y-3 relative pl-6 before:content-[''] before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-outline-variant">
                  {selectedReturn.history.map((hist, idx) => (
                    <div key={idx} className="relative">
                      <div className="absolute -left-6 top-1 w-3 h-3 rounded-full bg-primary border-2 border-white shadow-xs" />
                      <div className="text-xs font-semibold text-on-surface">{hist.stage}</div>
                      <div className="text-[11px] text-outline">
                        {new Date(hist.timestamp).toLocaleString('en-IN')}
                      </div>
                      <div className="text-xs text-on-surface-variant mt-0.5">{hist.note}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Drawer Actions Footer */}
            <div className="p-4 border-t border-outline-variant bg-surface-container-low flex flex-wrap items-center gap-2 sticky bottom-0">
              {selectedReturn.status === 'Requested' && (
                <>
                  <button
                    onClick={() => handleApprove(selectedReturn.id)}
                    className="flex-1 py-2.5 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm transition-colors flex items-center justify-center gap-2 shadow-sm"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Approve Return
                  </button>
                  <button
                    onClick={() => setShowRejectModal(true)}
                    className="py-2.5 px-4 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 font-semibold text-sm transition-colors flex items-center justify-center gap-1.5"
                  >
                    <XCircle className="w-4 h-4" />
                    Reject
                  </button>
                </>
              )}

              {selectedReturn.status === 'Approved' && (
                <button
                  onClick={() => setShowScheduleModal(true)}
                  className="flex-1 py-2.5 px-4 rounded-lg bg-purple-600 hover:bg-purple-700 text-white font-semibold text-sm transition-colors flex items-center justify-center gap-2 shadow-sm"
                >
                  <Truck className="w-4 h-4" />
                  Schedule Courier Pickup
                </button>
              )}

              {selectedReturn.status === 'Pickup Scheduled' && (
                <button
                  onClick={() => handleMarkReceived(selectedReturn.id)}
                  className="flex-1 py-2.5 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm transition-colors flex items-center justify-center gap-2 shadow-sm"
                >
                  <Package className="w-4 h-4" />
                  Mark as Received & Pass QC
                </button>
              )}

              {selectedReturn.status === 'Received' && (
                <button
                  onClick={() => setShowRefundModal(true)}
                  className="flex-1 py-2.5 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm transition-colors flex items-center justify-center gap-2 shadow-sm"
                >
                  <IndianRupee className="w-4 h-4" />
                  Disburse Instant Refund
                </button>
              )}

              {selectedReturn.status === 'Refunded' && (
                <div className="w-full text-center py-2 text-xs text-emerald-700 font-semibold bg-emerald-50 rounded-lg border border-emerald-200">
                  Refund of {formatINR(selectedReturn.refundAmount)} Disbursed (UTR:{' '}
                  {selectedReturn.refundUtr || 'N/A'})
                </div>
              )}

              {selectedReturn.status === 'Rejected' && (
                <div className="w-full text-center py-2 text-xs text-rose-700 font-semibold bg-rose-50 rounded-lg border border-rose-200">
                  Return Rejected: {selectedReturn.rejectReason || 'Policy window lapsed'}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Reject Modal */}
      {showRejectModal && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="bg-surface-container-lowest max-w-md w-full rounded-2xl p-6 shadow-2xl border border-outline-variant space-y-4 animate-scale-up">
            <div className="flex items-center gap-3 text-rose-600">
              <AlertCircle className="w-6 h-6" />
              <h3 className="font-bold text-lg text-on-surface">Reject Return Request</h3>
            </div>
            <p className="text-sm text-on-surface-variant">
              Please provide a clear justification why this return request is being rejected. This reason will be logged in the audit trail and sent to the customer.
            </p>
            <div>
              <label className="block text-xs font-semibold text-on-surface mb-1">
                Rejection Reason (Mandatory)
              </label>
              <textarea
                rows={3}
                placeholder="e.g. Item returned outside 7-day policy window, or physical damage caused by improper usage..."
                value={rejectReasonInput}
                onChange={(e) => setRejectReasonInput(e.target.value)}
                className="w-full p-2.5 bg-surface-container-low border border-outline-variant rounded-lg text-sm text-on-surface focus:outline-none focus:border-rose-500"
              />
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setShowRejectModal(false)}
                className="px-4 py-2 text-sm font-semibold text-on-surface-variant hover:bg-surface-container-high rounded-lg"
              >
                Cancel
              </button>
              <button
                disabled={!rejectReasonInput.trim()}
                onClick={handleRejectConfirm}
                className="px-4 py-2 text-sm font-semibold text-white bg-rose-600 hover:bg-rose-700 disabled:opacity-50 rounded-lg shadow-sm"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Schedule Pickup Modal */}
      {showScheduleModal && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="bg-surface-container-lowest max-w-md w-full rounded-2xl p-6 shadow-2xl border border-outline-variant space-y-4 animate-scale-up">
            <div className="flex items-center gap-3 text-purple-600">
              <Truck className="w-6 h-6" />
              <h3 className="font-bold text-lg text-on-surface">Schedule Reverse Pickup</h3>
            </div>
            <p className="text-sm text-on-surface-variant">
              Select an integrated courier partner or local fleet rider to pick up the item from{' '}
              <span className="font-semibold text-on-surface">{selectedReturn?.customerName}</span>.
            </p>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-on-surface mb-1">
                  Courier Partner
                </label>
                <select
                  value={selectedPartnerId}
                  onChange={(e) => setSelectedPartnerId(e.target.value)}
                  className="w-full p-2.5 bg-surface-container-low border border-outline-variant rounded-lg text-sm text-on-surface focus:outline-none focus:border-primary"
                >
                  <option value="">Delhivery Reverse Surface (Default)</option>
                  <option value="DP-BD">BlueDart Apex Reverse</option>
                  <option value="DP-SF">Shadowfax Quick City Return</option>
                  {deliveryPartners.map((dp) => (
                    <option key={dp.id} value={dp.id}>
                      {dp.name} ({dp.vehicleType || 'Courier'})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-on-surface mb-1">
                  Pickup Slot / Date
                </label>
                <input
                  type="text"
                  value={pickupDateInput}
                  onChange={(e) => setPickupDateInput(e.target.value)}
                  className="w-full p-2.5 bg-surface-container-low border border-outline-variant rounded-lg text-sm text-on-surface focus:outline-none focus:border-primary"
                />
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setShowScheduleModal(false)}
                className="px-4 py-2 text-sm font-semibold text-on-surface-variant hover:bg-surface-container-high rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={handleScheduleConfirm}
                className="px-4 py-2 text-sm font-semibold text-white bg-purple-600 hover:bg-purple-700 rounded-lg shadow-sm"
              >
                Confirm Pickup Slot
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Disburse Refund Modal */}
      {showRefundModal && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="bg-surface-container-lowest max-w-md w-full rounded-2xl p-6 shadow-2xl border border-outline-variant space-y-4 animate-scale-up">
            <div className="flex items-center gap-3 text-emerald-600">
              <IndianRupee className="w-6 h-6" />
              <h3 className="font-bold text-lg text-on-surface">Disburse Customer Refund</h3>
            </div>
            <p className="text-sm text-on-surface-variant">
              Confirm the settlement amount and payment method for Return{' '}
              <span className="font-semibold text-on-surface">{selectedReturn?.id}</span>.
            </p>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-on-surface mb-1">
                  Refund Method
                </label>
                <select
                  value={refundMethodInput}
                  onChange={(e) => setRefundMethodInput(e.target.value)}
                  className="w-full p-2.5 bg-surface-container-low border border-outline-variant rounded-lg text-sm text-on-surface focus:outline-none focus:border-primary"
                >
                  <option value="UPI">UPI (Instant VPA Settlement)</option>
                  <option value="Original Payment Method">Original Payment Method (Card / Netbanking)</option>
                  <option value="Store Credit">Store Credit / Wallet Balance</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-on-surface mb-1">
                  Refund Amount (₹)
                </label>
                <input
                  type="number"
                  value={refundAmountInput}
                  onChange={(e) => setRefundAmountInput(e.target.value)}
                  className="w-full p-2.5 bg-surface-container-low border border-outline-variant rounded-lg text-sm font-bold text-on-surface focus:outline-none focus:border-primary"
                />
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setShowRefundModal(false)}
                className="px-4 py-2 text-sm font-semibold text-on-surface-variant hover:bg-surface-container-high rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={handleRefundConfirm}
                className="px-4 py-2 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-sm"
              >
                Issue ₹{refundAmountInput} Refund
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
