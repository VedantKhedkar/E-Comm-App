import { prisma } from '../../db/prisma.js';
import { notify } from '../notification/notification.service.js';

export async function createCustomerTicket(customerId, data) {
  const { subject, category = 'GENERAL', message, priority = 'MEDIUM', attachments = [] } = data;

  const ticketNumber = `TKT-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;

  const ticket = await prisma.$transaction(async (tx) => {
    const t = await tx.supportTicket.create({
      data: {
        ticketNumber,
        customerId,
        subject,
        category,
        priority: priority.toUpperCase(),
        status: 'OPEN',
      },
    });

    await tx.ticketMessage.create({
      data: {
        ticketId: t.id,
        senderId: customerId,
        isStaff: false,
        message,
        attachments: Array.isArray(attachments) ? attachments : [],
      },
    });

    return t;
  });

  await notify(customerId, 'TICKET_CREATED', {
    title: 'Support Ticket Created',
    message: `Your ticket #${ticket.ticketNumber} "${subject}" has been submitted. Our team will respond shortly.`,
    metadata: { ticketId: ticket.id, ticketNumber: ticket.ticketNumber },
  });

  return ticket;
}

export async function listCustomerTickets(customerId) {
  return await prisma.supportTicket.findMany({
    where: { customerId },
    include: {
      messages: {
        orderBy: { createdAt: 'desc' },
        take: 1,
      },
    },
    orderBy: { updatedAt: 'desc' },
  });
}

export async function getCustomerTicket(id, customerId) {
  const ticket = await prisma.supportTicket.findUnique({
    where: { id },
    include: {
      messages: {
        orderBy: { createdAt: 'asc' },
        include: { sender: { select: { id: true, name: true, role: true } } },
      },
    },
  });

  if (!ticket) {
    const err = new Error('Support ticket not found');
    err.statusCode = 404;
    throw err;
  }

  // IDOR Protection: customer cannot access another user's ticket
  if (ticket.customerId !== customerId) {
    const err = new Error('You do not have permission to view this ticket');
    err.statusCode = 403;
    throw err;
  }

  return ticket;
}

export async function addCustomerMessage(id, customerId, message, attachments = []) {
  const ticket = await getCustomerTicket(id, customerId);

  const msg = await prisma.ticketMessage.create({
    data: {
      ticketId: ticket.id,
      senderId: customerId,
      isStaff: false,
      message,
      attachments: Array.isArray(attachments) ? attachments : [],
    },
  });

  await prisma.supportTicket.update({
    where: { id: ticket.id },
    data: { status: 'OPEN', updatedAt: new Date() },
  });

  return msg;
}

export async function listAdminTickets(params = {}) {
  const { page = 1, limit = 20, status, category, priority, search } = params;
  const skip = (Number(page) - 1) * Number(limit);
  const where = {};

  if (status) where.status = status;
  if (category) where.category = category;
  if (priority) where.priority = priority.toUpperCase();
  if (search) {
    where.OR = [
      { ticketNumber: { contains: search, mode: 'insensitive' } },
      { subject: { contains: search, mode: 'insensitive' } },
      { customer: { name: { contains: search, mode: 'insensitive' } } },
      { customer: { phone: { contains: search, mode: 'insensitive' } } },
    ];
  }

  const [tickets, total] = await Promise.all([
    prisma.supportTicket.findMany({
      where,
      skip,
      take: Number(limit),
      orderBy: { updatedAt: 'desc' },
      include: {
        customer: { select: { id: true, name: true, email: true, phone: true } },
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
    }),
    prisma.supportTicket.count({ where }),
  ]);

  return { tickets, total, page: Number(page), limit: Number(limit) };
}

export async function getAdminTicket(id) {
  const ticket = await prisma.supportTicket.findUnique({
    where: { id },
    include: {
      customer: { select: { id: true, name: true, email: true, phone: true } },
      messages: {
        orderBy: { createdAt: 'asc' },
        include: { sender: { select: { id: true, name: true, role: true } } },
      },
    },
  });

  if (!ticket) {
    const err = new Error('Support ticket not found');
    err.statusCode = 404;
    throw err;
  }

  return ticket;
}

export async function updateAdminTicket(id, staffUser, data) {
  const { status, priority, assignedToId } = data;

  const ticket = await prisma.supportTicket.findUnique({ where: { id } });
  if (!ticket) {
    const err = new Error('Support ticket not found');
    err.statusCode = 404;
    throw err;
  }

  const updates = {
    status: status || ticket.status,
    priority: priority ? priority.toUpperCase() : ticket.priority,
    assignedToId: assignedToId !== undefined ? assignedToId : ticket.assignedToId,
    resolvedAt: status === 'RESOLVED' || status === 'CLOSED' ? new Date() : undefined,
  };

  const updated = await prisma.supportTicket.update({
    where: { id },
    data: updates,
  });

  return updated;
}

export async function addAdminMessage(id, staffUser, message, attachments = []) {
  const ticket = await prisma.supportTicket.findUnique({ where: { id } });
  if (!ticket) {
    const err = new Error('Support ticket not found');
    err.statusCode = 404;
    throw err;
  }

  const msg = await prisma.ticketMessage.create({
    data: {
      ticketId: ticket.id,
      senderId: staffUser.id,
      isStaff: true,
      message,
      attachments: Array.isArray(attachments) ? attachments : [],
    },
  });

  await prisma.supportTicket.update({
    where: { id: ticket.id },
    data: { status: 'IN_PROGRESS', updatedAt: new Date() },
  });

  // Notify customer
  await notify(ticket.customerId, 'TICKET_REPLY', {
    title: `Reply to Ticket #${ticket.ticketNumber}`,
    message: `Support team replied: "${message.slice(0, 100)}${message.length > 100 ? '...' : ''}"`,
    metadata: { ticketId: ticket.id, ticketNumber: ticket.ticketNumber },
  });

  return msg;
}

// Canned Replies
export async function listCannedReplies() {
  return await prisma.cannedReply.findMany({
    orderBy: { shortcut: 'asc' },
  });
}

export async function createCannedReply(data) {
  return await prisma.cannedReply.create({
    data: {
      title: data.title,
      shortcut: data.shortcut.startsWith('/') ? data.shortcut : `/${data.shortcut}`,
      content: data.content,
      category: data.category || 'general',
    },
  });
}

export async function deleteCannedReply(id) {
  return await prisma.cannedReply.delete({ where: { id } });
}
