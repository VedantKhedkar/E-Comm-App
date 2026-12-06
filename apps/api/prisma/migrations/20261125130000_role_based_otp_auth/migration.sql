-- Drop partner PIN columns (delivery partners now use OTP-only auth)
ALTER TABLE "delivery_partners" DROP COLUMN IF EXISTS "pinHash";
ALTER TABLE "delivery_partners" DROP COLUMN IF EXISTS "failedPinAttempts";

-- Add clientType to refresh_tokens to enforce per-client-type token isolation
ALTER TABLE "refresh_tokens" ADD COLUMN IF NOT EXISTS "clientType" TEXT NOT NULL DEFAULT 'customer';
