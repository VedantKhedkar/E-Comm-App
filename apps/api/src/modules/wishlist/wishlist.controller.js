import * as wishlistService from './wishlist.service.js';
import { successResponse, errorResponse } from '../../lib/response.js';
import { asyncHandler } from '../../lib/asyncHandler.js';

export const getWishlist = asyncHandler(async (req, res) => {
  const result = await wishlistService.getWishlist(req.user.id);
  return successResponse(res, result, 'Wishlist retrieved successfully');
});

export const addToWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.body;
  try {
    const result = await wishlistService.addToWishlist(req.user.id, productId);
    return successResponse(res, result, 'Product added to wishlist', 201);
  } catch (err) {
    return errorResponse(res, err.message || 'Failed to add to wishlist', err.status || 400);
  }
});

export const removeFromWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const result = await wishlistService.removeFromWishlist(req.user.id, productId);
  return successResponse(res, result, 'Product removed from wishlist');
});

export const moveToCart = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const { variantId } = req.body || {};
  try {
    const result = await wishlistService.moveWishlistToCart(req.user.id, productId, { variantId });
    return successResponse(res, result, 'Product moved to cart');
  } catch (err) {
    return errorResponse(res, err.message || 'Failed to move to cart', err.status || 400);
  }
});

export const mergeWishlist = asyncHandler(async (req, res) => {
  const { productIds } = req.body || {};
  const result = await wishlistService.mergeGuestWishlist(req.user.id, productIds || []);
  return successResponse(res, result, 'Wishlist merged successfully');
});
