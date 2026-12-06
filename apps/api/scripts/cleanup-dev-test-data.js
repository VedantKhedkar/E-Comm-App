#!/usr/bin/env node
/**
 * One-time DEV cleanup script for test data pollution.
 *
 * Targets ONLY records matching TEST_, p10_, or TEST_E2E_ prefixes.
 * Prints counts and matching rows first. Requires --yes to delete.
 *
 * Usage:
 *   node apps/api/scripts/cleanup-dev-test-data.js          # dry-run
 *   node apps/api/scripts/cleanup-dev-test-data.js --yes    # execute delete
 */

import { prisma } from '../src/db/prisma.js';

const PREFIXES = ['TEST_', 'p10_', 'TEST_E2E_'];
const shouldExecute = process.argv.includes('--yes');

function prefixOr(field) {
  return PREFIXES.map((prefix) => ({ [field]: { startsWith: prefix } }));
}

async function findMatchingRecords() {
  const [
    categories,
    products,
    banners,
    coupons,
    users,
    tickets,
    reviews,
  ] = await Promise.all([
    prisma.category.findMany({
      where: { OR: [...prefixOr('name'), ...prefixOr('slug')] },
      select: { id: true, name: true, slug: true },
    }),
    prisma.product.findMany({
      where: { OR: [...prefixOr('name'), ...prefixOr('slug'), ...prefixOr('sku')] },
      select: { id: true, name: true, slug: true, sku: true },
    }),
    prisma.banner.findMany({
      where: { OR: prefixOr('title') },
      select: { id: true, title: true },
    }),
    prisma.coupon.findMany({
      where: { OR: prefixOr('code') },
      select: { id: true, code: true },
    }),
    prisma.user.findMany({
      where: { OR: [...prefixOr('name'), ...prefixOr('email'), ...prefixOr('phone')] },
      select: { id: true, name: true, email: true, phone: true },
    }),
    prisma.supportTicket.findMany({
      where: { OR: [...prefixOr('subject'), ...prefixOr('ticketNumber')] },
      select: { id: true, ticketNumber: true, subject: true },
    }),
    prisma.review.findMany({
      where: { OR: prefixOr('comment') },
      select: { id: true, comment: true, productId: true, customerId: true },
    }),
  ]);

  return { categories, products, banners, coupons, users, tickets, reviews };
}

function printSummary(matches) {
  console.log('=== Cleanup Target Summary (TEST_, p10_, TEST_E2E_) ===');
  for (const [group, rows] of Object.entries(matches)) {
    console.log(`\n[${group}] count=${rows.length}`);
    for (const row of rows) {
      console.log(`  - ${JSON.stringify(row)}`);
    }
  }
}

async function deleteMatches(matches) {
  const categoryIds = matches.categories.map((c) => c.id);
  const productIds = matches.products.map((p) => p.id);
  const bannerIds = matches.banners.map((b) => b.id);
  const couponIds = matches.coupons.map((c) => c.id);
  const userIds = matches.users.map((u) => u.id);
  const ticketIds = matches.tickets.map((t) => t.id);
  const reviewIds = matches.reviews.map((r) => r.id);

  await prisma.$transaction(async (tx) => {
    if (reviewIds.length > 0 || productIds.length > 0 || userIds.length > 0) {
      const reviewWhere = {
        OR: [
          ...(reviewIds.length ? [{ id: { in: reviewIds } }] : []),
          ...(productIds.length ? [{ productId: { in: productIds } }] : []),
          ...(userIds.length ? [{ customerId: { in: userIds } }] : []),
        ],
      };
      await tx.reviewVote.deleteMany({ where: { review: reviewWhere } });
      await tx.review.deleteMany({ where: reviewWhere });
    }

    if (ticketIds.length > 0 || userIds.length > 0) {
      const ticketWhere = {
        OR: [
          ...(ticketIds.length ? [{ id: { in: ticketIds } }] : []),
          ...(userIds.length ? [{ customerId: { in: userIds } }] : []),
        ],
      };
      await tx.ticketMessage.deleteMany({ where: { ticket: ticketWhere } });
      await tx.supportTicket.deleteMany({ where: ticketWhere });
    }

    if (userIds.length > 0) {
      await tx.notification.deleteMany({ where: { userId: { in: userIds } } });
      await tx.reviewVote.deleteMany({ where: { userId: { in: userIds } } });
      await tx.idempotencyKey.deleteMany({ where: { userId: { in: userIds } } });
      await tx.wishlistItem.deleteMany({ where: { userId: { in: userIds } } });
      await tx.cartItem.deleteMany({ where: { cart: { userId: { in: userIds } } } });
      await tx.cart.deleteMany({ where: { userId: { in: userIds } } });
      await tx.couponUsage.deleteMany({ where: { userId: { in: userIds } } });
      await tx.refreshToken.deleteMany({ where: { userId: { in: userIds } } });

      const userOrders = await tx.order.findMany({
        where: { customerId: { in: userIds } },
        select: { id: true },
      });
      const orderIds = userOrders.map((o) => o.id);
      if (orderIds.length > 0) {
        await tx.returnRequest.deleteMany({ where: { orderId: { in: orderIds } } });
        await tx.refund.deleteMany({ where: { payment: { orderId: { in: orderIds } } } });
        await tx.payment.deleteMany({ where: { orderId: { in: orderIds } } });
        await tx.deliveryAssignment.deleteMany({ where: { orderId: { in: orderIds } } });
        await tx.orderStatusHistory.deleteMany({ where: { orderId: { in: orderIds } } });
        await tx.orderItem.deleteMany({ where: { orderId: { in: orderIds } } });
        await tx.order.deleteMany({ where: { id: { in: orderIds } } });
      }
      await tx.address.deleteMany({ where: { userId: { in: userIds } } });
      await tx.user.deleteMany({ where: { id: { in: userIds } } });
    }

    if (productIds.length > 0) {
      await tx.orderItem.deleteMany({ where: { productId: { in: productIds } } });
      await tx.wishlistItem.deleteMany({ where: { productId: { in: productIds } } });
      await tx.cartItem.deleteMany({ where: { productId: { in: productIds } } });
      await tx.campaignProduct.deleteMany({ where: { productId: { in: productIds } } });
      await tx.couponProduct.deleteMany({ where: { productId: { in: productIds } } });
      await tx.stockMovement.deleteMany({ where: { productId: { in: productIds } } });
      await tx.inventory.deleteMany({ where: { productId: { in: productIds } } });
      await tx.productImage.deleteMany({ where: { productId: { in: productIds } } });
      await tx.productVariant.deleteMany({ where: { productId: { in: productIds } } });
      await tx.product.deleteMany({ where: { id: { in: productIds } } });
    }

    if (categoryIds.length > 0) {
      await tx.couponCategory.deleteMany({ where: { categoryId: { in: categoryIds } } });
      await tx.category.deleteMany({ where: { id: { in: categoryIds } } });
    }

    if (bannerIds.length > 0) {
      await tx.banner.deleteMany({ where: { id: { in: bannerIds } } });
    }

    if (couponIds.length > 0) {
      await tx.couponUsage.deleteMany({ where: { couponId: { in: couponIds } } });
      await tx.couponCategory.deleteMany({ where: { couponId: { in: couponIds } } });
      await tx.couponProduct.deleteMany({ where: { couponId: { in: couponIds } } });
      await tx.coupon.deleteMany({ where: { id: { in: couponIds } } });
    }
  }, { timeout: 60000, maxWait: 10000 });
}

async function main() {
  try {
    const matches = await findMatchingRecords();
    printSummary(matches);

    const total = Object.values(matches).reduce((sum, list) => sum + list.length, 0);
    if (total === 0) {
      console.log('\nNo matching test records found.');
      return;
    }

    if (!shouldExecute) {
      console.log('\nDry-run complete. Re-run with --yes to delete these records.');
      return;
    }

    await deleteMatches(matches);
    console.log('\nDeleted matching test records successfully.');
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error('Cleanup failed:', err);
  process.exit(1);
});
