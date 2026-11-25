import { prisma } from '../../db/prisma.js';
import { hashPassword } from '../auth/auth.security.js';

const STAFF_ROLES = [
  'STORE_OWNER',
  'STORE_MANAGER',
  'CATALOG_MANAGER',
  'SUPPORT_LEAD',
  'ACCOUNTS_EXEC',
  'ADMIN',
];

export async function listStaffUsers() {
  return await prisma.user.findMany({
    where: {
      role: { in: STAFF_ROLES },
      deletedAt: null,
    },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      role: true,
      roleId: true,
      isActive: true,
      createdAt: true,
      updatedAt: true,
    },
    orderBy: { createdAt: 'desc' },
  });
}

export async function createStaffUser({ name, email, phone, role, roleId, temporaryPassword }) {
  const pwd = temporaryPassword || 'Bharat@' + Math.floor(100000 + Math.random() * 900000);
  const passwordHash = await hashPassword(pwd);

  const normalizedRole = role ? role.toUpperCase() : 'STORE_MANAGER';
  let resolvedRoleId = roleId;
  if (!resolvedRoleId) {
    const roleRecord = await prisma.role.findFirst({
      where: {
        OR: [
          { slug: normalizedRole.toLowerCase().replace(/_/g, '-') },
          { name: { contains: normalizedRole, mode: 'insensitive' } },
        ],
      },
    });
    resolvedRoleId = roleRecord?.id || null;
  }

  const user = await prisma.user.create({
    data: {
      name,
      email: email.toLowerCase().trim(),
      phone: phone.trim(),
      passwordHash,
      role: normalizedRole,
      roleId: resolvedRoleId,
      isActive: true,
    },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      role: true,
      isActive: true,
      createdAt: true,
    },
  });

  return { user, temporaryPassword: pwd };
}

export async function updateStaffUser(id, currentUserId, data) {
  const target = await prisma.user.findUnique({ where: { id } });
  if (!target) {
    const err = new Error('Staff user not found');
    err.statusCode = 404;
    throw err;
  }

  // Protection: Current user cannot deactivate themselves
  if (id === currentUserId && data.isActive === false) {
    const err = new Error('You cannot deactivate your own account');
    err.statusCode = 400;
    throw err;
  }

  // Protection: STORE_OWNER role cannot be changed or deactivated
  if (target.role === 'STORE_OWNER') {
    if (data.isActive === false) {
      const err = new Error('Store Owner account cannot be deactivated');
      err.statusCode = 400;
      throw err;
    }
    if (data.role && data.role !== 'STORE_OWNER') {
      const err = new Error('Store Owner role cannot be changed');
      err.statusCode = 400;
      throw err;
    }
  }

  return await prisma.user.update({
    where: { id },
    data: {
      name: data.name,
      phone: data.phone,
      role: data.role ? data.role.toUpperCase() : undefined,
      roleId: data.roleId,
      isActive: data.isActive !== undefined ? Boolean(data.isActive) : undefined,
    },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      role: true,
      isActive: true,
      updatedAt: true,
    },
  });
}

export async function resetStaffPassword(id, newPassword) {
  const pwd = newPassword || 'Bharat@' + Math.floor(100000 + Math.random() * 900000);
  const passwordHash = await hashPassword(pwd);

  await prisma.user.update({
    where: { id },
    data: { passwordHash, failedLoginAttempts: 0, lockedUntil: null },
  });

  return { temporaryPassword: pwd };
}

export async function listAllRoles() {
  return await prisma.role.findMany({
    orderBy: { createdAt: 'asc' },
  });
}

export async function updateRolePermissions(id, { permissions, name, description }) {
  const role = await prisma.role.findUnique({ where: { id } });
  if (!role) {
    const err = new Error('Role not found');
    err.statusCode = 404;
    throw err;
  }

  if (role.slug === 'store-owner' && Array.isArray(permissions) && !permissions.includes('*')) {
    const err = new Error('Store Owner role cannot lose full permissions');
    err.statusCode = 400;
    throw err;
  }

  return await prisma.role.update({
    where: { id },
    data: {
      name: name || role.name,
      description: description !== undefined ? description : role.description,
      permissions: Array.isArray(permissions) ? permissions : role.permissions,
    },
  });
}
