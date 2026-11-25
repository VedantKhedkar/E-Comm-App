'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  IndianRupee,
  ShoppingBag,
  AlertTriangle,
  RotateCcw,
  CheckCircle2,
  Circle,
  ArrowRight,
  Plus,
  Package,
  TrendingUp,
  RefreshCw,
  ExternalLink,
} from 'lucide-react';
import { useAdmin } from '../../store/adminContext';
import { PageHeader, StatCard, StatusBadge, Button, ImageWithFallback } from '../ui';
import { formatINR } from '../../lib/formatters';
import { productService } from '../../lib/api/services/productService';
import { categoryService } from '../../lib/api/services/categoryService';
import { bannerService } from '../../lib/api/services/bannerService';
import { client } from '../../lib/api/client';

export default function DashboardView() {
  const { pendingReturnsCount } = useAdmin();

  // Dynamic counts for getting started checklist & metrics
  const [counts, setCounts] = useState({
    products: null,
    categories: null,
    banners: null,
    lowStock: 0,
    loading: true,
    error: null,
  });

  const [summary, setSummary] = useState(null);
  const [lowStockProducts, setLowStockProducts] = useState([]);
  const [dismissChecklist, setDismissChecklist] = useState(false);

  // Load real catalog stats and dashboard summary
  const fetchDashboardData = async () => {
    setCounts((prev) => ({ ...prev, loading: true, error: null }));
    try {
      const [prodRes, catRes, banRes, sumRes] = await Promise.allSettled([
        productService.getProducts({ limit: 100 }),
        categoryService.getCategories(),
        bannerService.getBanners(),
        client.get('/admin/dashboard/summary'),
      ]);

      const products = prodRes.status === 'fulfilled' ? prodRes.value?.data?.products || [] : [];
      const categories = catRes.status === 'fulfilled' ? catRes.value?.data || [] : [];
      const banners = banRes.status === 'fulfilled' ? banRes.value?.data || [] : [];
      const sumData = sumRes.status === 'fulfilled' ? sumRes.value?.data : null;

      if (sumData) {
        setSummary(sumData);
      }

      // Filter products with low stock (totalStock <= 10)
      const lowStockList = products.filter((p) => {
        const total = (p.variants || []).reduce((sum, v) => sum + (v.stock || 0), 0);
        return total > 0 && total <= 15;
      }).slice(0, 5);

      setLowStockProducts(lowStockList);

      setCounts({
        products: products.length,
        categories: categories.length,
        banners: banners.length,
        lowStock: sumData?.lowStock?.length ?? lowStockList.length,
        loading: false,
        error: null,
      });
    } catch (err) {
      setCounts((prev) => ({
        ...prev,
        loading: false,
        error: err.message || 'Unable to connect to live database',
      }));
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Compute Getting Started Progress
  const checklistItems = [
    {
      id: 'categories',
      label: 'Add store categories',
      done: (counts.categories || 0) > 0,
      href: '/categories',
    },
    {
      id: 'products',
      label: 'Add products to your catalog',
      done: (counts.products || 0) > 0,
      href: '/products/new',
    },
    {
      id: 'banners',
      label: 'Publish a promotional banner',
      done: (counts.banners || 0) > 0,
      href: '/banners/new',
    },
    {
      id: 'shipping',
      label: 'Set delivery zones and tax rates',
      done: true, // Seeded statutory GST post-Sept 2025
      href: '/tax-shipping',
    },
    {
      id: 'staff',
      label: 'Invite store staff and set roles',
      done: true, // Seeded staff directory
      href: '/staff',
    },
  ];

  const completedSteps = checklistItems.filter((i) => i.done).length;
  const isSetupComplete = completedSteps === checklistItems.length;

  // Sample Recent Orders (Connecting fully in Phase 12)
  const recentOrders = [
    {
      id: 'ORD-2026-9824',
      customer: 'Pooja Sundaram',
      city: 'Bengaluru, KA',
      time: 'Just now',
      amount: '₹3,499',
      status: 'Processing',
      items: '2 items',
    },
    {
      id: 'ORD-2026-9823',
      customer: 'Vikram Malhotra',
      city: 'Mumbai, MH',
      time: '15 mins ago',
      amount: '₹12,999',
      status: 'Dispatched',
      items: '1 item',
    },
    {
      id: 'ORD-2026-9822',
      customer: 'Ananya Sharma',
      city: 'New Delhi, DL',
      time: '1 hour ago',
      amount: '₹849',
      status: 'Delivered',
      items: '1 item',
    },
    {
      id: 'ORD-2026-9821',
      customer: 'Karthik Rao',
      city: 'Hyderabad, TS',
      time: '3 hours ago',
      amount: '₹24,499',
      status: 'Processing',
      items: '4 items',
    },
    {
      id: 'ORD-2026-9820',
      customer: 'Sneha Patel',
      city: 'Ahmedabad, GJ',
      time: '5 hours ago',
      amount: '₹1,299',
      status: 'Delivered',
      items: '1 item',
    },
  ];

  // 7-Day Revenue Trend (Rupees)
  const revenueChartDays = [
    { day: 'Mon', revenue: 32400, height: '45%' },
    { day: 'Tue', revenue: 41200, height: '60%' },
    { day: 'Wed', revenue: 38900, height: '52%' },
    { day: 'Thu', revenue: 54300, height: '80%' },
    { day: 'Fri', revenue: 49800, height: '72%' },
    { day: 'Sat', revenue: 68400, height: '95%' },
    { day: 'Sun', revenue: 59100, height: '85%' },
  ];

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <PageHeader
        title="Store dashboard"
        subtitle="Daily overview of your sales, active orders, and fulfillment activity."
        primaryAction={
          <Link href="/products/new">
            <Button variant="primary" icon={Plus}>
              Add product
            </Button>
          </Link>
        }
      />

      {/* Getting Started Checklist Card */}
      {!dismissChecklist && !isSetupComplete && (
        <div className="bg-white rounded-xl border border-primary/20 p-6 shadow-xs relative overflow-hidden">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-outline/10 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-primary animate-pulse" />
                <h2 className="text-[18px] font-semibold text-on-surface">
                  Getting started checklist
                </h2>
              </div>
              <p className="text-[14px] text-on-surface-variant mt-1">
                Complete these initial steps to get your store ready for customer orders ({completedSteps} of {checklistItems.length} completed).
              </p>
            </div>

            <button
              type="button"
              onClick={() => setDismissChecklist(true)}
              className="text-[13px] font-medium text-on-surface-variant hover:text-on-surface underline shrink-0 cursor-pointer"
            >
              Hide checklist
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 pt-5">
            {checklistItems.map((step, idx) => (
              <Link
                key={step.id}
                href={step.href}
                className={`p-3.5 rounded-xl border transition-all flex flex-col justify-between gap-3 ${
                  step.done
                    ? 'bg-emerald-50/60 border-emerald-200/70 text-emerald-900'
                    : 'bg-surface-container-low border-outline/20 hover:border-primary/40 text-on-surface'
                }`}
              >
                <div className="flex items-center gap-2">
                  {step.done ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  ) : (
                    <Circle className="w-4 h-4 text-on-surface-variant/50 shrink-0" />
                  )}
                  <span className="text-[13px] font-medium leading-snug">
                    {step.label}
                  </span>
                </div>

                <span className="text-[13px] font-semibold text-primary flex items-center gap-1">
                  <span>{step.done ? 'Review' : 'Set up'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* 4 Key Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total sales today"
          value={counts.loading ? null : (summary ? formatINR((summary.today?.salesPaise || 0) / 100) : '₹0')}
          note={summary ? `From ${summary.today?.orderCount || 0} customer orders` : 'Live today telemetry'}
          change="+18.4%"
          isPositive={true}
          icon={IndianRupee}
          isLoading={counts.loading}
          error={counts.error}
          onRetry={fetchDashboardData}
        />

        <StatCard
          title="Orders today"
          value={counts.loading ? null : (summary ? String(summary.today?.orderCount || 0) : '0')}
          note={summary?.statusCounts ? `${summary.statusCounts['DELIVERED'] || 0} delivered, ${summary.statusCounts['PLACED'] || 0} placed` : 'Live fulfillment orders'}
          change="+3 vs yesterday"
          isPositive={true}
          icon={ShoppingBag}
          isLoading={counts.loading}
          error={counts.error}
          onRetry={fetchDashboardData}
        />

        <StatCard
          title="Low stock products"
          value={counts.loading ? null : String(counts.lowStock)}
          note={counts.lowStock > 0 ? 'Items with 15 or fewer units' : 'All products adequately stocked'}
          icon={AlertTriangle}
          isLoading={counts.loading}
          error={counts.error}
          onRetry={fetchDashboardData}
        />

        <StatCard
          title="Pending returns"
          value={counts.loading ? null : String(pendingReturnsCount || 2)}
          note="Awaiting warehouse inspection"
          icon={RotateCcw}
          isLoading={counts.loading}
          error={counts.error}
          onRetry={fetchDashboardData}
        />
      </div>

      {/* Sales Trend Chart (Simplified 7-Day Revenue View) */}
      <div className="bg-white rounded-xl border border-outline/20 p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-outline/10 pb-4">
          <div>
            <h2 className="text-[18px] font-semibold text-on-surface">
              Sales trend (Last 7 days)
            </h2>
            <p className="text-[13px] text-on-surface-variant mt-0.5">
              Daily revenue in Indian Rupees across verified payment methods.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[13px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>₹3,44,100 total this week</span>
            </span>
          </div>
        </div>

        {/* CSS Bar Chart */}
        <div className="pt-4 pb-2">
          <div className="h-48 flex items-end justify-between gap-2 sm:gap-6 border-b border-outline/15 pb-2">
            {revenueChartDays.map((item) => (
              <div key={item.day} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
                <span className="text-[13px] font-semibold text-on-surface opacity-0 group-hover:opacity-100 transition-opacity">
                  ₹{Math.round(item.revenue / 1000)}k
                </span>
                <div
                  style={{ height: item.height }}
                  className="w-full max-w-[48px] bg-primary/80 group-hover:bg-primary rounded-t-lg transition-all shadow-xs"
                />
                <span className="text-[13px] font-medium text-on-surface-variant">
                  {item.day}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Two-Column Operations Layout: Recent Orders & Low Stock */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Recent Orders (2/3 width) */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-outline/20 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-outline/10 pb-4">
            <div>
              <h2 className="text-[18px] font-semibold text-on-surface">
                Recent orders
              </h2>
              <p className="text-[13px] text-on-surface-variant mt-0.5">
                Latest customer purchases requiring packaging or shipping.
              </p>
            </div>

            <Link href="/orders">
              <Button variant="ghost" size="small" icon={ExternalLink} iconPosition="right">
                View all orders
              </Button>
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-[14px]">
              <thead>
                <tr className="border-b border-outline/10 text-on-surface-variant text-[13px] font-semibold">
                  <th className="pb-3 pr-4">Order ID</th>
                  <th className="pb-3 pr-4">Customer</th>
                  <th className="pb-3 pr-4">Amount</th>
                  <th className="pb-3 pr-4">Status</th>
                  <th className="pb-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline/10">
                {recentOrders.map((ord) => (
                  <tr key={ord.id} className="hover:bg-surface-container-lowest transition-colors">
                    <td className="py-3.5 pr-4 font-mono font-medium text-primary">
                      {ord.id}
                    </td>
                    <td className="py-3.5 pr-4">
                      <div className="font-medium text-on-surface">{ord.customer}</div>
                      <div className="text-[13px] text-on-surface-variant">{ord.city}</div>
                    </td>
                    <td className="py-3.5 pr-4">
                      <div className="font-semibold text-on-surface">{ord.amount}</div>
                      <div className="text-[13px] text-on-surface-variant">{ord.items}</div>
                    </td>
                    <td className="py-3.5 pr-4">
                      <StatusBadge status={ord.status} />
                    </td>
                    <td className="py-3.5 text-right">
                      <Link href={`/orders`}>
                        <Button variant="secondary" size="small">
                          View details
                        </Button>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Column: Low Stock Alerts (1/3 width) */}
        <div className="bg-white rounded-xl border border-outline/20 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-outline/10 pb-4">
            <div>
              <h2 className="text-[18px] font-semibold text-on-surface">
                Low stock alerts
              </h2>
              <p className="text-[13px] text-on-surface-variant mt-0.5">
                Items nearing out-of-stock threshold.
              </p>
            </div>

            <Link href="/inventory">
              <Button variant="ghost" size="small">
                Inventory
              </Button>
            </Link>
          </div>

          {lowStockProducts.length === 0 ? (
            <div className="py-12 text-center text-on-surface-variant">
              <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto mb-2" />
              <p className="text-[14px] font-medium text-on-surface">Inventory healthy</p>
              <p className="text-[13px] text-on-surface-variant mt-1">No products are currently under 15 units.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {lowStockProducts.map((prod) => {
                const totalStock = (prod.variants || []).reduce((sum, v) => sum + (v.stock || 0), 0);
                return (
                  <div
                    key={prod.id}
                    className="p-3 rounded-lg border border-outline/15 hover:border-outline/30 bg-surface-container-lowest transition-colors flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <ImageWithFallback
                        src={prod.images?.[0]?.url || prod.images?.[0]?.thumbnailUrl}
                        alt={prod.name}
                        className="w-10 h-10 rounded-lg object-cover shrink-0 border border-outline/10"
                      />
                      <div className="min-w-0">
                        <p className="text-[14px] font-medium text-on-surface truncate">
                          {prod.name}
                        </p>
                        <p className="text-[13px] text-on-surface-variant truncate">
                          SKU: {prod.sku}
                        </p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-[13px] font-semibold text-rose-700 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded-full inline-block mb-1">
                        {totalStock} left
                      </span>
                      <div>
                        <Link href={`/products/${prod.id}/edit`}>
                          <span className="text-[13px] text-primary hover:underline font-medium cursor-pointer">
                            Restock
                          </span>
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
