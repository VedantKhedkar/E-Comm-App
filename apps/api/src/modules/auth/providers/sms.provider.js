import { config } from '../../../config/index.js';

/**
 * SMS Provider Interface & Implementations
 */

export class ConsoleSmsProvider {
  async sendOtp(phone, otp, purpose) {
    if (config.NODE_ENV === 'development') {
      console.log(`\n[DEV SMS GATEWAY] To: ${phone} | Purpose: ${purpose} | OTP: ${otp} | Expires in: 5m\n`);
    }
    return { success: true, messageId: `dev-sms-${Date.now()}` };
  }
}

export class UnconfiguredSmsProvider {
  async sendOtp(phone, otp, purpose) {
    if (config.NODE_ENV === 'production') {
      const err = new Error('SMS service provider is not configured for production environment');
      err.statusCode = 503;
      throw err;
    }
    // Fall back to console in non-prod
    return new ConsoleSmsProvider().sendOtp(phone, otp, purpose);
  }
}

let activeProvider = config.NODE_ENV === 'production' 
  ? new UnconfiguredSmsProvider() 
  : new ConsoleSmsProvider();

export function getSmsProvider() {
  return activeProvider;
}

export function setSmsProvider(provider) {
  activeProvider = provider;
}
