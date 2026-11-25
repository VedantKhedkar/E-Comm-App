import { Router } from 'express';
import { authenticate, requirePermission } from '../auth/auth.middleware.js';
import { asyncHandler } from '../../lib/asyncHandler.js';
import { successResponse, errorResponse } from '../../lib/response.js';
import {
  listPublicPages,
  getPageBySlug,
  listAdminPages,
  createPage,
  updatePage,
  deletePage,
} from './content.service.js';

export const contentPublicRouter = Router();

contentPublicRouter.get(
  '/pages',
  asyncHandler(async (req, res) => {
    const pages = await listPublicPages();
    return successResponse(res, pages, 'Pages retrieved');
  })
);

contentPublicRouter.get(
  '/pages/:slug',
  asyncHandler(async (req, res) => {
    const page = await getPageBySlug(req.params.slug);
    if (!page) {
      return errorResponse(res, 'Page not found', 404);
    }
    return successResponse(res, page, 'Page retrieved');
  })
);

export const contentAdminRouter = Router();

contentAdminRouter.use(authenticate, requirePermission('content:manage'));

contentAdminRouter.get(
  '/pages',
  asyncHandler(async (req, res) => {
    const pages = await listAdminPages();
    return successResponse(res, pages, 'Admin pages retrieved');
  })
);

contentAdminRouter.post(
  '/pages',
  asyncHandler(async (req, res) => {
    const { title, content } = req.body;
    if (!title || !content) {
      return errorResponse(res, 'Title and content are required', 400);
    }
    const page = await createPage(req.body);
    return successResponse(res, page, 'Page created', 201);
  })
);

contentAdminRouter.put(
  '/pages/:id',
  asyncHandler(async (req, res) => {
    const page = await updatePage(req.params.id, req.body);
    return successResponse(res, page, 'Page updated');
  })
);

contentAdminRouter.delete(
  '/pages/:id',
  asyncHandler(async (req, res) => {
    await deletePage(req.params.id);
    return successResponse(res, { success: true }, 'Page deleted');
  })
);
