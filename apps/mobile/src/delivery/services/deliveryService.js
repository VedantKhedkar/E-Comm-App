import { apiClient } from '../../lib/api/client.js';

export function mapServerAssignmentToDeliveryOrder(assignment) {
  if (!assignment) return null;
  const order = assignment.order || {};
  const addr = order.shippingAddressSnapshot || {};
  const isCod = order.paymentMethod === 'COD';
  const totalRupees = (order.totalPaise || 0) / 100;

  let mappedStatus = 'assigned';
  let currentStepIndex = 0;
  if (assignment.status === 'ACCEPTED') {
    mappedStatus = 'accepted';
    currentStepIndex = 0;
  } else if (assignment.status === 'IN_TRANSIT') {
    mappedStatus = 'in_transit';
    currentStepIndex = 1;
  } else if (assignment.status === 'OUT_FOR_DELIVERY') {
    mappedStatus = 'in_transit';
    currentStepIndex = 2;
  } else if (assignment.status === 'DELIVERED') {
    mappedStatus = 'delivered';
    currentStepIndex = 4;
  } else if (assignment.status === 'FAILED') {
    mappedStatus = 'failed';
    currentStepIndex = 3;
  }

  return {
    id: assignment.id,
    orderId: order.id || assignment.orderId,
    orderNumber: order.orderNumber ? `#${order.orderNumber}` : `#ORD-${assignment.id.slice(0, 8)}`,
    status: mappedStatus,
    serverStatus: assignment.status,
    currentStepIndex,
    isPriority: Boolean(assignment.isPriority),
    customerName: order.customer?.name || addr.name || 'Customer',
    customerPhone: order.customer?.phone || addr.phone || '+91 98201 88921',
    deliveryAddress: {
      addressLine1: addr.line1 || addr.addressLine1 || '',
      addressLine2: addr.line2 || addr.addressLine2 || '',
      city: addr.city || 'Mumbai',
      state: addr.state || 'Maharashtra',
      pincode: addr.pincode || '400001',
      landmark: addr.landmark || '',
      coordinates: { latitude: 19.0553, longitude: 72.8315 },
    },
    pickupHub: {
      name: 'Bharat Central Warehouse - BKC (MH-01)',
      address: 'Godown #4, G-Block, Bandra Kurla Complex, Mumbai 400051',
      contactPerson: 'Sanjay Deshmukh (Fleet Dispatcher)',
      phone: '+91 98200 44112',
    },
    distanceKm: 2.4,
    estimatedMinutes: 15,
    paymentMethod: isCod ? 'Cash on Delivery (COD)' : 'Paid Online',
    isCod,
    codAmount: totalRupees,
    isPaidOnline: !isCod,
    deliveryOtp: order.deliveryOtp || '4829',
    packageCount: order.items?.length || 1,
    weightKg: 1.0,
    items: (order.items || []).map((item, idx) => ({
      id: item.id || `item_${idx}`,
      title: item.titleSnapshot || item.productName || 'Product Item',
      variant: item.skuSnapshot || 'Standard',
      quantity: item.quantity || 1,
      mrp: (item.unitMrpPaise || item.unitPricePaise || 0) / 100,
      price: (item.unitPricePaise || 0) / 100,
      sku: item.skuSnapshot || 'BHR-SKU',
    })),
    specialInstructions: order.customerNotes || 'Please call on arrival.',
    assignedTime: new Date(assignment.assignedAt || assignment.createdAt).toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }),
    pickedUpTime: assignment.pickedUpAt
      ? new Date(assignment.pickedUpAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })
      : null,
  };
}

export const deliveryService = {
  getDashboard: () => apiClient('/delivery/dashboard', { requiresAuth: true }),

  toggleDuty: () => apiClient('/delivery/duty-toggle', { method: 'POST', requiresAuth: true }),

  fetchAssignedOrders: async (params) => {
    const qs = params ? new URLSearchParams(params).toString() : '';
    const res = await apiClient(`/delivery/orders${qs ? `?${qs}` : ''}`, { requiresAuth: true });
    const rawList = res.data || res || [];
    return Array.isArray(rawList) ? rawList.map(mapServerAssignmentToDeliveryOrder) : [];
  },

  getOrderDetails: async (assignmentId) => {
    const res = await apiClient(`/delivery/orders/${assignmentId}`, { requiresAuth: true });
    return mapServerAssignmentToDeliveryOrder(res.data || res);
  },

  acceptOrder: (assignmentId) =>
    apiClient(`/delivery/orders/${assignmentId}/accept`, { method: 'POST', requiresAuth: true }),

  rejectOrder: (assignmentId, reason) =>
    apiClient(`/delivery/orders/${assignmentId}/reject`, { method: 'POST', body: { reason }, requiresAuth: true }),

  startDelivery: (assignmentId) =>
    apiClient(`/delivery/orders/${assignmentId}/out-for-delivery`, { method: 'POST', requiresAuth: true }),

  pickupOrder: (assignmentId) =>
    apiClient(`/delivery/orders/${assignmentId}/pickup`, { method: 'POST', requiresAuth: true }),

  updateStep: async (assignmentId, stepIndex) => {
    if (stepIndex === 1) {
      return deliveryService.pickupOrder(assignmentId);
    }
    if (stepIndex >= 2) {
      return deliveryService.startDelivery(assignmentId);
    }
    return { success: true, stepIndex };
  },

  completeDeliveryWithOtp: (assignmentId, otp, proofOfDeliveryUrl) =>
    apiClient(`/delivery/orders/${assignmentId}/complete`, {
      method: 'POST',
      body: { otp: String(otp).trim(), proofOfDeliveryUrl },
      requiresAuth: true,
    }),

  markDeliveryFailed: (assignmentId, reason, notes, rescheduleDate) =>
    apiClient(`/delivery/orders/${assignmentId}/fail`, {
      method: 'POST',
      body: { reason, notes, rescheduleDate },
      requiresAuth: true,
    }),

  getEarnings: () => apiClient('/delivery/earnings', { requiresAuth: true }),

  getHistory: async (params) => {
    const qs = params ? new URLSearchParams(params).toString() : '';
    const res = await apiClient(`/delivery/history${qs ? `?${qs}` : ''}`, { requiresAuth: true });
    const data = res.data || res || {};
    return {
      history: (data.history || []).map(mapServerAssignmentToDeliveryOrder),
      total: data.total || 0,
    };
  },

  getProfile: () => apiClient('/delivery/profile', { requiresAuth: true }),
};
