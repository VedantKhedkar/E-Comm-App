import client from '../client.js';

export const auditService = {
  getLogs: (params) => client.get('/admin/audit-logs', { params }),
  exportCsvUrl: () => `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1'}/admin/audit-logs/export/csv`,
};

export const notificationAdminService = {
  broadcast: (data) => client.post('/admin/notifications/broadcast', data),
  getHistory: () => client.get('/admin/notifications/history'),
};

export const storeAdminService = {
  getSettings: () => client.get('/admin/settings'),
  updateSettings: (settings) => client.patch('/admin/settings', { settings }),
  getTaxShipping: () => client.get('/admin/tax-shipping'),
  updateTaxSlab: (id, data) => client.patch(`/admin/tax-shipping/slabs/${id}`, data),
  createDeliveryZone: (data) => client.post('/admin/tax-shipping/zones', data),
  updateDeliveryZone: (id, data) => client.patch(`/admin/tax-shipping/zones/${id}`, data),
  deleteDeliveryZone: (id) => client.delete(`/admin/tax-shipping/zones/${id}`),
  getReasons: () => client.get('/admin/reasons'),
  createReason: (data) => client.post('/admin/reasons', data),
  updateReason: (id, data) => client.patch(`/admin/reasons/${id}`, data),
};

export const contentAdminService = {
  getPages: () => client.get('/admin/pages'),
  createPage: (data) => client.post('/admin/pages', data),
  updatePage: (id, data) => client.put(`/admin/pages/${id}`, data),
  deletePage: (id) => client.delete(`/admin/pages/${id}`),
};

export const staffAdminService = {
  getStaff: () => client.get('/admin/staff'),
  createStaff: (data) => client.post('/admin/staff', data),
  updateStaff: (id, data) => client.patch(`/admin/staff/${id}`, data),
  resetPassword: (id, password) => client.post(`/admin/staff/${id}/reset-password`, { password }),
  getRoles: () => client.get('/admin/roles'),
  updateRole: (id, data) => client.patch(`/admin/roles/${id}`, data),
};

export const returnsAdminService = {
  getReturns: (params) => client.get('/admin/returns', { params }),
  updateStatus: (id, data) => client.patch(`/admin/returns/${id}/status`, data),
  getPayments: (params) => client.get('/admin/payments', { params }),
};

export const reviewAdminService = {
  getReviews: (params) => client.get('/admin/reviews', { params }),
  moderate: (id, data) => client.patch(`/admin/reviews/${id}`, data),
};

export const supportAdminService = {
  getTickets: (params) => client.get('/admin/support/tickets', { params }),
  getTicket: (id) => client.get(`/admin/support/tickets/${id}`),
  updateTicket: (id, data) => client.patch(`/admin/support/tickets/${id}`, data),
  addMessage: (id, message, attachments) => client.post(`/admin/support/tickets/${id}/messages`, { message, attachments }),
  getCannedReplies: () => client.get('/admin/support/canned-replies'),
  createCannedReply: (data) => client.post('/admin/support/canned-replies', data),
  deleteCannedReply: (id) => client.delete(`/admin/support/canned-replies/${id}`),
};

export const deliveryAdminService = {
  getPartners: (params) => client.get('/admin/delivery-partners', { params }),
  getPartner: (id) => client.get(`/admin/delivery-partners/${id}`),
  createPartner: (data) => client.post('/admin/delivery-partners', data),
  updatePartner: (id, data) => client.patch(`/admin/delivery-partners/${id}`, data),
  recordRemittance: (id, data) => client.post(`/admin/delivery-partners/${id}/remittance`, data),
  getRemittances: (id) => client.get(`/admin/delivery-partners/${id}/remittances`),
  getCodMatrix: () => client.get('/admin/delivery/cod-matrix'),
  assignPartner: (orderId, deliveryPartnerId) => client.post(`/admin/orders/${orderId}/assign-partner`, { deliveryPartnerId }),
};
