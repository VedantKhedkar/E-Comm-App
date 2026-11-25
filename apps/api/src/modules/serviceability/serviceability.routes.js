import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import * as serviceabilityService from './serviceability.service.js';
import { successResponse } from '../../lib/response.js';
import { asyncHandler } from '../../lib/asyncHandler.js';

export const serviceabilityRouter = Router();

// Public rate limiter: 60 checks per 15 minutes per IP
const serviceabilityRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      message: 'Too many serviceability checks. Please try again shortly.',
      statusCode: 429,
    },
  },
});

serviceabilityRouter.get(
  '/',
  serviceabilityRateLimiter,
  asyncHandler(async (req, res) => {
    const result = await serviceabilityService.checkServiceability(req.query.pincode);
    return successResponse(res, result, result.serviceable ? 'Pincode is serviceable' : 'Pincode is not serviceable');
  })
);
