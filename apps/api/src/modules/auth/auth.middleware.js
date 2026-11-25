import { verifyAccessToken } from './auth.security.js';
import { prisma } from '../../db/prisma.js';
import { errorResponse } from '../../lib/response.js';

/**
 * Authenticates incoming request via Bearer JWT Access Token
 */
export async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return errorResponse(res, 'Authentication required: Missing or invalid Bearer token', 401);
    }

    const token = authHeader.split(' ')[1];
    let decoded;

    try {
      decoded = verifyAccessToken(token);
    } catch (jwtErr) {
      if (jwtErr.name === 'TokenExpiredError') {
        return errorResponse(res, 'Access token expired', 401);
      }
      return errorResponse(res, 'Invalid access token', 401);
    }

    const user = await prisma.user.findUnique({
      where: { id: decoded.sub },
      include: {
        staffProfile: true,
        assignedRole: {
          include: {
            permissions: {
              include: { permission: true },
            },
          },
        },
      },
    });

    if (!user) {
      return errorResponse(res, 'User account no longer exists', 401);
    }

    if (!user.isActive || user.deletedAt) {
      return errorResponse(res, 'User account has been deactivated', 403);
    }

    if (user.lockedUntil && user.lockedUntil > new Date()) {
      return errorResponse(res, 'User account is temporarily locked', 423);
    }

    // Invalidate access token if password was changed after token generation
    if (user.passwordChangedAt && decoded.iat) {
      const passwordChangedSeconds = Math.floor(user.passwordChangedAt.getTime() / 1000);
      if (decoded.iat < passwordChangedSeconds) {
        return errorResponse(res, 'Session invalidated due to password change. Please log in again.', 401);
      }
    }

    req.user = user;
    req.userId = user.id;
    req.userRole = user.role;

    return next();
  } catch (err) {
    return next(err);
  }
}

/**
 * Role-Based Access Control Middleware
 * @param  {...string} allowedRoles
 */
export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return errorResponse(res, 'Authentication required', 401);
    }

    if (!allowedRoles.includes(req.user.role)) {
      return errorResponse(
        res,
        `Forbidden: Role '${req.user.role}' is not authorized to access this resource`,
        403
      );
    }

    return next();
  };
}

/**
 * Permission-Based Access Control Middleware (15 modules x 5 actions)
 * Deny by default. Store Owner has universal permission.
 * @param {string} permissionSlug - e.g. "dashboard:view", "products:create"
 */
export function requirePermission(permissionSlug) {
  return (req, res, next) => {
    if (!req.user) {
      return errorResponse(res, 'Authentication required', 401);
    }

    // Owner has universal permissions across all modules
    if (req.user.role === 'STORE_OWNER' || req.user.assignedRole?.slug === 'owner') {
      return next();
    }

    const userPermissions = req.user.assignedRole?.permissions?.map(
      (p) => p.permission.slug
    ) || [];

    if (!userPermissions.includes(permissionSlug)) {
      return errorResponse(
        res,
        `Forbidden: Insufficient permissions. Required: [${permissionSlug}]`,
        403
      );
    }

    return next();
  };
}
