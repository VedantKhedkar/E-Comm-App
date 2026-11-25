/**
 * Audit Service
 * Centralized audit logging and query capabilities
 */
import { prisma } from '../../db/prisma.js';

export async function logAudit(req, action, module_, details = {}) {
  try {
    const actorId = req?.user?.id || null;
    const actorName = req?.user?.name || 'System';
    const actorEmail = req?.user?.email || '';
    const ipAddress = req?.ip || req?.headers?.['x-forwarded-for'] || '0.0.0.0';
    const userAgent = req?.get ? req.get('user-agent') : null;

    return await prisma.auditLog.create({
      data: {
        actorId,
        actorName,
        actorEmail,
        action,
        module: module_,
        ipAddress: String(ipAddress),
        userAgent: userAgent ? String(userAgent).slice(0, 500) : null,
        details: typeof details === 'object' ? details : { raw: details },
      },
    });
  } catch (err) {
    console.error('AuditLog writing failed:', err.message);
    return null;
  }
}

export async function logAuditEvent({ entity, entityId, action, userId, changes }) {
  try {
    let actorName = 'System';
    let actorEmail = '';
    if (userId) {
      const u = await prisma.user.findUnique({
        where: { id: userId },
        select: { name: true, email: true },
      });
      if (u) {
        actorName = u.name;
        actorEmail = u.email || '';
      }
    }
    return await prisma.auditLog.create({
      data: {
        actorId: userId || null,
        actorName,
        actorEmail,
        action,
        module: entity || 'DELIVERY',
        ipAddress: '127.0.0.1',
        details: { entityId, changes: changes || {} },
      },
    });
  } catch (err) {
    console.error('AuditLog writing failed:', err.message);
    return null;
  }
}

export async function listAuditLogs(params = {}) {
  const { page = 1, limit = 50, module: mod, action, staffId, dateFrom, dateTo, search } = params;
  const skip = (Number(page) - 1) * Number(limit);
  const where = {};

  if (mod) where.module = mod;
  if (action) where.action = action;
  if (staffId) where.actorId = staffId;
  if (dateFrom || dateTo) {
    where.createdAt = {};
    if (dateFrom) where.createdAt.gte = new Date(dateFrom);
    if (dateTo) where.createdAt.lte = new Date(dateTo);
  }
  if (search) {
    where.OR = [
      { action: { contains: search, mode: 'insensitive' } },
      { actorName: { contains: search, mode: 'insensitive' } },
      { actorEmail: { contains: search, mode: 'insensitive' } },
    ];
  }

  const [logs, total] = await Promise.all([
    prisma.auditLog.findMany({
      where,
      skip,
      take: Number(limit),
      orderBy: { createdAt: 'desc' },
      include: { actor: { select: { id: true, name: true, email: true, role: true } } },
    }),
    prisma.auditLog.count({ where }),
  ]);

  return { logs, total, page: Number(page), limit: Number(limit) };
}

// Formula-injection safe CSV sanitizer
function sanitizeCsvValue(val) {
  if (val === null || val === undefined) return '""';
  let s = String(val).replace(/"/g, '""');
  // If value starts with formula triggers (=, +, -, @), prefix with a single quote
  if (/^[=+\-@]/.test(s)) {
    s = `'` + s;
  }
  return `"${s}"`;
}

export async function exportAuditLogsCsv(params = {}) {
  const { logs } = await listAuditLogs({ ...params, limit: 10000 });
  const header = 'Timestamp,Actor Name,Actor Email,Action,Module,IP Address,Details\n';
  const rows = logs.map((l) => {
    const detailsStr = JSON.stringify(l.details || {});
    return [
      sanitizeCsvValue(l.createdAt.toISOString()),
      sanitizeCsvValue(l.actorName),
      sanitizeCsvValue(l.actorEmail),
      sanitizeCsvValue(l.action),
      sanitizeCsvValue(l.module),
      sanitizeCsvValue(l.ipAddress),
      sanitizeCsvValue(detailsStr),
    ].join(',');
  }).join('\n');

  return header + rows;
}
