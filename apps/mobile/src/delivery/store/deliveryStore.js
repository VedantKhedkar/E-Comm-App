import { create } from 'zustand';
import { deliveryService } from '../services/deliveryService';

export const useDeliveryStore = create((set, get) => ({
  isOnline: true,
  orders: [],
  activeOrderId: null,
  loading: false,
  error: null,
  earnings: {
    todayPayout: 0,
    todayBonus: 0,
    weeklyPayout: 0,
    cashInHand: 0,
    cashLimit: 50000,
    targetDeliveries: 12,
  },

  refreshDashboard: async () => {
    try {
      set({ loading: true, error: null });
      const [dashRes, ordersList] = await Promise.all([
        deliveryService.getDashboard().catch(() => null),
        deliveryService.fetchAssignedOrders().catch(() => []),
      ]);

      const dashData = dashRes?.data || dashRes || {};
      const active =
        ordersList.find((o) => o.status === 'in_transit' || o.status === 'accepted')?.id ||
        ordersList[0]?.id ||
        null;

      set({
        isOnline: dashData.isOnline !== undefined ? dashData.isOnline : get().isOnline,
        orders: ordersList,
        activeOrderId: active,
        earnings: {
          todayPayout: Math.round((dashData.todayEarningsPaise || 0) / 100),
          todayBonus: 350,
          weeklyPayout: Math.round((dashData.weeklyEarningsPaise || 0) / 100),
          cashInHand: Math.round((dashData.cashInHandPaise || 0) / 100),
          cashLimit: 50000,
          targetDeliveries: 12,
        },
        loading: false,
      });
    } catch (err) {
      set({ error: err.message || 'Failed to refresh dashboard', loading: false });
    }
  },

  toggleDuty: async () => {
    try {
      const res = await deliveryService.toggleDuty();
      const newStatus = res?.data?.isOnline ?? res?.isOnline ?? !get().isOnline;
      set({ isOnline: newStatus });
    } catch {
      set((state) => ({ isOnline: !state.isOnline }));
    }
  },

  acceptOrder: async (orderId) => {
    try {
      await deliveryService.acceptOrder(orderId);
    } catch (err) {
      console.warn('Accept order API error:', err.message);
    }
    set((state) => {
      const updatedOrders = state.orders.map((o) =>
        o.id === orderId ? { ...o, status: 'accepted', currentStepIndex: 0 } : o
      );
      return {
        orders: updatedOrders,
        activeOrderId: state.activeOrderId || orderId,
      };
    });
  },

  rejectOrder: async (orderId, reason) => {
    try {
      await deliveryService.rejectOrder(orderId, reason);
    } catch (err) {
      console.warn('Reject order API error:', err.message);
    }
    set((state) => {
      const updatedOrders = state.orders.map((o) =>
        o.id === orderId ? { ...o, status: 'rejected', rejectionReason: reason } : o
      );
      const nextActive =
        state.activeOrderId === orderId
          ? updatedOrders.find((o) => o.status === 'in_transit' || o.status === 'accepted')?.id || null
          : state.activeOrderId;

      return {
        orders: updatedOrders,
        activeOrderId: nextActive,
      };
    });
  },

  startDelivery: async (orderId) => {
    try {
      await deliveryService.startDelivery(orderId);
    } catch (err) {
      console.warn('Start delivery API error:', err.message);
    }
    set((state) => {
      const updatedOrders = state.orders.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: 'in_transit',
              currentStepIndex: 2, // Out for Delivery
              isPriority: true,
            }
          : { ...o, isPriority: o.id === orderId }
      );
      return {
        orders: updatedOrders,
        activeOrderId: orderId,
      };
    });
  },

  updateDeliveryStep: async (orderId, stepIndex) => {
    try {
      await deliveryService.updateStep(orderId, stepIndex);
    } catch (err) {
      console.warn('Update delivery step API error:', err.message);
    }
    set((state) => {
      const updatedOrders = state.orders.map((o) =>
        o.id === orderId
          ? {
              ...o,
              currentStepIndex: stepIndex,
              status: stepIndex >= 1 ? 'in_transit' : o.status,
            }
          : o
      );
      return { orders: updatedOrders };
    });
  },

  verifyAndCompleteDelivery: async (orderId, enteredOtp, codCollectedAmount) => {
    const order = get().orders.find((o) => o.id === orderId);
    if (!order) {
      throw new Error('Order not found');
    }

    // Call real server API endpoint
    await deliveryService.completeDeliveryWithOtp(orderId, enteredOtp);

    const nowStr = new Date().toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });

    const isCod = order.isCod;
    const collectedAmount = isCod ? (codCollectedAmount || order.codAmount || 0) : 0;
    const deliveryFeeEarned = 65; // ₹65 base + bonus

    set((state) => {
      const updatedOrders = state.orders.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: 'delivered',
              currentStepIndex: 4,
              deliveredAt: `${nowStr}, Today`,
              codCollected: collectedAmount,
              isPriority: false,
            }
          : o
      );

      const nextActive =
        updatedOrders.find((o) => o.status === 'in_transit' || o.status === 'accepted' || o.status === 'assigned')?.id || null;

      return {
        orders: updatedOrders,
        activeOrderId: nextActive,
        earnings: {
          ...state.earnings,
          todayPayout: state.earnings.todayPayout + deliveryFeeEarned,
          cashInHand: state.earnings.cashInHand + collectedAmount,
        },
      };
    });

    return true;
  },

  reportDeliveryFailure: async (orderId, reason, notes, rescheduleDate) => {
    const order = get().orders.find((o) => o.id === orderId);
    if (!order) {
      throw new Error('Order not found');
    }

    try {
      await deliveryService.markDeliveryFailed(orderId, reason, notes, rescheduleDate);
    } catch (err) {
      console.warn('Mark delivery failed API error:', err.message);
    }

    const nowStr = new Date().toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });

    set((state) => {
      const updatedOrders = state.orders.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: 'failed',
              failureReason: reason || 'Customer Unavailable',
              failureNotes: notes || '',
              rescheduledDate: rescheduleDate || 'Tomorrow (11:00 AM - 02:00 PM)',
              attemptedAt: `${nowStr}, Today`,
              isPriority: false,
            }
          : o
      );

      const nextActive =
        updatedOrders.find((o) => o.status === 'in_transit' || o.status === 'accepted' || o.status === 'assigned')?.id || null;

      return {
        orders: updatedOrders,
        activeOrderId: nextActive,
      };
    });

    return true;
  },

  getActiveOrder: () => {
    const state = get();
    return (
      state.orders.find((o) => o.id === state.activeOrderId) ||
      state.orders.find((o) => o.status === 'in_transit') ||
      state.orders.find((o) => o.status === 'accepted') ||
      state.orders.find((o) => o.status === 'assigned') ||
      null
    );
  },

  getOrderById: (orderId) => {
    return get().orders.find((o) => o.id === orderId) || null;
  },

  getCompletedCount: () => {
    return get().orders.filter((o) => o.status === 'delivered').length;
  },
}));
