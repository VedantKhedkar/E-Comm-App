import { Router } from 'express';
import * as wishlistController from './wishlist.controller.js';
import { authenticate, requireRole } from '../auth/auth.middleware.js';

export const wishlistRouter = Router();

// Guard: Customer authentication required. Admin and partner tokens are rejected.
wishlistRouter.use(authenticate, requireRole('CUSTOMER'));

wishlistRouter.get('/', wishlistController.getWishlist);
wishlistRouter.post('/', wishlistController.addToWishlist);
wishlistRouter.delete('/:productId', wishlistController.removeFromWishlist);
wishlistRouter.post('/:productId/move-to-cart', wishlistController.moveToCart);
wishlistRouter.post('/merge', wishlistController.mergeWishlist);
