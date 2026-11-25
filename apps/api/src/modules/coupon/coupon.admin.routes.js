import { Router } from 'express';
import * as couponAdminController from './coupon.admin.controller.js';
import { authenticate, requireRole, requirePermission } from '../auth/auth.middleware.js';

export const couponsAdminRouter = Router();

// Guard: Only authorized administrative roles can access coupons admin API
couponsAdminRouter.use(
  authenticate,
  requireRole(
    'STORE_OWNER',
    'STORE_MANAGER',
    'CATALOG_MANAGER',
    'SUPPORT_LEAD',
    'ACCOUNTS_EXEC',
    'ADMIN'
  )
);

// Stats
couponsAdminRouter.get(
  '/stats',
  requirePermission('coupons:view'),
  couponAdminController.getCouponStats
);

// List & Detail
couponsAdminRouter.get(
  '/',
  requirePermission('coupons:view'),
  couponAdminController.listCoupons
);

couponsAdminRouter.get(
  '/:id',
  requirePermission('coupons:view'),
  couponAdminController.getCoupon
);

couponsAdminRouter.get(
  '/:id/redemptions',
  requirePermission('coupons:view'),
  couponAdminController.getCouponRedemptions
);

// Create, Update, Status, Duplicate, Delete
couponsAdminRouter.post(
  '/',
  requirePermission('coupons:create'),
  couponAdminController.createCoupon
);

couponsAdminRouter.patch(
  '/:id',
  requirePermission('coupons:edit'),
  couponAdminController.updateCoupon
);

couponsAdminRouter.patch(
  '/:id/status',
  requirePermission('coupons:edit'),
  couponAdminController.toggleCouponStatus
);

couponsAdminRouter.post(
  '/:id/duplicate',
  requirePermission('coupons:create'),
  couponAdminController.duplicateCoupon
);

couponsAdminRouter.delete(
  '/:id',
  requirePermission('coupons:delete'),
  couponAdminController.deleteCoupon
);
