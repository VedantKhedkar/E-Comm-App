import { Router } from 'express';
import { authenticate, requireRole } from '../auth/auth.middleware.js';
import { asyncHandler } from '../../lib/asyncHandler.js';
import { successResponse, errorResponse } from '../../lib/response.js';
import {
  getPartnerForUser,
  listDeliveryPartners,
  getDeliveryPartnerById,
  createDeliveryPartner,
  updateDeliveryPartner,
  recordCodRemittance,
  listPartnerRemittances,
  getCodCashMatrix,
  assignOrderPartner,
  getPartnerDashboard,
  toggleDutyStatus,
  getMyAssignedOrders,
  getAssignmentDetails,
  acceptAssignment,
  rejectAssignment,
  pickupOrder,
  outForDelivery,
  completeDelivery,
  failDelivery,
  getMyEarnings,
  getMyHistory,
} from './delivery.service.js';

// ==========================================
// ADMIN DELIVERY ROUTER
// ==========================================
export const deliveryAdminRouter = Router();

deliveryAdminRouter.use(
  authenticate,
  requireRole('ADMIN', 'STORE_OWNER', 'STORE_MANAGER')
);

// Delivery Partners List & Create
deliveryAdminRouter.get(
  '/delivery-partners',
  asyncHandler(async (req, res) => {
    const data = await listDeliveryPartners(req.query);
    return successResponse(res, data, 'Delivery partners list retrieved');
  })
);

deliveryAdminRouter.post(
  '/delivery-partners',
  asyncHandler(async (req, res) => {
    const { name, phone } = req.body;
    if (!name || !phone) {
      return errorResponse(res, 'Name and phone number are required', 400);
    }
    const data = await createDeliveryPartner(req.body, req.user.id);
    return successResponse(res, data, 'Delivery partner created successfully', 201);
  })
);

// Delivery Partner Details & Update
deliveryAdminRouter.get(
  '/delivery-partners/:id',
  asyncHandler(async (req, res) => {
    const data = await getDeliveryPartnerById(req.params.id);
    return successResponse(res, data, 'Delivery partner details retrieved');
  })
);

deliveryAdminRouter.patch(
  '/delivery-partners/:id',
  asyncHandler(async (req, res) => {
    const data = await updateDeliveryPartner(req.params.id, req.body, req.user.id);
    return successResponse(res, data, 'Delivery partner updated successfully');
  })
);

// Remittances
deliveryAdminRouter.post(
  '/delivery-partners/:id/remittance',
  asyncHandler(async (req, res) => {
    const { amountPaise, reference, notes } = req.body;
    const data = await recordCodRemittance(
      {
        deliveryPartnerId: req.params.id,
        amountPaise,
        reference,
        notes,
      },
      req.user.id
    );
    return successResponse(res, data, 'COD remittance recorded successfully', 201);
  })
);

deliveryAdminRouter.get(
  '/delivery-partners/:id/remittances',
  asyncHandler(async (req, res) => {
    const data = await listPartnerRemittances(req.params.id);
    return successResponse(res, data, 'Partner remittances retrieved');
  })
);

// COD Cash Matrix for Payments Screen
deliveryAdminRouter.get(
  '/delivery/cod-matrix',
  asyncHandler(async (req, res) => {
    const data = await getCodCashMatrix();
    return successResponse(res, data, 'COD cash matrix retrieved');
  })
);

// Assign Partner to Order
deliveryAdminRouter.post(
  '/orders/:orderId/assign-partner',
  asyncHandler(async (req, res) => {
    const { deliveryPartnerId } = req.body;
    if (!deliveryPartnerId) {
      return errorResponse(res, 'deliveryPartnerId is required', 400);
    }
    const data = await assignOrderPartner({
      orderId: req.params.orderId,
      deliveryPartnerId,
      staffUserId: req.user.id,
    });
    return successResponse(res, data, 'Delivery partner assigned successfully');
  })
);

// ==========================================
// DELIVERY PARTNER APP ROUTER
// ==========================================
export const deliveryPartnerRouter = Router();

deliveryPartnerRouter.use(
  authenticate,
  requireRole('DELIVERY_PARTNER'),
  asyncHandler(async (req, res, next) => {
    req.partner = await getPartnerForUser(req.user);
    next();
  })
);

// Partner Dashboard
deliveryPartnerRouter.get(
  '/dashboard',
  asyncHandler(async (req, res) => {
    const data = await getPartnerDashboard(req.partner.id);
    return successResponse(res, data, 'Partner dashboard data retrieved');
  })
);

// Duty Toggle
deliveryPartnerRouter.post(
  '/duty-toggle',
  asyncHandler(async (req, res) => {
    const data = await toggleDutyStatus(req.partner.id);
    return successResponse(res, data, 'Duty status updated');
  })
);

// Orders List & Details
deliveryPartnerRouter.get(
  '/orders',
  asyncHandler(async (req, res) => {
    const data = await getMyAssignedOrders(req.partner.id, req.query);
    return successResponse(res, data, 'Assigned orders retrieved');
  })
);

deliveryPartnerRouter.get(
  '/orders/:id',
  asyncHandler(async (req, res) => {
    const data = await getAssignmentDetails(req.partner.id, req.params.id);
    return successResponse(res, data, 'Order assignment details retrieved');
  })
);

// State Transition: Accept
deliveryPartnerRouter.post(
  '/orders/:id/accept',
  asyncHandler(async (req, res) => {
    const data = await acceptAssignment(req.partner.id, req.params.id);
    return successResponse(res, data, 'Order assignment accepted');
  })
);

// State Transition: Reject
deliveryPartnerRouter.post(
  '/orders/:id/reject',
  asyncHandler(async (req, res) => {
    const { reason } = req.body;
    const data = await rejectAssignment(req.partner.id, req.params.id, reason);
    return successResponse(res, data, 'Order assignment rejected');
  })
);

// State Transition: Pick Up & In Transit
deliveryPartnerRouter.post(
  '/orders/:id/pickup',
  asyncHandler(async (req, res) => {
    const data = await pickupOrder(req.partner.id, req.params.id);
    return successResponse(res, data, 'Order marked as picked up / in transit');
  })
);

// State Transition: Out for Delivery
deliveryPartnerRouter.post(
  '/orders/:id/out-for-delivery',
  asyncHandler(async (req, res) => {
    const data = await outForDelivery(req.partner.id, req.params.id);
    return successResponse(res, data, 'Order marked as out for delivery with OTP generated');
  })
);

// State Transition: Complete Delivery with OTP
deliveryPartnerRouter.post(
  '/orders/:id/complete',
  asyncHandler(async (req, res) => {
    const { otp, proofOfDeliveryUrl } = req.body;
    if (!otp) {
      return errorResponse(res, 'Delivery OTP is required to complete delivery', 400);
    }
    const data = await completeDelivery(req.partner.id, req.params.id, {
      otp: String(otp).trim(),
      proofOfDeliveryUrl,
    });
    return successResponse(res, data, 'Delivery completed successfully');
  })
);

// State Transition: Failed Delivery
deliveryPartnerRouter.post(
  '/orders/:id/fail',
  asyncHandler(async (req, res) => {
    const data = await failDelivery(req.partner.id, req.params.id, req.body);
    return successResponse(res, data, 'Delivery failure recorded');
  })
);

// Earnings & History
deliveryPartnerRouter.get(
  '/earnings',
  asyncHandler(async (req, res) => {
    const data = await getMyEarnings(req.partner.id);
    return successResponse(res, data, 'Partner earnings retrieved');
  })
);

deliveryPartnerRouter.get(
  '/history',
  asyncHandler(async (req, res) => {
    const data = await getMyHistory(req.partner.id, req.query);
    return successResponse(res, data, 'Partner delivery history retrieved');
  })
);

// Partner Profile
deliveryPartnerRouter.get(
  '/profile',
  asyncHandler(async (req, res) => {
    return successResponse(res, req.partner, 'Partner profile retrieved');
  })
);
