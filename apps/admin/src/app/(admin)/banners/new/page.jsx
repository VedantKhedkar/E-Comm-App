'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  X,
  Upload,
  RefreshCw,
  AlertCircle,
  Image as ImageIcon,
  Smartphone,
  Monitor,
} from 'lucide-react';
import { useAdmin } from '../../../../store/adminContext';
import { bannerService, uploadService } from '../../../../lib/api';
import {
  PageHeader,
  Button,
  FormSection,
  FormField,
  ImageWithFallback,
} from '../../../../components/ui';

function BannerFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get('id');
  const { showToast } = useAdmin();

  const [bannerTitle, setBannerTitle] = useState('Diwali Mega Electronics Fest - Up to 60% Off');
  const [campaignTag, setCampaignTag] = useState('FESTIVE_DIWALI_HERO_01');
  const [placement, setPlacement] = useState('Main Hero Top Carousel');
  const [displayOrder, setDisplayOrder] = useState('1');
  const [isLive, setIsLive] = useState(true);
  const [targetDestination, setTargetDestination] = useState('/categories/electronics');
  const [targetType, setTargetType] = useState('category');
  const [desktopImage, setDesktopImage] = useState(
    'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=1200&q=80'
  );
  const [mobileImage, setMobileImage] = useState(
    'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80'
  );
  const [previewMode, setPreviewMode] = useState('desktop'); // 'desktop' | 'mobile'

  const [isPublishing, setIsPublishing] = useState(false);
  const [isLoadingBanner, setIsLoadingBanner] = useState(false);
  const [isUploadingDesktop, setIsUploadingDesktop] = useState(false);
  const [isUploadingMobile, setIsUploadingMobile] = useState(false);
  const [error, setError] = useState('');

  // If editId is provided, load the banner data
  useEffect(() => {
    if (!editId) return;
    setIsLoadingBanner(true);
    bannerService
      .getBanners()
      .then((banners) => {
        const found = banners.find((b) => b.id === editId);
        if (found) {
          setBannerTitle(found.title || '');
          setCampaignTag(found.subtitle || '');
          if (found.placement === 'HOME_HERO') setPlacement('Main Hero Top Carousel');
          else if (found.placement === 'HOME_STRIP') setPlacement('Middle Ribbon / Strip Banner');
          else setPlacement('Category Header Banner');
          setDisplayOrder(String(found.priority || 1));
          setIsLive(found.status === 'ACTIVE' || found.active);
          if (found.imageUrl) setDesktopImage(found.imageUrl);
          if (found.mobileImageUrl) setMobileImage(found.mobileImageUrl);
          if (found.targetType) setTargetType(found.targetType.toLowerCase());
          if (found.targetUrl) setTargetDestination(found.targetUrl);
        }
      })
      .catch((err) => {
        setError(err.message || 'Failed to load banner');
      })
      .finally(() => {
        setIsLoadingBanner(false);
      });
  }, [editId]);

  const handleDesktopFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingDesktop(true);
    try {
      const uploaded = await uploadService.uploadImage(file);
      if (uploaded?.url) {
        setDesktopImage(uploaded.url);
        showToast('Desktop image uploaded.');
      }
    } catch (err) {
      showToast(err.message || 'Desktop image upload failed', 'error');
    } finally {
      setIsUploadingDesktop(false);
    }
  };

  const handleMobileFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingMobile(true);
    try {
      const uploaded = await uploadService.uploadImage(file);
      if (uploaded?.url) {
        setMobileImage(uploaded.url);
        showToast('Mobile image uploaded.');
      }
    } catch (err) {
      showToast(err.message || 'Mobile image upload failed', 'error');
    } finally {
      setIsUploadingMobile(false);
    }
  };

  const handlePublish = async (e) => {
    if (e) e.preventDefault();
    if (!bannerTitle.trim()) {
      setError('Please provide a banner title.');
      return;
    }
    setError('');
    setIsPublishing(true);
    try {
      const payload = {
        title: bannerTitle.trim(),
        subtitle: campaignTag.trim(),
        placement: placement.includes('Hero')
          ? 'HOME_HERO'
          : placement.includes('Ribbon') || placement.includes('Strip')
          ? 'HOME_STRIP'
          : 'CATEGORY_HEADER',
        imageUrl: desktopImage,
        mobileImageUrl: mobileImage,
        targetType: targetType.toUpperCase(),
        targetUrl: targetDestination,
        priority: parseInt(displayOrder, 10) || 1,
        status: isLive ? 'ACTIVE' : 'INACTIVE',
      };

      if (editId) {
        await bannerService.updateBanner(editId, payload);
        showToast(`Banner "${bannerTitle}" updated.`);
      } else {
        await bannerService.createBanner(payload);
        showToast(`Banner "${bannerTitle}" published.`);
      }
      router.push('/banners');
    } catch (err) {
      setError(err.message || 'Failed to publish banner');
    } finally {
      setIsPublishing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <PageHeader
        title={editId ? 'Edit banner' : 'Create banner'}
        subtitle="Configure banner campaign, placement, image creative, and destination."
        actions={
          <div className="flex items-center gap-3">
            <Link href="/banners">
              <Button variant="secondary" size="md">
                Cancel
              </Button>
            </Link>
            <Button
              variant="primary"
              size="md"
              disabled={isPublishing}
              loading={isPublishing}
              onClick={handlePublish}
            >
              Publish Banner
            </Button>
          </div>
        }
      />

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl flex items-center gap-2 text-sm">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Main Grid: Form on Left, Clean Live Preview on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Form Column (7 cols) */}
        <form onSubmit={handlePublish} className="lg:col-span-7 space-y-6">
          {/* Section 1: Campaign details */}
          <FormSection
            title="Campaign details"
            description="Give your promotional banner a title and placement on the storefront."
          >
            <div className="space-y-4">
              <FormField
                label="Banner title"
                htmlFor="bannerTitle"
                required
                helpText="Visible campaign title used for internal organization and accessibility."
              >
                <input
                  id="bannerTitle"
                  type="text"
                  value={bannerTitle}
                  onChange={(e) => setBannerTitle(e.target.value)}
                  placeholder="e.g. Diwali Mega Electronics Fest"
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-slate-900 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  required
                />
              </FormField>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  label="Campaign tag"
                  htmlFor="campaignTag"
                  helpText="Optional subtitle or seasonal identifier."
                >
                  <input
                    id="campaignTag"
                    type="text"
                    value={campaignTag}
                    onChange={(e) => setCampaignTag(e.target.value)}
                    placeholder="e.g. FESTIVE_HERO"
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-slate-900 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </FormField>

                <FormField
                  label="Storefront placement"
                  htmlFor="placement"
                  required
                >
                  <select
                    id="placement"
                    value={placement}
                    onChange={(e) => setPlacement(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-slate-900 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white cursor-pointer"
                  >
                    <option value="Main Hero Top Carousel">Main hero top carousel</option>
                    <option value="Middle Ribbon / Strip Banner">Middle ribbon / promo strip</option>
                    <option value="Category Header Banner">Category header banner</option>
                  </select>
                </FormField>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  label="Target link"
                  htmlFor="targetDestination"
                  helpText="URL or route path when clicked."
                >
                  <input
                    id="targetDestination"
                    type="text"
                    value={targetDestination}
                    onChange={(e) => setTargetDestination(e.target.value)}
                    placeholder="e.g. /categories/electronics"
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-slate-900 text-sm font-mono focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </FormField>

                <FormField
                  label="Display priority"
                  htmlFor="displayOrder"
                  helpText="Higher priority appears first in carousels."
                >
                  <input
                    id="displayOrder"
                    type="number"
                    min="1"
                    value={displayOrder}
                    onChange={(e) => setDisplayOrder(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-slate-900 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </FormField>
              </div>

              {/* Status checkbox */}
              <div className="flex items-center gap-3 pt-2">
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isLive}
                    onChange={(e) => setIsLive(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-600"></div>
                </label>
                <div>
                  <span className="text-sm font-medium text-slate-900">Publish immediately</span>
                  <p className="text-[13px] text-slate-500">Banner will be visible on active storefront channels.</p>
                </div>
              </div>
            </div>
          </FormSection>

          {/* Section 2: Banner creatives */}
          <FormSection
            title="Banner creative images"
            description="Provide desktop and mobile optimized images for responsive displays."
          >
            <div className="space-y-4">
              <FormField
                label="Desktop image URL"
                required
                helpText="Recommended ratio: 16:9 or 1920x600 for carousels."
              >
                <div className="flex items-center gap-2">
                  <input
                    type="url"
                    value={desktopImage}
                    onChange={(e) => setDesktopImage(e.target.value)}
                    placeholder="https://..."
                    className="flex-1 h-10 px-3 rounded-lg border border-slate-300 text-slate-900 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                  <label className="h-10 px-3 rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-700 text-[13px] font-medium flex items-center gap-1.5 cursor-pointer shrink-0">
                    <Upload className="w-4 h-4" />
                    <span>{isUploadingDesktop ? 'Uploading...' : 'Upload'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleDesktopFileChange}
                      className="hidden"
                    />
                  </label>
                </div>
              </FormField>

              <FormField
                label="Mobile image URL (optional)"
                helpText="Recommended: 1:1 or 800x800 for handheld screens."
              >
                <div className="flex items-center gap-2">
                  <input
                    type="url"
                    value={mobileImage}
                    onChange={(e) => setMobileImage(e.target.value)}
                    placeholder="https://..."
                    className="flex-1 h-10 px-3 rounded-lg border border-slate-300 text-slate-900 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                  <label className="h-10 px-3 rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-700 text-[13px] font-medium flex items-center gap-1.5 cursor-pointer shrink-0">
                    <Upload className="w-4 h-4" />
                    <span>{isUploadingMobile ? 'Uploading...' : 'Upload'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleMobileFileChange}
                      className="hidden"
                    />
                  </label>
                </div>
              </FormField>
            </div>
          </FormSection>

          {/* Form Actions */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <Link href="/banners">
              <Button variant="secondary" size="md">
                Cancel
              </Button>
            </Link>
            <Button
              variant="primary"
              size="md"
              type="submit"
              disabled={isPublishing}
              loading={isPublishing}
            >
              Publish Banner
            </Button>
          </div>
        </form>

        {/* Live Preview Box (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h2 className="font-semibold text-slate-900 text-base">
                Storefront preview
              </h2>
              <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
                <button
                  type="button"
                  onClick={() => setPreviewMode('desktop')}
                  className={`p-1.5 rounded text-[13px] font-medium flex items-center gap-1 transition-colors ${
                    previewMode === 'desktop'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                  title="Desktop Preview"
                >
                  <Monitor className="w-3.5 h-3.5" />
                  <span>Desktop</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewMode('mobile')}
                  className={`p-1.5 rounded text-[13px] font-medium flex items-center gap-1 transition-colors ${
                    previewMode === 'mobile'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                  title="Mobile Preview"
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>Mobile</span>
                </button>
              </div>
            </div>

            {/* Preview frame */}
            <div className="flex justify-center bg-slate-50 p-4 rounded-xl border border-slate-200 overflow-hidden">
              {previewMode === 'desktop' ? (
                <div className="w-full rounded-lg overflow-hidden border border-slate-300 shadow-sm bg-white">
                  <div className="h-44 relative bg-slate-200 overflow-hidden">
                    <ImageWithFallback
                      src={desktopImage}
                      alt={bannerTitle}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent flex flex-col justify-end p-4 text-white">
                      <span className="text-[13px] font-medium text-amber-300">
                        {campaignTag || 'Special campaign'}
                      </span>
                      <h4 className="font-bold text-base line-clamp-1">{bannerTitle}</h4>
                      <p className="text-[13px] text-slate-200 line-clamp-1 mt-0.5">
                        Target: {targetDestination}
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="w-64 rounded-2xl overflow-hidden border-2 border-slate-400 shadow-md bg-white">
                  <div className="h-56 relative bg-slate-200 overflow-hidden">
                    <ImageWithFallback
                      src={mobileImage || desktopImage}
                      alt={bannerTitle}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent flex flex-col justify-end p-3 text-white">
                      <span className="text-[13px] font-medium text-amber-300">
                        {campaignTag || 'Special campaign'}
                      </span>
                      <h4 className="font-bold text-sm line-clamp-2">{bannerTitle}</h4>
                      <span className="text-[13px] text-slate-300 mt-1">Tap to browse →</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <p className="text-[13px] text-slate-500 text-center">
              Simulated preview of how shoppers will experience this banner.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function NewBannerPage() {
  return (
    <Suspense
      fallback={
        <div className="py-16 text-center text-slate-400">
          <RefreshCw className="w-8 h-8 animate-spin mx-auto text-blue-600 mb-2" />
          <p className="text-sm font-medium text-slate-600">Loading banner editor...</p>
        </div>
      }
    >
      <BannerFormInner />
    </Suspense>
  );
}
