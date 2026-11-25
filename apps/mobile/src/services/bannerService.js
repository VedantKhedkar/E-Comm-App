import { apiClient } from '../lib/api/client';
import { MOCK_BANNERS, MOCK_AD_STRIPS, FLASH_SALE_CONFIG } from '../data/banners';

export const bannerService = {
  async getHeroBanners() {
    try {
      const res = await apiClient('/home');
      const sections = res.data?.sections || res.sections || [];
      const heroSec = sections.find((s) => s.type === 'BANNER_CAROUSEL');
      if (heroSec && Array.isArray(heroSec.banners) && heroSec.banners.length > 0) {
        return heroSec.banners.map((b) => ({
          id: b.id,
          title: b.title,
          subtitle: b.subtitle || '',
          imageUrl: b.mobileImageUrl || b.imageUrl,
          ctaText: b.ctaText || 'Shop Now',
          targetUrl: b.targetUrl || '/(tabs)/categories',
        }));
      }
    } catch (e) {}
    return [...MOCK_BANNERS];
  },

  async getAdStrips() {
    try {
      const res = await apiClient('/home');
      const sections = res.data?.sections || res.sections || [];
      const adSec = sections.find((s) => s.type === 'AD_STRIP');
      if (adSec) {
        const banners = adSec.banners || adSec.config?.banners || [];
        if (banners.length > 0) {
          return banners.map((b) => ({
            id: b.id,
            title: b.title,
            subtitle: b.subtitle || '',
            imageUrl: b.mobileImageUrl || b.imageUrl,
            ctaText: b.ctaText || 'Explore',
            targetUrl: b.targetUrl || '/(tabs)/categories',
          }));
        }
      }
    } catch (e) {}
    return [...MOCK_AD_STRIPS];
  },

  async getFlashSaleConfig() {
    try {
      const res = await apiClient('/home');
      const sections = res.data?.sections || res.sections || [];
      const flashSec = sections.find((s) => s.type === 'FLASH_SALE');
      if (flashSec) {
        return {
          title: flashSec.title || 'Lightning Deals',
          subtitle: flashSec.subtitle || 'Flash discounts ending soon',
          endsAt: flashSec.endsAt,
          serverTime: res.data?.serverTime || res.serverTime,
        };
      }
    } catch (e) {}
    return { ...FLASH_SALE_CONFIG };
  },
};
