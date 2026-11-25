'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Plus,
  Search,
  Copy,
  Check,
  Edit2,
  Trash2,
  CopyPlus,
  Tag,
  Percent,
  IndianRupee,
  Truck,
  Calendar,
  AlertCircle,
  X,
  RefreshCw,
  Gift,
} from 'lucide-react';
import { useAdmin } from '../../../store/adminContext';
import { couponService } from '../../../lib/api';
import { formatINR } from '../../../lib/formatters';
import {
  PageHeader,
  DataTable,
  StatCard,
  StatusBadge,
  Button,
  ConfirmDialog,
} from '../../../components/ui';

export default function CouponsPage() {
  const { showToast } = useAdmin();

  const [coupons, setCoupons] = useState([]);
  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [copiedCode, setCopiedCode] = useState(null);

  // Filters
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Modal / Form state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    code: '',
    description: '',
    discountType: 'PERCENTAGE',
    value: 15,
    maxDiscount: 500,
    minOrderValue: 499,
    usageLimit: 1000,
    perUserLimit: 1,
    firstOrderOnly: false,
    validFrom: new Date().toISOString().slice(0, 10),
    validUntil: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
    terms: '',
  });
  const [formErrors, setFormErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Delete Confirm Dialog state
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Fetch Coupons and Stats
  const fetchData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [couponsRes, statsRes] = await Promise.all([
        couponService.getCoupons(),
        couponService.getCouponStats().catch(() => null),
      ]);
      setCoupons(couponsRes.items || []);
      if (statsRes) setStats(statsRes);
    } catch (err) {
      setError(err.message || 'Failed to load promotional coupons.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Copy code handler
  const handleCopy = (code) => {
    navigator.clipboard?.writeText(code);
    setCopiedCode(code);
    showToast(`Coupon code "${code}" copied to clipboard.`);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  // Toggle active switch
  const handleToggleStatus = async (coupon) => {
    const nextStatus = !coupon.isActive;
    setIsUpdating(true);
    try {
      await couponService.toggleCouponStatus(coupon.id, nextStatus);
      showToast(`Coupon "${coupon.code}" marked as ${nextStatus ? 'Active' : 'Inactive'}.`);
      await fetchData();
    } catch (err) {
      showToast(err.message || 'Failed to update coupon status', 'error');
    } finally {
      setIsUpdating(false);
    }
  };

  // Duplicate coupon
  const handleDuplicate = async (coupon) => {
    setIsUpdating(true);
    try {
      const copyCode = `${coupon.code}_COPY`.toUpperCase();
      await couponService.duplicateCoupon(coupon.id, copyCode);
      showToast(`Coupon duplicated as "${copyCode}".`);
      await fetchData();
    } catch (err) {
      showToast(err.message || 'Failed to duplicate coupon', 'error');
    } finally {
      setIsUpdating(false);
    }
  };

  // Open Create Modal
  const openCreateModal = () => {
    setIsEditing(false);
    setEditingId(null);
    setFormData({
      code: '',
      description: '',
      discountType: 'PERCENTAGE',
      value: 15,
      maxDiscount: 500,
      minOrderValue: 499,
      usageLimit: 1000,
      perUserLimit: 1,
      firstOrderOnly: false,
      validFrom: new Date().toISOString().slice(0, 10),
      validUntil: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
      terms: '',
    });
    setFormErrors({});
    setServerError('');
    setIsModalOpen(true);
  };

  // Open Edit Modal
  const openEditModal = (coupon) => {
    setIsEditing(true);
    setEditingId(coupon.id);
    setFormData({
      code: coupon.code,
      description: coupon.description || '',
      discountType: coupon.discountType || 'PERCENTAGE',
      value: coupon.value || 0,
      maxDiscount: coupon.maxDiscount || 0,
      minOrderValue: coupon.minOrderValue || 0,
      usageLimit: coupon.usageLimit || 1000,
      perUserLimit: coupon.perUserLimit || 1,
      firstOrderOnly: Boolean(coupon.firstOrderOnly),
      validFrom: coupon.validFrom || new Date().toISOString().slice(0, 10),
      validUntil: coupon.validUntil || '',
      terms: coupon.terms || '',
    });
    setFormErrors({});
    setServerError('');
    setIsModalOpen(true);
  };

  // Form Validation
  const validateForm = () => {
    const errs = {};
    if (!formData.code.trim()) {
      errs.code = 'Coupon code is required';
    } else if (!/^[A-Z0-9_-]{3,24}$/i.test(formData.code.trim())) {
      errs.code = 'Code must be 3-24 alphanumeric characters';
    }

    if (formData.discountType === 'PERCENTAGE') {
      const pct = Number(formData.value);
      if (isNaN(pct) || pct < 1 || pct > 100) {
        errs.value = 'Percentage must be between 1 and 100';
      }
    } else if (formData.discountType === 'FLAT') {
      const flat = Number(formData.value);
      if (isNaN(flat) || flat <= 0) {
        errs.value = 'Discount amount must be greater than ₹0';
      }
    }

    if (formData.validFrom && formData.validUntil) {
      if (new Date(formData.validUntil) <= new Date(formData.validFrom)) {
        errs.validUntil = 'Expiry date must be after start date';
      }
    }

    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  // Submit Modal Form
  const handleSubmitForm = async (e) => {
    e.preventDefault();
    setServerError('');
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      const payload = {
        code: formData.code.trim().toUpperCase(),
        description: formData.description.trim(),
        type: formData.discountType,
        value: Number(formData.value),
        maxDiscount: formData.discountType === 'PERCENTAGE' ? Number(formData.maxDiscount || 0) : undefined,
        minOrderValue: Number(formData.minOrderValue || 0),
        usageLimit: formData.usageLimit ? Number(formData.usageLimit) : undefined,
        perUserLimit: Number(formData.perUserLimit || 1),
        firstOrderOnly: Boolean(formData.firstOrderOnly),
        validFrom: formData.validFrom,
        validUntil: formData.validUntil,
        terms: formData.terms.trim(),
      };

      if (isEditing) {
        await couponService.updateCoupon(editingId, payload);
        showToast(`Coupon "${payload.code}" updated successfully.`);
      } else {
        await couponService.createCoupon(payload);
        showToast(`Coupon "${payload.code}" created successfully.`);
      }

      setIsModalOpen(false);
      await fetchData();
    } catch (err) {
      setServerError(err.message || 'Failed to save coupon. Please check the fields.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Delete Action
  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await couponService.deleteCoupon(deleteTarget.id);
      showToast(`Coupon "${deleteTarget.code}" deleted.`, 'warning');
      setDeleteTarget(null);
      await fetchData();
    } catch (err) {
      showToast(err.message || 'Failed to delete coupon', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  // Filtered dataset for DataTable
  const filteredData = useMemo(() => {
    return coupons.filter((item) => {
      const matchesType =
        typeFilter === 'ALL' ||
        item.discountType === typeFilter ||
        item.type?.toUpperCase() === typeFilter;

      const matchesStatus =
        statusFilter === 'ALL' ||
        (statusFilter === 'ACTIVE' && item.isActive) ||
        (statusFilter === 'INACTIVE' && !item.isActive);

      return matchesType && matchesStatus;
    });
  }, [coupons, typeFilter, statusFilter]);

  // Aggregate calculation
  const totalCoupons = coupons.length;
  const activeCouponsCount = coupons.filter((c) => c.isActive).length;
  const totalRedemptions = stats?.totalRedemptions ?? coupons.reduce((sum, c) => sum + (c.usedCount || 0), 0);
  const totalDiscountGiven = stats?.totalDiscountPaise ? formatINR(stats.totalDiscountPaise / 100) : '₹0';

  // DataTable column definitions (strict maximum 6 visible columns)
  const columns = [
    {
      key: 'code',
      header: 'Code & Campaign',
      sortable: true,
      render: (row) => (
        <div className="flex flex-col gap-1 max-w-xs">
          <div className="flex items-center gap-2">
            <span className="font-mono font-bold text-[14px] text-primary bg-primary/10 px-2 py-0.5 rounded border border-primary/20">
              {row.code}
            </span>
            <button
              type="button"
              onClick={() => handleCopy(row.code)}
              title="Copy coupon code"
              className="text-on-surface-variant hover:text-primary transition-colors p-1 rounded hover:bg-surface-container"
            >
              {copiedCode === row.code ? (
                <Check className="w-3.5 h-3.5 text-emerald-600" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
            </button>
            {row.firstOrderOnly && (
              <span className="text-[13px] font-semibold text-secondary-container bg-secondary-fixed px-1.5 py-0.5 rounded">
                1st Order
              </span>
            )}
          </div>
          {row.description && (
            <p className="text-[13px] text-on-surface-variant line-clamp-1">
              {row.description}
            </p>
          )}
        </div>
      ),
    },
    {
      key: 'discount',
      header: 'Benefit & Type',
      sortable: true,
      render: (row) => {
        const type = (row.discountType || row.type || 'PERCENTAGE').toUpperCase();
        if (type === 'PERCENTAGE') {
          return (
            <div className="flex flex-col text-[14px]">
              <span className="font-semibold text-on-surface flex items-center gap-1">
                <Percent className="w-3.5 h-3.5 text-primary" />
                {row.value}% OFF
              </span>
              {row.maxDiscount > 0 && (
                <span className="text-[13px] text-on-surface-variant">
                  Up to {formatINR(row.maxDiscount)}
                </span>
              )}
            </div>
          );
        }
        if (type === 'FLAT') {
          return (
            <div className="flex flex-col text-[14px]">
              <span className="font-semibold text-on-surface flex items-center gap-1">
                <IndianRupee className="w-3.5 h-3.5 text-emerald-600" />
                {formatINR(row.value)} FLAT
              </span>
              <span className="text-[13px] text-on-surface-variant">Direct cart reduction</span>
            </div>
          );
        }
        return (
          <div className="flex items-center gap-1 text-[14px] font-semibold text-teal-700">
            <Truck className="w-4 h-4" />
            <span>Free Delivery</span>
          </div>
        );
      },
    },
    {
      key: 'limits',
      header: 'Eligibility & Usage',
      render: (row) => (
        <div className="flex flex-col gap-0.5 text-[13px]">
          <span className="text-on-surface">
            Min order: <strong className="font-medium">{row.minOrderValue ? formatINR(row.minOrderValue) : '₹0'}</strong>
          </span>
          <span className="text-on-surface-variant">
            Used: <strong>{row.usedCount || 0}</strong> / {row.usageLimit ? row.usageLimit.toLocaleString('en-IN') : '∞'}
          </span>
        </div>
      ),
    },
    {
      key: 'validity',
      header: 'Validity Period',
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-1.5 text-[13px] text-on-surface-variant">
          <Calendar className="w-3.5 h-3.5 shrink-0 text-outline" />
          <span>
            {row.validUntil ? `Expires ${row.validUntil}` : 'No expiration date'}
          </span>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-2.5">
          <StatusBadge status={row.isActive ? 'Active' : 'Inactive'} />
          <button
            type="button"
            role="switch"
            aria-checked={row.isActive}
            aria-label={`Toggle active state for coupon ${row.code}`}
            disabled={isUpdating}
            onClick={() => handleToggleStatus(row)}
            className={`w-9 h-5 flex items-center rounded-full p-0.5 transition-colors cursor-pointer ${
              row.isActive ? 'bg-primary' : 'bg-surface-container-highest'
            }`}
          >
            <div
              className={`bg-white w-4 h-4 rounded-full shadow-xs transform transition-transform ${
                row.isActive ? 'translate-x-4' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (row) => (
        <div className="flex items-center justify-end gap-1">
          <button
            type="button"
            onClick={() => openEditModal(row)}
            title="Edit coupon"
            className="p-2 text-on-surface-variant hover:text-primary hover:bg-surface-container rounded-lg transition-colors cursor-pointer"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => handleDuplicate(row)}
            title="Duplicate coupon"
            className="p-2 text-on-surface-variant hover:text-primary hover:bg-surface-container rounded-lg transition-colors cursor-pointer"
          >
            <CopyPlus className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(row)}
            title="Delete coupon"
            className="p-2 text-on-surface-variant hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="w-full bg-surface min-h-screen p-6 space-y-6">
      {/* Page Header */}
      <PageHeader
        title="Coupons & Promotions"
        subtitle="Create, configure, and monitor customer promo codes and cart discounts."
        isDemoData={false}
        primaryAction={
          <Button
            variant="primary"
            onClick={openCreateModal}
            className="flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Create coupon</span>
          </Button>
        }
      />

      {/* Aggregate KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Coupons"
          value={totalCoupons}
          note="Configured promo codes"
          icon={Tag}
          isLoading={isLoading}
        />
        <StatCard
          title="Active Coupons"
          value={activeCouponsCount}
          note="Currently redeemable"
          icon={Check}
          isLoading={isLoading}
        />
        <StatCard
          title="Total Redemptions"
          value={totalRedemptions}
          note="Times claimed across checkouts"
          icon={Gift}
          isLoading={isLoading}
        />
        <StatCard
          title="Total Discount Given"
          value={totalDiscountGiven}
          note="Store savings passed to shoppers"
          icon={IndianRupee}
          isLoading={isLoading}
        />
      </div>

      {/* DataTable Container */}
      <div className="bg-white rounded-xl border border-outline/20 shadow-xs p-6 space-y-4">
        <DataTable
          columns={columns}
          data={filteredData}
          searchPlaceholder="Search coupon code or description..."
          searchKeys={['code', 'description']}
          isLoading={isLoading}
          error={error}
          onRetry={fetchData}
          emptyTitle="No coupons found"
          emptyMessage="No promotional coupons match the selected filters."
          emptyActionLabel="Create coupon"
          onEmptyAction={openCreateModal}
          filterNode={
            <div className="flex flex-wrap items-center gap-3">
              {/* Type Filter */}
              <div className="flex items-center gap-1.5 text-[13px] text-on-surface-variant">
                <span>Type:</span>
                <select
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                  className="h-9 px-2.5 bg-surface-container-low text-on-surface rounded-lg border border-outline/20 text-[13px] focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20"
                >
                  <option value="ALL">All Types</option>
                  <option value="PERCENTAGE">Percentage</option>
                  <option value="FLAT">Flat Amount</option>
                  <option value="FREE_DELIVERY">Free Delivery</option>
                </select>
              </div>

              {/* Status Filter */}
              <div className="flex items-center gap-1.5 text-[13px] text-on-surface-variant">
                <span>Status:</span>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="h-9 px-2.5 bg-surface-container-low text-on-surface rounded-lg border border-outline/20 text-[13px] focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20"
                >
                  <option value="ALL">All Status</option>
                  <option value="ACTIVE">Active</option>
                  <option value="INACTIVE">Inactive</option>
                </select>
              </div>
            </div>
          }
        />
      </div>

      {/* Create / Edit Coupon Modal */}
      {isModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="coupon-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-in fade-in duration-150"
        >
          <div className="bg-white rounded-2xl max-w-xl w-full border border-outline/20 shadow-xl overflow-hidden flex flex-col max-h-[90vh]">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-outline/10 flex items-center justify-between">
              <h2 id="coupon-modal-title" className="text-[18px] font-semibold text-on-surface">
                {isEditing ? `Edit Coupon "${formData.code}"` : 'Create New Coupon'}
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-on-surface-variant hover:text-on-surface p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleSubmitForm} className="overflow-y-auto p-6 space-y-4">
              {serverError && (
                <div
                  role="alert"
                  className="p-3 bg-red-500/10 border border-red-500/20 text-red-600 rounded-xl text-[13px] flex items-center gap-2"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{serverError}</span>
                </div>
              )}

              {/* Code */}
              <div className="space-y-1">
                <label className="block text-[13px] font-semibold text-on-surface">
                  Coupon Code *
                </label>
                <input
                  type="text"
                  required
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                  placeholder="e.g. FESTIVE20"
                  className="w-full h-10 px-3 bg-surface-container-low text-on-surface rounded-lg text-[14px] font-mono border border-outline/20 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 uppercase"
                />
                {formErrors.code && (
                  <p className="text-[13px] text-red-600 font-medium">{formErrors.code}</p>
                )}
              </div>

              {/* Description */}
              <div className="space-y-1">
                <label className="block text-[13px] font-medium text-on-surface">
                  Description / Campaign Offer
                </label>
                <input
                  type="text"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="e.g. 20% off on all festive grocery orders"
                  className="w-full h-10 px-3 bg-surface-container-low text-on-surface rounded-lg text-[14px] border border-outline/20 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>

              {/* Discount Type & Value */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-[13px] font-semibold text-on-surface">
                    Discount Type *
                  </label>
                  <select
                    value={formData.discountType}
                    onChange={(e) => setFormData({ ...formData, discountType: e.target.value })}
                    className="w-full h-10 px-3 bg-surface-container-low text-on-surface rounded-lg text-[14px] border border-outline/20 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20"
                  >
                    <option value="PERCENTAGE">Percentage (%)</option>
                    <option value="FLAT">Flat Amount (₹)</option>
                    <option value="FREE_DELIVERY">Free Delivery</option>
                  </select>
                </div>

                {formData.discountType !== 'FREE_DELIVERY' && (
                  <div className="space-y-1">
                    <label className="block text-[13px] font-semibold text-on-surface">
                      {formData.discountType === 'PERCENTAGE' ? 'Discount Percentage (%) *' : 'Flat Discount (₹) *'}
                    </label>
                    <input
                      type="number"
                      required
                      min={formData.discountType === 'PERCENTAGE' ? 1 : 1}
                      max={formData.discountType === 'PERCENTAGE' ? 100 : 50000}
                      value={formData.value}
                      onChange={(e) => setFormData({ ...formData, value: e.target.value })}
                      className="w-full h-10 px-3 bg-surface-container-low text-on-surface rounded-lg text-[14px] border border-outline/20 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20"
                    />
                    {formErrors.value && (
                      <p className="text-[13px] text-red-600 font-medium">{formErrors.value}</p>
                    )}
                  </div>
                )}
              </div>

              {/* Max Discount & Min Order Value */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {formData.discountType === 'PERCENTAGE' && (
                  <div className="space-y-1">
                    <label className="block text-[13px] font-medium text-on-surface">
                      Max Discount Cap (₹)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={formData.maxDiscount}
                      onChange={(e) => setFormData({ ...formData, maxDiscount: e.target.value })}
                      placeholder="0 for unlimited"
                      className="w-full h-10 px-3 bg-surface-container-low text-on-surface rounded-lg text-[14px] border border-outline/20 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20"
                    />
                  </div>
                )}

                <div className="space-y-1">
                  <label className="block text-[13px] font-medium text-on-surface">
                    Minimum Order Value (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={formData.minOrderValue}
                    onChange={(e) => setFormData({ ...formData, minOrderValue: e.target.value })}
                    placeholder="0 for no minimum"
                    className="w-full h-10 px-3 bg-surface-container-low text-on-surface rounded-lg text-[14px] border border-outline/20 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>
              </div>

              {/* Usage Limits */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-[13px] font-medium text-on-surface">
                    Total Redemptions Limit
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={formData.usageLimit}
                    onChange={(e) => setFormData({ ...formData, usageLimit: e.target.value })}
                    placeholder="e.g. 5000"
                    className="w-full h-10 px-3 bg-surface-container-low text-on-surface rounded-lg text-[14px] border border-outline/20 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[13px] font-medium text-on-surface">
                    Limit Per Customer
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={formData.perUserLimit}
                    onChange={(e) => setFormData({ ...formData, perUserLimit: e.target.value })}
                    className="w-full h-10 px-3 bg-surface-container-low text-on-surface rounded-lg text-[14px] border border-outline/20 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>
              </div>

              {/* Validity Dates */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-[13px] font-medium text-on-surface">
                    Valid From
                  </label>
                  <input
                    type="date"
                    value={formData.validFrom}
                    onChange={(e) => setFormData({ ...formData, validFrom: e.target.value })}
                    className="w-full h-10 px-3 bg-surface-container-low text-on-surface rounded-lg text-[14px] border border-outline/20 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[13px] font-medium text-on-surface">
                    Valid Until / Expiry *
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.validUntil}
                    onChange={(e) => setFormData({ ...formData, validUntil: e.target.value })}
                    className="w-full h-10 px-3 bg-surface-container-low text-on-surface rounded-lg text-[14px] border border-outline/20 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                  {formErrors.validUntil && (
                    <p className="text-[13px] text-red-600 font-medium">{formErrors.validUntil}</p>
                  )}
                </div>
              </div>

              {/* First Order Only Switch */}
              <div className="flex items-center gap-2 pt-1">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={formData.firstOrderOnly}
                    onChange={(e) => setFormData({ ...formData, firstOrderOnly: e.target.checked })}
                    className="w-4 h-4 rounded text-primary bg-surface-container border-outline/30 focus:ring-primary cursor-pointer accent-primary"
                  />
                  <span className="text-[13px] font-medium text-on-surface">
                    Applicable only on customer's first order
                  </span>
                </label>
              </div>

              {/* Terms and conditions */}
              <div className="space-y-1">
                <label className="block text-[13px] font-medium text-on-surface">
                  Terms & Conditions
                </label>
                <textarea
                  rows={2}
                  value={formData.terms}
                  onChange={(e) => setFormData({ ...formData, terms: e.target.value })}
                  placeholder="e.g. Valid only once per household. Cannot be clubbed with other promos."
                  className="w-full p-3 bg-surface-container-low text-on-surface rounded-lg text-[13px] border border-outline/20 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 resize-none"
                />
              </div>

              {/* Actions Footer */}
              <div className="pt-4 border-t border-outline/10 flex items-center justify-end gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Saving...' : isEditing ? 'Update coupon' : 'Create coupon'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete Coupon"
        message={`Are you sure you want to delete coupon "${deleteTarget?.code}"? If this coupon was previously claimed by shoppers, it will be safely soft-deleted to maintain audit history.`}
        confirmLabel="Delete coupon"
        cancelLabel="Keep coupon"
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
