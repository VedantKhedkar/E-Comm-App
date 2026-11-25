import { Router } from 'express';
import { authenticate, requirePermission } from '../auth/auth.middleware.js';
import { asyncHandler } from '../../lib/asyncHandler.js';
import { successResponse, errorResponse } from '../../lib/response.js';
import {
  listStaffUsers,
  createStaffUser,
  updateStaffUser,
  resetStaffPassword,
  listAllRoles,
  updateRolePermissions,
} from './staff.service.js';

export const staffAdminRouter = Router();

staffAdminRouter.use(authenticate, requirePermission('staff:manage'));

// Staff Management
staffAdminRouter.get(
  '/staff',
  asyncHandler(async (req, res) => {
    const data = await listStaffUsers();
    return successResponse(res, data, 'Staff list retrieved');
  })
);

staffAdminRouter.post(
  '/staff',
  asyncHandler(async (req, res) => {
    const { name, email, phone, role } = req.body;
    if (!name || !email || !phone) {
      return errorResponse(res, 'Name, email, and phone are required', 400);
    }
    const data = await createStaffUser(req.body);
    return successResponse(res, data, 'Staff account created successfully', 201);
  })
);

staffAdminRouter.patch(
  '/staff/:id',
  asyncHandler(async (req, res) => {
    const data = await updateStaffUser(req.params.id, req.user.id, req.body);
    return successResponse(res, data, 'Staff account updated');
  })
);

staffAdminRouter.post(
  '/staff/:id/reset-password',
  asyncHandler(async (req, res) => {
    const data = await resetStaffPassword(req.params.id, req.body.password);
    return successResponse(res, data, 'Staff password reset successfully');
  })
);

// Roles Management
staffAdminRouter.get(
  '/roles',
  asyncHandler(async (req, res) => {
    const data = await listAllRoles();
    return successResponse(res, data, 'Roles retrieved');
  })
);

staffAdminRouter.patch(
  '/roles/:id',
  asyncHandler(async (req, res) => {
    const data = await updateRolePermissions(req.params.id, req.body);
    return successResponse(res, data, 'Role permissions updated');
  })
);

export default staffAdminRouter;
