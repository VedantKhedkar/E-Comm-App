import { Router } from 'express';
import { AuthController } from './auth.controller.js';
import { authenticate } from './auth.middleware.js';
import { authRateLimiter } from '../../middleware/rateLimiter.js';

export const authRouter = Router();

// Apply stricter auth rate limiter across all auth routes
authRouter.use(authRateLimiter);

/* Customer Endpoints */
authRouter.post('/register', AuthController.register);
authRouter.post('/phone-otp/request', AuthController.requestPhoneOtp);
authRouter.post('/phone-otp/verify', AuthController.verifyPhoneOtp);
authRouter.post('/login', AuthController.loginCustomer);

authRouter.post('/email-verification/request', AuthController.requestEmailVerification);
authRouter.post('/email-verification/confirm', AuthController.confirmEmailVerification);

authRouter.post('/password/forgot', AuthController.forgotPassword);
authRouter.post('/password/reset', AuthController.resetPassword);
authRouter.post('/password/change', authenticate, AuthController.changePassword);

/* Admin & Staff Endpoints */
authRouter.post('/admin/login', AuthController.loginAdmin);

/* Delivery Partner Endpoints */
authRouter.post('/partner/login', AuthController.loginPartner);

/* Common Session Endpoints */
authRouter.post('/refresh', AuthController.refreshToken);
authRouter.post('/logout', AuthController.logout);
authRouter.post('/logout-all', authenticate, AuthController.logoutAll);
authRouter.get('/me', authenticate, AuthController.getMe);

export default authRouter;
