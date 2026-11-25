/**
 * Promotional hero slides, advertisement strips, and flash sale configuration.
 */
export const MOCK_BANNERS = [
  {
    id: 'ban_festive_edit',
    title: 'The Royal Festive Edit',
    headline: 'Up to 55% Off Luxury Handlooms & Couture',
    badge: 'Limited Festive Offer',
    couponCode: 'LUXE2025',
    discountText: 'Flat 55% OFF',
    backgroundColor: '#00288E', // Deep Trust Indigo
    accentColor: '#FD761A',
    textColor: '#FFFFFF',
    imageUrl: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=800&q=80',
    targetCategory: 'ethnic-fashion',
  },
  {
    id: 'ban_single_estate_tea',
    title: 'Single-Estate Collection',
    headline: 'Artisanal Gourmet & Reserve Darjeeling Teas',
    badge: 'Fresh Harvest Direct',
    couponCode: 'CHAI10',
    discountText: 'Complimentary Box ₹1,200',
    backgroundColor: '#003D27', // Deep forest emerald
    accentColor: '#6FFBBE',
    textColor: '#FFFFFF',
    imageUrl: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=800&q=80',
    targetCategory: 'gourmet-groceries',
  },
  {
    id: 'ban_haute_horlogerie',
    title: 'Haute Horlogerie',
    headline: 'Heritage Swiss & Japanese Automatic Watches',
    badge: 'Assured Warranty',
    couponCode: 'TIMELESS',
    discountText: 'Up to ₹25,000 Off on Exchange',
    backgroundColor: '#213145', // Deep midnight slate
    accentColor: '#FFB800',
    textColor: '#FFFFFF',
    imageUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80',
    targetCategory: 'watches-jewellery',
  },
];

/**
 * Advertisement promo strips matching Stitch UI callout ribbons.
 */
export const MOCK_AD_STRIPS = [
  {
    id: 'ad_bank_offer',
    title: 'Festive Bank Bonanza',
    subtitle: 'Flat 10% Instant Discount on HDFC, ICICI & SBI Cards',
    code: 'FESTIVEBANK',
    bgColor: '#EFF4FF',
    borderColor: '#B8C4FF',
    textColor: '#001453',
    iconName: 'CreditCard',
  },
  {
    id: 'ad_handloom_trust',
    title: '100% Certified Handloom Heritage',
    subtitle: 'Direct from Varanasi, Kanchipuram & Chanderi Weavers',
    code: 'SILKMARK',
    bgColor: '#ECFDF5',
    borderColor: '#A7F3D0',
    textColor: '#003D27',
    iconName: 'Award',
  },
];

/**
 * Flash Sale schedule configuration.
 * Sets sale end time 8 hours from initialization for live ticking timer.
 */
export const FLASH_SALE_CONFIG = {
  title: 'Flash Spotlight Deals',
  subtitle: 'Limited-time lowest Indian prices',
  durationHours: 8,
  claimedPercentage: 82,
  itemsLeftText: 'Only 4 left',
};
