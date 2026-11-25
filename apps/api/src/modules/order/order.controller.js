import * as orderService from './order.service.js';
import { successResponse, errorResponse } from '../../lib/response.js';
import { asyncHandler } from '../../lib/asyncHandler.js';

export const getCheckoutQuote = asyncHandler(async (req, res) => {
  orderService.validateNoClientPrices(req.body);
  const quote = await orderService.getCheckoutQuote(req.user.id, req.body);
  return successResponse(res, quote, 'Checkout quote generated successfully');
});

export const createOrder = asyncHandler(async (req, res) => {
  const idempotencyKey = req.headers['idempotency-key'];
  if (!idempotencyKey) {
    return errorResponse(res, 'Idempotency-Key header is required for placing an order', 400);
  }

  // Strict validation: reject any client-sent prices
  orderService.validateNoClientPrices(req.body);

  const order = await orderService.createOrder(req.user.id, req.body, idempotencyKey);
  return successResponse(res, order, 'Order placed successfully', 201);
});

export const listOrders = asyncHandler(async (req, res) => {
  const result = await orderService.listOrders(req.user.id, req.query);
  return successResponse(res, result.orders, 'Orders retrieved successfully', 200, result.pagination);
});

export const getOrderById = asyncHandler(async (req, res) => {
  const order = await orderService.getOrderById(req.user.id, req.params.id);
  return successResponse(res, order, 'Order details retrieved successfully');
});

export const cancelOrder = asyncHandler(async (req, res) => {
  const cancelled = await orderService.cancelOrder(req.user.id, req.params.id, req.body);
  return successResponse(res, cancelled, 'Order cancelled successfully');
});

export const getOrderInvoice = asyncHandler(async (req, res) => {
  const invoice = await orderService.getOrderInvoice(req.user.id, req.params.id);
  return successResponse(res, invoice, 'Invoice retrieved successfully');
});
