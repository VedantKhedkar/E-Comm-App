import { Router } from 'express';
import { authenticate, requirePermission } from '../auth/auth.middleware.js';
import { asyncHandler } from '../../lib/asyncHandler.js';
import { successResponse, errorResponse } from '../../lib/response.js';
import {
  getPublicInfo,
  getActiveReasons,
  getAdminSettings,
  updateAdminSettings,
  getTaxShippingConfig,
  updateTaxSlab,
  createDeliveryZone,
  updateDeliveryZone,
  deleteDeliveryZone,
  listAllReasons,
  createReason,
  updateReason,
} from './store.service.js';

export const storePublicRouter = Router();

storePublicRouter.get(
  '/store/public-info',
  asyncHandler(async (req, res) => {
    const data = await getPublicInfo();
    return successResponse(res, data, 'Store public info retrieved');
  })
);

storePublicRouter.get(
  '/config/reasons',
  asyncHandler(async (req, res) => {
    const data = await getActiveReasons(req.query.type);
    return successResponse(res, data, 'Reasons retrieved');
  })
);

export const storeAdminRouter = Router();

storeAdminRouter.use(authenticate, requirePermission('settings:manage'));

// Store Settings
storeAdminRouter.get(
  '/settings',
  asyncHandler(async (req, res) => {
    const data = await getAdminSettings();
    return successResponse(res, data, 'Settings retrieved');
  })
);

storeAdminRouter.patch(
  '/settings',
  asyncHandler(async (req, res) => {
    const { settings } = req.body;
    if (!Array.isArray(settings)) {
      return errorResponse(res, 'Settings must be an array of key-value objects', 400);
    }
    const data = await updateAdminSettings(settings);
    return successResponse(res, data, 'Settings updated successfully');
  })
);

// Tax & Shipping Configuration
storeAdminRouter.get(
  '/tax-shipping',
  asyncHandler(async (req, res) => {
    const data = await getTaxShippingConfig();
    return successResponse(res, data, 'Tax and shipping config retrieved');
  })
);

storeAdminRouter.patch(
  '/tax-shipping/slabs/:id',
  asyncHandler(async (req, res) => {
    const data = await updateTaxSlab(req.params.id, req.body);
    return successResponse(res, data, 'Tax slab updated');
  })
);

storeAdminRouter.post(
  '/tax-shipping/zones',
  asyncHandler(async (req, res) => {
    const data = await createDeliveryZone(req.body);
    return successResponse(res, data, 'Delivery zone created', 201);
  })
);

storeAdminRouter.patch(
  '/tax-shipping/zones/:id',
  asyncHandler(async (req, res) => {
    const data = await updateDeliveryZone(req.params.id, req.body);
    return successResponse(res, data, 'Delivery zone updated');
  })
);

storeAdminRouter.delete(
  '/tax-shipping/zones/:id',
  asyncHandler(async (req, res) => {
    await deleteDeliveryZone(req.params.id);
    return successResponse(res, { success: true }, 'Delivery zone deleted');
  })
);

// Reasons Management
storeAdminRouter.get(
  '/reasons',
  asyncHandler(async (req, res) => {
    const data = await listAllReasons();
    return successResponse(res, data, 'Reasons retrieved');
  })
);

storeAdminRouter.post(
  '/reasons',
  asyncHandler(async (req, res) => {
    const { type, label, code } = req.body;
    if (!type || !label || !code) {
      return errorResponse(res, 'Type, label, and code are required', 400);
    }
    const data = await createReason(req.body);
    return successResponse(res, data, 'Reason created', 201);
  })
);

storeAdminRouter.patch(
  '/reasons/:id',
  asyncHandler(async (req, res) => {
    const data = await updateReason(req.params.id, req.body);
    return successResponse(res, data, 'Reason updated');
  })
);
