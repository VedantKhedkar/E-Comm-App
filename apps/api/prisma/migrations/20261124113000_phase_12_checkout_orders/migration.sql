-- Phase 12: Checkout & Orders
-- Converts db push changes into a proper migration
-- Applied on top of: 20261120090826_cart_wishlist_coupons

-- ============================================================
-- 1. New enum values
-- ============================================================

-- OrderStatus: add PLACED, DELIVERY_FAILED (PENDING_PAYMENT etc. already exist)
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'PLACED' AND enumtypid = (SELECT oid FROM pg_type WHERE typname = 'OrderStatus')) THEN
    ALTER TYPE "OrderStatus" ADD VALUE 'PLACED';
  END IF;
END $$;
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'DELIVERY_FAILED' AND enumtypid = (SELECT oid FROM pg_type WHERE typname = 'OrderStatus')) THEN
    ALTER TYPE "OrderStatus" ADD VALUE 'DELIVERY_FAILED';
  END IF;
END $$;

-- StockMovementType: add SALE
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'SALE' AND enumtypid = (SELECT oid FROM pg_type WHERE typname = 'StockMovementType')) THEN
    ALTER TYPE "StockMovementType" ADD VALUE 'SALE';
  END IF;
END $$;

-- ============================================================
-- 2. Orders table – new columns
-- ============================================================

ALTER TABLE "orders"
  ADD COLUMN IF NOT EXISTS "couponId" TEXT,
  ADD COLUMN IF NOT EXISTS "couponCode" TEXT,
  ADD COLUMN IF NOT EXISTS "deliveryOtp" TEXT,
  ADD COLUMN IF NOT EXISTS "deliveryPartnerId" TEXT,
  ADD COLUMN IF NOT EXISTS "trackingNumber" TEXT,
  ADD COLUMN IF NOT EXISTS "estimatedDeliveryAt" TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS "deliveredAt" TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS "cancelledAt" TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS "cancellationReason" TEXT;

-- ============================================================
-- 3. Order items table – new columns (snapshot immutability)
-- ============================================================

ALTER TABLE "order_items"
  ADD COLUMN IF NOT EXISTS "hsnSnapshot" TEXT,
  ADD COLUMN IF NOT EXISTS "taxableAmountPaise" INTEGER;

-- ============================================================
-- 4. Cart items table – addedPricePaise
-- ============================================================

ALTER TABLE "cart_items"
  ADD COLUMN IF NOT EXISTS "addedPricePaise" INTEGER;

-- ============================================================
-- 5. IdempotencyKey table
-- ============================================================

CREATE TABLE IF NOT EXISTS "idempotency_keys" (
  "id"          TEXT NOT NULL,
  "userId"      TEXT NOT NULL,
  "key"         TEXT NOT NULL,
  "requestHash" TEXT NOT NULL,
  "orderId"     TEXT,
  "response"    JSONB,
  "createdAt"   TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT "idempotency_keys_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "idempotency_keys_userId_key_key"
  ON "idempotency_keys"("userId", "key");
CREATE INDEX IF NOT EXISTS "idempotency_keys_userId_idx"
  ON "idempotency_keys"("userId");
CREATE INDEX IF NOT EXISTS "idempotency_keys_orderId_idx"
  ON "idempotency_keys"("orderId");

ALTER TABLE "idempotency_keys"
  DROP CONSTRAINT IF EXISTS "idempotency_keys_userId_fkey";
ALTER TABLE "idempotency_keys"
  ADD CONSTRAINT "idempotency_keys_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "idempotency_keys"
  DROP CONSTRAINT IF EXISTS "idempotency_keys_orderId_fkey";
ALTER TABLE "idempotency_keys"
  ADD CONSTRAINT "idempotency_keys_orderId_fkey"
  FOREIGN KEY ("orderId") REFERENCES "orders"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- ============================================================
-- 6. OrderSequence table (kept for migration history; no longer used for order numbers)
-- ============================================================

CREATE TABLE IF NOT EXISTS "order_sequences" (
  "id"        TEXT NOT NULL DEFAULT 'order_seq',
  "current"   INTEGER NOT NULL DEFAULT 1000,
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT "order_sequences_pkey" PRIMARY KEY ("id")
);

INSERT INTO "order_sequences" ("id", "current", "updatedAt")
  VALUES ('order_seq', 1000, NOW())
  ON CONFLICT ("id") DO NOTHING;

-- ============================================================
-- 7. Orders foreign keys (coupon, delivery partner)
-- ============================================================

ALTER TABLE "orders"
  DROP CONSTRAINT IF EXISTS "orders_couponId_fkey";
ALTER TABLE "orders"
  ADD CONSTRAINT "orders_couponId_fkey"
  FOREIGN KEY ("couponId") REFERENCES "coupons"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- ============================================================
-- 8. User idempotencyKeys relation (backfill on users)
-- ============================================================
-- (No schema change needed; relation is via idempotency_keys.userId FK above)
