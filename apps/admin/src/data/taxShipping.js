/**
 * BharatEcommerce - Delivery and Tax Settings Initial Dataset
 * Indian GST slabs with default HSN codes, pan-India delivery zones & COD rules.
 * Slabs aligned with post-Sept 22 2025 reforms (0%, 0.25%, 3%, 5%, 18%, 40%).
 */

import { GST_SLABS } from '../lib/gst.js';

export const INITIAL_GST_SLABS = GST_SLABS;

export const INITIAL_DELIVERY_RULES = {
  flatFee: 49,
  freeDeliveryThreshold: 499,
  expressDeliveryFee: 99,
  expressDeliveryEnabled: true,
  returnPickupFee: 0, // Free return pickups
};

export const INITIAL_COD_SETTINGS = {
  enabled: true,
  maxOrderValue: 10000,
  handlingFee: 25,
  minOrderValue: 199,
  verificationOtpRequired: true,
};

export const INITIAL_DELIVERY_ZONES = [
  {
    id: 'zone-1',
    name: 'Metro Hubs (Same-Day / Next-Day)',
    code: 'METRO',
    deliveryTime: '1-2 Days',
    baseFee: 40,
    freeAbove: 499,
    pincodes: ['560001', '560034', '560100', '110001', '110020', '400001', '400050', '600001', '700001', '500001'],
    status: 'Active',
    carriers: ['Delhivery Express', 'BlueDart Apex', 'Shadowfax Local'],
  },
  {
    id: 'zone-2',
    name: 'Tier 1 & Tier 2 Cities (Standard Express)',
    code: 'TIER_1_2',
    deliveryTime: '2-3 Days',
    baseFee: 49,
    freeAbove: 499,
    pincodes: ['302001', '380001', '411001', '226001', '452001', '800001', '141001', '201301', '122001', '682001'],
    status: 'Active',
    carriers: ['Delhivery Surface', 'BlueDart Surface', 'XpressBees'],
  },
  {
    id: 'zone-3',
    name: 'Rest of India (Semi-Urban & Rural)',
    code: 'ROI_STANDARD',
    deliveryTime: '4-6 Days',
    baseFee: 69,
    freeAbove: 799,
    pincodes: ['*'], // Catch-all wildcard
    status: 'Active',
    carriers: ['India Post Speed Post', 'Delhivery Surface'],
  },
  {
    id: 'zone-4',
    name: 'Special Regions (North-East, J&K, Islands)',
    code: 'REMOTE_AIR',
    deliveryTime: '5-8 Days',
    baseFee: 120,
    freeAbove: 1499,
    pincodes: ['795001', '797001', '793001', '744101', '190001', '180001', '194101'],
    status: 'Active',
    carriers: ['India Post Air', 'BlueDart Remote Air'],
  },
];
