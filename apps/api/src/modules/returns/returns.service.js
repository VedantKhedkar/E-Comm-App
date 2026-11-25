import { prisma } from '../../db/prisma.js';
import { notify } from '../notification/notification.service.js';
import { getPublicInfo } from '../store/store.service.js';

export async function createReturnRequest(customerId, data) {
  const { orderId, orderItemId, reason, reasonDetail = '', images = [], pickupPincode, pickupAddress } = data;

  if (images.length > 3) {
    const err = new Error('A maximum of 3 photos can be uploaded for a return request');
    err.statusCode = 400;
    throw err;
  }

  // 1. Verify order exists and belongs to customer
  const order = await prisma.order.findFirst({
    where: { id: orderId, customerId },
    include: { items: true },
  });

  if (!order) {
    const err = new Error('Order not found or does not belong to you');
    err.statusCode = 404;
    throw err;
  }

  // 2. Verify order status is DELIVERED
  if (order.status !== 'DELIVERED') {
    const err = new Error('Returns can only be requested for delivered orders');
    err.statusCode = 400;
    throw err;
  }

  // 3. Verify within return window (default 7 days)
  const storeInfo = await getPublicInfo();
  const windowDays = storeInfo.returnWindowDays || 7;
  const deliveryDate = order.deliveredAt || order.updatedAt;
  const daysSinceDelivery = (Date.now() - new Date(deliveryDate).getTime()) / (1000 * 60 * 60 * 24);

  if (daysSinceDelivery > windowDays) {
    const err = new Error(`Return window of ${windowDays} days has expired for this order`);
    err.statusCode = 400;
    throw err;
  }

  // 4. Verify item exists in order
  const item = order.items.find((i) => i.id === orderItemId);
  if (!item) {
    const err = new Error('Specified order item is not part of this order');
    err.statusCode = 400;
    throw err;
  }

  // 5. Verify max 1 open return per order item
  const existingReturn = await prisma.returnRequest.findFirst({
    where: {
      orderItemId,
      status: { notIn: ['REJECTED', 'REFUNDED'] },
    },
  });

  if (existingReturn) {
    const err = new Error('An active return request already exists for this item');
    err.statusCode = 400;
    throw err;
  }

  const returnNumber = `RET-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;
  const refundAmountPaise = item.totalPaise || ((item.unitPricePaise || item.pricePaise || 0) * (item.quantity || 1));

  const returnReq = await prisma.returnRequest.create({
    data: {
      returnNumber,
      orderId,
      orderItemId,
      customerId,
      reason,
      comments: reasonDetail || '',
      photoUrls: Array.isArray(images) ? images : [],
      refundAmountPaise,
      status: 'REQUESTED',
    },
  });

  // Notify customer
  const itemTitle = item.titleSnapshot || item.productName || 'Item';
  await notify(customerId, 'RETURN_REQUESTED', {
    title: 'Return Request Received',
    message: `Your return request for ${itemTitle} has been received. Our team is reviewing it.`,
    metadata: { returnId: returnReq.id, orderNumber: order.orderNumber },
  });

  return returnReq;
}

export async function listCustomerReturns(customerId) {
  return await prisma.returnRequest.findMany({
    where: { customerId },
    include: {
      order: { select: { id: true, orderNumber: true, status: true, totalPaise: true } },
      orderItem: { select: { id: true, titleSnapshot: true, skuSnapshot: true, quantity: true, unitPricePaise: true, imageSnapshot: true } },
    },
    orderBy: { createdAt: 'desc' },
  });
}

export async function getReturnById(id, customerId = null) {
  const where = { id };
  if (customerId) where.customerId = customerId;

  const returnReq = await prisma.returnRequest.findFirst({
    where,
    include: {
      order: true,
      orderItem: true,
      customer: { select: { id: true, name: true, email: true, phone: true } },
    },
  });

  if (!customerId && !returnReq) {
    const err = new Error('Return request not found');
    err.statusCode = 404;
    throw err;
  }

  return returnReq;
}

export async function listAdminReturns(params = {}) {
  const { page = 1, limit = 20, status, search } = params;
  const skip = (Number(page) - 1) * Number(limit);
  const where = {};

  if (status) where.status = status;
  if (search) {
    where.OR = [
      { order: { orderNumber: { contains: search, mode: 'insensitive' } } },
      { customer: { name: { contains: search, mode: 'insensitive' } } },
      { customer: { phone: { contains: search, mode: 'insensitive' } } },
    ];
  }

  const [returns, total] = await Promise.all([
    prisma.returnRequest.findMany({
      where,
      skip,
      take: Number(limit),
      orderBy: { createdAt: 'desc' },
      include: {
        order: { select: { id: true, orderNumber: true, totalPaise: true, paymentMethod: true } },
        orderItem: true,
        customer: { select: { id: true, name: true, phone: true, email: true } },
      },
    }),
    prisma.returnRequest.count({ where }),
  ]);

  return { returns, total, page: Number(page), limit: Number(limit) };
}

export async function updateReturnStatus(id, staffUser, data) {
  const { status, qcNotes, qcPassed, refundMethod = 'ORIGINAL_PAYMENT' } = data;

  const returnReq = await prisma.returnRequest.findUnique({
    where: { id },
    include: { order: { include: { payments: true } }, orderItem: true },
  });

  if (!returnReq) {
    const err = new Error('Return request not found');
    err.statusCode = 404;
    throw err;
  }

  const resolvedStatus = status === 'QC_PASSED' ? 'RECEIVED' : status;
  const updates = {
    status: resolvedStatus,
    qcNotes: qcNotes !== undefined ? qcNotes : returnReq.qcNotes,
    qcPassed: qcPassed !== undefined ? Boolean(qcPassed) : (status === 'QC_PASSED' ? true : returnReq.qcPassed),
  };

  // If QC Passed and Restocking
  if (status === 'QC_PASSED' || qcPassed || status === 'RECEIVED') {
    updates.qcPassed = true;
    const item = returnReq.orderItem;
    if (item && item.productId) {
      const product = await prisma.product.findUnique({ where: { id: item.productId } });
      if (product) {
        const prevQty = product.stock || 0;
        const newQty = prevQty + item.quantity;

        await prisma.product.update({
          where: { id: item.productId },
          data: { stock: newQty },
        });

        await prisma.stockMovement.create({
          data: {
            productId: item.productId,
            type: 'RETURN_RESTOCK',
            quantity: item.quantity,
            previousQuantity: prevQty,
            newQuantity: newQty,
            reason: `Return restock for return request #${returnReq.id.slice(0, 8)}`,
            referenceId: returnReq.id,
            createdById: staffUser?.id || null,
          },
        });
      }
    }
  }

  // If status is REFUNDED or moving to refund
  if (status === 'REFUNDED') {
    updates.refundMethod = refundMethod;
    updates.refundReference = `REF_${Date.now()}_${Math.floor(1000 + Math.random() * 9000)}`;

    const payment = returnReq.order.payments?.[0];
    if (payment) {
      await prisma.refund.create({
        data: {
          paymentId: payment.id,
          returnRequestId: returnReq.id,
          refundNumber: updates.refundReference,
          amountPaise: (returnReq.orderItem.unitPricePaise || returnReq.orderItem.pricePaise || 0) * returnReq.orderItem.quantity,
          status: 'COMPLETED',
          reason: returnReq.reason,
          processedAt: new Date(),
        },
      });
    }
  }

  const updated = await prisma.returnRequest.update({
    where: { id },
    data: updates,
  });

  // Notify customer of status change
  const itemTitle = returnReq.orderItem.titleSnapshot || returnReq.orderItem.productName || 'Item';
  await notify(returnReq.customerId, 'RETURN_STATUS_UPDATE', {
    title: `Return Request ${status}`,
    message: `Your return request for ${itemTitle} has been updated to: ${status}.`,
    metadata: { returnId: returnReq.id, status },
  });

  return updated;
}

export async function listPaymentsAndRefunds(params = {}) {
  const { page = 1, limit = 50 } = params;
  const skip = (Number(page) - 1) * Number(limit);

  const [payments, refunds, totalRevenueAgg, totalRefundsAgg, codCount, onlineCount] = await Promise.all([
    prisma.payment.findMany({
      skip,
      take: Number(limit),
      orderBy: { createdAt: 'desc' },
      include: {
        order: { select: { id: true, orderNumber: true, customer: { select: { name: true, phone: true } } } },
      },
    }),
    prisma.refund.findMany({
      skip,
      take: Number(limit),
      orderBy: { createdAt: 'desc' },
      include: {
        payment: { select: { orderId: true, method: true } },
      },
    }),
    prisma.payment.aggregate({
      where: { status: 'PAID' },
      _sum: { amountPaise: true },
    }),
    prisma.refund.aggregate({
      where: { status: 'SUCCESS' },
      _sum: { amountPaise: true },
    }),
    prisma.payment.count({ where: { method: 'COD' } }),
    prisma.payment.count({ where: { method: { not: 'COD' } } }),
  ]);

  return {
    payments,
    refunds,
    metrics: {
      totalRevenuePaise: totalRevenueAgg._sum.amountPaise || 0,
      totalRefundedPaise: totalRefundsAgg._sum.amountPaise || 0,
      netRevenuePaise: (totalRevenueAgg._sum.amountPaise || 0) - (totalRefundsAgg._sum.amountPaise || 0),
      codTransactions: codCount,
      onlineTransactions: onlineCount,
    },
    page: Number(page),
    limit: Number(limit),
  };
}
