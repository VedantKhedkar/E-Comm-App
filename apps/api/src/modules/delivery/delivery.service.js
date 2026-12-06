import bcrypt from 'bcryptjs';
import { prisma } from '../../db/prisma.js';
import { notify } from '../notification/notification.service.js';
import { logAuditEvent } from '../audit/audit.service.js';
import { getPublicInfo } from '../store/store.service.js';

// ==========================================
// HELPER: Resolve Partner from Authenticated User
// ==========================================
export async function getPartnerForUser(user) {
  if (!user) {
    const err = new Error('Authentication required');
    err.statusCode = 401;
    throw err;
  }

  const partner = await prisma.deliveryPartner.findFirst({
    where: { phone: user.phone },
  });

  if (!partner) {
    const err = new Error('No delivery partner profile associated with this account');
    err.statusCode = 404;
    throw err;
  }

  return partner;
}

// ==========================================
// ADMIN: Delivery Partner Management
// ==========================================

export async function listDeliveryPartners(params = {}) {
  const { page = 1, limit = 20, search, status, zone } = params;
  const skip = (Number(page) - 1) * Number(limit);
  const where = {};

  if (status === 'active' || status === 'true') where.isActive = true;
  if (status === 'inactive' || status === 'false') where.isActive = false;
  if (zone) where.zone = zone;

  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { phone: { contains: search, mode: 'insensitive' } },
      { code: { contains: search, mode: 'insensitive' } },
      { vehicleNumber: { contains: search, mode: 'insensitive' } },
    ];
  }

  const [partners, total] = await Promise.all([
    prisma.deliveryPartner.findMany({
      where,
      skip,
      take: Number(limit),
      orderBy: { createdAt: 'desc' },
      include: {
        _count: {
          select: {
            assignments: true,
          },
        },
      },
    }),
    prisma.deliveryPartner.count({ where }),
  ]);

  // Aggregate completed delivery counts for each partner
  const enrichedPartners = await Promise.all(
    partners.map(async (p) => {
      const completedCount = await prisma.deliveryAssignment.count({
        where: { deliveryPartnerId: p.id, status: 'DELIVERED' },
      });
      return {
        ...p,
        completedDeliveries: completedCount,
      };
    })
  );

  return {
    partners: enrichedPartners,
    total,
    page: Number(page),
    limit: Number(limit),
  };
}

export async function getDeliveryPartnerById(id) {
  const partner = await prisma.deliveryPartner.findUnique({
    where: { id },
    include: {
      remittances: { orderBy: { createdAt: 'desc' }, take: 10 },
      assignments: {
        orderBy: { assignedAt: 'desc' },
        take: 10,
        include: {
          order: {
            select: {
              id: true,
              orderNumber: true,
              status: true,
              totalPaise: true,
              paymentMethod: true,
            },
          },
        },
      },
    },
  });

  if (!partner) {
    const err = new Error('Delivery partner not found');
    err.statusCode = 404;
    throw err;
  }

  const completedCount = await prisma.deliveryAssignment.count({
    where: { deliveryPartnerId: id, status: 'DELIVERED' },
  });

  return {
    ...partner,
    completedDeliveries: completedCount,
  };
}

export async function createDeliveryPartner(data, staffUserId = null) {
  const {
    name,
    phone,
    email,
    vehicleType = '2-Wheeler',
    vehicleNumber,
    zone = 'Mumbai Central',
    kycStatus = 'VERIFIED',
    currentHub = 'Bandra-BKC Cluster',
  } = data;

  const normalizedPhone = phone.trim();

  // Check unique phone
  const existingPartner = await prisma.deliveryPartner.findFirst({
    where: { phone: normalizedPhone },
  });
  if (existingPartner) {
    const err = new Error('A delivery partner with this phone number already exists');
    err.statusCode = 409;
    throw err;
  }

  const existingUser = await prisma.user.findUnique({ where: { phone: normalizedPhone } });
  if (existingUser && existingUser.role !== 'DELIVERY_PARTNER') {
    const err = new Error('This phone number is already registered with another account');
    err.statusCode = 409;
    throw err;
  }

  const code = `RDR-${Date.now().toString().slice(-4)}`;

  const partner = await prisma.deliveryPartner.create({
    data: {
      code,
      name,
      phone: normalizedPhone,
      email: email ? email.toLowerCase().trim() : null,
      vehicleType,
      vehicleNumber,
      zone,
      kycStatus,
      currentHub,
      isActive: true,
      isOnline: true,
      cashInHandPaise: 0,
      rating: 4.8,
    },
  });

  // Ensure corresponding User record exists with role DELIVERY_PARTNER (OTP only, no password)
  if (!existingUser) {
    await prisma.user.create({
      data: {
        phone: normalizedPhone,
        name,
        email: email ? email.toLowerCase().trim() : null,
        passwordHash: null,
        role: 'DELIVERY_PARTNER',
        isActive: true,
      },
    });
  } else {
    await prisma.user.update({
      where: { id: existingUser.id },
      data: {
        role: 'DELIVERY_PARTNER',
        name,
        passwordHash: null,
        isActive: true,
      },
    });
  }

  await logAuditEvent({
    entity: 'DELIVERY_PARTNER',
    entityId: partner.id,
    action: 'CREATE',
    userId: staffUserId,
    changes: { name, phone: normalizedPhone, code, vehicleNumber, zone },
  });

  return partner;
}

export async function updateDeliveryPartner(id, data, staffUserId = null) {
  const partner = await prisma.deliveryPartner.findUnique({ where: { id } });
  if (!partner) {
    const err = new Error('Delivery partner not found');
    err.statusCode = 404;
    throw err;
  }

  const updates = {
    name: data.name !== undefined ? data.name : partner.name,
    email: data.email !== undefined ? data.email : partner.email,
    vehicleType: data.vehicleType !== undefined ? data.vehicleType : partner.vehicleType,
    vehicleNumber: data.vehicleNumber !== undefined ? data.vehicleNumber : partner.vehicleNumber,
    zone: data.zone !== undefined ? data.zone : partner.zone,
    kycStatus: data.kycStatus !== undefined ? data.kycStatus : partner.kycStatus,
    currentHub: data.currentHub !== undefined ? data.currentHub : partner.currentHub,
    isActive: data.isActive !== undefined ? Boolean(data.isActive) : partner.isActive,
  };

  const updated = await prisma.deliveryPartner.update({
    where: { id },
    data: updates,
  });

  // Keep User synchronized
  await prisma.user.updateMany({
    where: { phone: partner.phone },
    data: {
      name: updates.name,
      isActive: updates.isActive,
    },
  });

  await logAuditEvent({
    entity: 'DELIVERY_PARTNER',
    entityId: partner.id,
    action: 'UPDATE',
    userId: staffUserId,
    changes: updates,
  });

  return updated;
}

export async function recordCodRemittance(data, staffUserId = null) {
  const { deliveryPartnerId, amountPaise, reference, notes } = data;

  const numAmount = Number(amountPaise);
  if (isNaN(numAmount) || numAmount <= 0) {
    const err = new Error('Valid remittance amount in paise is required');
    err.statusCode = 400;
    throw err;
  }

  const partner = await prisma.deliveryPartner.findUnique({ where: { id: deliveryPartnerId } });
  if (!partner) {
    const err = new Error('Delivery partner not found');
    err.statusCode = 404;
    throw err;
  }

  const ref = reference || `REM-${Date.now().toString().slice(-6)}`;
  const prevCash = partner.cashInHandPaise || 0;
  const newCash = Math.max(0, prevCash - numAmount);

  const [remittance, updatedPartner] = await prisma.$transaction([
    prisma.deliveryRemittance.create({
      data: {
        deliveryPartnerId,
        amountPaise: numAmount,
        reference: ref,
        notes: notes || '',
        recordedById: staffUserId,
      },
    }),
    prisma.deliveryPartner.update({
      where: { id: deliveryPartnerId },
      data: { cashInHandPaise: newCash },
    }),
  ]);

  await logAuditEvent({
    entity: 'COD_REMITTANCE',
    entityId: remittance.id,
    action: 'CREATE',
    userId: staffUserId,
    changes: {
      deliveryPartnerId,
      amountPaise: numAmount,
      reference: ref,
      previousCashInHandPaise: prevCash,
      newCashInHandPaise: newCash,
    },
  });

  return {
    remittance,
    cashInHandPaise: updatedPartner.cashInHandPaise,
  };
}

export async function listPartnerRemittances(deliveryPartnerId) {
  return await prisma.deliveryRemittance.findMany({
    where: { deliveryPartnerId },
    orderBy: { createdAt: 'desc' },
  });
}

export async function getCodCashMatrix() {
  const partners = await prisma.deliveryPartner.findMany({
    where: { isActive: true },
    select: {
      id: true,
      name: true,
      phone: true,
      code: true,
      zone: true,
      cashInHandPaise: true,
      isOnline: true,
      updatedAt: true,
    },
    orderBy: { cashInHandPaise: 'desc' },
  });

  const totalCashInHandPaise = partners.reduce((sum, p) => sum + (p.cashInHandPaise || 0), 0);

  // Aggregate total remitted across all time
  const remittanceAgg = await prisma.deliveryRemittance.aggregate({
    _sum: { amountPaise: true },
    _count: { id: true },
  });

  const totalRemittedPaise = remittanceAgg._sum.amountPaise || 0;
  const remittanceCount = remittanceAgg._count.id || 0;

  return {
    totalCashInHandPaise,
    totalRemittedPaise,
    remittanceCount,
    activePartnersCount: partners.length,
    partners,
  };
}

// ==========================================
// ADMIN: Order Assignment to Partner
// ==========================================

export async function assignOrderPartner({ orderId, deliveryPartnerId, staffUserId = null }) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { customer: true },
  });

  if (!order) {
    const err = new Error('Order not found');
    err.statusCode = 404;
    throw err;
  }

  const partner = await prisma.deliveryPartner.findUnique({
    where: { id: deliveryPartnerId },
  });

  if (!partner) {
    const err = new Error('Delivery partner not found');
    err.statusCode = 404;
    throw err;
  }

  if (!partner.isActive) {
    const err = new Error('Cannot assign deactivated delivery partner');
    err.statusCode = 400;
    throw err;
  }

  // Create or update active assignment
  let assignment = await prisma.deliveryAssignment.findFirst({
    where: { orderId, status: { notIn: ['DELIVERED', 'REJECTED'] } },
  });

  if (assignment) {
    assignment = await prisma.deliveryAssignment.update({
      where: { id: assignment.id },
      data: {
        deliveryPartnerId,
        status: 'ASSIGNED',
        rejectionReason: null,
        assignedAt: new Date(),
      },
    });
  } else {
    assignment = await prisma.deliveryAssignment.create({
      data: {
        orderId,
        deliveryPartnerId,
        status: 'ASSIGNED',
      },
    });
  }

  // Record history
  await prisma.deliveryHistory.create({
    data: {
      assignmentId: assignment.id,
      status: 'ASSIGNED',
      notes: `Assigned to ${partner.name} (${partner.code})`,
    },
  });

  // Advance order status to DISPATCHED if ready
  const updatedOrder = await prisma.order.update({
    where: { id: orderId },
    data: {
      deliveryPartnerId,
      status: ['PLACED', 'CONFIRMED', 'PROCESSING', 'PACKED'].includes(order.status)
        ? 'DISPATCHED'
        : order.status,
    },
  });

  // Record order status history
  await prisma.orderStatusHistory.create({
    data: {
      orderId,
      status: updatedOrder.status,
      comment: `Assigned to delivery partner ${partner.name}`,
      createdById: staffUserId,
    },
  });

  // In-app notification for the partner
  const partnerUser = await prisma.user.findFirst({ where: { phone: partner.phone } });
  if (partnerUser) {
    await notify(partnerUser.id, 'NEW_DELIVERY_ASSIGNED', {
      title: 'New Delivery Assigned',
      message: `Order #${order.orderNumber} has been assigned to you. Open app to accept.`,
      metadata: { orderId, assignmentId: assignment.id },
    });
  }

  await logAuditEvent({
    entity: 'ORDER',
    entityId: orderId,
    action: 'ASSIGN_PARTNER',
    userId: staffUserId,
    changes: { deliveryPartnerId, partnerName: partner.name, orderStatus: updatedOrder.status },
  });

  return {
    order: updatedOrder,
    assignment,
  };
}

// ==========================================
// DELIVERY PARTNER APP OPERATIONS (Authenticated)
// ==========================================

export async function getPartnerDashboard(partnerId) {
  const partner = await prisma.deliveryPartner.findUnique({ where: { id: partnerId } });
  if (!partner) {
    const err = new Error('Delivery partner not found');
    err.statusCode = 404;
    throw err;
  }

  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const startOfWeek = new Date();
  startOfWeek.setDate(startOfWeek.getDate() - 7);
  startOfWeek.setHours(0, 0, 0, 0);

  const [todayDeliveries, activeAssignments, todayEarningsAgg, weeklyEarningsAgg] =
    await Promise.all([
      prisma.deliveryAssignment.count({
        where: {
          deliveryPartnerId: partnerId,
          status: 'DELIVERED',
          completedAt: { gte: startOfDay },
        },
      }),
      prisma.deliveryAssignment.count({
        where: {
          deliveryPartnerId: partnerId,
          status: { in: ['ASSIGNED', 'ACCEPTED', 'IN_TRANSIT', 'OUT_FOR_DELIVERY'] },
        },
      }),
      prisma.deliveryEarning.aggregate({
        where: { deliveryPartnerId: partnerId, createdAt: { gte: startOfDay } },
        _sum: { amountPaise: true },
      }),
      prisma.deliveryEarning.aggregate({
        where: { deliveryPartnerId: partnerId, createdAt: { gte: startOfWeek } },
        _sum: { amountPaise: true },
      }),
    ]);

  return {
    isOnline: partner.isOnline,
    partner: {
      id: partner.id,
      name: partner.name,
      code: partner.code,
      phone: partner.phone,
      rating: partner.rating,
      vehicleType: partner.vehicleType,
      vehicleNumber: partner.vehicleNumber,
      zone: partner.zone,
      currentHub: partner.currentHub,
    },
    todayDeliveries,
    activeAssignmentsCount: activeAssignments,
    todayEarningsPaise: todayEarningsAgg._sum.amountPaise || 0,
    weeklyEarningsPaise: weeklyEarningsAgg._sum.amountPaise || 0,
    cashInHandPaise: partner.cashInHandPaise || 0,
  };
}

export async function toggleDutyStatus(partnerId) {
  const partner = await prisma.deliveryPartner.findUnique({ where: { id: partnerId } });
  if (!partner) {
    const err = new Error('Delivery partner not found');
    err.statusCode = 404;
    throw err;
  }

  const updated = await prisma.deliveryPartner.update({
    where: { id: partnerId },
    data: { isOnline: !partner.isOnline },
  });

  return { isOnline: updated.isOnline };
}

export async function getMyAssignedOrders(partnerId, params = {}) {
  const { status } = params;
  const where = { deliveryPartnerId: partnerId };

  if (status) {
    where.status = status;
  } else {
    // By default, show active non-delivered orders
    where.status = { in: ['ASSIGNED', 'ACCEPTED', 'IN_TRANSIT', 'OUT_FOR_DELIVERY'] };
  }

  return await prisma.deliveryAssignment.findMany({
    where,
    orderBy: { assignedAt: 'desc' },
    include: {
      order: {
        include: {
          customer: { select: { id: true, name: true, phone: true } },
          items: true,
        },
      },
    },
  });
}

export async function getAssignmentDetails(partnerId, assignmentId) {
  const assignment = await prisma.deliveryAssignment.findUnique({
    where: { id: assignmentId },
    include: {
      order: {
        include: {
          customer: { select: { id: true, name: true, phone: true } },
          items: true,
          statusHistory: { orderBy: { createdAt: 'asc' } },
        },
      },
      history: { orderBy: { timestamp: 'asc' } },
    },
  });

  if (!assignment) {
    const err = new Error('Delivery assignment not found');
    err.statusCode = 404;
    throw err;
  }

  // IDOR Protection: Partner can only access their own assignments
  if (assignment.deliveryPartnerId !== partnerId) {
    const err = new Error('Forbidden: You are not authorized to view this delivery');
    err.statusCode = 403;
    throw err;
  }

  return assignment;
}

export async function acceptAssignment(partnerId, assignmentId) {
  const assignment = await getAssignmentDetails(partnerId, assignmentId);

  if (assignment.status !== 'ASSIGNED') {
    const err = new Error(`Cannot accept order in status ${assignment.status}`);
    err.statusCode = 400;
    throw err;
  }

  const updated = await prisma.deliveryAssignment.update({
    where: { id: assignmentId },
    data: {
      status: 'ACCEPTED',
      acceptedAt: new Date(),
    },
  });

  await prisma.deliveryHistory.create({
    data: {
      assignmentId,
      status: 'ACCEPTED',
      notes: 'Order accepted by driver',
    },
  });

  return updated;
}

export async function rejectAssignment(partnerId, assignmentId, reason) {
  const assignment = await getAssignmentDetails(partnerId, assignmentId);

  if (!['ASSIGNED', 'ACCEPTED'].includes(assignment.status)) {
    const err = new Error(`Cannot reject order in status ${assignment.status}`);
    err.statusCode = 400;
    throw err;
  }

  const updated = await prisma.deliveryAssignment.update({
    where: { id: assignmentId },
    data: {
      status: 'REJECTED',
      rejectionReason: reason || 'Driver unavailable',
    },
  });

  // Unassign from order and revert to PACKED
  await prisma.order.update({
    where: { id: assignment.orderId },
    data: {
      deliveryPartnerId: null,
      status: 'PACKED',
    },
  });

  await prisma.deliveryHistory.create({
    data: {
      assignmentId,
      status: 'REJECTED',
      notes: `Rejected by driver: ${reason || 'Driver unavailable'}`,
    },
  });

  await prisma.orderStatusHistory.create({
    data: {
      orderId: assignment.orderId,
      status: 'PACKED',
      comment: `Driver rejected assignment (${reason || 'unavailable'}). Returned to unassigned pool.`,
    },
  });

  return { success: true, orderId: assignment.orderId };
}

export async function pickupOrder(partnerId, assignmentId) {
  const assignment = await getAssignmentDetails(partnerId, assignmentId);

  const updated = await prisma.deliveryAssignment.update({
    where: { id: assignmentId },
    data: {
      status: 'IN_TRANSIT',
      pickedUpAt: new Date(),
    },
  });

  await prisma.order.update({
    where: { id: assignment.orderId },
    data: { status: 'DISPATCHED' },
  });

  await prisma.deliveryHistory.create({
    data: {
      assignmentId,
      status: 'IN_TRANSIT',
      notes: 'Picked up from fulfillment center',
    },
  });

  await prisma.orderStatusHistory.create({
    data: {
      orderId: assignment.orderId,
      status: 'DISPATCHED',
      comment: 'Package picked up by delivery executive and dispatched',
    },
  });

  return updated;
}

export async function outForDelivery(partnerId, assignmentId) {
  const assignment = await getAssignmentDetails(partnerId, assignmentId);

  // Generate 4-digit Delivery OTP
  const otp = String(Math.floor(1000 + Math.random() * 9000));
  const otpHash = await bcrypt.hash(otp, 10);

  const updated = await prisma.deliveryAssignment.update({
    where: { id: assignmentId },
    data: {
      status: 'OUT_FOR_DELIVERY',
      outForDeliveryAt: new Date(),
      deliveryOtpHash: otpHash,
      otpAttempts: 0,
    },
  });

  await prisma.order.update({
    where: { id: assignment.orderId },
    data: {
      status: 'OUT_FOR_DELIVERY',
      deliveryOtp: otp,
    },
  });

  await prisma.deliveryHistory.create({
    data: {
      assignmentId,
      status: 'OUT_FOR_DELIVERY',
      notes: 'Out for doorstep delivery',
    },
  });

  await prisma.orderStatusHistory.create({
    data: {
      orderId: assignment.orderId,
      status: 'OUT_FOR_DELIVERY',
      comment: `Order out for delivery. Handover OTP generated.`,
    },
  });

  // Notify customer
  const customer = assignment.order.customer;
  if (customer) {
    await notify(customer.id, 'ORDER_OUT_FOR_DELIVERY', {
      title: 'Order Out for Delivery! 🚚',
      message: `Your order #${assignment.order.orderNumber} is out for delivery. Share OTP ${otp} with your delivery partner to receive it.`,
      metadata: { orderId: assignment.orderId, otp },
    });
  }

  // Development SMS console log
  console.log(
    `[DEV SMS GATEWAY] To: ${customer?.phone || 'Customer'} | Purpose: DELIVERY_OTP | OTP: ${otp} | Order: ${assignment.order.orderNumber}`
  );

  return {
    success: true,
    status: 'OUT_FOR_DELIVERY',
    assignment: updated,
  };
}

export async function completeDelivery(partnerId, assignmentId, data = {}) {
  const { otp, proofOfDeliveryUrl } = data;
  const assignment = await getAssignmentDetails(partnerId, assignmentId);

  if (assignment.status === 'DELIVERED') {
    return { success: true, message: 'Order is already delivered' };
  }

  // Attempt limit check (max 5 failed OTP entries)
  if (assignment.otpAttempts >= 5) {
    const err = new Error('Too many invalid OTP attempts. OTP verification locked.');
    err.statusCode = 423;
    throw err;
  }

  // Verify OTP against order.deliveryOtp or hashed deliveryOtpHash
  const isMatch =
    (assignment.order?.deliveryOtp && otp === assignment.order.deliveryOtp) ||
    (assignment.deliveryOtpHash && (await bcrypt.compare(otp || '', assignment.deliveryOtpHash)));

  if (!isMatch) {
    const nextAttempts = (assignment.otpAttempts || 0) + 1;
    await prisma.deliveryAssignment.update({
      where: { id: assignmentId },
      data: { otpAttempts: nextAttempts },
    });

    const remaining = Math.max(0, 5 - nextAttempts);
    const err = new Error(`Invalid Delivery OTP entered. ${remaining} attempts remaining.`);
    err.statusCode = 400;
    throw err;
  }

  const isCod = assignment.order.paymentMethod === 'COD';
  const cashAmount = isCod ? assignment.order.totalPaise : 0;

  // Transaction: complete assignment, update partner cash in hand, mark payment PAID, update order
  const [updatedAssignment, updatedPartner] = await prisma.$transaction([
    prisma.deliveryAssignment.update({
      where: { id: assignmentId },
      data: {
        status: 'DELIVERED',
        completedAt: new Date(),
        cashCollectedPaise: cashAmount,
        proofOfDeliveryUrl: proofOfDeliveryUrl || null,
        otpAttempts: 0,
      },
    }),
    prisma.deliveryPartner.update({
      where: { id: partnerId },
      data: {
        cashInHandPaise: { increment: cashAmount },
      },
    }),
    prisma.order.update({
      where: { id: assignment.orderId },
      data: {
        status: 'DELIVERED',
        paymentStatus: 'PAID',
        deliveredAt: new Date(),
      },
    }),
  ]);

  // If COD, ensure payment record is marked PAID
  if (isCod) {
    await prisma.payment.updateMany({
      where: { orderId: assignment.orderId },
      data: { status: 'PAID' },
    });
  }

  // Record history entries
  await prisma.deliveryHistory.create({
    data: {
      assignmentId,
      status: 'DELIVERED',
      notes: `Delivered successfully. COD collected: ₹${(cashAmount / 100).toFixed(2)}`,
    },
  });

  await prisma.orderStatusHistory.create({
    data: {
      orderId: assignment.orderId,
      status: 'DELIVERED',
      comment: `Package delivered to customer. Verified via OTP.`,
    },
  });

  // Calculate & record driver earnings from store settings
  const storeInfo = await getPublicInfo();
  const basePayPaise = 5000; // ₹50 base pay per delivery
  const bonusPaise = 1500; // ₹15 on-time / distance incentive
  const totalPayPaise = basePayPaise + bonusPaise;

  await prisma.deliveryEarning.create({
    data: {
      deliveryPartnerId: partnerId,
      assignmentId,
      orderId: assignment.orderId,
      basePayPaise,
      bonusPaise,
      amountPaise: totalPayPaise,
    },
  });

  // Notify customer
  if (assignment.order.customerId) {
    await notify(assignment.order.customerId, 'ORDER_DELIVERED', {
      title: 'Order Delivered! 🎉',
      message: `Your order #${assignment.order.orderNumber} has been delivered successfully. Thank you for shopping with BharatEcommerce!`,
      metadata: { orderId: assignment.orderId },
    });
  }

  return {
    success: true,
    status: 'DELIVERED',
    cashCollectedPaise: cashAmount,
    partnerCashInHandPaise: updatedPartner.cashInHandPaise,
  };
}

export async function failDelivery(partnerId, assignmentId, data = {}) {
  const { reason = 'CUSTOMER_UNAVAILABLE', notes = '', rescheduleDate } = data;
  const assignment = await getAssignmentDetails(partnerId, assignmentId);

  const updated = await prisma.deliveryAssignment.update({
    where: { id: assignmentId },
    data: {
      status: 'FAILED',
      failureReason: reason,
      rescheduleDate: rescheduleDate ? new Date(rescheduleDate) : null,
    },
  });

  await prisma.order.update({
    where: { id: assignment.orderId },
    data: {
      status: 'DELIVERY_FAILED',
    },
  });

  await prisma.deliveryHistory.create({
    data: {
      assignmentId,
      status: 'FAILED',
      notes: `Delivery failed: ${reason}. Note: ${notes}`,
    },
  });

  await prisma.orderStatusHistory.create({
    data: {
      orderId: assignment.orderId,
      status: 'DELIVERY_FAILED',
      comment: `Delivery attempt failed: ${reason}. ${rescheduleDate ? 'Rescheduled for ' + new Date(rescheduleDate).toLocaleDateString('en-IN') : ''}`,
    },
  });

  // Notify customer
  if (assignment.order.customerId) {
    await notify(assignment.order.customerId, 'DELIVERY_ATTEMPT_FAILED', {
      title: 'Delivery Attempt Failed',
      message: `Delivery attempt for order #${assignment.order.orderNumber} failed: ${reason}. Our team will reschedule delivery.`,
      metadata: { orderId: assignment.orderId, reason },
    });
  }

  return { success: true, status: 'FAILED' };
}

export async function getMyEarnings(partnerId) {
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const startOfWeek = new Date();
  startOfWeek.setDate(startOfWeek.getDate() - 7);
  startOfWeek.setHours(0, 0, 0, 0);

  const [todayAgg, weeklyAgg, totalAgg, recentEarnings] = await Promise.all([
    prisma.deliveryEarning.aggregate({
      where: { deliveryPartnerId: partnerId, createdAt: { gte: startOfDay } },
      _sum: { amountPaise: true, bonusPaise: true },
    }),
    prisma.deliveryEarning.aggregate({
      where: { deliveryPartnerId: partnerId, createdAt: { gte: startOfWeek } },
      _sum: { amountPaise: true },
    }),
    prisma.deliveryEarning.aggregate({
      where: { deliveryPartnerId: partnerId },
      _sum: { amountPaise: true },
      _count: { id: true },
    }),
    prisma.deliveryEarning.findMany({
      where: { deliveryPartnerId: partnerId },
      take: 20,
      orderBy: { createdAt: 'desc' },
    }),
  ]);

  return {
    todayPayoutPaise: todayAgg._sum.amountPaise || 0,
    todayBonusPaise: todayAgg._sum.bonusPaise || 0,
    weeklyPayoutPaise: weeklyAgg._sum.amountPaise || 0,
    totalEarningsPaise: totalAgg._sum.amountPaise || 0,
    totalDeliveries: totalAgg._count.id || 0,
    earnings: recentEarnings,
  };
}

export async function getMyHistory(partnerId, params = {}) {
  const { page = 1, limit = 20 } = params;
  const skip = (Number(page) - 1) * Number(limit);

  const [assignments, total] = await Promise.all([
    prisma.deliveryAssignment.findMany({
      where: {
        deliveryPartnerId: partnerId,
        status: { in: ['DELIVERED', 'FAILED', 'REJECTED'] },
      },
      skip,
      take: Number(limit),
      orderBy: { completedAt: 'desc' },
      include: {
        order: {
          select: {
            id: true,
            orderNumber: true,
            totalPaise: true,
            paymentMethod: true,
            shippingAddressSnapshot: true,
          },
        },
      },
    }),
    prisma.deliveryAssignment.count({
      where: {
        deliveryPartnerId: partnerId,
        status: { in: ['DELIVERED', 'FAILED', 'REJECTED'] },
      },
    }),
  ]);

  return {
    history: assignments,
    total,
    page: Number(page),
    limit: Number(limit),
  };
}
