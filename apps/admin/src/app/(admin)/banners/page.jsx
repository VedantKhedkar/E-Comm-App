'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Plus,
  Search,
  ChevronDown,
  Edit2,
  Trash2,
  ExternalLink,
  RefreshCw,
  Image as ImageIcon,
} from 'lucide-react';
import { useAdmin } from '../../../store/adminContext';
import { bannerService } from '../../../lib/api';
import {
  PageHeader,
  Button,
  StatusBadge,
  ImageWithFallback,
  EmptyState,
  ConfirmDialog,
} from '../../../components/ui';

export default function BannersPage() {
  const { showToast } = useAdmin();
  const [banners, setBanners] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isUpdating, setIsUpdating] = useState(false);

  const fetchBanners = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await bannerService.getBanners();
      setBanners(data);
    } catch (err) {
      setError(err.message || 'Failed to load promotional banners');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchBanners();
  }, []);

  const [activeTab, setActiveTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [placementFilter, setPlacementFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const handleToggleBannerStatus = async (banner) => {
    const isCurrentlyActive = banner.status === 'Active' || banner.status === 'ACTIVE' || banner.active;
    const nextActive = !isCurrentlyActive;
    setIsUpdating(true);
    try {
      await bannerService.toggleBannerStatus(banner.id, nextActive);
      showToast(`Banner "${banner.title}" marked as ${nextActive ? 'Active' : 'Inactive'}.`);
      await fetchBanners();
    } catch (err) {
      showToast(err.message || 'Failed to update banner status', 'error');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDeleteBanner = async (banner) => {
    if (!window.confirm(`Delete promotional banner "${banner.title}"?`)) return;
    setIsUpdating(true);
    try {
      await bannerService.deleteBanner(banner.id);
      showToast(`Banner "${banner.title}" deleted.`, 'warning');
      await fetchBanners();
    } catch (err) {
      showToast(err.message || 'Failed to delete banner', 'error');
    } finally {
      setIsUpdating(false);
    }
  };

  // Filter banners
  const filteredBanners = banners.filter((b) => {
    const isLive = b.status === 'Active' || b.status === 'ACTIVE' || b.active;
    if (activeTab === 'hero' && b.type !== 'Hero Carousel' && b.placement !== 'HOME_HERO') return false;
    if (activeTab === 'ribbon' && b.type !== 'Top Strip' && b.placement !== 'HOME_STRIP') return false;
    if (activeTab === 'inactive' && isLive) return false;

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const match =
        b.title?.toLowerCase().includes(q) ||
        b.subtitle?.toLowerCase().includes(q) ||
        b.targetLink?.toLowerCase().includes(q) ||
        b.targetUrl?.toLowerCase().includes(q);
      if (!match) return false;
    }

    if (placementFilter !== 'All') {
      if (placementFilter === 'Hero Carousel' && b.type !== 'Hero Carousel' && b.placement !== 'HOME_HERO') return false;
      if (placementFilter === 'Promo Strip' && b.type !== 'Top Strip' && b.placement !== 'HOME_STRIP') return false;
      if (placementFilter === 'Category Header' && b.type !== 'Category Header' && b.placement !== 'CATEGORY_HEADER') return false;
    }

    if (statusFilter !== 'All') {
      if (statusFilter === 'Active' && !isLive) return false;
      if (statusFilter === 'Inactive' && isLive) return false;
    }

    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <PageHeader
        title="Promotional banners"
        subtitle="Manage storefront promotional sliders, seasonal campaigns, and discount ribbons."
        actions={
          <div className="flex items-center gap-3">
            <Link href="/homepage-cms">
              <Button variant="secondary" size="md">
                Section layout
              </Button>
            </Link>
            <Link href="/banners/new">
              <Button variant="primary" size="md" icon={Plus}>
                Add banner
              </Button>
            </Link>
          </div>
        }
      />

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search banners by title or link..."
            className="w-full h-10 pl-9 pr-3 rounded-lg border border-slate-200 bg-slate-50 text-slate-900 placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-colors"
          />
        </div>

        {/* Dropdowns & Tabs */}
        <div className="flex items-center gap-2 flex-wrap w-full md:w-auto">
          <select
            value={placementFilter}
            onChange={(e) => setPlacementFilter(e.target.value)}
            aria-label="Filter by placement"
            className="h-10 px-3 rounded-lg border border-slate-200 bg-white text-slate-700 text-[13px] font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
          >
            <option value="All">All placements</option>
            <option value="Hero Carousel">Hero carousel</option>
            <option value="Promo Strip">Promo strip</option>
            <option value="Category Header">Category header</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
            className="h-10 px-3 rounded-lg border border-slate-200 bg-white text-slate-700 text-[13px] font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
          >
            <option value="All">All statuses</option>
            <option value="Active">Active only</option>
            <option value="Inactive">Inactive only</option>
          </select>
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 text-[13px] font-medium uppercase tracking-wider select-none">
                <th className="py-3 px-4 min-w-[280px]">Banner</th>
                <th className="py-3 px-4 min-w-[160px]">Placement</th>
                <th className="py-3 px-4 min-w-[180px]">Destination</th>
                <th className="py-3 px-4 min-w-[120px] text-center">Status</th>
                <th className="py-3 px-4 w-28 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-900 text-sm">
              {isLoading && (
                <tr>
                  <td colSpan={5} className="py-16 text-center text-slate-400">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <RefreshCw className="w-8 h-8 animate-spin text-blue-600" />
                      <span className="text-sm font-medium text-slate-600">Loading promotional banners...</span>
                    </div>
                  </td>
                </tr>
              )}

              {!isLoading && error && (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-rose-600">
                    <p className="text-sm mb-3">{error}</p>
                    <Button variant="secondary" size="sm" onClick={fetchBanners}>
                      Retry loading
                    </Button>
                  </td>
                </tr>
              )}

              {!isLoading && !error && filteredBanners.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-12">
                    <EmptyState
                      icon={ImageIcon}
                      title="No banners found"
                      description={
                        searchQuery
                          ? `No banners match "${searchQuery}". Clear filters to see all banners.`
                          : 'Create your first promotional banner to showcase special deals.'
                      }
                      actionLabel={searchQuery ? 'Clear search' : 'Add banner'}
                      onAction={searchQuery ? () => setSearchQuery('') : () => window.location.href = '/banners/new'}
                    />
                  </td>
                </tr>
              )}

              {!isLoading && !error && filteredBanners.map((banner) => {
                const isLive = banner.status === 'Active' || banner.status === 'ACTIVE' || banner.active;
                const placementLabel =
                  banner.type === 'Hero Carousel' || banner.placement === 'HOME_HERO'
                    ? 'Hero carousel'
                    : banner.type === 'Top Strip' || banner.placement === 'HOME_STRIP'
                    ? 'Promo strip'
                    : 'Category header';

                return (
                  <tr
                    key={banner.id}
                    className={`hover:bg-slate-50/70 transition-colors ${
                      !isLive ? 'opacity-70 hover:opacity-100' : ''
                    }`}
                  >
                    {/* Banner info */}
                    <td className="py-3 px-4 align-middle">
                      <div className="flex items-center gap-3">
                        <div className="w-24 h-14 rounded-lg overflow-hidden shrink-0 border border-slate-200 bg-slate-100">
                          <ImageWithFallback
                            src={banner.imageUrl}
                            alt={banner.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="flex flex-col min-w-0">
                          <span className="font-semibold text-slate-900 truncate">
                            {banner.title}
                          </span>
                          {banner.subtitle && (
                            <span className="text-[13px] text-slate-500 truncate">
                              {banner.subtitle}
                            </span>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Placement */}
                    <td className="py-3 px-4 align-middle">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-md text-[13px] font-medium bg-slate-100 text-slate-700">
                        {placementLabel}
                      </span>
                    </td>

                    {/* Destination Link */}
                    <td className="py-3 px-4 align-middle">
                      <span className="text-[13px] text-slate-600 font-mono truncate max-w-[200px] block">
                        {banner.targetLink || banner.targetUrl || '/'}
                      </span>
                    </td>

                    {/* Status Toggle - Contains label and input[type="checkbox"] for test */}
                    <td className="py-3 px-4 align-middle text-center">
                      <div className="flex items-center justify-center gap-2">
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={Boolean(isLive)}
                            disabled={isUpdating}
                            onChange={() => handleToggleBannerStatus(banner)}
                            className="sr-only peer"
                          />
                          <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-600"></div>
                        </label>
                        <span className="text-[13px] font-medium text-slate-600 min-w-[50px] text-left">
                          {isLive ? 'Active' : 'Paused'}
                        </span>
                      </div>
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-4 align-middle text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Link
                          href={`/banners/new?id=${banner.id}`}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-slate-100 transition-colors"
                          title="Edit"
                          aria-label={`Edit ${banner.title}`}
                        >
                          <Edit2 className="w-4 h-4" />
                        </Link>
                        <button
                          type="button"
                          disabled={isUpdating}
                          onClick={() => handleDeleteBanner(banner)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                          title="Delete"
                          aria-label={`Delete ${banner.title}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
