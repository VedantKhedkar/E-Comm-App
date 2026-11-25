import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import * as cartController from './cart.controller.js';
import { authenticate, requireRole } from '../auth/auth.middleware.js';

export const cartRouter = Router();

// Anti brute force rate limiter for coupon application (10 attempts per 15 minutes)
export const couponRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => `${req.ip}_${req.user?.id || 'anon'}`,
  message: {
    success: false,
    error: {
      message: 'Too many coupon attempts. Please wait 15 minutes before retrying.',
      statusCode: 429,
    },
  },
});

// Enforce customer authentication across all cart operations
cartRouter.use(authenticate, requireRole('CUSTOMER'));

// Cart Line Item Management
cartRouter.get('/', cartController.getCart);
cartRouter.delete('/', cartController.clearCart);

cartRouter.post('/items', cartController.addItem);
cartRouter.patch('/items/:id', cartController.updateItem);
cartRouter.delete('/items/:id', cartController.removeItem);

// Save for Later & Move to Cart
cartRouter.post('/items/:id/save-for-later', cartController.saveForLater);
cartRouter.post('/items/:id/move-to-cart', cartController.moveToCart);

// Guest Cart Merge
cartRouter.post('/merge', cartController.mergeCart);

// Promotional Coupons
cartRouter.post('/coupon', couponRateLimiter, cartController.applyCoupon);
cartRouter.delete('/coupon', cartController.removeCoupon);
cartRouter.get('/coupons/available', cartController.getAvailableCoupons);
