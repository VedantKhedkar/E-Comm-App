import { z } from 'zod';
import * as couponAdminService from './coupon.admin.service.js';
import { successResponse, errorResponse } from '../../lib/response.js';
import { asyncHandler } from '../../lib/asyncHandler.js';

export const createCouponSchema = z
  .object({
    code: z
      .string({ required_error: 'Coupon code is required' })
      .min(3, 'Code must be at least 3 characters')
      .max(30, 'Code cannot exceed 30 characters')
      .regex(/^[A-Za-z0-9_-]+$/, 'Code can only contain letters, numbers, hyphens and underscores')
      .transform((val) => val.trim().toUpperCase()),
    description: z.string({ required_error: 'Description is required' }).min(5, 'Description must be at least 5 characters'),
    terms: z.string().optional().nullable(),
    discountType: z.enum(['PERCENTAGE', 'FLAT', 'FREE_DELIVERY'], {
      required_error: 'Discount type must be PERCENTAGE, FLAT, or FREE_DELIVERY',
    }),
    discountValue: z
      .number({ required_error: 'Discount value is required' })
      .int('Discount value must be an integer')
      .min(0, 'Discount value cannot be negative'),
    minOrderPaise: z.number().int().min(0).default(0),
    maxDiscountPaise: z.number().int().min(0).optional().nullable(),
    validFrom: z
      .string({ required_error: 'Valid from date is required' })
      .datetime({ offset: true })
      .or(z.string().regex(/^\d{4}-\d{2}-\d{2}/))
      .transform((val) => new Date(val)),
    validTo: z
      .string({ required_error: 'Valid until date is required' })
      .datetime({ offset: true })
      .or(z.string().regex(/^\d{4}-\d{2}-\d{2}/))
      .transform((val) => new Date(val)),
    usageLimit: z.number().int().min(1).optional().nullable(),
    perUserLimit: z.number().int().min(1).default(1),
    firstOrderOnly: z.boolean().default(false),
    isActive: z.boolean().default(true),
    categoryIds: z.array(z.string()).optional().default([]),
    productIds: z.array(z.string()).optional().default([]),
  })
  .refine((data) => data.validTo > data.validFrom, {
    message: 'Valid until date must be after valid from date',
    path: ['validTo'],
  })
  .refine(
    (data) => {
      if (data.discountType === 'PERCENTAGE') {
        return data.discountValue >= 1 && data.discountValue <= 100;
      }
      return true;
    },
    {
      message: 'Percentage discount must be between 1 and 100',
      path: ['discountValue'],
    }
  );

export const updateCouponSchema = z
  .object({
    code: z
      .string()
      .min(3, 'Code must be at least 3 characters')
      .max(30, 'Code cannot exceed 30 characters')
      .regex(/^[A-Za-z0-9_-]+$/, 'Code can only contain letters, numbers, hyphens and underscores')
      .transform((val) => val.trim().toUpperCase())
      .optional(),
    description: z.string().min(5, 'Description must be at least 5 characters').optional(),
    terms: z.string().optional().nullable(),
    discountType: z.enum(['PERCENTAGE', 'FLAT', 'FREE_DELIVERY']).optional(),
    discountValue: z.number().int().min(0).optional(),
    minOrderPaise: z.number().int().min(0).optional(),
    maxDiscountPaise: z.number().int().min(0).optional().nullable(),
    validFrom: z
      .string()
      .datetime({ offset: true })
      .or(z.string().regex(/^\d{4}-\d{2}-\d{2}/))
      .transform((val) => new Date(val))
      .optional(),
    validTo: z
      .string()
      .datetime({ offset: true })
      .or(z.string().regex(/^\d{4}-\d{2}-\d{2}/))
      .transform((val) => new Date(val))
      .optional(),
    usageLimit: z.number().int().min(1).optional().nullable(),
    perUserLimit: z.number().int().min(1).optional(),
    firstOrderOnly: z.boolean().optional(),
    isActive: z.boolean().optional(),
    categoryIds: z.array(z.string()).optional(),
    productIds: z.array(z.string()).optional(),
  })
  .refine(
    (data) => {
      if (data.validFrom && data.validTo) {
        return data.validTo > data.validFrom;
      }
      return true;
    },
    {
      message: 'Valid until date must be after valid from date',
      path: ['validTo'],
    }
  )
  .refine(
    (data) => {
      if (data.discountType === 'PERCENTAGE' && data.discountValue !== undefined) {
        return data.discountValue >= 1 && data.discountValue <= 100;
      }
      return true;
    },
    {
      message: 'Percentage discount must be between 1 and 100',
      path: ['discountValue'],
    }
  );

export const listCoupons = asyncHandler(async (req, res) => {
  const result = await couponAdminService.listCoupons(req.query);
  return successResponse(res, result, 'Coupons listed successfully');
});

export const getCoupon = asyncHandler(async (req, res) => {
  const { id } = req.params;
  try {
    const result = await couponAdminService.getCouponById(id);
    return successResponse(res, result, 'Coupon details retrieved');
  } catch (err) {
    return errorResponse(res, err.message || 'Coupon not found', err.status || 404);
  }
});

export const createCoupon = asyncHandler(async (req, res) => {
  const parsed = createCouponSchema.safeParse(req.body);
  if (!parsed.success) {
    const fieldErrors = {};
    parsed.error.errors.forEach((err) => {
      const field = err.path.join('.');
      fieldErrors[field] = err.message;
    });
    return errorResponse(res, 'Validation error', 400, fieldErrors);
  }

  const meta = {
    ipAddress: req.ip || req.connection?.remoteAddress,
    userAgent: req.headers['user-agent'],
  };

  try {
    const coupon = await couponAdminService.createCoupon(parsed.data, req.user, meta);
    return successResponse(res, coupon, 'Coupon created successfully', 201);
  } catch (err) {
    return errorResponse(res, err.message || 'Failed to create coupon', err.status || 400);
  }
});

export const updateCoupon = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const parsed = updateCouponSchema.safeParse(req.body);
  if (!parsed.success) {
    const fieldErrors = {};
    parsed.error.errors.forEach((err) => {
      const field = err.path.join('.');
      fieldErrors[field] = err.message;
    });
    return errorResponse(res, 'Validation error', 400, fieldErrors);
  }

  const meta = {
    ipAddress: req.ip || req.connection?.remoteAddress,
    userAgent: req.headers['user-agent'],
  };

  try {
    const coupon = await couponAdminService.updateCoupon(id, parsed.data, req.user, meta);
    return successResponse(res, coupon, 'Coupon updated successfully');
  } catch (err) {
    return errorResponse(res, err.message || 'Failed to update coupon', err.status || 400);
  }
});

export const toggleCouponStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { isActive } = req.body;
  if (typeof isActive !== 'boolean') {
    return errorResponse(res, 'isActive boolean is required', 400);
  }

  const meta = {
    ipAddress: req.ip || req.connection?.remoteAddress,
    userAgent: req.headers['user-agent'],
  };

  try {
    const coupon = await couponAdminService.toggleCouponStatus(id, isActive, req.user, meta);
    return successResponse(res, coupon, `Coupon ${isActive ? 'enabled' : 'disabled'} successfully`);
  } catch (err) {
    return errorResponse(res, err.message || 'Failed to update status', err.status || 400);
  }
});

export const duplicateCoupon = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const meta = {
    ipAddress: req.ip || req.connection?.remoteAddress,
    userAgent: req.headers['user-agent'],
  };

  try {
    const coupon = await couponAdminService.duplicateCoupon(id, req.user, meta);
    return successResponse(res, coupon, 'Coupon duplicated successfully', 201);
  } catch (err) {
    return errorResponse(res, err.message || 'Failed to duplicate coupon', err.status || 400);
  }
});

export const deleteCoupon = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const meta = {
    ipAddress: req.ip || req.connection?.remoteAddress,
    userAgent: req.headers['user-agent'],
  };

  try {
    const result = await couponAdminService.deleteCoupon(id, req.user, meta);
    return successResponse(res, result, result.message);
  } catch (err) {
    return errorResponse(res, err.message || 'Failed to delete coupon', err.status || 400);
  }
});

export const getCouponStats = asyncHandler(async (req, res) => {
  const stats = await couponAdminService.getCouponStats();
  return successResponse(res, stats, 'Coupon statistics retrieved');
});

export const getCouponRedemptions = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const redemptions = await couponAdminService.getCouponRedemptions(id, req.query);
  return successResponse(res, redemptions, 'Coupon redemptions retrieved');
});
