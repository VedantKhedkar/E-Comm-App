/**
 * Admin API Routes
 * Orders, Customers, Inventory, Reports, Dashboard
 * All routes require authenticate + ADMIN/STORE_OWNER/STORE_MANAGER role
 */
import { Router } from 'express';
import { authenticate, requireRole } from '../auth/auth.middleware.js';
import { prisma } from '../../db/prisma.js';
import { successResponse, errorResponse } from '../../lib/response.js';
import { notify } from '../notification/notification.service.js';

const router = Router();
const ADMIN_ROLES = ['ADMIN', 'STORE_OWNER', 'STORE_MANAGER'];
const auth = [authenticate, requireRole(...ADMIN_ROLES)];

function auditData(req, action, module_, details) {
  return {
    actorId: req.user.id,
    actorName: req.user.name || 'Admin',
    actorEmail: req.user.email || '',
    action,
    module: module_,
    ipAddress: req.ip || '0.0.0.0',
    userAgent: req.get('user-agent') || null,
    details,
  };
}

// ============================================================
// DASHBOARD
// ============================================================

router.get('/dashboard/summary', ...auth, async (req, res, next) => {
  try {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    const [todayOrders, statusCounts, newCustomers, lowStockVariants, recentOrders] = await Promise.all([
      prisma.order.aggregate({
        where: { createdAt: { gte: todayStart, lte: todayEnd }, status: { not: 'CANCELLED' } },
        _sum: { totalPaise: true },
        _count: { id: true },
      }),
      prisma.order.groupBy({ by: ['status'], _count: { id: true } }),
      prisma.user.count({ where: { role: 'CUSTOMER', createdAt: { gte: todayStart } } }),
      prisma.productVariant.findMany({
        where: { stock: { lte: 10, gt: 0 } },
        include: { product: { select: { name: true } } },
        orderBy: { stock: 'asc' },
        take: 10,
      }),
      prisma.order.findMany({
        include: { customer: { select: { name: true, phone: true } } },
        orderBy: { createdAt: 'desc' },
        take: 10,
      }),
    ]);

    const sevenDayRevenue = await prisma.$queryRaw`
      SELECT DATE("createdAt") as date, SUM("totalPaise")::bigint as revenue, COUNT(*)::int as orders
      FROM orders
      WHERE "createdAt" >= ${sevenDaysAgo} AND status != 'CANCELLED'
      GROUP BY DATE("createdAt")
      ORDER BY date ASC
    `;

    return successResponse(res, {
      today: {
        salesPaise: Number(todayOrders._sum.totalPaise || 0),
        orderCount: todayOrders._count.id,
      },
      statusCounts: Object.fromEntries(statusCounts.map(s => [s.status, s._count.id])),
      newCustomersToday: newCustomers,
      lowStock: lowStockVariants.map(v => ({
        variantId: v.id, sku: v.sku, name: v.name, productName: v.product?.name, stock: v.stock,
      })),
      sevenDayRevenue,
      recentOrders: recentOrders.map(o => ({
        id: o.id, orderNumber: o.orderNumber, status: o.status,
        totalPaise: o.totalPaise, customerName: o.customer?.name, createdAt: o.createdAt,
      })),
    }, 'Dashboard summary');
  } catch (err) { next(err); }
});

// ============================================================
// ORDERS
// ============================================================

router.get('/orders/export/csv', ...auth, async (req, res, next) => {
  try {
    const { status, dateFrom, dateTo } = req.query;
    const where = {};
    if (status) where.status = status;
    if (dateFrom || dateTo) {
      where.createdAt = {};
      if (dateFrom) where.createdAt.gte = new Date(dateFrom);
      if (dateTo) where.createdAt.lte = new Date(dateTo);
    }
    const orders = await prisma.order.findMany({
      where,
      include: { customer: { select: { name: true, phone: true } } },
      orderBy: { createdAt: 'desc' },
      take: 10000,
    });
    const header = 'Order Number,Customer,Phone,Status,Payment,Total (Rs),Date\n';
    const rows = orders.map(o =>
      `${o.orderNumber},"${o.customer?.name || ''}",${o.customer?.phone || ''},${o.status},${o.paymentMethod},${(o.totalPaise / 100).toFixed(2)},${o.createdAt.toISOString()}`
    ).join('\n');
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=orders.csv');
    return res.send(header + rows);
  } catch (err) { next(err); }
});

router.get('/orders', ...auth, async (req, res, next) => {
  try {
    const { page = 1, limit = 20, status, search, dateFrom, dateTo } = req.query;
    const skip = (Number(page) - 1) * Number(limit);
    const where = {};
    if (status) where.status = status;
    if (dateFrom || dateTo) {
      where.createdAt = {};
      if (dateFrom) where.createdAt.gte = new Date(dateFrom);
      if (dateTo) where.createdAt.lte = new Date(dateTo);
    }
    if (search) {
      where.OR = [
        { orderNumber: { contains: search, mode: 'insensitive' } },
        { customer: { name: { contains: search, mode: 'insensitive' } } },
        { customer: { phone: { contains: search } } },
      ];
    }
    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where, skip, take: Number(limit),
        include: { customer: { select: { id: true, name: true, phone: true, email: true } }, items: true },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.order.count({ where }),
    ]);
    return successResponse(res, { orders, total, page: Number(page), limit: Number(limit) }, 'Orders');
  } catch (err) { next(err); }
});

router.get('/orders/:id', ...auth, async (req, res, next) => {
  try {
    const order = await prisma.order.findUnique({
      where: { id: req.params.id },
      include: {
        customer: { select: { id: true, name: true, phone: true, email: true } },
        items: { include: { product: { select: { name: true } }, variant: { select: { name: true } } } },
        statusHistory: { orderBy: { createdAt: 'asc' } },
        payments: true,
      },
    });
    if (!order) return errorResponse(res, 'Order not found', 404);
    return successResponse(res, order, 'Order detail');
  } catch (err) { next(err); }
});

router.patch('/orders/:id/status', ...auth, async (req, res, next) => {
  try {
    const { status, notes } = req.body;
    const VALID_TRANSITIONS = {
      PLACED: ['CONFIRMED', 'CANCELLED'],
      CONFIRMED: ['PACKED', 'CANCELLED'],
      PACKED: ['DISPATCHED', 'CANCELLED'],
      DISPATCHED: ['OUT_FOR_DELIVERY', 'DELIVERY_FAILED'],
      OUT_FOR_DELIVERY: ['DELIVERED', 'DELIVERY_FAILED'],
      DELIVERY_FAILED: ['OUT_FOR_DELIVERY', 'CANCELLED'],
    };
    const order = await prisma.order.findUnique({ where: { id: req.params.id } });
    if (!order) return errorResponse(res, 'Order not found', 404);
    const allowed = VALID_TRANSITIONS[order.status] || [];
    if (!allowed.includes(status)) {
      return errorResponse(res, `Cannot transition from ${order.status} to ${status}`, 400);
    }
    const updated = await prisma.$transaction(async tx => {
      const o = await tx.order.update({
        where: { id: req.params.id },
        data: { status, ...(status === 'DELIVERED' && { deliveredAt: new Date() }) },
      });
      await tx.orderStatusHistory.create({
        data: { orderId: o.id, status, comment: notes || null, createdById: req.user.id },
      });
      await tx.auditLog.create({ data: auditData(req, 'ORDER_STATUS_UPDATED', 'orders', { orderId: o.id, status, notes }) });
      return o;
    });

    // Notify customer of order status update
    if (updated && updated.customerId) {
      await notify(updated.customerId, 'ORDER_STATUS_UPDATE', {
        title: `Order Status: ${status}`,
        message: `Your order #${updated.orderNumber} is now ${status}.`,
        metadata: { orderId: updated.id, orderNumber: updated.orderNumber, status },
      });
    }

    return successResponse(res, updated, 'Order status updated');
  } catch (err) { next(err); }
});

router.post('/orders/:id/cancel', ...auth, async (req, res, next) => {
  try {
    const { reason } = req.body;
    const order = await prisma.order.findUnique({
      where: { id: req.params.id },
      include: { items: { include: { product: true } } },
    });
    if (!order) return errorResponse(res, 'Order not found', 404);
    const CANCELLABLE = ['PLACED', 'CONFIRMED', 'PACKED'];
    if (!CANCELLABLE.includes(order.status)) {
      return errorResponse(res, `Order in status ${order.status} cannot be cancelled by admin`, 400);
    }
    const cancelled = await prisma.$transaction(async tx => {
      const o = await tx.order.update({
        where: { id: order.id },
        data: { status: 'CANCELLED', cancelledAt: new Date(), cancellationReason: reason },
      });
      await tx.orderStatusHistory.create({
        data: { orderId: o.id, status: 'CANCELLED', comment: reason, createdById: req.user.id },
      });
      for (const item of order.items) {
        if (item.variantId) {
          const variant = await tx.productVariant.findUnique({ where: { id: item.variantId }, select: { stock: true } });
          const prevStock = variant?.stock || 0;
          const newStock = prevStock + item.quantity;
          await tx.productVariant.update({ where: { id: item.variantId }, data: { stock: newStock } });
          await tx.stockMovement.create({
            data: {
              productId: item.productId,
              variantId: item.variantId,
              type: 'RETURN_RESTOCK',
              quantity: item.quantity,
              previousQuantity: prevStock,
              newQuantity: newStock,
              reason: `Admin cancel: ${reason}`,
              referenceId: o.id,
              createdById: req.user.id,
            },
          });
        }
      }
      if (order.couponId) {
        await tx.coupon.update({ where: { id: order.couponId }, data: { usageCount: { decrement: 1 } } });
        await tx.couponUsage.deleteMany({ where: { orderId: o.id } });
      }
      await tx.auditLog.create({ data: auditData(req, 'ORDER_CANCELLED', 'orders', { orderId: o.id, reason }) });
      return o;
    });
    return successResponse(res, cancelled, 'Order cancelled and inventory restocked');
  } catch (err) { next(err); }
});

// ============================================================
// CUSTOMERS
// ============================================================

router.get('/customers/export/csv', ...auth, async (req, res, next) => {
  try {
    const customers = await prisma.user.findMany({
      where: { role: 'CUSTOMER', deletedAt: null },
      select: { name: true, phone: true, email: true, isActive: true, membershipTier: true, createdAt: true, _count: { select: { orders: true } } },
      orderBy: { createdAt: 'desc' },
      take: 50000,
    });
    const header = 'Name,Phone,Email,Active,Tier,Orders,Joined\n';
    const rows = customers.map(c =>
      `"${c.name || ''}",${c.phone},"${c.email || ''}",${c.isActive},${c.membershipTier},${c._count.orders},${c.createdAt.toISOString()}`
    ).join('\n');
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=customers.csv');
    return res.send(header + rows);
  } catch (err) { next(err); }
});

router.get('/customers', ...auth, async (req, res, next) => {
  try {
    const { page = 1, limit = 20, search, isActive } = req.query;
    const skip = (Number(page) - 1) * Number(limit);
    const where = { role: 'CUSTOMER', deletedAt: null };
    if (isActive !== undefined) where.isActive = isActive === 'true';
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { phone: { contains: search } },
        { email: { contains: search, mode: 'insensitive' } },
      ];
    }
    const [customers, total] = await Promise.all([
      prisma.user.findMany({
        where, skip, take: Number(limit),
        select: { id: true, name: true, phone: true, email: true, isActive: true, createdAt: true, membershipTier: true, _count: { select: { orders: true } } },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.user.count({ where }),
    ]);
    return successResponse(res, { customers, total, page: Number(page), limit: Number(limit) }, 'Customers');
  } catch (err) { next(err); }
});

router.get('/customers/:id', ...auth, async (req, res, next) => {
  try {
    const customer = await prisma.user.findUnique({
      where: { id: req.params.id },
      include: {
        addresses: { where: { deletedAt: null } },
        orders: { orderBy: { createdAt: 'desc' }, take: 10 },
        _count: { select: { orders: true } },
      },
    });
    if (!customer) return errorResponse(res, 'Customer not found', 404);
    return successResponse(res, customer, 'Customer detail');
  } catch (err) { next(err); }
});

router.patch('/customers/:id/status', ...auth, async (req, res, next) => {
  try {
    const { isActive, reason } = req.body;
    if (typeof isActive !== 'boolean') return errorResponse(res, 'isActive must be boolean', 400);
    const customer = await prisma.user.findUnique({ where: { id: req.params.id } });
    if (!customer) return errorResponse(res, 'Customer not found', 404);
    if (customer.role !== 'CUSTOMER') return errorResponse(res, 'Can only block/unblock customers', 400);
    const updated = await prisma.$transaction(async tx => {
      const u = await tx.user.update({ where: { id: req.params.id }, data: { isActive } });
      if (!isActive) {
        await tx.refreshToken.updateMany({
          where: { userId: req.params.id, revokedAt: null },
          data: { revokedAt: new Date() },
        });
      }
      await tx.auditLog.create({
        data: auditData(req, isActive ? 'CUSTOMER_UNBLOCKED' : 'CUSTOMER_BLOCKED', 'customers', { customerId: req.params.id, isActive, reason }),
      });
      return u;
    });
    return successResponse(res, { id: updated.id, isActive: updated.isActive },
      isActive ? 'Customer unblocked' : 'Customer blocked and sessions revoked');
  } catch (err) { next(err); }
});

// ============================================================
// INVENTORY
// ============================================================

router.get('/inventory/export/csv', ...auth, async (req, res, next) => {
  try {
    const variants = await prisma.productVariant.findMany({
      include: { product: { select: { name: true, category: { select: { name: true } } } } },
      orderBy: { stock: 'asc' },
      take: 100000,
    });
    const header = 'SKU,Product,Variant,Category,Stock,Price (Rs),MRP (Rs)\n';
    const rows = variants.map(v =>
      `${v.sku},"${v.product?.name || ''}","${v.name || ''}","${v.product?.category?.name || ''}",${v.stock},${(v.pricePaise / 100).toFixed(2)},${(v.mrpPaise / 100).toFixed(2)}`
    ).join('\n');
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=inventory.csv');
    return res.send(header + rows);
  } catch (err) { next(err); }
});

router.get('/inventory', ...auth, async (req, res, next) => {
  try {
    const { page = 1, limit = 20, search, stockFilter } = req.query;
    const skip = (Number(page) - 1) * Number(limit);
    const where = {};
    if (stockFilter === 'low') where.stock = { gt: 0, lte: 10 };
    else if (stockFilter === 'out') where.stock = { lte: 0 };
    if (search) {
      where.OR = [
        { sku: { contains: search, mode: 'insensitive' } },
        { name: { contains: search, mode: 'insensitive' } },
        { product: { name: { contains: search, mode: 'insensitive' } } },
      ];
    }
    const [variants, total] = await Promise.all([
      prisma.productVariant.findMany({
        where, skip, take: Number(limit),
        include: { product: { select: { id: true, name: true, category: { select: { name: true } } } } },
        orderBy: { stock: 'asc' },
      }),
      prisma.productVariant.count({ where }),
    ]);
    return successResponse(res, { variants, total, page: Number(page), limit: Number(limit) }, 'Inventory');
  } catch (err) { next(err); }
});

router.post('/inventory/adjust', ...auth, async (req, res, next) => {
  try {
    const { variantId, type, quantity, notes } = req.body;
    const VALID_TYPES = ['INBOUND_RESTOCK', 'WRITE_OFF', 'AUDIT_CORRECTION'];
    if (!VALID_TYPES.includes(type)) {
      return errorResponse(res, `type must be one of: ${VALID_TYPES.join(', ')}`, 400);
    }
    if (!Number.isInteger(quantity) || quantity === 0) {
      return errorResponse(res, 'quantity must be a non-zero integer', 400);
    }
    const variant = await prisma.productVariant.findUnique({
      where: { id: variantId },
      include: { product: { select: { id: true } } },
    });
    if (!variant) return errorResponse(res, 'Variant not found', 404);
    const delta = type === 'WRITE_OFF' ? -Math.abs(quantity) : quantity;
    const newStock = variant.stock + delta;
    if (newStock < 0) return errorResponse(res, `Adjustment would result in negative stock (${newStock})`, 400);
    const result = await prisma.$transaction(async tx => {
      const v = await tx.productVariant.update({ where: { id: variantId }, data: { stock: newStock } });
      const mov = await tx.stockMovement.create({
        data: {
          productId: variant.product.id,
          variantId,
          type,
          quantity: delta,
          previousQuantity: variant.stock,
          newQuantity: newStock,
          reason: notes || null,
          createdById: req.user.id,
        },
      });
      await tx.auditLog.create({
        data: auditData(req, 'INVENTORY_ADJUSTED', 'inventory', { variantId, oldStock: variant.stock, newStock, type, delta }),
      });
      return { variant: v, movement: mov };
    });
    return successResponse(res, result, 'Stock adjusted');
  } catch (err) { next(err); }
});

// ============================================================
// REPORTS
// ============================================================

router.get('/reports/sales', ...auth, async (req, res, next) => {
  try {
    const { from, to, groupBy = 'day' } = req.query;
    const dateFrom = from ? new Date(from) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const dateTo = to ? new Date(to) : new Date();
    const trunc = groupBy === 'month' ? 'month' : 'day';
    const rows = await prisma.$queryRaw`
      SELECT
        DATE_TRUNC(${trunc}, "createdAt") as period,
        COUNT(*)::int as "orderCount",
        SUM("totalPaise")::bigint as "revenuePaise",
        SUM("discountPaise" + "couponDiscountPaise")::bigint as "discountPaise"
      FROM orders
      WHERE "createdAt" >= ${dateFrom} AND "createdAt" <= ${dateTo} AND status != 'CANCELLED'
      GROUP BY DATE_TRUNC(${trunc}, "createdAt")
      ORDER BY period ASC
    `;
    return successResponse(res, { rows, from: dateFrom, to: dateTo, groupBy }, 'Sales report');
  } catch (err) { next(err); }
});

router.get('/reports/inventory-valuation', ...auth, async (req, res, next) => {
  try {
    const rows = await prisma.$queryRaw`
      SELECT
        c.name as category,
        COUNT(pv.id)::int as "variantCount",
        SUM(pv.stock)::bigint as "totalUnits",
        SUM(pv.stock * pv."pricePaise")::bigint as "valuePaise",
        SUM(CASE WHEN pv.stock = 0 THEN 1 ELSE 0 END)::int as "outOfStock",
        SUM(CASE WHEN pv.stock > 0 AND pv.stock <= 10 THEN 1 ELSE 0 END)::int as "lowStock"
      FROM product_variants pv
      JOIN products p ON pv."productId" = p.id
      JOIN categories c ON p."categoryId" = c.id
      GROUP BY c.name
      ORDER BY c.name
    `;
    return successResponse(res, rows, 'Inventory valuation');
  } catch (err) { next(err); }
});

router.get('/reports/by-category', ...auth, async (req, res, next) => {
  try {
    const { from, to } = req.query;
    const dateFrom = from ? new Date(from) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const dateTo = to ? new Date(to) : new Date();
    const rows = await prisma.$queryRaw`
      SELECT
        c.name as category,
        COUNT(DISTINCT o.id)::int as "orderCount",
        SUM(oi.quantity)::int as "unitsSold",
        SUM(oi."totalPaise")::bigint as "revenuePaise"
      FROM order_items oi
      JOIN orders o ON oi."orderId" = o.id
      JOIN products p ON oi."productId" = p.id
      JOIN categories c ON p."categoryId" = c.id
      WHERE o."createdAt" >= ${dateFrom} AND o."createdAt" <= ${dateTo} AND o.status != 'CANCELLED'
      GROUP BY c.name
      ORDER BY "revenuePaise" DESC
    `;
    return successResponse(res, rows, 'Category report');
  } catch (err) { next(err); }
});

export { router as adminRouter };
