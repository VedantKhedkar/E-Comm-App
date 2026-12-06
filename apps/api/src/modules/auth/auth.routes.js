import { Router } from 'express';
import { AuthController } from './auth.controller.js';
import { authenticate } from './auth.middleware.js';
import { authRateLimiter } from '../../middleware/rateLimiter.js';

export const authRouter = Router();

// Apply stricter auth rate limiter across all auth routes
authRouter.use(authRateLimiter);

/* Customer Endpoints (Phone OTP only, no passwords) */
authRouter.post('/register', AuthController.register);
authRouter.post('/phone-otp/request', AuthController.requestPhoneOtp);
authRouter.post('/phone-otp/verify', AuthController.verifyPhoneOtp);

authRouter.post('/email-verification/request', AuthController.requestEmailVerification);
authRouter.post('/email-verification/confirm', AuthController.confirmEmailVerification);

/* Admin & Staff Endpoints (Web Admin only, email/phone + password) */
authRouter.post('/admin/login', AuthController.loginAdmin);

/* Delivery Partner Endpoints (Phone OTP only, admin-created) */
authRouter.post('/partner/otp/request', AuthController.requestPartnerOtp);
authRouter.post('/partner/otp/verify', AuthController.verifyPartnerOtp);

/* Common Session Endpoints */
authRouter.post('/refresh', AuthController.refreshToken);
authRouter.post('/logout', AuthController.logout);
authRouter.post('/logout-all', authenticate, AuthController.logoutAll);
authRouter.get('/me', authenticate, AuthController.getMe);

export default authRouter;
