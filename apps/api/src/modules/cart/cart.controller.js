import * as cartService from './cart.service.js';
import { successResponse, errorResponse } from '../../lib/response.js';
import { asyncHandler } from '../../lib/asyncHandler.js';

export const getCart = asyncHandler(async (req, res) => {
  const result = await cartService.getCartWithDetails(req.user.id);
  return successResponse(res, result, 'Cart retrieved successfully');
});

export const addItem = asyncHandler(async (req, res) => {
  const { variantId, quantity } = req.body;
  try {
    const result = await cartService.addItem(req.user.id, { variantId, quantity });
    return successResponse(res, result, 'Item added to cart', 201);
  } catch (err) {
    return errorResponse(res, err.message || 'Failed to add item to cart', err.status || 400);
  }
});

export const updateItem = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { quantity } = req.body;
  try {
    const result = await cartService.updateItem(req.user.id, id, { quantity });
    return successResponse(res, result, 'Cart item updated');
  } catch (err) {
    return errorResponse(res, err.message || 'Failed to update item', err.status || 400);
  }
});

export const removeItem = asyncHandler(async (req, res) => {
  const { id } = req.params;
  try {
    const result = await cartService.removeItem(req.user.id, id);
    return successResponse(res, result, 'Item removed from cart');
  } catch (err) {
    return errorResponse(res, err.message || 'Failed to remove item', err.status || 400);
  }
});

export const clearCart = asyncHandler(async (req, res) => {
  const result = await cartService.clearCart(req.user.id);
  return successResponse(res, result, 'Cart cleared');
});

export const saveForLater = asyncHandler(async (req, res) => {
  const { id } = req.params;
  try {
    const result = await cartService.saveForLater(req.user.id, id);
    return successResponse(res, result, 'Item saved for later');
  } catch (err) {
    return errorResponse(res, err.message || 'Failed to save item for later', err.status || 400);
  }
});

export const moveToCart = asyncHandler(async (req, res) => {
  const { id } = req.params;
  try {
    const result = await cartService.moveToCart(req.user.id, id);
    return successResponse(res, result, 'Item moved to cart');
  } catch (err) {
    return errorResponse(res, err.message || 'Failed to move item to cart', err.status || 400);
  }
});

export const mergeCart = asyncHandler(async (req, res) => {
  const { items } = req.body;
  const result = await cartService.mergeGuestCart(req.user.id, items || []);
  return successResponse(res, result, 'Guest cart merged successfully');
});

export const applyCoupon = asyncHandler(async (req, res) => {
  const { code } = req.body;
  try {
    const result = await cartService.applyCoupon(req.user.id, code);
    return successResponse(res, result, 'Coupon applied successfully');
  } catch (err) {
    return errorResponse(res, err.message || 'Failed to apply coupon', err.status || 400, {
      code: err.code,
      amountNeededPaise: err.amountNeededPaise,
    });
  }
});

export const removeCoupon = asyncHandler(async (req, res) => {
  const result = await cartService.removeCoupon(req.user.id);
  return successResponse(res, result, 'Coupon removed');
});

export const getAvailableCoupons = asyncHandler(async (req, res) => {
  const result = await cartService.getAvailableCoupons(req.user.id);
  return successResponse(res, result, 'Available coupons retrieved');
});
