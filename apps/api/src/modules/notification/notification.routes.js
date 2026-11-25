import { Router } from 'express';
import { authenticate, requirePermission } from '../auth/auth.middleware.js';
import { asyncHandler } from '../../lib/asyncHandler.js';
import { successResponse, errorResponse } from '../../lib/response.js';
import {
  listUserNotifications,
  markAsRead,
  markAllAsRead,
  getUnreadCount,
  broadcastInApp,
  getBroadcastHistory,
} from './notification.service.js';

export const notificationRouter = Router();

// Customer/User in-app notifications
notificationRouter.get(
  '/',
  authenticate,
  asyncHandler(async (req, res) => {
    const data = await listUserNotifications(req.user.id, req.query);
    return successResponse(res, data, 'Notifications retrieved');
  })
);

notificationRouter.get(
  '/unread-count',
  authenticate,
  asyncHandler(async (req, res) => {
    const data = await getUnreadCount(req.user.id);
    return successResponse(res, data, 'Unread count retrieved');
  })
);

notificationRouter.patch(
  '/read-all',
  authenticate,
  asyncHandler(async (req, res) => {
    await markAllAsRead(req.user.id);
    return successResponse(res, { success: true }, 'All notifications marked as read');
  })
);

notificationRouter.patch(
  '/:id/read',
  authenticate,
  asyncHandler(async (req, res) => {
    const updated = await markAsRead(req.user.id, req.params.id);
    if (!updated) {
      return errorResponse(res, 'Notification not found', 404);
    }
    return successResponse(res, updated, 'Notification marked as read');
  })
);

export const notificationAdminRouter = Router();

notificationAdminRouter.use(authenticate, requirePermission('notifications:send'));

notificationAdminRouter.post(
  '/broadcast',
  asyncHandler(async (req, res) => {
    const { title, message, targetRole } = req.body;
    if (!title || !message) {
      return errorResponse(res, 'Title and message are required', 400);
    }
    const result = await broadcastInApp({ title, message, targetRole });
    return successResponse(res, result, 'In-app notification broadcast dispatched');
  })
);

notificationAdminRouter.get(
  '/history',
  asyncHandler(async (req, res) => {
    const data = await getBroadcastHistory();
    return successResponse(res, data, 'Broadcast history retrieved');
  })
);

export default notificationRouter;
