import { Router } from 'express';
import * as orderController from './order.controller.js';
import { authenticate, requireRole } from '../auth/auth.middleware.js';

export const orderRouter = Router();

const customerAuth = [authenticate, requireRole('CUSTOMER')];

// Checkout Quote
orderRouter.post('/checkout/quote', ...customerAuth, orderController.getCheckoutQuote);

// Orders CRUD & Fulfillment
orderRouter.post('/orders', ...customerAuth, orderController.createOrder);
orderRouter.get('/orders', ...customerAuth, orderController.listOrders);
orderRouter.get('/orders/:id', ...customerAuth, orderController.getOrderById);
orderRouter.post('/orders/:id/cancel', ...customerAuth, orderController.cancelOrder);
orderRouter.get('/orders/:id/invoice', ...customerAuth, orderController.getOrderInvoice);
