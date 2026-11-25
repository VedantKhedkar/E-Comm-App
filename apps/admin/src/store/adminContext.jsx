'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { INITIAL_PRODUCTS } from '../data/products';
import { INITIAL_CATEGORIES } from '../data/categories';
import { INITIAL_ORDERS } from '../data/orders';
import { INITIAL_CUSTOMERS } from '../data/customers';
import { INITIAL_DELIVERY_PARTNERS } from '../data/deliveryPartners';
import { INITIAL_COUPONS } from '../data/coupons';
import { INITIAL_BANNERS } from '../data/banners';
import { INITIAL_REVIEWS } from '../data/reviews';
import { INITIAL_SUPPORT_TICKETS } from '../data/supportTickets';
import { INITIAL_NOTIFICATIONS } from '../data/notifications';
import { INITIAL_HOMEPAGE_SECTIONS } from '../data/homepageSections';

// Phase 06B datasets
import { INITIAL_RETURNS } from '../data/returns';
import { INITIAL_CONTENT_PAGES } from '../data/contentPages';
import {
  INITIAL_GST_SLABS,
  INITIAL_DELIVERY_RULES,
  INITIAL_COD_SETTINGS,
  INITIAL_DELIVERY_ZONES,
} from '../data/taxShipping';
import { INITIAL_STORE_SETTINGS } from '../data/storeSettings';
import {
  INITIAL_STAFF,
  INITIAL_ROLES,
  MODULES_LIST,
  ACTIONS_LIST,
  DEFAULT_PERMISSIONS,
} from '../data/staff';
import { INITIAL_AUDIT_LOGS } from '../data/auditLogs';
import { INITIAL_HELP_ARTICLES, KEYBOARD_SHORTCUTS } from '../data/help';
import { authService } from '../lib/api/services/authService';
import { client } from '../lib/api/client';

const AdminContext = createContext(null);

export function AdminProvider({ children }) {
  const [isClient, setIsClient] = useState(false);

  // Authentication State (Connected to real API)
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [permissions, setPermissions] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);

  // Data Collections
  const [products, setProducts] = useState(INITIAL_PRODUCTS);
  const [categories, setCategories] = useState(INITIAL_CATEGORIES);
  const [orders, setOrders] = useState(INITIAL_ORDERS);
  const [customers, setCustomers] = useState(INITIAL_CUSTOMERS);
  const [deliveryPartners, setDeliveryPartners] = useState(INITIAL_DELIVERY_PARTNERS);
  const [coupons, setCoupons] = useState(INITIAL_COUPONS);
  const [banners, setBanners] = useState(INITIAL_BANNERS);
  const [reviews, setReviews] = useState(INITIAL_REVIEWS);
  const [supportTickets, setSupportTickets] = useState(INITIAL_SUPPORT_TICKETS);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [homepageSections, setHomepageSections] = useState(INITIAL_HOMEPAGE_SECTIONS);

  // Phase 06B Collections
  const [returns, setReturns] = useState(INITIAL_RETURNS);
  const [contentPages, setContentPages] = useState(INITIAL_CONTENT_PAGES);
  const [gstSlabs, setGstSlabs] = useState(INITIAL_GST_SLABS);
  const [deliveryRules, setDeliveryRules] = useState(INITIAL_DELIVERY_RULES);
  const [codSettings, setCodSettings] = useState(INITIAL_COD_SETTINGS);
  const [deliveryZones, setDeliveryZones] = useState(INITIAL_DELIVERY_ZONES);
  const [storeSettings, setStoreSettings] = useState(INITIAL_STORE_SETTINGS);
  const [staff, setStaff] = useState(INITIAL_STAFF);
  const [rolePermissions, setRolePermissions] = useState(DEFAULT_PERMISSIONS);
  const [auditLogs, setAuditLogs] = useState(INITIAL_AUDIT_LOGS);
  const [helpArticles] = useState(INITIAL_HELP_ARTICLES);
  const [keyboardShortcuts] = useState(KEYBOARD_SHORTCUTS);

  // Global search & notifications
  const [searchQuery, setSearchQuery] = useState('');
  const [unreadNotificationsCount, setUnreadNotificationsCount] = useState(3);

  // Toast feedback state
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ id: Date.now(), message, type });
    setTimeout(() => {
      setToast(null);
    }, 3500);
  };

  // Helper: append real audit log entry
  const logAuditAction = ({ action, module, entity, entityId, summary, before = null, after = null }) => {
    const newEntry = {
      id: `AUD-${Date.now().toString().slice(-4)}`,
      timestamp: new Date().toISOString(),
      staffName: currentUser.name,
      staffRole: currentUser.role,
      action,
      module,
      entity,
      entityId,
      summary,
      ipAddress: '103.21.124.8',
      userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : 'Node.js Admin Agent',
      before,
      after,
    };
    setAuditLogs((prev) => [newEntry, ...prev]);
    return newEntry;
  };

  useEffect(() => {
    setIsClient(true);
    let mounted = true;

    // Restore authentication session via stored token or refresh token & getMe
    async function restoreSession() {
      try {
        const token = client.getAccessToken();
        let profile = null;

        if (token) {
          try {
            profile = await authService.getMe();
          } catch (e) {
            // Token expired or invalid, will attempt refresh below
            profile = null;
          }
        }

        if (!profile) {
          const refreshData = await authService.refreshToken();
          if (refreshData) {
            profile = await authService.getMe();
          }
        }

        if (mounted && profile) {
          setCurrentUser(profile.user || profile);
          setPermissions(profile.permissions || []);
          setIsAuthenticated(true);
        } else if (mounted) {
          setIsAuthenticated(false);
        }
      } catch (err) {
        if (mounted) {
          setIsAuthenticated(false);
        }
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    }

    restoreSession();

    // Listen for auth expiration events dispatched by client.js
    const handleAuthExpired = () => {
      if (mounted) {
        setIsAuthenticated(false);
        setCurrentUser(null);
        setPermissions([]);
        showToast('Your session has expired. Please sign in again.', 'warning');
      }
    };
    if (typeof window !== 'undefined') {
      window.addEventListener('auth:expired', handleAuthExpired);
    }

    try {
      const savedProducts = localStorage.getItem('bharat_admin_products');
      if (savedProducts) setProducts(JSON.parse(savedProducts));

      const savedOrders = localStorage.getItem('bharat_admin_orders');
      if (savedOrders) setOrders(JSON.parse(savedOrders));

      const savedCoupons = localStorage.getItem('bharat_admin_coupons');
      if (savedCoupons) setCoupons(JSON.parse(savedCoupons));

      const savedBanners = localStorage.getItem('bharat_admin_banners');
      if (savedBanners) setBanners(JSON.parse(savedBanners));

      const savedReturns = localStorage.getItem('bharat_admin_returns');
      if (savedReturns) setReturns(JSON.parse(savedReturns));

      const savedSettings = localStorage.getItem('bharat_admin_settings');
      if (savedSettings) setStoreSettings(JSON.parse(savedSettings));
    } catch {
      // Ignore localStorage errors
    }

    return () => {
      mounted = false;
      if (typeof window !== 'undefined') {
        window.removeEventListener('auth:expired', handleAuthExpired);
      }
    };
  }, []);

  // Sync to localStorage
  useEffect(() => {
    if (!isClient) return;
    try {
      localStorage.setItem('bharat_admin_products', JSON.stringify(products));
    } catch {}
  }, [products, isClient]);

  useEffect(() => {
    if (!isClient) return;
    try {
      localStorage.setItem('bharat_admin_orders', JSON.stringify(orders));
    } catch {}
  }, [orders, isClient]);

  useEffect(() => {
    if (!isClient) return;
    try {
      localStorage.setItem('bharat_admin_returns', JSON.stringify(returns));
    } catch {}
  }, [returns, isClient]);

  // Auth actions connected to real backend
  const login = async (identifier, password) => {
    setIsLoading(true);
    try {
      const data = await authService.loginAdmin({ identifier, password, clientType: 'web' });
      const profile = await authService.getMe();
      const user = profile.user || data.user;
      const userPerms = profile.permissions || data.permissions || [];
      setCurrentUser(user);
      setPermissions(userPerms);
      setIsAuthenticated(true);
      showToast(`Signed in successfully as ${user.name || 'Store Owner'}`, 'success');
      return { success: true, user };
    } catch (err) {
      setIsAuthenticated(false);
      showToast(err.message || 'Authentication failed', 'error');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      await authService.logout();
    } catch (err) {
      console.warn('Logout request failed:', err);
    } finally {
      setIsAuthenticated(false);
      setCurrentUser(null);
      setPermissions([]);
      showToast('Signed out of BharatEcommerce Admin', 'info');
    }
  };

  const logoutAll = async () => {
    try {
      await authService.logoutAll();
    } catch (err) {
      console.warn('Logout-all request failed:', err);
    } finally {
      setIsAuthenticated(false);
      setCurrentUser(null);
      setPermissions([]);
      showToast('All administrative sessions terminated', 'info');
    }
  };

  const hasPermission = (perm) => {
    if (!isAuthenticated || !currentUser) return false;
    if (
      currentUser.role === 'STORE_OWNER' ||
      currentUser.role === 'owner' ||
      permissions.includes('*')
    ) {
      return true;
    }
    return permissions.includes(perm);
  };

  // Product CRUD
  const addProduct = (newProduct) => {
    const id = `PROD-${String(products.length + 1).padStart(3, '0')}`;
    const item = { ...newProduct, id, createdAt: new Date().toISOString() };
    setProducts((prev) => [item, ...prev]);
    showToast(`Product "${item.title}" created successfully!`);
    logAuditAction({
      action: 'CREATE',
      module: 'products',
      entity: 'ProductItem',
      entityId: id,
      summary: `Created product "${item.title}" (SKU: ${item.sku || 'N/A'}, Price: ₹${item.price})`,
      before: null,
      after: item,
    });
    return item;
  };

  const updateProduct = (id, updates) => {
    const existing = products.find((p) => p.id === id);
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...updates, updatedAt: new Date().toISOString() } : p))
    );
    showToast('Product updated successfully!');
    logAuditAction({
      action: 'UPDATE',
      module: 'products',
      entity: 'ProductItem',
      entityId: id,
      summary: `Updated product "${existing?.title || id}"`,
      before: existing,
      after: { ...existing, ...updates },
    });
  };

  const deleteProduct = (id) => {
    const existing = products.find((p) => p.id === id);
    setProducts((prev) => prev.filter((p) => p.id !== id));
    showToast('Product deleted from catalog', 'warning');
    logAuditAction({
      action: 'DELETE',
      module: 'products',
      entity: 'ProductItem',
      entityId: id,
      summary: `Deleted product "${existing?.title || id}" from catalog`,
      before: existing,
      after: null,
    });
  };

  const updateStock = (id, newStock) => {
    const existing = products.find((p) => p.id === id);
    const prevStock = existing?.stock ?? 0;
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id === id) {
          const status = newStock <= 0 ? 'Out of Stock' : newStock <= 10 ? 'Low Stock' : 'In Stock';
          return { ...p, stock: newStock, status };
        }
        return p;
      })
    );
    showToast('Stock level adjusted successfully!');
    logAuditAction({
      action: 'UPDATE',
      module: 'inventory',
      entity: 'ProductStock',
      entityId: existing?.sku || id,
      summary: `Stock adjusted for "${existing?.title || id}": from ${prevStock} to ${newStock} units`,
      before: { stock: prevStock },
      after: { stock: newStock },
    });
  };

  // Orders Actions
  const updateOrderStatus = (orderId, newStatus) => {
    const existing = orders.find((o) => o.id === orderId);
    setOrders((prev) =>
      prev.map((ord) => (ord.id === orderId ? { ...ord, status: newStatus } : ord))
    );
    showToast(`Order ${orderId} status changed to ${newStatus}`);
    logAuditAction({
      action: 'STATUS_CHANGE',
      module: 'orders',
      entity: 'CustomerOrder',
      entityId: orderId,
      summary: `Order ${orderId} status transitioned: ${existing?.status || 'Unknown'} -> ${newStatus}`,
      before: { status: existing?.status },
      after: { status: newStatus },
    });
  };

  const assignDeliveryPartner = (orderId, partnerId, partnerName, partnerPhone) => {
    setOrders((prev) =>
      prev.map((ord) =>
        ord.id === orderId
          ? {
              ...ord,
              status: 'Assigned',
              assignedPartner: { id: partnerId, name: partnerName, phone: partnerPhone },
            }
          : ord
      )
    );
    setDeliveryPartners((prev) =>
      prev.map((p) =>
        p.id === partnerId
          ? { ...p, activeOrdersCount: p.activeOrdersCount + 1, status: 'On Delivery' }
          : p
      )
    );
    showToast(`Assigned ${partnerName} to Order ${orderId}`);
    logAuditAction({
      action: 'STATUS_CHANGE',
      module: 'orders',
      entity: 'CustomerOrder',
      entityId: orderId,
      summary: `Assigned courier partner ${partnerName} to Order ${orderId}`,
      before: { assignedPartner: null },
      after: { assignedPartner: { id: partnerId, name: partnerName } },
    });
  };

  // Categories Actions
  const addCategory = (categoryData) => {
    const id = `cat-${Date.now()}`;
    const newCat = { ...categoryData, id, itemCount: 0 };
    setCategories((prev) => [...prev, newCat]);
    showToast(`Category "${newCat.name}" added`);
    logAuditAction({
      action: 'CREATE',
      module: 'categories',
      entity: 'Category',
      entityId: id,
      summary: `Created category "${newCat.name}"`,
      before: null,
      after: newCat,
    });
  };

  // Coupons Actions
  const addCoupon = (couponData) => {
    const id = `CPN-${String(coupons.length + 1).padStart(3, '0')}`;
    const newCoupon = { ...couponData, id, usedCount: 0, status: 'Active' };
    setCoupons((prev) => [newCoupon, ...prev]);
    showToast(`Coupon ${newCoupon.code} created!`);
    logAuditAction({
      action: 'CREATE',
      module: 'coupons',
      entity: 'CouponPromotion',
      entityId: id,
      summary: `Created coupon code ${newCoupon.code} (${newCoupon.discountType === 'percentage' ? newCoupon.discountValue + '%' : '₹' + newCoupon.discountValue} off)`,
      before: null,
      after: newCoupon,
    });
  };

  const toggleCouponStatus = (id) => {
    const existing = coupons.find((c) => c.id === id);
    const nextStatus = existing?.status === 'Active' ? 'Disabled' : 'Active';
    setCoupons((prev) =>
      prev.map((c) => (c.id === id ? { ...c, status: nextStatus } : c))
    );
    logAuditAction({
      action: 'STATUS_CHANGE',
      module: 'coupons',
      entity: 'CouponPromotion',
      entityId: id,
      summary: `Toggled coupon ${existing?.code || id} status to ${nextStatus}`,
      before: { status: existing?.status },
      after: { status: nextStatus },
    });
  };

  // Banners Actions
  const addBanner = (bannerData) => {
    const id = `BNR-${String(banners.length + 1).padStart(3, '0')}`;
    const newBanner = {
      ...bannerData,
      id,
      order: banners.length + 1,
      impressions: 0,
      clicks: 0,
      ctr: '0%',
      status: 'Active',
    };
    setBanners((prev) => [newBanner, ...prev]);
    showToast(`Banner "${newBanner.title}" published!`);
    logAuditAction({
      action: 'CREATE',
      module: 'banners',
      entity: 'StorefrontBanner',
      entityId: id,
      summary: `Published campaign banner "${newBanner.title}"`,
      before: null,
      after: newBanner,
    });
  };

  const toggleBannerStatus = (id) => {
    const existing = banners.find((b) => b.id === id);
    const nextStatus = existing?.status === 'Active' ? 'Inactive' : 'Active';
    setBanners((prev) =>
      prev.map((b) => (b.id === id ? { ...b, status: nextStatus } : b))
    );
    logAuditAction({
      action: 'STATUS_CHANGE',
      module: 'banners',
      entity: 'StorefrontBanner',
      entityId: id,
      summary: `Toggled banner "${existing?.title || id}" to ${nextStatus}`,
      before: { status: existing?.status },
      after: { status: nextStatus },
    });
  };

  // Reviews Moderation
  const updateReviewStatus = (id, newStatus, reason = null) => {
    const existing = reviews.find((r) => r.id === id);
    setReviews((prev) =>
      prev.map((r) =>
        r.id === id ? { ...r, status: newStatus, ...(reason ? { rejectReason: reason } : {}) } : r
      )
    );
    showToast(`Review ${id} marked as ${newStatus}`);
    logAuditAction({
      action: 'STATUS_CHANGE',
      module: 'reviews',
      entity: 'CustomerReview',
      entityId: id,
      summary: `Moderated review ${id}: marked as ${newStatus}${reason ? ' (Reason: ' + reason + ')' : ''}`,
      before: { status: existing?.status },
      after: { status: newStatus, rejectReason: reason },
    });
  };

  // Support Tickets
  const replyTicket = (ticketId, replyText) => {
    setSupportTickets((prev) =>
      prev.map((t) => {
        if (t.id === ticketId) {
          const newMsg = {
            id: `MSG-${Date.now()}`,
            sender: 'agent',
            senderName: currentUser.name,
            timestamp: new Date().toISOString(),
            text: replyText,
          };
          return {
            ...t,
            updatedAt: new Date().toISOString(),
            status: t.status === 'Open' ? 'In Progress' : t.status,
            messages: [...t.messages, newMsg],
          };
        }
        return t;
      })
    );
    showToast(`Reply sent to customer on ${ticketId}`);
  };

  const updateTicketStatus = (ticketId, newStatus) => {
    setSupportTickets((prev) =>
      prev.map((t) => (t.id === ticketId ? { ...t, status: newStatus } : t))
    );
    showToast(`Ticket ${ticketId} status changed to ${newStatus}`);
  };

  // Notifications Broadcast
  const sendBroadcastNotification = (notificationData) => {
    const id = `NOTIF-${Date.now()}`;
    const newNotif = {
      ...notificationData,
      id,
      status: 'Sent',
      sentAt: new Date().toISOString(),
      deliveredCount: 4820,
      openRate: '0%',
      clickRate: '0%',
    };
    setNotifications((prev) => [newNotif, ...prev]);
    showToast(`Campaign broadcast sent successfully!`);
  };

  // Homepage Sections
  const toggleHomepageSection = (id) => {
    setHomepageSections((prev) =>
      prev.map((s) => (s.id === id ? { ...s, enabled: !s.enabled } : s))
    );
    showToast('Homepage layout updated');
  };

  const reorderHomepageSection = (id, direction) => {
    setHomepageSections((prev) => {
      const idx = prev.findIndex((s) => s.id === id);
      if (idx === -1) return prev;
      const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (targetIdx < 0 || targetIdx >= prev.length) return prev;
      const copy = [...prev];
      const temp = copy[idx];
      copy[idx] = copy[targetIdx];
      copy[targetIdx] = temp;
      return copy.map((item, i) => ({ ...item, order: i + 1 }));
    });
    showToast('Section order re-arranged');
  };

  // ==========================================
  // PHASE 06B MUTATION ACTIONS
  // ==========================================

  // 1. Returns Actions
  const approveReturn = (returnId) => {
    const existing = returns.find((r) => r.id === returnId);
    setReturns((prev) =>
      prev.map((r) => {
        if (r.id === returnId) {
          return {
            ...r,
            status: 'Approved',
            history: [
              ...r.history,
              { stage: 'Approved', timestamp: new Date().toISOString(), note: `Approved by ${currentUser.name}` },
            ],
          };
        }
        return r;
      })
    );
    showToast(`Return ${returnId} approved successfully`);
    logAuditAction({
      action: 'STATUS_CHANGE',
      module: 'returns',
      entity: 'ReturnRequest',
      entityId: returnId,
      summary: `Approved return request for ${existing?.customerName || returnId}`,
      before: { status: existing?.status },
      after: { status: 'Approved' },
    });
  };

  const rejectReturn = (returnId, reason) => {
    const existing = returns.find((r) => r.id === returnId);
    setReturns((prev) =>
      prev.map((r) => {
        if (r.id === returnId) {
          return {
            ...r,
            status: 'Rejected',
            rejectReason: reason,
            history: [
              ...r.history,
              { stage: 'Rejected', timestamp: new Date().toISOString(), note: `Rejected: ${reason}` },
            ],
          };
        }
        return r;
      })
    );
    showToast(`Return ${returnId} rejected`, 'warning');
    logAuditAction({
      action: 'STATUS_CHANGE',
      module: 'returns',
      entity: 'ReturnRequest',
      entityId: returnId,
      summary: `Rejected return ${returnId}: ${reason}`,
      before: { status: existing?.status },
      after: { status: 'Rejected', rejectReason: reason },
    });
  };

  const scheduleReturnPickup = (returnId, partnerId, partnerName, scheduledDate) => {
    setReturns((prev) =>
      prev.map((r) => {
        if (r.id === returnId) {
          const partnerInfo = { id: partnerId, name: partnerName, scheduledDate };
          return {
            ...r,
            status: 'Pickup Scheduled',
            assignedPartner: partnerInfo,
            history: [
              ...r.history,
              { stage: 'Pickup Scheduled', timestamp: new Date().toISOString(), note: `Reverse pickup assigned to ${partnerName} for ${scheduledDate}` },
            ],
          };
        }
        return r;
      })
    );
    showToast(`Pickup scheduled with ${partnerName}`);
    logAuditAction({
      action: 'STATUS_CHANGE',
      module: 'returns',
      entity: 'ReturnRequest',
      entityId: returnId,
      summary: `Scheduled reverse pickup for ${returnId} with ${partnerName}`,
      before: { status: 'Approved' },
      after: { status: 'Pickup Scheduled', partner: partnerName, scheduledDate },
    });
  };

  const markReturnReceived = (returnId, qcNote = 'Item passed warehouse physical check') => {
    setReturns((prev) =>
      prev.map((r) => {
        if (r.id === returnId) {
          return {
            ...r,
            status: 'Received',
            history: [
              ...r.history,
              { stage: 'Received', timestamp: new Date().toISOString(), note: qcNote },
            ],
          };
        }
        return r;
      })
    );
    showToast(`Item for ${returnId} marked as Received & Inspected`);
    logAuditAction({
      action: 'STATUS_CHANGE',
      module: 'returns',
      entity: 'ReturnRequest',
      entityId: returnId,
      summary: `Return ${returnId} marked as Received at fulfillment hub`,
      before: { status: 'Pickup Scheduled' },
      after: { status: 'Received' },
    });
  };

  const issueReturnRefund = (returnId, refundMethod, amount, utrNumber = null) => {
    const utr = utrNumber || `UPI-REF-${Date.now().toString().slice(-8)}`;
    setReturns((prev) =>
      prev.map((r) => {
        if (r.id === returnId) {
          return {
            ...r,
            status: 'Refunded',
            refundMethod,
            refundAmount: Number(amount) || r.refundAmount,
            refundUtr: utr,
            history: [
              ...r.history,
              { stage: 'Refunded', timestamp: new Date().toISOString(), note: `Refund of ₹${amount} disbursed via ${refundMethod} (UTR: ${utr})` },
            ],
          };
        }
        return r;
      })
    );
    showToast(`Refund of ₹${amount} issued successfully (UTR: ${utr})`);
    logAuditAction({
      action: 'STATUS_CHANGE',
      module: 'returns',
      entity: 'ReturnRequest',
      entityId: returnId,
      summary: `Disbursed refund of ₹${amount} via ${refundMethod} for return ${returnId} (UTR: ${utr})`,
      before: { status: 'Received', refundUtr: null },
      after: { status: 'Refunded', refundAmount: amount, refundMethod, refundUtr: utr },
    });
  };

  // 2. Content Pages Actions
  const saveContentPage = (pageId, updates) => {
    const existing = contentPages.find((p) => p.id === pageId);
    setContentPages((prev) =>
      prev.map((p) =>
        p.id === pageId
          ? { ...p, ...updates, lastUpdated: new Date().toISOString(), updatedBy: currentUser.name }
          : p
      )
    );
    showToast(`Page "${existing?.title || pageId}" draft saved`);
    logAuditAction({
      action: 'UPDATE',
      module: 'contentPages',
      entity: 'ContentPage',
      entityId: pageId,
      summary: `Updated content draft for page "${existing?.title || pageId}"`,
      before: existing,
      after: { ...existing, ...updates },
    });
  };

  const publishContentPage = (pageId) => {
    const existing = contentPages.find((p) => p.id === pageId);
    setContentPages((prev) =>
      prev.map((p) =>
        p.id === pageId
          ? { ...p, status: 'Published', lastUpdated: new Date().toISOString(), updatedBy: currentUser.name }
          : p
      )
    );
    showToast(`Page "${existing?.title || pageId}" is now LIVE!`);
    logAuditAction({
      action: 'STATUS_CHANGE',
      module: 'contentPages',
      entity: 'ContentPage',
      entityId: pageId,
      summary: `Published page "${existing?.title || pageId}" to storefront`,
      before: { status: existing?.status },
      after: { status: 'Published' },
    });
  };

  // 3. Tax & Shipping Actions
  const updateGstSlab = (slabId, updates) => {
    const existing = gstSlabs.find((s) => s.id === slabId);
    setGstSlabs((prev) =>
      prev.map((s) => (s.id === slabId ? { ...s, ...updates } : s))
    );
    showToast(`GST slab "${existing?.label}" updated`);
    logAuditAction({
      action: 'UPDATE',
      module: 'taxShipping',
      entity: 'GstSlab',
      entityId: slabId,
      summary: `Updated GST slab ${existing?.rate}% (${existing?.label}) default HSN to ${updates.defaultHsn || existing?.defaultHsn}`,
      before: existing,
      after: { ...existing, ...updates },
    });
  };

  const updateDeliveryRules = (rules) => {
    const prevRules = { ...deliveryRules };
    setDeliveryRules(rules);
    showToast('Delivery fee & threshold rules updated');
    logAuditAction({
      action: 'UPDATE',
      module: 'taxShipping',
      entity: 'DeliveryRules',
      entityId: 'RULE-GLOBAL',
      summary: `Updated delivery rules: Flat fee ₹${rules.flatFee}, Free threshold ₹${rules.freeDeliveryThreshold}`,
      before: prevRules,
      after: rules,
    });
  };

  const updateCodSettings = (cod) => {
    const prevCod = { ...codSettings };
    setCodSettings(cod);
    showToast('Cash on Delivery (COD) settings saved');
    logAuditAction({
      action: 'UPDATE',
      module: 'taxShipping',
      entity: 'CodSettings',
      entityId: 'COD-GLOBAL',
      summary: `Updated COD rules: Enabled=${cod.enabled}, Max Order ₹${cod.maxOrderValue}, Fee ₹${cod.handlingFee}`,
      before: prevCod,
      after: cod,
    });
  };

  const addDeliveryZone = (zoneData) => {
    const id = `zone-${Date.now().toString().slice(-4)}`;
    const newZone = { ...zoneData, id, status: 'Active' };
    setDeliveryZones((prev) => [...prev, newZone]);
    showToast(`Delivery zone "${newZone.name}" created`);
    logAuditAction({
      action: 'CREATE',
      module: 'taxShipping',
      entity: 'DeliveryZone',
      entityId: id,
      summary: `Added delivery zone "${newZone.name}" (${newZone.deliveryTime}, Fee ₹${newZone.baseFee})`,
      before: null,
      after: newZone,
    });
  };

  const updateDeliveryZone = (zoneId, updates) => {
    const existing = deliveryZones.find((z) => z.id === zoneId);
    setDeliveryZones((prev) =>
      prev.map((z) => (z.id === zoneId ? { ...z, ...updates } : z))
    );
    showToast(`Zone "${existing?.name}" updated`);
    logAuditAction({
      action: 'UPDATE',
      module: 'taxShipping',
      entity: 'DeliveryZone',
      entityId: zoneId,
      summary: `Updated delivery zone "${existing?.name || zoneId}"`,
      before: existing,
      after: { ...existing, ...updates },
    });
  };

  const deleteDeliveryZone = (zoneId) => {
    const existing = deliveryZones.find((z) => z.id === zoneId);
    setDeliveryZones((prev) => prev.filter((z) => z.id !== zoneId));
    showToast(`Zone "${existing?.name}" deleted`, 'warning');
    logAuditAction({
      action: 'DELETE',
      module: 'taxShipping',
      entity: 'DeliveryZone',
      entityId: zoneId,
      summary: `Deleted delivery zone "${existing?.name || zoneId}"`,
      before: existing,
      after: null,
    });
  };

  // 4. Store Settings Actions
  const updateStoreSettings = (updates) => {
    const prevSettings = { ...storeSettings };
    setStoreSettings((prev) => ({ ...prev, ...updates }));
    showToast('Store configuration updated successfully');
    logAuditAction({
      action: 'UPDATE',
      module: 'settings',
      entity: 'StoreSettings',
      entityId: 'SET-GLOBAL',
      summary: 'Updated store configuration parameters & contact profiles',
      before: prevSettings,
      after: { ...prevSettings, ...updates },
    });
  };

  // 5. Staff & Roles Actions
  const addStaff = (staffData) => {
    const id = `STF-${String(staff.length + 1).padStart(2, '0')}`;
    const newStaff = {
      ...staffData,
      id,
      status: 'Active',
      lastLogin: 'Never',
      lastLoginIp: 'N/A',
      joinedDate: new Date().toISOString().split('T')[0],
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
    };
    setStaff((prev) => [...prev, newStaff]);
    showToast(`Staff member "${newStaff.name}" added`);
    logAuditAction({
      action: 'CREATE',
      module: 'staff',
      entity: 'StaffAccount',
      entityId: id,
      summary: `Added staff account "${newStaff.name}" (${newStaff.role}, ${newStaff.email})`,
      before: null,
      after: newStaff,
    });
  };

  const updateStaff = (staffId, updates) => {
    const existing = staff.find((s) => s.id === staffId);
    setStaff((prev) =>
      prev.map((s) => (s.id === staffId ? { ...s, ...updates } : s))
    );
    showToast(`Staff member "${existing?.name}" updated`);
    logAuditAction({
      action: 'UPDATE',
      module: 'staff',
      entity: 'StaffAccount',
      entityId: staffId,
      summary: `Updated staff profile "${existing?.name || staffId}"`,
      before: existing,
      after: { ...existing, ...updates },
    });
  };

  const toggleStaffStatus = (staffId) => {
    const existing = staff.find((s) => s.id === staffId);
    const nextStatus = existing?.status === 'Active' ? 'Inactive' : 'Active';
    setStaff((prev) =>
      prev.map((s) => (s.id === staffId ? { ...s, status: nextStatus } : s))
    );
    showToast(`Staff account ${existing?.name} marked as ${nextStatus}`);
    logAuditAction({
      action: 'STATUS_CHANGE',
      module: 'staff',
      entity: 'StaffAccount',
      entityId: staffId,
      summary: `Changed staff "${existing?.name || staffId}" status: ${existing?.status} -> ${nextStatus}`,
      before: { status: existing?.status },
      after: { status: nextStatus },
    });
  };

  const updateRolePermissions = (roleName, newPermissions) => {
    const prevPerms = rolePermissions[roleName];
    setRolePermissions((prev) => ({
      ...prev,
      [roleName]: newPermissions,
    }));
    showToast(`Permissions for role "${roleName}" saved`);
    logAuditAction({
      action: 'UPDATE',
      module: 'staff',
      entity: 'RolePermissions',
      entityId: `ROLE-${roleName.toUpperCase().replace(/\s+/g, '_')}`,
      summary: `Updated RBAC permission matrix for role "${roleName}"`,
      before: prevPerms,
      after: newPermissions,
    });
  };

  // Navigation badge counts
  const pendingReturnsCount = returns.filter((r) => r.status === 'Requested').length;
  const pendingOrdersCount = orders.filter((o) => o.status === 'Processing' || o.status === 'Pending').length;

  return (
    <AdminContext.Provider
      value={{
        isAuthenticated,
        isLoading,
        currentUser,
        user: currentUser,
        permissions,
        hasPermission,
        login,
        logout,
        logoutAll,

        // Core Catalog & Orders
        products,
        addProduct,
        updateProduct,
        deleteProduct,
        updateStock,
        categories,
        addCategory,
        orders,
        updateOrderStatus,
        assignDeliveryPartner,
        customers,
        deliveryPartners,
        coupons,
        addCoupon,
        toggleCouponStatus,
        banners,
        addBanner,
        toggleBannerStatus,
        reviews,
        updateReviewStatus,
        supportTickets,
        replyTicket,
        updateTicketStatus,
        notifications,
        sendBroadcastNotification,
        homepageSections,
        toggleHomepageSection,
        reorderHomepageSection,

        // Phase 06B Modules
        returns,
        approveReturn,
        rejectReturn,
        scheduleReturnPickup,
        markReturnReceived,
        issueReturnRefund,

        contentPages,
        saveContentPage,
        publishContentPage,

        gstSlabs,
        updateGstSlab,
        deliveryRules,
        updateDeliveryRules,
        codSettings,
        updateCodSettings,
        deliveryZones,
        addDeliveryZone,
        updateDeliveryZone,
        deleteDeliveryZone,

        storeSettings,
        updateStoreSettings,

        staff,
        addStaff,
        updateStaff,
        toggleStaffStatus,
        rolePermissions,
        updateRolePermissions,
        rolesList: INITIAL_ROLES,
        modulesList: MODULES_LIST,
        actionsList: ACTIONS_LIST,

        auditLogs,
        logAuditAction,

        helpArticles,
        keyboardShortcuts,

        // Telemetry & Badges
        pendingReturnsCount,
        pendingOrdersCount,
        searchQuery,
        setSearchQuery,
        unreadNotificationsCount,
        setUnreadNotificationsCount,
        toast,
        showToast,
      }}
    >
      {children}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-3 px-4 py-3 bg-slate-900 text-white rounded-lg shadow-xl border border-slate-700 animate-slide-up text-sm font-medium">
          <span
            className={`w-2.5 h-2.5 rounded-full ${
              toast.type === 'warning'
                ? 'bg-amber-400'
                : toast.type === 'error'
                ? 'bg-red-500'
                : 'bg-emerald-400'
            }`}
          />
          <span>{toast.message}</span>
        </div>
      )}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const context = useContext(AdminContext);
  if (!context) {
    throw new Error('useAdmin must be used within an AdminProvider');
  }
  return context;
}

export const useAuth = useAdmin;
