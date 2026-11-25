'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ChevronRight,
  Shield,
  ShieldCheck,
  Lock,
  Download,
  Building2,
  TrendingUp,
  PieChart,
  Truck,
  RotateCcw,
  Wallet,
  FileText,
  CheckCircle2,
  Clock,
  QrCode,
  CreditCard,
  Smartphone,
  Send,
  Check,
  Copy,
  Upload,
  Activity,
  ChevronDown,
} from 'lucide-react';
import { useAdmin } from '../../../store/adminContext';
import { deliveryAdminService } from '../../../lib/api/services/operationalServices';

export default function PaymentsSettlementsPage() {
  const { showToast } = useAdmin();
  const [activeTab, setActiveTab] = useState('transactions');
  const [filterRail, setFilterRail] = useState('all');
  const [refundQuantum, setRefundQuantum] = useState('2,899.00');
  const [refundReason, setRefundReason] = useState('damaged');
  const [refundRail, setRefundRail] = useState('upi');
  const [codMatrix, setCodMatrix] = useState(null);

  React.useEffect(() => {
    deliveryAdminService
      .getCodMatrix()
      .then((res) => setCodMatrix(res.data?.data || res.data || null))
      .catch(() => {});
  }, []);

  const handleRefund = (e) => {
    e.preventDefault();
    showToast(`Instant UPI refund of ₹${refundQuantum} executed for Order #BM-97812! VPA: vikram.roy@okhdfcbank`);
  };

  return (
    <div className="flex flex-col w-full">
      {/* Top Command Strip & Breadcrumbs */}
      <section className="px-space-2xl pt-space-lg pb-space-md bg-surface-container-low flex flex-col gap-space-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-space-xs text-on-surface-variant font-label-md text-label-md">
            <Link href="/" className="hover:text-primary cursor-pointer transition-colors">
              Admin
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-outline" />
            <span className="hover:text-primary cursor-pointer transition-colors">Payments &amp; Settlements</span>
            <ChevronRight className="w-3.5 h-3.5 text-outline" />
            <span className="text-on-surface font-semibold">Transactions &amp; Reconciliation</span>
          </div>
          <div className="flex items-center gap-space-xs text-outline font-label-sm text-label-sm">
            <Lock className="w-3.5 h-3.5 text-tertiary" />
            <span>RBI Compliant • 256-bit Encrypted Settlement Vault</span>
          </div>
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-space-md mt-space-xs">
          <div className="flex flex-col">
            <div className="flex items-center gap-space-md">
              <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight">
                Payments &amp; Financial Settlements
              </h1>
              <span className="inline-flex items-center gap-1.5 px-space-md py-0.5 rounded-full bg-tertiary/10 text-tertiary font-label-sm text-label-sm font-semibold">
                <span className="w-2 h-2 rounded-full bg-tertiary animate-pulse"></span>
                NEFT / RTGS Batches Active
              </span>
            </div>
            <p className="font-body-md text-body-md text-on-surface-variant mt-0.5">
              Real-time payment gateway ledger, COD courier remittances, and UPI instant reverse payouts for Diwali peak trading.
            </p>
          </div>
          <div className="flex items-center gap-space-md shrink-0">
            <button
              type="button"
              onClick={() => showToast('Downloading Settlement Ledger CSV...')}
              className="inline-flex items-center gap-space-sm px-space-lg py-2.5 rounded-xl bg-surface-container-highest text-on-surface hover:bg-surface-container-high transition-colors font-body-md-bold text-body-md-bold shadow-sm"
            >
              <Download className="w-[18px] h-[18px]" />
              <span>Download Settlement Ledger (CSV)</span>
            </button>
            <button
              type="button"
              onClick={() => showToast('Initiating bulk reconciliation audit across Razorpay, Cashfree & PayU rails...')}
              className="inline-flex items-center gap-space-sm px-space-lg py-2.5 rounded-xl bg-primary text-on-primary hover:bg-primary-container transition-colors font-body-md-bold text-body-md-bold shadow-sm"
            >
              <Building2 className="w-[18px] h-[18px]" />
              <span>Initiate Bulk Gateway Audit</span>
            </button>
          </div>
        </div>
      </section>

      {/* Main Content Space */}
      <div className="px-space-2xl py-space-xl flex flex-col gap-space-2xl">
        {/* Financial KPI Metric Cards (5 Cards Bento) */}
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-space-md">
          {/* Card 1: Gross Settlements */}
          <div className="flex flex-col justify-between p-space-lg rounded-xl bg-surface-container-lowest shadow-sm hover:shadow-md transition-shadow relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-bl-full pointer-events-none"></div>
            <div>
              <div className="flex items-center justify-between text-on-surface-variant">
                <span className="font-label-md text-label-md uppercase tracking-wider text-outline font-bold">
                  Gross Settlements
                </span>
                <Wallet className="w-5 h-5 text-primary" />
              </div>
              <div className="mt-space-md flex items-baseline gap-1">
                <span className="font-price-lg text-price-lg text-on-surface tracking-tight">₹18,45,290</span>
              </div>
              <div className="flex items-center gap-1 mt-1 font-label-sm text-label-sm text-tertiary">
                <TrendingUp className="w-3.5 h-3.5" />
                <span className="font-bold">+34.8%</span>
                <span className="text-outline">Diwali Month to Date</span>
              </div>
            </div>
            <div className="mt-space-lg pt-space-xs flex items-center justify-between text-outline font-label-sm text-label-sm">
              <span>ICICI Hub Current A/C</span>
              <span className="text-primary font-semibold">T+1 Cyclical</span>
            </div>
          </div>

          {/* Card 2: Payment Rail Split Breakdown */}
          <div className="flex flex-col justify-between p-space-lg rounded-xl bg-surface-container-lowest shadow-sm hover:shadow-md transition-shadow">
            <div>
              <div className="flex items-center justify-between text-on-surface-variant">
                <span className="font-label-md text-label-md uppercase tracking-wider text-outline font-bold">
                  Rail Distribution
                </span>
                <PieChart className="w-5 h-5 text-secondary" />
              </div>
              <div className="mt-space-sm flex items-baseline gap-1">
                <span className="font-headline-sm text-headline-sm text-on-surface">UPI Dominance 62%</span>
              </div>
              <div className="w-full bg-surface-container h-2 rounded-full mt-2 overflow-hidden flex">
                <div className="bg-primary h-full" style={{ width: '62%' }} title="UPI: ₹11,44,080"></div>
                <div className="bg-secondary-container h-full" style={{ width: '22%' }} title="Cards: ₹4,05,960"></div>
                <div className="bg-tertiary h-full" style={{ width: '6%' }} title="NetBanking: 6%"></div>
                <div className="bg-outline h-full" style={{ width: '10%' }} title="COD: ₹1,84,530"></div>
              </div>
            </div>
            <div className="mt-space-md grid grid-cols-2 gap-1 text-[11px] text-on-surface-variant font-label-sm">
              <div className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-primary shrink-0"></span>
                <span>UPI: ₹11.44L</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-secondary-container shrink-0"></span>
                <span>Cards: ₹4.06L</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-tertiary shrink-0"></span>
                <span>NB: 6%</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-outline shrink-0"></span>
                <span>COD: ₹1.85L</span>
              </div>
            </div>
          </div>

          {/* Card 3: Outstanding COD with Couriers */}
          <div className="flex flex-col justify-between p-space-lg rounded-xl bg-surface-container-lowest shadow-sm hover:shadow-md transition-shadow relative overflow-hidden">
            <div className="absolute -right-4 -top-4 w-16 h-16 bg-secondary-container/10 rounded-full pointer-events-none"></div>
            <div>
              <div className="flex items-center justify-between text-on-surface-variant">
                <span className="font-label-md text-label-md uppercase tracking-wider text-outline font-bold">
                  Outstanding COD
                </span>
                <Truck className="w-5 h-5 text-secondary" />
              </div>
              <div className="mt-space-md flex items-baseline gap-1">
                <span className="font-price-lg text-price-lg text-secondary">
                  ₹{codMatrix ? ((codMatrix.totalCashInHandPaise || 0) / 100).toLocaleString('en-IN', { minimumFractionDigits: 2 }) : '0.00'}
                </span>
              </div>
              <div className="flex items-center gap-1 mt-1 font-label-sm text-label-sm text-secondary">
                <Clock className="w-3.5 h-3.5" />
                <span className="font-bold">42 Delivered Parcels</span>
              </div>
            </div>
            <div className="mt-space-lg pt-space-xs flex items-center justify-between font-label-sm text-label-sm text-outline">
              <span>Remittance SLA: 48h</span>
              <span className="text-error font-semibold">₹14k Overdue</span>
            </div>
          </div>

          {/* Card 4: Processed Refunds */}
          <div className="flex flex-col justify-between p-space-lg rounded-xl bg-surface-container-lowest shadow-sm hover:shadow-md transition-shadow">
            <div>
              <div className="flex items-center justify-between text-on-surface-variant">
                <span className="font-label-md text-label-md uppercase tracking-wider text-outline font-bold">
                  Refunds Disbursed
                </span>
                <RotateCcw className="w-5 h-5 text-tertiary" />
              </div>
              <div className="mt-space-md flex items-baseline gap-1">
                <span className="font-price-lg text-price-lg text-on-surface">₹18,450</span>
              </div>
              <div className="flex items-center gap-1 mt-1 font-label-sm text-label-sm text-tertiary">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span className="font-bold">100% Back to Source</span>
              </div>
            </div>
            <div className="mt-space-lg pt-space-xs flex items-center justify-between font-label-sm text-label-sm text-outline">
              <span>Avg Turnaround</span>
              <span className="text-on-surface font-semibold">14m 20s (Instant UPI)</span>
            </div>
          </div>

          {/* Card 5: Gateway Rolling Reserve */}
          <div className="flex flex-col justify-between p-space-lg rounded-xl bg-surface-container-lowest shadow-sm hover:shadow-md transition-shadow">
            <div>
              <div className="flex items-center justify-between text-on-surface-variant">
                <span className="font-label-md text-label-md uppercase tracking-wider text-outline font-bold">
                  Rolling Reserve
                </span>
                <ShieldCheck className="w-5 h-5 text-outline" />
              </div>
              <div className="mt-space-md flex items-baseline gap-1">
                <span className="font-price-lg text-price-lg text-on-surface">₹25,000</span>
              </div>
              <div className="flex items-center gap-1 mt-1 font-label-sm text-label-sm text-outline">
                <Shield className="w-3.5 h-3.5" />
                <span>0.5% Escrow Withholding</span>
              </div>
            </div>
            <div className="mt-space-lg pt-space-xs flex items-center justify-between font-label-sm text-label-sm text-outline">
              <span>Razorpay / Cashfree</span>
              <span className="text-tertiary font-semibold">Release in 14d</span>
            </div>
          </div>
        </section>

        {/* Navigation Tabs for Settlement Sub-modules */}
        <div className="flex items-center gap-space-sm p-1 rounded-xl bg-surface-container-high w-fit shadow-inner">
          <button
            type="button"
            onClick={() => setActiveTab('transactions')}
            className={`px-space-lg py-2 rounded-lg font-body-md text-body-md transition-all flex items-center gap-space-xs ${
              activeTab === 'transactions'
                ? 'font-body-md-bold text-on-primary bg-primary shadow-sm'
                : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low'
            }`}
          >
            <FileText className="w-[18px] h-[18px]" />
            <span>All Transactions</span>
            <span className="ml-1 px-1.5 py-0.2 rounded-full bg-on-primary/20 text-on-primary font-label-sm text-[10px]">
              1,840
            </span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('cod')}
            className={`px-space-lg py-2 rounded-lg font-body-md text-body-md transition-all flex items-center gap-space-xs ${
              activeTab === 'cod'
                ? 'font-body-md-bold text-on-primary bg-primary shadow-sm'
                : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low'
            }`}
          >
            <span>₹</span>
            <span>COD Cash Reconciliation</span>
            <span className="ml-1 px-1.5 py-0.2 rounded-full bg-secondary-fixed text-on-secondary-fixed font-label-sm text-[10px] font-bold">
              48 Pending
            </span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('refunds')}
            className={`px-space-lg py-2 rounded-lg font-body-md text-body-md transition-all flex items-center gap-space-xs ${
              activeTab === 'refunds'
                ? 'font-body-md-bold text-on-primary bg-primary shadow-sm'
                : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low'
            }`}
          >
            <RotateCcw className="w-[18px] h-[18px]" />
            <span>Refund Disbursements</span>
            <span className="ml-1 px-1.5 py-0.2 rounded-full bg-surface-container-highest text-on-surface font-label-sm text-[10px]">
              32
            </span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('batches')}
            className={`px-space-lg py-2 rounded-lg font-body-md text-body-md transition-all flex items-center gap-space-xs ${
              activeTab === 'batches'
                ? 'font-body-md-bold text-on-primary bg-primary shadow-sm'
                : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low'
            }`}
          >
            <Clock className="w-[18px] h-[18px]" />
            <span>Daily Payout Batches</span>
            <span className="ml-1 px-1.5 py-0.2 rounded-full bg-tertiary/20 text-tertiary font-label-sm text-[10px] font-bold">
              7 Live
            </span>
          </button>
        </div>

        {/* Section 1: COD Cash Reconciliation & Remittance Matrix (India Commerce Core) */}
        <section className="flex flex-col gap-space-md">
          <div className="flex items-center justify-between">
            <div className="flex flex-col">
              <div className="flex items-center gap-space-sm">
                <h2 className="font-headline-sm text-headline-sm text-on-surface font-bold">
                  COD Courier Remittance Matrix
                </h2>
                <span className="px-2 py-0.5 rounded bg-secondary-fixed text-on-secondary-fixed font-label-sm text-label-sm font-semibold">
                  T+2 Cycle SLA
                </span>
              </div>
              <p className="font-body-md text-body-md text-on-surface-variant">
                Reconcile physical cash gathered by last-mile delivery partners against net deposits in BharatMart settlement accounts.
              </p>
            </div>
            <div className="flex items-center gap-space-sm">
              <button
                type="button"
                onClick={() => showToast('Opening Courier Remittance Slip uploader...')}
                className="inline-flex items-center gap-space-xs px-space-md py-2 rounded-xl bg-surface-container-highest hover:bg-surface-container-high text-on-surface font-body-md-bold text-body-md transition-colors shadow-sm"
              >
                <Upload className="w-[18px] h-[18px]" />
                <span>Upload Courier Remittance Slip</span>
              </button>
              <button
                type="button"
                onClick={() => showToast('Batch reconciliation verified for 42 delivered parcels!')}
                className="inline-flex items-center gap-space-xs px-space-md py-2 rounded-xl bg-tertiary text-on-tertiary hover:bg-tertiary-container transition-colors font-body-md-bold text-body-md shadow-sm"
              >
                <Check className="w-[18px] h-[18px]" />
                <span>Batch Mark Cash Reconciled</span>
              </button>
            </div>
          </div>

          {/* Courier Settlement Table */}
          <div className="rounded-xl bg-surface-container-lowest shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-surface-container-low text-on-surface-variant font-label-sm text-label-sm uppercase tracking-wider">
                    <th className="py-space-md px-space-lg font-bold">Courier Logistics Partner</th>
                    <th className="py-space-md px-space-md font-bold">Parcels Handled</th>
                    <th className="py-space-md px-space-md font-bold text-right">Gross Cash Collected</th>
                    <th className="py-space-md px-space-md font-bold text-right">Handling Fee (2% + GST)</th>
                    <th className="py-space-md px-space-md font-bold text-right">Net Remitted into Bank</th>
                    <th className="py-space-md px-space-lg font-bold">UTR / Bank NEFT Ref</th>
                    <th className="py-space-md px-space-md font-bold">Status</th>
                    <th className="py-space-md px-space-lg font-bold text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y-0 font-body-md text-body-md text-on-surface">
                  {(codMatrix?.partners || []).length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-8 text-center text-gray-500 font-label-md">
                        No active delivery partners or COD transactions yet.
                      </td>
                    </tr>
                  ) : (
                    (codMatrix?.partners || []).map((p) => {
                      const cash = p.cashInHandPaise || 0;
                      return (
                        <tr key={p.id} className="hover:bg-surface-container-low/60 transition-colors border-b border-gray-100">
                          <td className="py-space-md px-space-lg">
                            <div className="flex items-center gap-space-md">
                              <div className="w-10 h-10 rounded-lg bg-surface-container-highest flex items-center justify-center font-title-md text-primary font-bold shadow-inner font-mono text-xs">
                                {p.code ? p.code.slice(0, 3) : 'RDR'}
                              </div>
                              <div className="flex flex-col">
                                <span className="font-body-md-bold text-body-md-bold">{p.name}</span>
                                <span className="font-label-sm text-label-sm text-outline">Zone: {p.zone || 'Central'} • {p.phone}</span>
                              </div>
                            </div>
                          </td>
                          <td className="py-space-md px-space-md">
                            <span className="font-semibold text-on-surface">{p.completedDeliveries || 0} Delivered</span>
                            <div className="font-label-sm text-label-sm text-outline">{p.isOnline ? 'Active on duty' : 'Offline'}</div>
                          </td>
                          <td className="py-space-md px-space-md text-right font-price-sm text-price-sm text-on-surface font-semibold">
                            ₹{(cash / 100).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                          </td>
                          <td className="py-space-md px-space-md text-right text-gray-500 font-medium">₹0.00</td>
                          <td className="py-space-md px-space-md text-right font-price-sm text-price-sm text-tertiary font-semibold">
                            ₹{(cash / 100).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                          </td>
                          <td className="py-space-md px-space-lg">
                            <span className="font-mono text-[12px] bg-surface-container px-2 py-0.5 rounded text-on-surface-variant">
                              {p.code}
                            </span>
                          </td>
                          <td className="py-space-md px-space-md">
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full font-label-sm text-label-sm font-semibold ${
                              cash > 0 ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
                            }`}>
                              {cash > 0 ? 'Cash in Hand' : 'Settled'}
                            </span>
                          </td>
                          <td className="py-space-md px-space-lg text-center">
                            <Link href="/delivery-partners" className="text-primary hover:underline font-label-md text-label-md font-semibold">
                              Manage Fleet
                            </Link>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Summary Bar of Courier Table */}
            <div className="p-space-lg bg-surface-container-low flex flex-col md:flex-row md:items-center justify-between gap-space-md">
              <div className="flex items-center gap-space-xl">
                <div>
                  <span className="font-label-sm text-label-sm text-outline uppercase font-semibold">Total Cash Remitted</span>
                  <div className="font-price-md text-price-md text-tertiary">₹1,59,867</div>
                </div>
                <div>
                  <span className="font-label-sm text-label-sm text-outline uppercase font-semibold">Total Handling Deductions</span>
                  <div className="font-price-md text-price-md text-on-surface-variant">₹3,263</div>
                </div>
                <div>
                  <span className="font-label-sm text-label-sm text-outline uppercase font-semibold">Overdue Escrow with Courier</span>
                  <div className="font-price-md text-price-md text-error">₹20,972</div>
                </div>
              </div>
              <div className="flex items-center gap-space-sm font-label-sm text-label-sm text-outline">
                <span>Automated bank reconciliation via HDFC E-CMS API</span>
                <span className="w-2 h-2 rounded-full bg-tertiary"></span>
              </div>
            </div>
          </div>
        </section>

        {/* Section 2: Split Grid (Live Transaction Feed + Instant Reverse Refund Management) */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-space-2xl">
          {/* Left: Live Payment Transaction Feed (8 Cols) */}
          <div className="lg:col-span-8 flex flex-col gap-space-md">
            <div className="flex items-center justify-between">
              <div className="flex flex-col">
                <h2 className="font-headline-sm text-headline-sm text-on-surface font-bold">
                  Live Gateway Transactions &amp; Settlement Log
                </h2>
                <p className="font-body-md text-body-md text-on-surface-variant">
                  Every customer charge, gateway fee split, GST (18%), and final credited amount to ICICI Current A/C (...4829).
                </p>
              </div>
              <div className="flex items-center gap-space-xs">
                <span className="font-label-sm text-label-sm text-outline">Filter:</span>
                <button
                  type="button"
                  onClick={() => setFilterRail('all')}
                  className={`px-space-sm py-1 rounded-md font-label-sm text-label-sm font-semibold transition-colors ${
                    filterRail === 'all' ? 'bg-surface-container text-on-surface' : 'text-outline hover:text-on-surface'
                  }`}
                >
                  All Rails
                </button>
                <button
                  type="button"
                  onClick={() => setFilterRail('upi')}
                  className={`px-space-sm py-1 rounded-md font-label-sm text-label-sm font-semibold transition-colors ${
                    filterRail === 'upi' ? 'bg-surface-container text-on-surface' : 'text-outline hover:text-on-surface'
                  }`}
                >
                  UPI Only
                </button>
                <button
                  type="button"
                  onClick={() => setFilterRail('cards')}
                  className={`px-space-sm py-1 rounded-md font-label-sm text-label-sm font-semibold transition-colors ${
                    filterRail === 'cards' ? 'bg-surface-container text-on-surface' : 'text-outline hover:text-on-surface'
                  }`}
                >
                  Cards
                </button>
              </div>
            </div>

            <div className="rounded-xl bg-surface-container-lowest shadow-sm overflow-hidden">
              <div className="divide-y-0">
                {/* Transaction Card 1: PhonePe UPI */}
                <div className="p-space-lg hover:bg-surface-container-low/50 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-space-md">
                  <div className="flex items-start gap-space-md">
                    <div className="w-12 h-12 rounded-xl bg-surface-container flex flex-col items-center justify-center shrink-0">
                      <span className="font-label-sm text-[10px] text-primary font-black tracking-tighter">UPI</span>
                      <QrCode className="w-5 h-5 text-primary" />
                    </div>
                    <div className="flex flex-col min-w-0">
                      <div className="flex items-center gap-space-xs flex-wrap">
                        <span className="font-body-md-bold text-body-md-bold text-on-surface">#TXN-99482</span>
                        <span className="text-outline font-label-sm text-label-sm">•</span>
                        <span className="font-label-sm text-label-sm text-outline font-mono">Order #BM-98241</span>
                        <span className="px-1.5 py-0.5 rounded bg-primary/10 text-primary font-label-sm text-[11px] font-semibold">
                          PhonePe UPI
                        </span>
                      </div>
                      <div className="font-body-md text-body-md text-on-surface mt-0.5">
                        Aditya Narayan Verma <span className="text-outline font-label-sm text-label-sm">(aditya.verma@oksbi)</span>
                      </div>
                      <div className="flex items-center gap-space-sm mt-1 text-outline font-label-sm text-label-sm">
                        <span>14 Nov 2024, 02:45 PM</span>
                        <span>•</span>
                        <span className="text-tertiary font-semibold flex items-center gap-0.5">
                          <Check className="w-3.5 h-3.5" /> Settled to ICICI A/C ...4829
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col items-end shrink-0">
                    <div className="font-price-md text-price-md text-on-surface">₹17,499.00</div>
                    <div className="text-[12px] text-outline font-label-md mt-0.5">
                      Fee: ₹0.00 (Zero MDR UPI)
                    </div>
                    <div className="font-label-sm text-label-sm text-tertiary font-bold mt-1">
                      Net: ₹17,499.00
                    </div>
                    <span className="font-mono text-[10px] text-outline mt-0.5">UTR: 431988291045</span>
                  </div>
                </div>

                {/* Transaction Card 2: HDFC Credit Card */}
                <div className="p-space-lg hover:bg-surface-container-low/50 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-space-md">
                  <div className="flex items-start gap-space-md">
                    <div className="w-12 h-12 rounded-xl bg-surface-container flex flex-col items-center justify-center shrink-0">
                      <span className="font-label-sm text-[10px] text-secondary font-black tracking-tighter">CARD</span>
                      <CreditCard className="w-5 h-5 text-secondary" />
                    </div>
                    <div className="flex flex-col min-w-0">
                      <div className="flex items-center gap-space-xs flex-wrap">
                        <span className="font-body-md-bold text-body-md-bold text-on-surface">#TXN-99479</span>
                        <span className="text-outline font-label-sm text-label-sm">•</span>
                        <span className="font-label-sm text-label-sm text-outline font-mono">Order #BM-98237</span>
                        <span className="px-1.5 py-0.5 rounded bg-secondary-fixed text-on-secondary-fixed font-label-sm text-[11px] font-semibold">
                          Razorpay • HDFC Regalia
                        </span>
                      </div>
                      <div className="font-body-md text-body-md text-on-surface mt-0.5">
                        Pooja Krishnamurthy <span className="text-outline font-label-sm text-label-sm">(Visa ending in 9044)</span>
                      </div>
                      <div className="flex items-center gap-space-sm mt-1 text-outline font-label-sm text-label-sm">
                        <span>14 Nov 2024, 02:18 PM</span>
                        <span>•</span>
                        <span className="text-on-surface-variant font-semibold flex items-center gap-0.5">
                          <Clock className="w-3.5 h-3.5 text-secondary" /> In Settlement Cycle (Batch #B-8812)
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col items-end shrink-0">
                    <div className="font-price-md text-price-md text-on-surface">₹24,800.00</div>
                    <div className="text-[12px] text-error font-label-md mt-0.5">
                      MDR: ₹446.40 + GST ₹80.35 (1.8% + 18%)
                    </div>
                    <div className="font-label-sm text-label-sm text-tertiary font-bold mt-1">
                      Net: ₹24,273.25
                    </div>
                    <span className="font-mono text-[10px] text-outline mt-0.5">PayID: pay_Okj894Nmlq</span>
                  </div>
                </div>

                {/* Transaction Card 3: Google Pay */}
                <div className="p-space-lg hover:bg-surface-container-low/50 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-space-md">
                  <div className="flex items-start gap-space-md">
                    <div className="w-12 h-12 rounded-xl bg-surface-container flex flex-col items-center justify-center shrink-0">
                      <span className="font-label-sm text-[10px] text-tertiary font-black tracking-tighter">GPAY</span>
                      <Smartphone className="w-5 h-5 text-tertiary" />
                    </div>
                    <div className="flex flex-col min-w-0">
                      <div className="flex items-center gap-space-xs flex-wrap">
                        <span className="font-body-md-bold text-body-md-bold text-on-surface">#TXN-99475</span>
                        <span className="text-outline font-label-sm text-label-sm">•</span>
                        <span className="font-label-sm text-label-sm text-outline font-mono">Order #BM-98218</span>
                        <span className="px-1.5 py-0.5 rounded bg-tertiary/10 text-tertiary font-label-sm text-[11px] font-semibold">
                          GPay UPI Intent
                        </span>
                      </div>
                      <div className="font-body-md text-body-md text-on-surface mt-0.5">
                        Harish K. Sen <span className="text-outline font-label-sm text-label-sm">(harish.sen@okhdfcbank)</span>
                      </div>
                      <div className="flex items-center gap-space-sm mt-1 text-outline font-label-sm text-label-sm">
                        <span>14 Nov 2024, 01:52 PM</span>
                        <span>•</span>
                        <span className="text-tertiary font-semibold flex items-center gap-0.5">
                          <Check className="w-3.5 h-3.5" /> Settled to ICICI A/C ...4829
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col items-end shrink-0">
                    <div className="font-price-md text-price-md text-on-surface">₹4,250.00</div>
                    <div className="text-[12px] text-outline font-label-md mt-0.5">
                      Fee: ₹0.00 (Zero MDR UPI)
                    </div>
                    <div className="font-label-sm text-label-sm text-tertiary font-bold mt-1">
                      Net: ₹4,250.00
                    </div>
                    <span className="font-mono text-[10px] text-outline mt-0.5">UTR: 431977102938</span>
                  </div>
                </div>

                {/* Transaction Card 4: COD Fulfillment */}
                <div className="p-space-lg hover:bg-surface-container-low/50 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-space-md">
                  <div className="flex items-start gap-space-md">
                    <div className="w-12 h-12 rounded-xl bg-surface-container flex flex-col items-center justify-center shrink-0">
                      <span className="font-label-sm text-[10px] text-outline font-black tracking-tighter">COD</span>
                      <Wallet className="w-5 h-5 text-outline" />
                    </div>
                    <div className="flex flex-col min-w-0">
                      <div className="flex items-center gap-space-xs flex-wrap">
                        <span className="font-body-md-bold text-body-md-bold text-on-surface">#TXN-99468</span>
                        <span className="text-outline font-label-sm text-label-sm">•</span>
                        <span className="font-label-sm text-label-sm text-outline font-mono">Order #BM-98190</span>
                        <span className="px-1.5 py-0.5 rounded bg-surface-container-highest text-on-surface font-label-sm text-[11px] font-semibold">
                          Cash On Delivery
                        </span>
                      </div>
                      <div className="font-body-md text-body-md text-on-surface mt-0.5">
                        Gurpreet Singh Dhillon <span className="text-outline font-label-sm text-label-sm">(Amritsar DC • BlueDart)</span>
                      </div>
                      <div className="flex items-center gap-space-sm mt-1 text-outline font-label-sm text-label-sm">
                        <span>14 Nov 2024, 12:30 PM</span>
                        <span>•</span>
                        <span className="text-secondary font-semibold flex items-center gap-0.5">
                          <Truck className="w-3.5 h-3.5" /> Cash Received by Courier Agent
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col items-end shrink-0">
                    <div className="font-price-md text-price-md text-on-surface">₹3,490.00</div>
                    <div className="text-[12px] text-error font-label-md mt-0.5">
                      COD Convenience: ₹69.80 (2%)
                    </div>
                    <div className="font-label-sm text-label-sm text-secondary font-bold mt-1">
                      Net Pending: ₹3,420.20
                    </div>
                    <span className="font-mono text-[10px] text-outline mt-0.5">Courier AWB: 389201940</span>
                  </div>
                </div>
              </div>

              <div className="p-space-md bg-surface-container-low text-center">
                <button
                  type="button"
                  onClick={() => showToast('Loading ledger history...')}
                  className="text-primary font-body-md-bold text-body-md hover:underline inline-flex items-center gap-1"
                >
                  <span>Load 50 More Financial Ledger Entries</span>
                  <ChevronDown className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Right: Refund Action Panel & Reverse Rails Trigger (4 Cols) */}
          <div className="lg:col-span-4 flex flex-col gap-space-md">
            <div className="flex items-center justify-between">
              <div className="flex flex-col">
                <h2 className="font-headline-sm text-headline-sm text-on-surface font-bold">
                  Instant Reverse Payout
                </h2>
                <span className="font-label-sm text-label-sm text-tertiary font-semibold">
                  Instant UPI / IMPS SLA &lt; 2h
                </span>
              </div>
              <Activity className="w-6 h-6 text-primary" />
            </div>

            <div className="rounded-xl bg-surface-container-lowest p-space-lg shadow-sm flex flex-col gap-space-md">
              {/* Active Transaction Context */}
              <div className="p-space-md rounded-lg bg-surface-container-low flex flex-col gap-space-xs">
                <div className="flex items-center justify-between font-label-sm text-label-sm">
                  <span className="text-outline uppercase font-semibold">Active Selection for Refund</span>
                  <span className="px-2 py-0.5 rounded-full bg-tertiary-container/10 text-tertiary font-bold">
                    Original: PhonePe UPI
                  </span>
                </div>
                <div className="flex items-center justify-between mt-1">
                  <div>
                    <div className="font-body-md-bold text-body-md-bold text-on-surface">Order #BM-97812</div>
                    <div className="text-[12px] text-outline font-label-md">Vikramaditya Roy (+91 98450 12839)</div>
                  </div>
                  <div className="text-right">
                    <div className="font-price-md text-price-md text-on-surface font-bold">₹2,899.00</div>
                    <div className="text-[11px] text-outline font-label-sm">Auth ID: UPIR-99120</div>
                  </div>
                </div>
              </div>

              {/* Refund Form */}
              <form onSubmit={handleRefund} className="flex flex-col gap-space-md">
                <div>
                  <label className="block font-label-md text-label-md text-on-surface-variant font-semibold mb-1">
                    Statutory Return &amp; Refund Reason
                  </label>
                  <select
                    value={refundReason}
                    onChange={(e) => setRefundReason(e.target.value)}
                    className="w-full h-11 px-space-md rounded-xl bg-surface-container-low text-on-surface font-body-md text-body-md border-0 focus:outline-none focus:ring-1 focus:ring-primary"
                  >
                    <option value="damaged">Damaged in Transit (Logistics Claim #491)</option>
                    <option value="cancelled">Customer Cancelled Before Dispatch</option>
                    <option value="return_pickup">Physical Return Verified at Hub (QC Passed)</option>
                    <option value="wrong_item">Incorrect SKU Shipped (Merchant Liability)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-label-md text-label-md text-on-surface-variant font-semibold mb-1">
                    Refund Quantum (INR)
                  </label>
                  <div className="relative">
                    <span className="absolute left-space-md top-1/2 -translate-y-1/2 font-bold text-on-surface">₹</span>
                    <input
                      type="text"
                      value={refundQuantum}
                      onChange={(e) => setRefundQuantum(e.target.value)}
                      className="w-full h-11 pl-8 pr- space-md rounded-xl bg-surface-container-low text-on-surface font-price-sm text-price-sm font-bold border-0 focus:outline-none focus:ring-1 focus:ring-primary"
                    />
                    <button
                      type="button"
                      onClick={() => setRefundQuantum('2,899.00')}
                      className="absolute right-space-md top-1/2 -translate-y-1/2 text-primary font-label-sm text-label-sm font-bold hover:underline"
                    >
                      Full 100%
                    </button>
                  </div>
                  <span className="font-label-sm text-label-sm text-outline mt-1 block">
                    Includes full GST ₹442.22 reversal
                  </span>
                </div>

                <div>
                  <label className="block font-label-md text-label-md text-on-surface-variant font-semibold mb-1">
                    Disbursement Rail
                  </label>
                  <div className="grid grid-cols-2 gap-space-sm">
                    <label className="flex items-center gap-space-xs p-space-sm rounded-lg bg-surface-container-high cursor-pointer">
                      <input
                        type="radio"
                        name="refund_rail"
                        checked={refundRail === 'upi'}
                        onChange={() => setRefundRail('upi')}
                        className="accent-primary"
                      />
                      <span className="font-label-md text-label-md font-semibold text-on-surface">Source UPI Rail</span>
                    </label>
                    <label className="flex items-center gap-space-xs p-space-sm rounded-lg bg-surface-container cursor-pointer opacity-70">
                      <input
                        type="radio"
                        name="refund_rail"
                        checked={refundRail === 'wallet'}
                        onChange={() => setRefundRail('wallet')}
                        className="accent-primary"
                      />
                      <span className="font-label-md text-label-md text-on-surface">Store Credit / Wallet</span>
                    </label>
                  </div>
                </div>

                <div className="p-space-md rounded-lg bg-surface-container-low flex flex-col gap-1 text-[12px] text-outline font-label-md">
                  <div className="flex justify-between">
                    <span>VPA Routing:</span>
                    <span className="font-mono text-on-surface">vikram.roy@okhdfcbank</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Gateway SLA:</span>
                    <span className="text-tertiary font-semibold">Instant (0 to 15 seconds)</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Reserve Adjustment:</span>
                    <span className="text-on-surface">Debited from Razorpay Node #1</span>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full h-12 rounded-xl bg-primary text-on-primary hover:bg-primary-container transition-all font-body-md-bold text-body-md flex items-center justify-center gap-space-sm shadow-sm active:scale-[0.99]"
                >
                  <Send className="w-5 h-5" />
                  <span>Execute Instant Refund of ₹{refundQuantum}</span>
                </button>
              </form>
            </div>

            {/* Banking Settlement Health Widget */}
            <div className="rounded-xl bg-surface-container-lowest p-space-lg shadow-sm flex flex-col gap-space-sm">
              <div className="flex items-center justify-between">
                <span className="font-body-md-bold text-body-md-bold text-on-surface">UPI &amp; Gateway Health</span>
                <span className="font-label-sm text-label-sm text-tertiary font-bold flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-tertiary"></span>
                  99.94% Success
                </span>
              </div>
              <div className="flex flex-col gap-space-xs mt-1">
                <div className="flex items-center justify-between font-label-sm text-label-sm text-on-surface-variant">
                  <span>HDFC NetBanking Direct</span>
                  <span className="text-tertiary font-semibold">Normal (210ms)</span>
                </div>
                <div className="w-full bg-surface-container h-1.5 rounded-full overflow-hidden">
                  <div className="bg-tertiary h-full w-[99%]"></div>
                </div>
              </div>
              <div className="flex flex-col gap-space-xs mt-1">
                <div className="flex items-center justify-between font-label-sm text-label-sm text-on-surface-variant">
                  <span>SBI UPI Remittance Rail</span>
                  <span className="text-secondary font-semibold">Elevated Latency (1.4s)</span>
                </div>
                <div className="w-full bg-surface-container h-1.5 rounded-full overflow-hidden">
                  <div className="bg-secondary-container h-full w-[88%]"></div>
                </div>
              </div>
              <div className="pt-space-xs text-[11px] text-outline font-label-sm text-right">
                Synced with NPCI Live Pulse • 2m ago
              </div>
            </div>
          </div>
        </section>

        {/* Section 3: Statutory Tax & Reserve Deduction Statement */}
        <section className="p-space-lg rounded-xl bg-surface-container-low flex flex-col md:flex-row md:items-center justify-between gap-space-lg">
          <div className="flex items-center gap-space-md">
            <div className="w-12 h-12 rounded-xl bg-surface-container-lowest flex items-center justify-center text-primary shadow-sm shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div className="flex flex-col">
              <span className="font-title-md text-title-md text-on-surface font-bold">
                GSTIN 29AAACB1842K1ZV • Monthly TDS / TCS Ledger
              </span>
              <span className="font-body-md text-body-md text-on-surface-variant">
                Section 194-O (1% TCS deducted at gateway source): ₹18,452.90 withheld and auto-filed via Form 26AS for FY 2024-25.
              </span>
            </div>
          </div>
          <div className="flex items-center gap-space-sm shrink-0">
            <button
              type="button"
              onClick={() => showToast('Downloading GSTR-8 sheet...')}
              className="px-space-md py-2 rounded-lg bg-surface-container-lowest text-on-surface hover:bg-surface-container-high transition-colors font-body-md-bold text-body-md shadow-sm"
            >
              Download GSTR-8 Sheet
            </button>
            <button
              type="button"
              onClick={() => showToast('Downloading Form 26AS Certificate...')}
              className="px-space-md py-2 rounded-lg bg-surface-container-lowest text-on-surface hover:bg-surface-container-high transition-colors font-body-md-bold text-body-md shadow-sm"
            >
              Form 26AS Cert
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
