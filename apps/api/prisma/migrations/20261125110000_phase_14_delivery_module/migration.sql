-- Phase 14: Delivery Module Migration

-- 1. Extend delivery_partners table
ALTER TABLE "delivery_partners"
  ADD COLUMN IF NOT EXISTS "vehicleType" TEXT DEFAULT '2-Wheeler',
  ADD COLUMN IF NOT EXISTS "zone" TEXT DEFAULT 'Mumbai Central',
  ADD COLUMN IF NOT EXISTS "kycStatus" TEXT NOT NULL DEFAULT 'VERIFIED',
  ADD COLUMN IF NOT EXISTS "isOnline" BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS "cashInHandPaise" INTEGER NOT NULL DEFAULT 0;

-- 2. Extend delivery_assignments table
ALTER TABLE "delivery_assignments"
  ADD COLUMN IF NOT EXISTS "rejectionReason" TEXT,
  ADD COLUMN IF NOT EXISTS "rescheduleDate" TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS "deliveryOtpHash" TEXT,
  ADD COLUMN IF NOT EXISTS "otpAttempts" INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS "pickedUpAt" TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS "outForDeliveryAt" TIMESTAMPTZ;

-- 3. Create delivery_remittances table
CREATE TABLE IF NOT EXISTS "delivery_remittances" (
  "id" TEXT NOT NULL,
  "deliveryPartnerId" TEXT NOT NULL,
  "amountPaise" INTEGER NOT NULL,
  "reference" TEXT,
  "notes" TEXT,
  "recordedById" TEXT,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT "delivery_remittances_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "delivery_remittances_deliveryPartnerId_idx" ON "delivery_remittances"("deliveryPartnerId");

ALTER TABLE "delivery_remittances"
  DROP CONSTRAINT IF EXISTS "delivery_remittances_deliveryPartnerId_fkey";
ALTER TABLE "delivery_remittances"
  ADD CONSTRAINT "delivery_remittances_deliveryPartnerId_fkey"
  FOREIGN KEY ("deliveryPartnerId") REFERENCES "delivery_partners"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- 4. Create delivery_earnings table
CREATE TABLE IF NOT EXISTS "delivery_earnings" (
  "id" TEXT NOT NULL,
  "deliveryPartnerId" TEXT NOT NULL,
  "assignmentId" TEXT,
  "orderId" TEXT,
  "amountPaise" INTEGER NOT NULL,
  "basePayPaise" INTEGER NOT NULL,
  "bonusPaise" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT "delivery_earnings_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "delivery_earnings_deliveryPartnerId_idx" ON "delivery_earnings"("deliveryPartnerId");
CREATE INDEX IF NOT EXISTS "delivery_earnings_assignmentId_idx" ON "delivery_earnings"("assignmentId");

ALTER TABLE "delivery_earnings"
  DROP CONSTRAINT IF EXISTS "delivery_earnings_deliveryPartnerId_fkey";
ALTER TABLE "delivery_earnings"
  ADD CONSTRAINT "delivery_earnings_deliveryPartnerId_fkey"
  FOREIGN KEY ("deliveryPartnerId") REFERENCES "delivery_partners"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "delivery_earnings"
  DROP CONSTRAINT IF EXISTS "delivery_earnings_assignmentId_fkey";
ALTER TABLE "delivery_earnings"
  ADD CONSTRAINT "delivery_earnings_assignmentId_fkey"
  FOREIGN KEY ("assignmentId") REFERENCES "delivery_assignments"("id") ON DELETE SET NULL ON UPDATE CASCADE;
