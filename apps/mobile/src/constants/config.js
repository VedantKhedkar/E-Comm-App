/**
 * Central configuration file for BharatEcommerce.
 * Single source of truth for app branding, store identity, and defaults.
 * Change the store name here to update across the entire app.
 */
export const APP_CONFIG = {
  // Store Branding & Identity (Easily customizable)
  appName: 'BharatEcommerce',
  legalEntity: 'BharatEcommerce Retail Pvt Ltd',
  
  // Currency & Locale
  currency: 'INR',
  currencySymbol: '₹',
  locale: 'en-IN',
  
  // Support & Contact Defaults (Realistic Indian mock data)
  supportPhone: '+91 1800 200 8899',
  supportEmail: 'care@bharatecommerce.in',
  defaultPincode: '400050',
  defaultCity: 'Mumbai',
  defaultState: 'Maharashtra',
  
  // App Phase & Version
  version: '1.0.0',
  phase: 'Phase 03',
};
