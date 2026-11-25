/**
 * BharatEcommerce - Store Configuration Initial Dataset
 * Centralized settings for store identity, compliance, order policies and operations.
 */

import { APP_CONFIG } from '../lib/config';

export const INITIAL_STORE_SETTINGS = {
  // Store Profile & Compliance
  storeName: APP_CONFIG.brand.name || 'BharatEcommerce',
  legalName: 'Bharat E-Commerce Retail Private Limited',
  gstin: '27AABCU9603R1ZM',
  pan: 'AABCU9603R',
  cin: 'U52100DL2024PTC394821',
  registeredAddress: '4th Floor, Tower B, Prestige Tech Park, Marathahalli Outer Ring Road, Bengaluru, Karnataka - 560103',
  contactPhone: '+91 80 4567 8900',
  contactEmail: 'support@bharatecommerce.in',
  corporateEmail: 'compliance@bharatecommerce.in',

  // Operating Hours
  businessHours: 'Monday to Saturday, 9:00 AM - 8:00 PM IST',
  supportHours: '24x7 Customer Escalation Helpline',
  timezone: 'Asia/Kolkata (IST +5:30)',

  // Support Contacts
  customerCareNumber: '1800-889-4500',
  whatsappSupportNumber: '+91 98200 12345',
  grievanceEmail: 'grievance-officer@bharatecommerce.in',

  // Order & Inventory Policies
  orderIdPrefix: 'ORD-',
  autoCancelUnpaidMinutes: 30,
  returnWindowDays: 7,
  lowStockThreshold: 10,
  invoiceFooterNote: 'Computer generated tax invoice. Goods once sold are covered under 7-day return policy.',

  // Notification Toggles
  notifications: {
    orderConfirmationSms: true,
    orderConfirmationWhatsApp: true,
    dispatchAlerts: true,
    outForDeliveryOtpSms: true,
    refundInitiatedSms: true,
    lowStockAdminEmail: true,
    dailyFinancialDigestEmail: false,
  },

  // Operational State
  maintenanceMode: false,
  maintenanceMessage: 'BharatEcommerce is undergoing scheduled catalog maintenance. We will be back online at 06:00 AM IST.',

  // Brand Assets Placeholders
  logoUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=240',
  faviconUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=64',
  brandColor: '#2874F0',
};
