import { Router } from 'express';
import { authenticate, requireRole, requirePermission } from '../auth/auth.middleware.js';
import { asyncHandler } from '../../lib/asyncHandler.js';
import { successResponse, errorResponse } from '../../lib/response.js';
import {
  createCustomerTicket,
  listCustomerTickets,
  getCustomerTicket,
  addCustomerMessage,
  listAdminTickets,
  getAdminTicket,
  updateAdminTicket,
  addAdminMessage,
  listCannedReplies,
  createCannedReply,
  deleteCannedReply,
} from './support.service.js';

export const supportCustomerRouter = Router();

supportCustomerRouter.use(authenticate, requireRole('CUSTOMER'));

supportCustomerRouter.post(
  '/tickets',
  asyncHandler(async (req, res) => {
    const { subject, message } = req.body;
    if (!subject || !message) {
      return errorResponse(res, 'Subject and message are required', 400);
    }
    const ticket = await createCustomerTicket(req.user.id, req.body);
    return successResponse(res, ticket, 'Support ticket created', 201);
  })
);

supportCustomerRouter.get(
  '/tickets',
  asyncHandler(async (req, res) => {
    const tickets = await listCustomerTickets(req.user.id);
    return successResponse(res, tickets, 'Support tickets retrieved');
  })
);

supportCustomerRouter.get(
  '/tickets/:id',
  asyncHandler(async (req, res) => {
    const ticket = await getCustomerTicket(req.params.id, req.user.id);
    return successResponse(res, ticket, 'Ticket details retrieved');
  })
);

supportCustomerRouter.post(
  '/tickets/:id/messages',
  asyncHandler(async (req, res) => {
    const { message, attachments } = req.body;
    if (!message) {
      return errorResponse(res, 'Message content is required', 400);
    }
    const msg = await addCustomerMessage(req.params.id, req.user.id, message, attachments);
    return successResponse(res, msg, 'Message sent', 201);
  })
);

export const supportAdminRouter = Router();

supportAdminRouter.use(authenticate, requirePermission('support:manage'));

supportAdminRouter.get(
  '/tickets',
  asyncHandler(async (req, res) => {
    const data = await listAdminTickets(req.query);
    return successResponse(res, data, 'Tickets retrieved');
  })
);

supportAdminRouter.get(
  '/tickets/:id',
  asyncHandler(async (req, res) => {
    const ticket = await getAdminTicket(req.params.id);
    return successResponse(res, ticket, 'Ticket details retrieved');
  })
);

supportAdminRouter.patch(
  '/tickets/:id',
  asyncHandler(async (req, res) => {
    const data = await updateAdminTicket(req.params.id, req.user, req.body);
    return successResponse(res, data, 'Ticket updated');
  })
);

supportAdminRouter.post(
  '/tickets/:id/messages',
  asyncHandler(async (req, res) => {
    const { message, attachments } = req.body;
    if (!message) {
      return errorResponse(res, 'Message content is required', 400);
    }
    const msg = await addAdminMessage(req.params.id, req.user, message, attachments);
    return successResponse(res, msg, 'Reply sent', 201);
  })
);

// Canned Replies
supportAdminRouter.get(
  '/canned-replies',
  asyncHandler(async (req, res) => {
    const data = await listCannedReplies();
    return successResponse(res, data, 'Canned replies retrieved');
  })
);

supportAdminRouter.post(
  '/canned-replies',
  asyncHandler(async (req, res) => {
    const { title, shortcut, content } = req.body;
    if (!title || !shortcut || !content) {
      return errorResponse(res, 'Title, shortcut, and content are required', 400);
    }
    const data = await createCannedReply(req.body);
    return successResponse(res, data, 'Canned reply created', 201);
  })
);

supportAdminRouter.delete(
  '/canned-replies/:id',
  asyncHandler(async (req, res) => {
    await deleteCannedReply(req.params.id);
    return successResponse(res, { success: true }, 'Canned reply deleted');
  })
);

export default supportCustomerRouter;
