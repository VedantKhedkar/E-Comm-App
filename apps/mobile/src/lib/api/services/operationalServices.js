import { apiClient } from '../client.js';

export const returnsService = {
  createReturn: (data) => apiClient('/returns', { method: 'POST', body: data, requiresAuth: true }),
  listReturns: () => apiClient('/returns', { requiresAuth: true }),
  getReturn: (id) => apiClient(`/returns/${id}`, { requiresAuth: true }),
};

export const reviewService = {
  createReview: (data) => apiClient('/reviews', { method: 'POST', body: data, requiresAuth: true }),
  getProductReviews: (productId, params) => {
    const qs = params ? new URLSearchParams(params).toString() : '';
    return apiClient(`/products/${productId}/reviews${qs ? `?${qs}` : ''}`);
  },
  voteHelpful: (id) => apiClient(`/reviews/${id}/vote`, { method: 'POST', requiresAuth: true }),
};

export const supportService = {
  createTicket: (data) => apiClient('/support/tickets', { method: 'POST', body: data, requiresAuth: true }),
  listTickets: () => apiClient('/support/tickets', { requiresAuth: true }),
  getTicket: (id) => apiClient(`/support/tickets/${id}`, { requiresAuth: true }),
  sendMessage: (id, message, attachments = []) =>
    apiClient(`/support/tickets/${id}/messages`, { method: 'POST', body: { message, attachments }, requiresAuth: true }),
};

export const notificationService = {
  listNotifications: (params) => {
    const qs = params ? new URLSearchParams(params).toString() : '';
    return apiClient(`/notifications${qs ? `?${qs}` : ''}`, { requiresAuth: true });
  },
  getUnreadCount: () => apiClient('/notifications/unread-count', { requiresAuth: true }),
  markAsRead: (id) => apiClient(`/notifications/${id}/read`, { method: 'PATCH', requiresAuth: true }),
  markAllAsRead: () => apiClient('/notifications/read-all', { method: 'PATCH', requiresAuth: true }),
};

export const contentService = {
  getPage: (slug) => apiClient(`/pages/${slug}`),
};
