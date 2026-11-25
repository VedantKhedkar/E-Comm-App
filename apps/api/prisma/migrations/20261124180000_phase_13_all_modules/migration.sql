-- Phase 13: All Remaining Admin & Customer Modules Migration

-- 1. Add columns to return_requests
ALTER TABLE "return_requests"
  ADD COLUMN IF NOT EXISTS "orderItemId" TEXT,
  ADD COLUMN IF NOT EXISTS "qcNotes" TEXT,
  ADD COLUMN IF NOT EXISTS "qcPassed" BOOLEAN,
  ADD COLUMN IF NOT EXISTS "refundMethod" TEXT,
  ADD COLUMN IF NOT EXISTS "refundReference" TEXT;

CREATE INDEX IF NOT EXISTS "return_requests_orderItemId_idx" ON "return_requests"("orderItemId");

ALTER TABLE "return_requests"
  DROP CONSTRAINT IF EXISTS "return_requests_orderItemId_fkey";
ALTER TABLE "return_requests"
  ADD CONSTRAINT "return_requests_orderItemId_fkey"
  FOREIGN KEY ("orderItemId") REFERENCES "order_items"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- 2. Add columns to reviews
ALTER TABLE "reviews"
  ADD COLUMN IF NOT EXISTS "orderItemId" TEXT,
  ADD COLUMN IF NOT EXISTS "isFeatured" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "helpfulVotes" INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS "adminReply" TEXT,
  ADD COLUMN IF NOT EXISTS "repliedAt" TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS "repliedById" TEXT;

CREATE INDEX IF NOT EXISTS "reviews_orderItemId_idx" ON "reviews"("orderItemId");
CREATE UNIQUE INDEX IF NOT EXISTS "reviews_customerId_orderItemId_key" ON "reviews"("customerId", "orderItemId");

ALTER TABLE "reviews"
  DROP CONSTRAINT IF EXISTS "reviews_orderItemId_fkey";
ALTER TABLE "reviews"
  ADD CONSTRAINT "reviews_orderItemId_fkey"
  FOREIGN KEY ("orderItemId") REFERENCES "order_items"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- 3. Create review_votes table
CREATE TABLE IF NOT EXISTS "review_votes" (
  "id" TEXT NOT NULL,
  "reviewId" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT "review_votes_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "review_votes_reviewId_userId_key" ON "review_votes"("reviewId", "userId");

ALTER TABLE "review_votes"
  DROP CONSTRAINT IF EXISTS "review_votes_reviewId_fkey";
ALTER TABLE "review_votes"
  ADD CONSTRAINT "review_votes_reviewId_fkey"
  FOREIGN KEY ("reviewId") REFERENCES "reviews"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "review_votes"
  DROP CONSTRAINT IF EXISTS "review_votes_userId_fkey";
ALTER TABLE "review_votes"
  ADD CONSTRAINT "review_votes_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- 4. Create reason_options table
CREATE TABLE IF NOT EXISTS "reason_options" (
  "id" TEXT NOT NULL,
  "type" TEXT NOT NULL,
  "label" TEXT NOT NULL,
  "code" TEXT,
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "isActive" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT "reason_options_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "reason_options_type_isActive_idx" ON "reason_options"("type", "isActive");

-- 5. Create canned_replies table
CREATE TABLE IF NOT EXISTS "canned_replies" (
  "id" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "shortcut" TEXT NOT NULL,
  "content" TEXT NOT NULL,
  "category" TEXT NOT NULL DEFAULT 'general',
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT "canned_replies_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "canned_replies_shortcut_key" ON "canned_replies"("shortcut");
