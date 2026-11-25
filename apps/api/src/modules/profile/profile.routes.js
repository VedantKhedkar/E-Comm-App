import { Router } from 'express';
import * as profileController from './profile.controller.js';
import { authenticate, requireRole } from '../auth/auth.middleware.js';

export const profileRouter = Router();

// Customer authenticated routes
profileRouter.use(authenticate, requireRole('CUSTOMER'));

profileRouter.get('/profile', profileController.getProfile);
profileRouter.patch('/profile', profileController.updateProfile);
profileRouter.post('/profile/phone-otp', profileController.sendPhoneChangeOtp);
profileRouter.post('/delete-account', profileController.deleteAccount);
