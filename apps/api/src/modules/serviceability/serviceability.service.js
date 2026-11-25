import { prisma } from '../../db/prisma.js';

export function getDeliveryTimePromise(zoneCode) {
  switch (zoneCode) {
    case 'METRO':
      return '1-2 business days';
    case 'TIER_1_2':
      return '2-4 business days';
    case 'ROI_STANDARD':
      return '3-6 business days';
    case 'REMOTE_AIR':
      return '5-8 business days';
    default:
      return '3-5 business days';
  }
}

/**
 * Evaluates serviceability and delivery rules for a given Indian pincode.
 */
export async function checkServiceability(rawPincode) {
  if (!rawPincode) {
    throw { status: 400, message: 'pincode query parameter is required' };
  }

  const pincode = String(rawPincode).trim();
  if (!/^\d{6}$/.test(pincode)) {
    throw { status: 400, message: 'Pincode must be exactly 6 numeric digits' };
  }

  const zones = await prisma.deliveryZone.findMany({
    where: { isActive: true },
  });

  let matchedZone = null;

  // 1. Exact match in serviceablePincodes
  for (const zone of zones) {
    const list = Array.isArray(zone.serviceablePincodes) ? zone.serviceablePincodes : [];
    if (list.includes(pincode)) {
      matchedZone = zone;
      break;
    }
  }

  // 2. Wildcard fallback
  if (!matchedZone) {
    matchedZone = zones.find((z) => {
      const list = Array.isArray(z.serviceablePincodes) ? z.serviceablePincodes : [];
      return list.includes('*');
    });
  }

  if (!matchedZone) {
    return {
      serviceable: false,
      pincode,
      message: 'Delivery is currently not available for this pincode',
      deliveryTimePromise: null,
      standardDeliveryFeePaise: null,
      expressDeliveryFeePaise: null,
      freeDeliveryThresholdPaise: null,
      codAvailable: false,
      codLimitPaise: 0,
      codFeePaise: 0,
    };
  }

  return {
    serviceable: true,
    pincode,
    zoneName: matchedZone.name,
    zoneCode: matchedZone.code,
    deliveryTimePromise: getDeliveryTimePromise(matchedZone.code),
    standardDeliveryFeePaise: matchedZone.standardFeePaise,
    expressDeliveryFeePaise: matchedZone.expressFeePaise,
    freeDeliveryThresholdPaise: matchedZone.freeDeliveryThresholdPaise,
    codAvailable: matchedZone.codAllowed,
    codLimitPaise: matchedZone.codLimitPaise,
    codFeePaise: matchedZone.codFeePaise,
  };
}
