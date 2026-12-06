import { create } from 'zustand';
import { orderService } from '../lib/api/services/orderService.js';

export function getStatusMeta(status) {
  switch (status) {
    case 'PLACED':
      return { label: 'Order Placed', color: '#2563EB', bg: '#EFF6FF' };
    case 'CONFIRMED':
      return { label: 'Order Confirmed', color: '#1E40AF', bg: '#DBEAFE' };
    case 'PACKED':
      return { label: 'Packed & Ready', color: '#D97706', bg: '#FEF3C7' };
    case 'DISPATCHED':
      return { label: 'Dispatched', color: '#059669', bg: '#D1FAE5' };
    case 'OUT_FOR_DELIVERY':
      return { label: 'Out for Delivery', color: '#0D9488', bg: '#CCFBF1' };
    case 'DELIVERED':
      return { label: 'Delivered', color: '#16A34A', bg: '#DCFCE7' };
    case 'CANCELLED':
      return { label: 'Cancelled', color: '#EF4444', bg: '#FEE2E2' };
    case 'DELIVERY_FAILED':
      return { label: 'Delivery Failed', color: '#DC2626', bg: '#FEE2E2' };
    default:
      return { label: status || 'Processing', color: '#6B7280', bg: '#F3F4F6' };
  }
}

export function formatOrder(order) {
  if (!order) return null;

  const meta = getStatusMeta(order.status);
  const now = new Date(order.createdAt || Date.now());
  const formattedDate = now.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const timelineSteps = [
    { key: 'PLACED', title: 'Order Placed', desc: 'Order logged with central warehouse.' },
    { key: 'CONFIRMED', title: 'Order Confirmed', desc: 'Order accepted and confirmed.' },
    { key: 'PACKED', title: 'Packed at Hub', desc: 'Sealed & protective inspection done.' },
    { key: 'DISPATCHED', title: 'Dispatched', desc: 'In transit with logistics courier.' },
    { key: 'OUT_FOR_DELIVERY', title: 'Out for Delivery', desc: 'Assigned to local delivery partner.' },
    { key: 'DELIVERED', title: 'Delivered', desc: 'Handed over at doorstep.' },
  ];

  const statusOrder = ['PLACED', 'CONFIRMED', 'PACKED', 'DISPATCHED', 'OUT_FOR_DELIVERY', 'DELIVERED'];
  const currentIndex = statusOrder.indexOf(order.status);

  const timeline = order.status === 'CANCELLED'
    ? [
        {
          title: 'Order Placed',
          date: formattedDate,
          description: 'Order logged with central warehouse.',
          completed: true,
        },
        {
          title: 'Order Cancelled',
          date: order.cancelledAt ? new Date(order.cancelledAt).toLocaleString('en-IN') : 'Recently',
          description: order.cancellationReason || 'Cancelled by customer.',
          completed: true,
          current: true,
          isError: true,
        },
      ]
    : timelineSteps.map((step, idx) => {
        const historyEntry = (order.statusHistory || []).find((h) => h.status === step.key);
        return {
          title: step.title,
          date: historyEntry ? new Date(historyEntry.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : (idx <= currentIndex ? 'Completed' : 'Upcoming'),
          description: historyEntry?.comment || step.desc,
          completed: currentIndex >= idx,
          current: currentIndex === idx,
        };
      });

  return {
    ...order,
    orderDate: formattedDate,
    statusLabel: meta.label,
    statusColor: meta.color,
    statusBg: meta.bg,
    shippingAddress: order.shippingAddressSnapshot,
    items: (order.items || []).map((it) => ({
      id: it.id,
      name: it.titleSnapshot,
      sku: it.skuSnapshot,
      image: it.imageSnapshot,
      quantity: it.quantity,
      price: (it.unitPricePaise / 100).toFixed(2),
      pricePaise: it.unitPricePaise,
      mrp: (it.unitMrpPaise / 100).toFixed(2),
      mrpPaise: it.unitMrpPaise,
      total: (it.totalPaise / 100).toFixed(2),
      totalPaise: it.totalPaise,
    })),
    pricing: {
      subtotal: (order.subtotalPaise / 100).toFixed(2),
      subtotalPaise: order.subtotalPaise,
      discount: (order.discountPaise / 100).toFixed(2),
      couponDiscount: (order.couponDiscountPaise / 100).toFixed(2),
      couponDiscountPaise: order.couponDiscountPaise,
      couponCode: order.couponCode,
      deliveryFee: (order.deliveryFeePaise / 100).toFixed(2),
      deliveryFeePaise: order.deliveryFeePaise,
      codFee: (order.codFeePaise / 100).toFixed(2),
      codFeePaise: order.codFeePaise,
      tax: (order.gstPaise / 100).toFixed(2),
      gstPaise: order.gstPaise,
      total: (order.totalPaise / 100).toFixed(2),
      totalPaise: order.totalPaise,
    },
    deliveryExecutive: order.deliveryPartner
      ? {
          name: order.deliveryPartner.name,
          phone: order.deliveryPartner.phone,
          rating: order.deliveryPartner.rating || 4.8,
          vehicle: order.deliveryPartner.vehicleNumber || order.deliveryPartner.vehicleType || 'EV Bike',
          avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
        }
      : null,
    courierPartner: order.deliveryPartner?.name || 'Bharat Dedicated Logistics',
    awbNumber: order.trackingNumber || `BLX-${(order.orderNumber || '').replace(/[^0-9]/g, '') || '982410'}`,
    timeline,
  };
}

export const useOrderStore = create((set, get) => ({
  orders: [],
  currentOrder: null,
  currentQuote: null,
  activeIdempotencyKey: null,
  isLoading: false,
  error: null,

  getOrderById: (id) => {
    return get().orders.find((o) => o.id === id || o.orderNumber === id);
  },

  fetchOrders: async (params = {}) => {
    set({ isLoading: true, error: null });
    try {
      const rawOrders = await orderService.listOrders(params);
      const formatted = (rawOrders || []).map(formatOrder);
      set({ orders: formatted, isLoading: false });
      return formatted;
    } catch (err) {
      set({ error: err.message || 'Failed to load orders', isLoading: false });
      throw err;
    }
  },

  fetchOrderById: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const raw = await orderService.getOrderById(id);
      const formatted = formatOrder(raw);
      set({ currentOrder: formatted, isLoading: false });
      return formatted;
    } catch (err) {
      set({ error: err.message || 'Failed to load order details', isLoading: false });
      throw err;
    }
  },

  getQuote: async ({ addressId, isExpress = false }) => {
    set({ isLoading: true, error: null });
    try {
      const quote = await orderService.getQuote({ addressId, isExpress });
      set({ currentQuote: quote, isLoading: false });
      return quote;
    } catch (err) {
      set({ error: err.message || 'Failed to fetch checkout quote', isLoading: false });
      throw err;
    }
  },

  /**
   * Generates or reuses idempotency key for safe retries under network drops.
   */
  getOrCreateIdempotencyKey: () => {
    let key = get().activeIdempotencyKey;
    if (!key) {
      key = `idem_${Date.now()}_${Math.random().toString(36).substring(2, 10)}`;
      set({ activeIdempotencyKey: key });
    }
    return key;
  },

  clearIdempotencyKey: () => {
    set({ activeIdempotencyKey: null });
  },

  placeOrder: async ({ addressId, paymentMethod = 'COD', customerNotes }) => {
    set({ isLoading: true, error: null });
    const key = get().getOrCreateIdempotencyKey();

    try {
      const created = await orderService.createOrder(
        { addressId, paymentMethod, customerNotes },
        key
      );
      const formatted = formatOrder(created);

      // On successful placement, clear the idempotency key and prepend order
      set((state) => ({
        activeIdempotencyKey: null,
        currentOrder: formatted,
        orders: [formatted, ...state.orders.filter((o) => o.id !== formatted.id)],
        isLoading: false,
      }));

      return formatted;
    } catch (err) {
      // Keep activeIdempotencyKey only on network/5xx errors so safe retry works; clear on 4xx validation errors
      const shouldKeepKey = Boolean(err?.isNetworkError || (err?.status >= 500));
      set({
        ...(shouldKeepKey ? {} : { activeIdempotencyKey: null }),
        error: err.message || 'Failed to place order',
        isLoading: false,
      });
      throw err;
    }
  },

  cancelOrder: async (orderId, reason) => {
    set({ isLoading: true, error: null });
    try {
      const updated = await orderService.cancelOrder(orderId, reason);
      const formatted = formatOrder(updated);

      set((state) => ({
        currentOrder: formatted,
        orders: state.orders.map((o) => (o.id === orderId ? formatted : o)),
        isLoading: false,
      }));

      return formatted;
    } catch (err) {
      set({ error: err.message || 'Failed to cancel order', isLoading: false });
      throw err;
    }
  },

  getInvoice: async (orderId) => {
    try {
      return await orderService.getInvoice(orderId);
    } catch (err) {
      throw err;
    }
  },

  clearOrders: () => {
    set({
      orders: [],
      currentOrder: null,
      checkoutQuote: null,
      activeIdempotencyKey: null,
      isLoading: false,
      error: null,
    });
  },
}));
