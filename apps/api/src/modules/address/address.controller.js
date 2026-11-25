import * as addressService from './address.service.js';
import { successResponse } from '../../lib/response.js';
import { asyncHandler } from '../../lib/asyncHandler.js';

export const listAddresses = asyncHandler(async (req, res) => {
  const addresses = await addressService.listAddresses(req.user.id);
  return successResponse(res, addresses, 'Addresses retrieved successfully');
});

export const createAddress = asyncHandler(async (req, res) => {
  const created = await addressService.createAddress(req.user.id, req.body);
  return successResponse(res, created, 'Address created successfully', 201);
});

export const updateAddress = asyncHandler(async (req, res) => {
  const updated = await addressService.updateAddress(req.user.id, req.params.id, req.body);
  return successResponse(res, updated, 'Address updated successfully');
});

export const deleteAddress = asyncHandler(async (req, res) => {
  const result = await addressService.deleteAddress(req.user.id, req.params.id);
  return successResponse(res, result, result.message);
});

export const setDefaultAddress = asyncHandler(async (req, res) => {
  const updated = await addressService.setDefaultAddress(req.user.id, req.params.id);
  return successResponse(res, updated, 'Default address set successfully');
});
