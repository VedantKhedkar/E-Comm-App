import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import path from 'path';
import { config } from './config/index.js';
import { prisma } from './db/prisma.js';
import { requestLogger } from './middleware/requestLogger.js';
import { notFound } from './middleware/notFound.js';
import { errorHandler } from './middleware/errorHandler.js';
import { apiRateLimiter } from './middleware/rateLimiter.js';
import { successResponse, errorResponse } from './lib/response.js';
import { asyncHandler } from './lib/asyncHandler.js';
import { authRouter } from './modules/auth/auth.routes.js';
import { authenticate, requireRole, requirePermission } from './modules/auth/auth.middleware.js';
import { catalogPublicRouter } from './modules/catalog/catalog.routes.js';
import { catalogAdminRouter } from './modules/catalog/catalog.admin.routes.js';
import { cartRouter } from './modules/cart/cart.routes.js';
import { couponsPublicRouter } from './modules/cart/coupons.public.routes.js';
import { wishlistRouter } from './modules/wishlist/wishlist.routes.js';
import { couponsAdminRouter } from './modules/coupon/coupon.admin.routes.js';
import { profileRouter } from './modules/profile/profile.routes.js';
import { addressRouter } from './modules/address/address.routes.js';
import { serviceabilityRouter } from './modules/serviceability/serviceability.routes.js';
import { orderRouter } from './modules/order/order.routes.js';
import { adminRouter } from './modules/admin/admin.routes.js';
import { auditRouter } from './modules/audit/audit.routes.js';
import { notificationRouter, notificationAdminRouter } from './modules/notification/notification.routes.js';
import { storePublicRouter, storeAdminRouter } from './modules/store/store.routes.js';
import { contentPublicRouter, contentAdminRouter } from './modules/content/content.routes.js';
import { staffAdminRouter } from './modules/staff/staff.routes.js';
import { returnsCustomerRouter, returnsAdminRouter } from './modules/returns/returns.routes.js';
import { reviewPublicRouter, reviewCustomerRouter, reviewAdminRouter } from './modules/review/review.routes.js';
import { supportCustomerRouter, supportAdminRouter } from './modules/support/support.routes.js';
import { deliveryAdminRouter, deliveryPartnerRouter } from './modules/delivery/delivery.routes.js';

export const app = express();

// 1. Security & Header Middleware
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

// Static File Serving for Uploaded Assets with Safe Security Headers
const uploadsDir = path.resolve(process.cwd(), 'uploads');
app.use(
  '/uploads',
  express.static(uploadsDir, {
    setHeaders: (res) => {
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    },
  })
);

// 2. CORS with Allow-List from Configuration
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (e.g. mobile apps, curl, server-to-server)
      if (!origin) return callback(null, true);
      const allowed = [...config.CORS_ORIGIN, ...(config.ADMIN_ORIGIN || [])];
      if (allowed.includes('*') || allowed.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`CORS blocked for origin: ${origin}`));
    },
    credentials: true,
  })
);

// 3. Body & Cookie Parsing Middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser(config.COOKIE_SECRET));

// 4. Request Logging Middleware
app.use(requestLogger);

// 5. Rate Limiting Middleware
app.use('/api/', apiRateLimiter);

// 6. System Health & Database Round-Trip Check
app.get(
  '/api/v1/health',
  asyncHandler(async (req, res) => {
    let dbStatus = 'disconnected';
    let dbLatencyMs = null;

    try {
      const start = Date.now();
      await prisma.$queryRaw`SELECT 1`;
      dbLatencyMs = Date.now() - start;
      dbStatus = 'connected';
    } catch (dbError) {
      dbStatus = 'error';
      return errorResponse(
        res,
        'Database connection health check failed',
        503,
        {
          service: 'healthy',
          database: dbStatus,
          timestamp: new Date().toISOString(),
        }
      );
    }

    return successResponse(
      res,
      {
        status: 'ok',
        service: 'BharatEcommerce API',
        environment: config.NODE_ENV,
        database: {
          status: dbStatus,
          latencyMs: dbLatencyMs,
        },
        uptime: process.uptime(),
        timestamp: new Date().toISOString(),
      },
      'BharatEcommerce API is healthy and operational',
      200
    );
  })
);

// 7. Mount Application Module Routes
app.use('/api/v1/auth', authRouter);
app.use('/api/v1', storePublicRouter);
app.use('/api/v1', contentPublicRouter);
app.use('/api/v1', catalogPublicRouter);
app.use('/api/v1', reviewPublicRouter);
app.use('/api/v1/me', profileRouter);
app.use('/api/v1/addresses', addressRouter);
app.use('/api/v1/serviceability', serviceabilityRouter);
app.use('/api/v1/cart', cartRouter);
app.use('/api/v1/coupons', couponsPublicRouter);
app.use('/api/v1/wishlist', wishlistRouter);
app.use('/api/v1/notifications', notificationRouter);
app.use('/api/v1/returns', returnsCustomerRouter);
app.use('/api/v1/reviews', reviewCustomerRouter);
app.use('/api/v1/support', supportCustomerRouter);
app.use('/api/v1/delivery', deliveryPartnerRouter);
app.use('/api/v1', orderRouter);

// Admin Module Routes
app.use('/api/v1/admin/audit-logs', auditRouter);
app.use('/api/v1/admin/notifications', notificationAdminRouter);
app.use('/api/v1/admin', storeAdminRouter);
app.use('/api/v1/admin', contentAdminRouter);
app.use('/api/v1/admin', staffAdminRouter);
app.use('/api/v1/admin', returnsAdminRouter);
app.use('/api/v1/admin/reviews', reviewAdminRouter);
app.use('/api/v1/admin/support', supportAdminRouter);
app.use('/api/v1/admin/coupons', couponsAdminRouter);
app.use('/api/v1/admin', deliveryAdminRouter);
app.use('/api/v1/admin', adminRouter);
app.use('/api/v1/admin', catalogAdminRouter);

// 8. Protected Authorization Test / Ping Endpoints
app.get(
  '/api/v1/admin/ping',
  authenticate,
  requireRole(
    'STORE_OWNER',
    'STORE_MANAGER',
    'CATALOG_MANAGER',
    'SUPPORT_LEAD',
    'ACCOUNTS_EXEC',
    'ADMIN'
  ),
  requirePermission('dashboard:view'),
  (req, res) => {
    return successResponse(
      res,
      { ping: 'pong', role: req.user.role, user: req.user.name },
      'Admin authorized'
    );
  }
);

app.get(
  '/api/v1/customer/ping',
  authenticate,
  requireRole('CUSTOMER'),
  (req, res) => {
    return successResponse(
      res,
      { ping: 'pong', role: req.user.role, user: req.user.name },
      'Customer authorized'
    );
  }
);

app.get(
  '/api/v1/partner/ping',
  authenticate,
  requireRole('DELIVERY_PARTNER'),
  (req, res) => {
    return successResponse(
      res,
      { ping: 'pong', role: req.user.role, user: req.user.name },
      'Delivery partner authorized'
    );
  }
);

// 9. Not Found Middleware
app.use(notFound);

// 10. Global Error Handler Middleware
app.use(errorHandler);

export default app;
