import { Router } from 'express';
import { authenticate, requireRole, requirePermission } from '../auth/auth.middleware.js';
import { asyncHandler } from '../../lib/asyncHandler.js';
import { successResponse, errorResponse } from '../../lib/response.js';
import {
  createReview,
  getProductReviews,
  getReviewEligibility,
  voteReviewHelpful,
  listAdminReviews,
  moderateReview,
} from './review.service.js';

export const reviewPublicRouter = Router();

reviewPublicRouter.get(
  '/products/:id/reviews',
  asyncHandler(async (req, res) => {
    const data = await getProductReviews(req.params.id, req.query);
    return successResponse(res, data, 'Product reviews retrieved');
  })
);

export const reviewCustomerRouter = Router();

reviewCustomerRouter.use(authenticate, requireRole('CUSTOMER'));

reviewCustomerRouter.get(
  '/eligibility',
  asyncHandler(async (req, res) => {
    const { productId } = req.query;
    const data = await getReviewEligibility(req.user.id, productId);
    return successResponse(res, data, 'Review eligibility checked');
  })
);

reviewCustomerRouter.post(
  '/',
  asyncHandler(async (req, res) => {
    const { orderItemId, rating } = req.body;
    if (!orderItemId || !rating) {
      return errorResponse(res, 'orderItemId and rating are required', 400);
    }
    const review = await createReview(req.user.id, req.body);
    return successResponse(res, review, 'Review submitted successfully', 201);
  })
);

reviewCustomerRouter.post(
  '/:id/vote',
  asyncHandler(async (req, res) => {
    const data = await voteReviewHelpful(req.params.id, req.user.id);
    return successResponse(res, data, 'Helpful vote recorded');
  })
);

export const reviewAdminRouter = Router();

reviewAdminRouter.use(authenticate, requirePermission('reviews:manage'));

reviewAdminRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const data = await listAdminReviews(req.query);
    return successResponse(res, data, 'Reviews retrieved');
  })
);

reviewAdminRouter.patch(
  '/:id',
  asyncHandler(async (req, res) => {
    const data = await moderateReview(req.params.id, req.user, req.body);
    return successResponse(res, data, 'Review updated successfully');
  })
);
