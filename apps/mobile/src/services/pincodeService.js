import { serviceabilityService } from '../lib/api/services/serviceabilityService';
import { isValidPincode } from '../utils/formatters';

export const pincodeService = {
  async checkServiceability(pincode) {
    const trimmed = String(pincode || '').trim();

    if (!isValidPincode(trimmed)) {
      return {
        serviceable: false,
        pincode: trimmed,
        message: 'Please enter a valid 6-digit Indian PIN code',
      };
    }

    try {
      const data = await serviceabilityService.checkPincode(trimmed);
      if (data && data.serviceable) {
        return {
          serviceable: true,
          pincode: trimmed,
          city: data.zoneName || 'Serviceable Area',
          state: data.zoneCode,
          estimatedDelivery: data.deliveryTimePromise || '2 - 4 Business Days',
          codAvailable: Boolean(data.codAvailable),
          standardFeePaise: data.standardDeliveryFeePaise,
          freeDeliveryThresholdPaise: data.freeDeliveryThresholdPaise,
          message: `Delivery available (${data.deliveryTimePromise || '2-4 business days'})`,
        };
      }
      return {
        serviceable: false,
        pincode: trimmed,
        message: data?.message || 'Delivery is currently not available for this pincode',
      };
    } catch (err) {
      return {
        serviceable: false,
        pincode: trimmed,
        message: err.message || 'Unable to check serviceability at this time',
      };
    }
  },
};
