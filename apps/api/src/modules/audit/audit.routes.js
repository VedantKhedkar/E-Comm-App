import { Router } from 'express';
import { authenticate, requirePermission } from '../auth/auth.middleware.js';
import { asyncHandler } from '../../lib/asyncHandler.js';
import { successResponse } from '../../lib/response.js';
import { listAuditLogs, exportAuditLogsCsv } from './audit.service.js';

export const auditRouter = Router();

auditRouter.use(authenticate, requirePermission('audit:view'));

auditRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const data = await listAuditLogs(req.query);
    return successResponse(res, data, 'Audit logs retrieved');
  })
);

auditRouter.get(
  '/export/csv',
  asyncHandler(async (req, res) => {
    const csv = await exportAuditLogsCsv(req.query);
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="audit-logs-${Date.now()}.csv"`);
    return res.status(200).send(csv);
  })
);

export default auditRouter;
