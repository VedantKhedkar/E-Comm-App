'use client';

import React, { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Plus,
  Download,
  Package,
  AlertTriangle,
  IndianRupee,
  Search,
  Pencil,
  Copy,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Filter,
} from 'lucide-react';
import { useAdmin } from '../../../store/adminContext';
import { formatINR } from '../../../lib/formatters';
import { productService, categoryService } from '../../../lib/api';
import {
  PageHeader,
  StatCard,
  StatusBadge,
  Button,
  IconButton,
  ImageWithFallback,
  ConfirmDialog,
  EmptyState,
} from '../../../components/ui';

export default function ProductsPage() {
  const router = useRouter();
  const { showToast } = useAdmin();

  // Live API State
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, pages: 1 });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isActionPending, setIsActionPending] = useState(false);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  // Multi-selection
  const [selectedIds, setSelectedIds] = useState([]);
  const [bulkAction, setBulkAction] = useState('');

  // Modals / Dialogs
  const [deleteCandidate, setDeleteCandidate] = useState(null);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 10;

  // Fetch products from real API
  const fetchProducts = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await productService.getProducts({
        page: currentPage,
        limit: rowsPerPage,
        search: searchQuery || undefined,
        categoryId: categoryFilter !== 'All' ? categoryFilter : undefined,
        status: statusFilter !== 'All' ? statusFilter : undefined,
      });
      setProducts(res.products || []);
      if (res.pagination) {
        setPagination(res.pagination);
      }
    } catch (err) {
      setError(err.message || 'Failed to load products');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [currentPage, searchQuery, categoryFilter, statusFilter]);

  // Fetch categories for filter dropdown
  useEffect(() => {
    categoryService.getCategories().then(setCategories).catch(console.error);
  }, []);

  // Multi-selection Handlers
  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedIds(products.map((p) => p.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectOne = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  // Bulk Actions
  const handleExecuteBulkAction = async () => {
    if (!bulkAction || selectedIds.length === 0) return;
    setIsActionPending(true);
    try {
      if (bulkAction === 'delete') {
        await productService.bulkDeleteProducts(selectedIds);
        showToast(`Successfully deleted ${selectedIds.length} products`, 'success');
      } else {
        await productService.bulkUpdateStatus(selectedIds, bulkAction);
        showToast(`Successfully updated status for ${selectedIds.length} products`, 'success');
      }
      setSelectedIds([]);
      setBulkAction('');
      fetchProducts();
    } catch (err) {
      showToast(err.message || 'Bulk operation failed', 'error');
    } finally {
      setIsActionPending(false);
    }
  };

  // Duplicate Product
  const handleDuplicate = async (product) => {
    setIsActionPending(true);
    try {
      await productService.duplicateProduct(product.id);
      showToast(`Duplicated ${product.name} as draft copy`, 'success');
      fetchProducts();
    } catch (err) {
      showToast(err.message || 'Failed to duplicate product', 'error');
    } finally {
      setIsActionPending(false);
    }
  };

  // Confirm Delete
  const handleConfirmDelete = async () => {
    if (!deleteCandidate) return;
    setIsActionPending(true);
    try {
      await productService.deleteProduct(deleteCandidate.id);
      showToast(`Product ${deleteCandidate.name} deleted`, 'success');
      setDeleteCandidate(null);
      fetchProducts();
    } catch (err) {
      showToast(err.message || 'Failed to delete product', 'error');
    } finally {
      setIsActionPending(false);
    }
  };

  // Export CSV
  const handleExportCSV = () => {
    const url = productService.getExportCsvUrl({
      search: searchQuery || undefined,
      categoryId: categoryFilter !== 'All' ? categoryFilter : undefined,
      status: statusFilter !== 'All' ? statusFilter : undefined,
    });
    window.open(url, '_blank');
  };

  // Metrics
  const totalStock = useMemo(() => products.reduce((acc, p) => acc + (p.stock || 0), 0), [products]);
  const activeCount = useMemo(() => products.filter((p) => p.status === 'Active').length, [products]);
  const lowStockCount = useMemo(() => products.filter((p) => (p.stock || 0) <= 10).length, [products]);

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <PageHeader
        title="Products"
        subtitle="Manage your store catalog, SKU inventory, selling prices, and channel status."
        primaryAction={
          <Link href="/products/new">
            <Button variant="primary" icon={Plus}>
              Add product
            </Button>
          </Link>
        }
        secondaryActions={[
          {
            label: 'Export products CSV',
            icon: Download,
            onClick: handleExportCSV,
          },
        ]}
      />

      {/* 4 Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total products"
          value={isLoading ? null : String(pagination.total || products.length)}
          note="SKUs currently listed"
          icon={Package}
          isLoading={isLoading}
          error={error}
          onRetry={fetchProducts}
        />

        <StatCard
          title="Active in store"
          value={isLoading ? null : String(activeCount)}
          note="Visible on mobile customer app"
          icon={Package}
          isLoading={isLoading}
          error={error}
          onRetry={fetchProducts}
        />

        <StatCard
          title="Low stock alerts"
          value={isLoading ? null : String(lowStockCount)}
          note={lowStockCount > 0 ? '10 or fewer units remaining' : 'Stock levels adequate'}
          icon={AlertTriangle}
          isLoading={isLoading}
          error={error}
          onRetry={fetchProducts}
        />

        <StatCard
          title="Total stock units"
          value={isLoading ? null : String(totalStock)}
          note="Available across all variants"
          icon={IndianRupee}
          isLoading={isLoading}
          error={error}
          onRetry={fetchProducts}
        />
      </div>

      {/* Table Container with Filter Toolbar */}
      <div className="bg-white rounded-xl border border-outline/20 shadow-xs overflow-hidden">
        {/* Filter Toolbar */}
        <div className="p-4 border-b border-outline/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-surface-container-lowest">
          <div className="flex items-center gap-2 flex-1 max-w-sm">
            <div className="relative w-full">
              <Search className="w-4 h-4 text-on-surface-variant/60 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder="Search by title, brand, or SKU..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full pl-9 pr-3 h-10 bg-surface-container-low border border-outline/20 rounded-lg text-[14px] text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
              />
            </div>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            {/* Category Filter */}
            <select
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="h-10 px-3 bg-surface-container-low border border-outline/20 rounded-lg text-[13px] text-on-surface focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer"
            >
              <option value="All">All categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>

            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="h-10 px-3 bg-surface-container-low border border-outline/20 rounded-lg text-[13px] text-on-surface focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer"
            >
              <option value="All">All statuses</option>
              <option value="ACTIVE">Active</option>
              <option value="DRAFT">Draft</option>
              <option value="ARCHIVED">Archived</option>
            </select>

            {/* Export Action */}
            <Button variant="secondary" size="default" icon={Download} onClick={handleExportCSV}>
              Export CSV
            </Button>
          </div>
        </div>

        {/* Bulk Actions Banner (When selected) */}
        {selectedIds.length > 0 && (
          <div className="p-3 bg-primary/5 border-b border-primary/20 flex items-center justify-between gap-3 text-[13px]">
            <span className="font-medium text-primary">
              {selectedIds.length} products selected
            </span>

            <div className="flex items-center gap-2">
              <select
                value={bulkAction}
                onChange={(e) => setBulkAction(e.target.value)}
                className="h-8 px-2.5 bg-white border border-outline/20 rounded-md text-[13px] text-on-surface focus:outline-none"
              >
                <option value="">Choose bulk action...</option>
                <option value="ACTIVE">Mark as Active</option>
                <option value="DRAFT">Mark as Draft</option>
                <option value="ARCHIVED">Mark as Archived</option>
                <option value="delete">Delete selected</option>
              </select>

              <Button
                variant="primary"
                size="small"
                onClick={handleExecuteBulkAction}
                disabled={!bulkAction || isActionPending}
                isLoading={isActionPending}
              >
                Apply
              </Button>
            </div>
          </div>
        )}

        {/* Products Table (Max 6 visible columns, min-h-[56px] rows, sticky header) */}
        <div className="overflow-x-auto relative min-h-[300px]">
          <table className="w-full text-left text-[14px] text-on-surface border-collapse">
            <thead className="sticky top-0 z-10 bg-surface-container-lowest shadow-[0_1px_0_0_#e5e2e1]">
              <tr className="border-b border-outline/15 text-on-surface-variant font-semibold text-[13px]">
                <th className="w-10 px-4 py-3.5 text-center">
                  <input
                    type="checkbox"
                    checked={selectedIds.length === products.length && products.length > 0}
                    onChange={handleSelectAll}
                    aria-label="Select all products"
                    className="w-4 h-4 rounded text-primary border-outline/30 focus:ring-primary cursor-pointer accent-primary"
                  />
                </th>
                <th className="px-4 py-3.5">Product</th>
                <th className="px-4 py-3.5">Category</th>
                <th className="px-4 py-3.5">Price</th>
                <th className="px-4 py-3.5">Stock & status</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-outline/10 bg-white">
              {isLoading ? (
                Array.from({ length: 5 }).map((_, rIdx) => (
                  <tr key={`skel-${rIdx}`} className="min-h-[56px] animate-pulse">
                    <td colSpan={6} className="px-4 py-4">
                      <div className="h-4 bg-surface-container rounded w-3/4" />
                    </td>
                  </tr>
                ))
              ) : error ? (
                <tr>
                  <td colSpan={6} className="px-4 py-16 text-center text-on-surface-variant">
                    <p className="text-[16px] font-semibold text-on-surface">Failed to load products</p>
                    <p className="text-[14px] text-on-surface-variant mt-1">{error}</p>
                    <div className="mt-4">
                      <Button variant="secondary" onClick={fetchProducts}>
                        Try again
                      </Button>
                    </div>
                  </td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-16 text-center">
                    <EmptyState
                      icon={Package}
                      title="No products found"
                      description="No products match your search or filter criteria. Add a new product to get started."
                      actionLabel="Add product"
                      onAction={() => router.push('/products/new')}
                    />
                  </td>
                </tr>
              ) : (
                products.map((prod) => {
                  const isSelected = selectedIds.includes(prod.id);
                  const thumb = prod.images?.[0]?.url || prod.images?.[0]?.thumbnailUrl;

                  return (
                    <tr
                      key={prod.id}
                      className={`hover:bg-surface-container-lowest/80 transition-colors min-h-[56px] ${
                        isSelected ? 'bg-primary/5' : ''
                      }`}
                    >
                      {/* Checkbox */}
                      <td className="w-10 px-4 py-3.5 text-center align-middle min-h-[56px]">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleSelectOne(prod.id)}
                          aria-label={`Select ${prod.name}`}
                          className="w-4 h-4 rounded text-primary border-outline/30 focus:ring-primary cursor-pointer accent-primary"
                        />
                      </td>

                      {/* Product (Thumb + Name + SKU) */}
                      <td className="px-4 py-3.5 align-middle min-h-[56px] max-w-sm">
                        <div className="flex items-center gap-3">
                          <ImageWithFallback
                            src={thumb}
                            alt={prod.name}
                            className="w-10 h-10 rounded-lg object-cover shrink-0 border border-outline/15"
                          />
                          <div className="min-w-0">
                            <p
                              className="font-medium text-on-surface leading-snug line-clamp-2"
                              title={prod.name}
                            >
                              {prod.name}
                            </p>
                            <p className="text-[13px] text-on-surface-variant font-mono mt-0.5">
                              SKU: {prod.sku}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Category */}
                      <td className="px-4 py-3.5 align-middle min-h-[56px] text-on-surface-variant">
                        {prod.category?.name || 'Unassigned'}
                      </td>

                      {/* Price */}
                      <td className="px-4 py-3.5 align-middle min-h-[56px]">
                        <div className="font-semibold text-on-surface">
                          {formatINR(prod.pricePaise ? Math.round(prod.pricePaise / 100) : (prod.price || 0))}
                        </div>
                        {prod.mrpPaise > prod.pricePaise && (
                          <div className="text-[13px] text-on-surface-variant line-through">
                            {formatINR(Math.round(prod.mrpPaise / 100))}
                          </div>
                        )}
                      </td>

                      {/* Stock & Status */}
                      <td className="px-4 py-3.5 align-middle min-h-[56px]">
                        <div className="flex items-center gap-2">
                          <StatusBadge status={prod.status} />
                          <span className="text-[13px] text-on-surface-variant font-medium">
                            {prod.stock || 0} in stock
                          </span>
                        </div>
                      </td>

                      {/* Actions (Edit, Duplicate, Delete) */}
                      <td className="px-4 py-3.5 align-middle min-h-[56px] text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <Link href={`/products/${prod.id}/edit`} title="Full Edit">
                            <IconButton
                              icon={Pencil}
                              size="small"
                              title="Full Edit"
                              ariaLabel={`Edit ${prod.name}`}
                            />
                          </Link>

                          <IconButton
                            icon={Copy}
                            size="small"
                            title="Duplicate SKU"
                            ariaLabel={`Duplicate ${prod.name}`}
                            onClick={() => handleDuplicate(prod)}
                          />

                          <IconButton
                            icon={Trash2}
                            size="small"
                            variant="danger"
                            title="Delete Product"
                            ariaLabel={`Delete ${prod.name}`}
                            onClick={() => setDeleteCandidate(prod)}
                          />
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="p-4 bg-surface-container-lowest border-t border-outline/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-[13px] text-on-surface-variant">
          <div>
            Showing {(pagination.page - 1) * rowsPerPage + 1} to{' '}
            {Math.min(pagination.page * rowsPerPage, pagination.total)} of {pagination.total} products
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage <= 1 || isLoading}
              className="h-8 px-2.5 rounded-md border border-outline/20 bg-white hover:bg-surface-container disabled:opacity-40 disabled:cursor-not-allowed transition-colors text-[13px] inline-flex items-center gap-1"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>

            <span className="px-3 py-1 font-medium text-on-surface">
              Page {pagination.page} of {pagination.pages || 1}
            </span>

            <button
              type="button"
              onClick={() => setCurrentPage((p) => Math.min(pagination.pages || 1, p + 1))}
              disabled={currentPage >= (pagination.pages || 1) || isLoading}
              className="h-8 px-2.5 rounded-md border border-outline/20 bg-white hover:bg-surface-container disabled:opacity-40 disabled:cursor-not-allowed transition-colors text-[13px] inline-flex items-center gap-1"
            >
              <span>Next</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Confirmation Dialog for Delete Product */}
      {deleteCandidate && (
        <ConfirmDialog
          isOpen={true}
          title="Delete SKU"
          message={`Are you sure you want to delete "${deleteCandidate.name}" (${deleteCandidate.sku})? This product will be removed from your store catalog.`}
          confirmLabel="Delete SKU"
          cancelLabel="Cancel"
          isLoading={isActionPending}
          onConfirm={handleConfirmDelete}
          onCancel={() => setDeleteCandidate(null)}
        />
      )}
    </div>
  );
}
