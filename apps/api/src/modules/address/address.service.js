import { prisma } from '../../db/prisma.js';

export const MAX_ADDRESSES_PER_USER = 10;

function validateAddressFields({ fullName, phone, line1, city, state, pincode }) {
  const errors = [];

  if (!fullName || !String(fullName).trim()) {
    errors.push({ field: 'fullName', message: 'Full name is required' });
  }

  if (!phone || !String(phone).trim()) {
    errors.push({ field: 'phone', message: 'Phone number is required' });
  } else {
    const cleanPhone = String(phone).replace(/\D/g, '');
    if (cleanPhone.length !== 10 && !(cleanPhone.length === 12 && cleanPhone.startsWith('91'))) {
      errors.push({ field: 'phone', message: 'Valid 10-digit Indian phone number is required' });
    }
  }

  if (!line1 || !String(line1).trim()) {
    errors.push({ field: 'line1', message: 'Address line 1 is required' });
  }

  if (!city || !String(city).trim()) {
    errors.push({ field: 'city', message: 'City is required' });
  }

  if (!state || !String(state).trim()) {
    errors.push({ field: 'state', message: 'State is required' });
  }

  if (!pincode || !String(pincode).trim()) {
    errors.push({ field: 'pincode', message: 'Pincode is required' });
  } else {
    const cleanPin = String(pincode).trim();
    if (!/^\d{6}$/.test(cleanPin)) {
      errors.push({ field: 'pincode', message: 'Pincode must be exactly 6 digits' });
    }
  }

  if (errors.length > 0) {
    const combinedMessage = errors.map((e) => e.message).join('; ');
    throw { status: 400, message: combinedMessage, errors };
  }
}

/**
 * Lists all active (non-deleted) addresses for user, with default first.
 */
export async function listAddresses(userId) {
  return prisma.address.findMany({
    where: {
      userId,
      deletedAt: null,
    },
    orderBy: [
      { isDefault: 'desc' },
      { createdAt: 'desc' },
    ],
  });
}

/**
 * Creates a new address for user.
 * Enforces max 10 active addresses, single default invariant.
 */
export async function createAddress(userId, data) {
  validateAddressFields(data);

  const existingCount = await prisma.address.count({
    where: { userId, deletedAt: null },
  });

  if (existingCount >= MAX_ADDRESSES_PER_USER) {
    throw {
      status: 400,
      message: `Maximum limit of ${MAX_ADDRESSES_PER_USER} saved addresses reached. Please remove an existing address to add a new one.`,
    };
  }

  // Exactly one default rule:
  // If user has 0 addresses, first address is automatically default.
  // Or if user explicitly requested isDefault: true.
  const isDefault = Boolean(data.isDefault) || existingCount === 0;

  return prisma.$transaction(async (tx) => {
    if (isDefault) {
      await tx.address.updateMany({
        where: { userId, deletedAt: null },
        data: { isDefault: false },
      });
    }

    const cleanPhone = String(data.phone).replace(/\D/g, '');
    const normalizedPhone = cleanPhone.length === 10 ? cleanPhone : cleanPhone.slice(-10);

    return tx.address.create({
      data: {
        userId,
        label: data.label ? String(data.label).trim() : null,
        type: data.type && ['HOME', 'WORK', 'OTHER'].includes(data.type) ? data.type : 'HOME',
        fullName: String(data.fullName).trim(),
        phone: normalizedPhone,
        line1: String(data.line1).trim(),
        line2: data.line2 ? String(data.line2).trim() : null,
        landmark: data.landmark ? String(data.landmark).trim() : null,
        city: String(data.city).trim(),
        state: String(data.state).trim(),
        pincode: String(data.pincode).trim(),
        isDefault,
      },
    });
  });
}

/**
 * Updates an address. Validates ownership (no IDOR).
 */
export async function updateAddress(userId, addressId, data) {
  const address = await prisma.address.findFirst({
    where: { id: addressId, deletedAt: null },
  });

  if (!address) {
    throw { status: 404, message: 'Address not found' };
  }

  if (address.userId !== userId) {
    throw { status: 403, message: 'You do not have permission to modify this address' };
  }

  const updatePayload = {};

  if (data.fullName !== undefined) {
    if (!String(data.fullName).trim()) throw { status: 400, message: 'Full name cannot be empty' };
    updatePayload.fullName = String(data.fullName).trim();
  }

  if (data.phone !== undefined) {
    const cleanPhone = String(data.phone).replace(/\D/g, '');
    if (cleanPhone.length !== 10 && !(cleanPhone.length === 12 && cleanPhone.startsWith('91'))) {
      throw { status: 400, message: 'Valid 10-digit Indian phone number is required' };
    }
    updatePayload.phone = cleanPhone.length === 10 ? cleanPhone : cleanPhone.slice(-10);
  }

  if (data.line1 !== undefined) {
    if (!String(data.line1).trim()) throw { status: 400, message: 'Line 1 cannot be empty' };
    updatePayload.line1 = String(data.line1).trim();
  }

  if (data.line2 !== undefined) {
    updatePayload.line2 = data.line2 ? String(data.line2).trim() : null;
  }

  if (data.landmark !== undefined) {
    updatePayload.landmark = data.landmark ? String(data.landmark).trim() : null;
  }

  if (data.city !== undefined) {
    if (!String(data.city).trim()) throw { status: 400, message: 'City cannot be empty' };
    updatePayload.city = String(data.city).trim();
  }

  if (data.state !== undefined) {
    if (!String(data.state).trim()) throw { status: 400, message: 'State cannot be empty' };
    updatePayload.state = String(data.state).trim();
  }

  if (data.pincode !== undefined) {
    const cleanPin = String(data.pincode).trim();
    if (!/^\d{6}$/.test(cleanPin)) {
      throw { status: 400, message: 'Pincode must be exactly 6 digits' };
    }
    updatePayload.pincode = cleanPin;
  }

  if (data.label !== undefined) {
    updatePayload.label = data.label ? String(data.label).trim() : null;
  }

  if (data.type !== undefined && ['HOME', 'WORK', 'OTHER'].includes(data.type)) {
    updatePayload.type = data.type;
  }

  const isSettingDefault = data.isDefault === true;

  return prisma.$transaction(async (tx) => {
    if (isSettingDefault) {
      await tx.address.updateMany({
        where: { userId, deletedAt: null, id: { not: addressId } },
        data: { isDefault: false },
      });
      updatePayload.isDefault = true;
    }

    return tx.address.update({
      where: { id: addressId },
      data: updatePayload,
    });
  });
}

/**
 * Soft deletes an address.
 * If deleted address was default, assigns default to the most recent remaining address.
 */
export async function deleteAddress(userId, addressId) {
  const address = await prisma.address.findFirst({
    where: { id: addressId, deletedAt: null },
  });

  if (!address) {
    throw { status: 404, message: 'Address not found' };
  }

  if (address.userId !== userId) {
    throw { status: 403, message: 'You do not have permission to delete this address' };
  }

  return prisma.$transaction(async (tx) => {
    await tx.address.update({
      where: { id: addressId },
      data: {
        deletedAt: new Date(),
        isDefault: false,
      },
    });

    // If deleted address was default, elect the next remaining address as default
    if (address.isDefault) {
      const nextRemaining = await tx.address.findFirst({
        where: { userId, deletedAt: null },
        orderBy: { createdAt: 'desc' },
      });
      if (nextRemaining) {
        await tx.address.update({
          where: { id: nextRemaining.id },
          data: { isDefault: true },
        });
      }
    }

    return { success: true, message: 'Address removed successfully' };
  });
}

/**
 * Sets an address as the default address for the user.
 */
export async function setDefaultAddress(userId, addressId) {
  const address = await prisma.address.findFirst({
    where: { id: addressId, deletedAt: null },
  });

  if (!address) {
    throw { status: 404, message: 'Address not found' };
  }

  if (address.userId !== userId) {
    throw { status: 403, message: 'You do not have permission to update this address' };
  }

  return prisma.$transaction(async (tx) => {
    await tx.address.updateMany({
      where: { userId, deletedAt: null },
      data: { isDefault: false },
    });

    return tx.address.update({
      where: { id: addressId },
      data: { isDefault: true },
    });
  });
}
