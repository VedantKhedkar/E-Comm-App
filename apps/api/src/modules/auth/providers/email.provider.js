import { config } from '../../../config/index.js';

/**
 * Email Provider Interface & Implementations
 */

export class ConsoleEmailProvider {
  async sendEmail(to, subject, content) {
    if (config.NODE_ENV === 'development') {
      console.log(`\n[DEV EMAIL GATEWAY] To: ${to} | Subject: ${subject} | Content: ${content}\n`);
    }
    return { success: true, messageId: `dev-email-${Date.now()}` };
  }
}

export class UnconfiguredEmailProvider {
  async sendEmail(to, subject, content) {
    if (config.NODE_ENV === 'production') {
      const err = new Error('Email service provider is not configured for production environment');
      err.statusCode = 503;
      throw err;
    }
    // Fall back to console in non-prod
    return new ConsoleEmailProvider().sendEmail(to, subject, content);
  }
}

let activeProvider = config.NODE_ENV === 'production' 
  ? new UnconfiguredEmailProvider() 
  : new ConsoleEmailProvider();

export function getEmailProvider() {
  return activeProvider;
}

export function setEmailProvider(provider) {
  activeProvider = provider;
}
