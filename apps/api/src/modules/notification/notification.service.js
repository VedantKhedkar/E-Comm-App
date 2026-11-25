import { prisma } from '../../db/prisma.js';

/**
 * Internal notification helper called by order, return, support, and review flows
 */
export async function notify(userId, type, payload = {}) {
  try {
    if (!userId) return null;
    const { title = 'Notification', message = '', metadata = {} } = payload;
    return await prisma.notification.create({
      data: {
        userId,
        type: String(type),
        title: String(title),
        message: String(message),
        data: typeof metadata === 'object' ? metadata : {},
        isRead: false,
      },
    });
  } catch (err) {
    console.error('Failed to create in-app notification:', err.message);
    return null;
  }
}

export async function listUserNotifications(userId, { page = 1, limit = 20 } = {}) {
  const skip = (Number(page) - 1) * Number(limit);
  const [notifications, total, unreadCount] = await Promise.all([
    prisma.notification.findMany({
      where: { userId },
      skip,
      take: Number(limit),
      orderBy: { createdAt: 'desc' },
    }),
    prisma.notification.count({ where: { userId } }),
    prisma.notification.count({ where: { userId, isRead: false } }),
  ]);

  return {
    notifications,
    total,
    unreadCount,
    page: Number(page),
    limit: Number(limit),
  };
}

export async function markAsRead(userId, notificationId) {
  const notification = await prisma.notification.findFirst({
    where: { id: notificationId, userId },
  });
  if (!notification) return null;

  return await prisma.notification.update({
    where: { id: notificationId },
    data: { isRead: true },
  });
}

export async function markAllAsRead(userId) {
  await prisma.notification.updateMany({
    where: { userId, isRead: false },
    data: { isRead: true },
  });
  return { success: true };
}

export async function getUnreadCount(userId) {
  const count = await prisma.notification.count({
    where: { userId, isRead: false },
  });
  return { unreadCount: count };
}

export async function broadcastInApp({ title, message, targetRole = 'ALL' }) {
  const where = { isActive: true };
  if (targetRole !== 'ALL') {
    where.role = targetRole;
  }

  const users = await prisma.user.findMany({
    where,
    select: { id: true },
  });

  const records = users.map((u) => ({
    userId: u.id,
    type: 'BROADCAST',
    title: String(title),
    message: String(message),
    data: { broadcast: true, targetRole },
    isRead: false,
  }));

  if (records.length > 0) {
    await prisma.notification.createMany({ data: records });
  }

  return { dispatchedCount: records.length };
}

export async function getBroadcastHistory() {
  const broadcasts = await prisma.notification.findMany({
    where: { type: 'BROADCAST' },
    distinct: ['title', 'createdAt'],
    orderBy: { createdAt: 'desc' },
    take: 50,
  });

  return broadcasts;
}
