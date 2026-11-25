import { Router } from 'express';
import { authenticate, requireRole } from '../auth/auth.middleware.js';
import * as cartController from './cart.controller.js';

export const couponsPublicRouter = Router();

// GET /api/v1/coupons/available
couponsPublicRouter.get(
  '/available',
  authenticate,
  requireRole('CUSTOMER'),
  cartController.getAvailableCoupons
);
