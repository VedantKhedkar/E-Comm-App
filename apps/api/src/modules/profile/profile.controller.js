import * as profileService from './profile.service.js';
import { successResponse, errorResponse } from '../../lib/response.js';
import { asyncHandler } from '../../lib/asyncHandler.js';

export const getProfile = asyncHandler(async (req, res) => {
  const profile = await profileService.getProfile(req.user.id);
  return successResponse(res, profile, 'Profile retrieved successfully');
});

export const updateProfile = asyncHandler(async (req, res) => {
  const updated = await profileService.updateProfile(req.user.id, req.body);
  return successResponse(res, updated, 'Profile updated successfully');
});

export const sendPhoneChangeOtp = asyncHandler(async (req, res) => {
  const { newPhone } = req.body;
  if (!newPhone) {
    return errorResponse(res, 'newPhone is required', 400);
  }
  const result = await profileService.sendPhoneChangeOtp(req.user.id, newPhone);
  return successResponse(res, result, result.message);
});

export const deleteAccount = asyncHandler(async (req, res) => {
  const result = await profileService.deleteAccount(req.user.id, req.body);
  return successResponse(res, result, result.message);
});
