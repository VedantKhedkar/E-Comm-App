import { Router } from 'express';
import { authenticate, requireRole, requirePermission } from '../auth/auth.middleware.js';
import { asyncHandler } from '../../lib/asyncHandler.js';
import { successResponse, errorResponse } from '../../lib/response.js';
import {
  createReturnRequest,
  listCustomerReturns,
  getReturnById,
  listAdminReturns,
  updateReturnStatus,
  listPaymentsAndRefunds,
} from './returns.service.js';

export const returnsCustomerRouter = Router();

// Customer Endpoints
returnsCustomerRouter.use(authenticate, requireRole('CUSTOMER'));

returnsCustomerRouter.post(
  '/',
  asyncHandler(async (req, res) => {
    const { orderId, orderItemId, reason } = req.body;
    if (!orderId || !orderItemId || !reason) {
      return errorResponse(res, 'orderId, orderItemId, and reason are required', 400);
    }
    const returnReq = await createReturnRequest(req.user.id, req.body);
    return successResponse(res, returnReq, 'Return request submitted successfully', 201);
  })
);

returnsCustomerRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const returns = await listCustomerReturns(req.user.id);
    return successResponse(res, returns, 'Return requests retrieved');
  })
);

returnsCustomerRouter.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const returnReq = await getReturnById(req.params.id, req.user.id);
    if (!returnReq) {
      return errorResponse(res, 'Return request not found', 404);
    }
    return successResponse(res, returnReq, 'Return details retrieved');
  })
);

// Admin Endpoints
export const returnsAdminRouter = Router();

returnsAdminRouter.get(
  '/returns',
  authenticate,
  requirePermission('orders:manage'),
  asyncHandler(async (req, res) => {
    const data = await listAdminReturns(req.query);
    return successResponse(res, data, 'Returns retrieved');
  })
);

returnsAdminRouter.patch(
  '/returns/:id/status',
  authenticate,
  requirePermission('orders:manage'),
  asyncHandler(async (req, res) => {
    const { status } = req.body;
    if (!status) {
      return errorResponse(res, 'Status is required', 400);
    }
    const data = await updateReturnStatus(req.params.id, req.user, req.body);
    return successResponse(res, data, 'Return request updated');
  })
);

returnsAdminRouter.get(
  '/payments',
  authenticate,
  requirePermission('reports:view'),
  asyncHandler(async (req, res) => {
    const data = await listPaymentsAndRefunds(req.query);
    return successResponse(res, data, 'Payments and refunds retrieved');
  })
);

export default returnsCustomerRouter;
