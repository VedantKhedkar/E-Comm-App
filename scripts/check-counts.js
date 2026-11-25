import { prisma } from '../apps/api/src/db/prisma.js';

async function main() {
  const counts = {
    taxSlabs: await prisma.taxSlab.count(),
    deliveryZones: await prisma.deliveryZone.count(),
    storeSettings: await prisma.storeSettings.count(),
    permissions: await prisma.permission.count(),
    roles: await prisma.role.count(),
    rolePermissions: await prisma.rolePermission.count(),
    users: await prisma.user.count(),
    staffProfiles: await prisma.staffProfile.count(),
    deliveryPartners: await prisma.deliveryPartner.count(),
    categories: await prisma.category.count(),
    products: await prisma.product.count(),
    productImages: await prisma.productImage.count(),
    productVariants: await prisma.productVariant.count(),
    inventory: await prisma.inventory.count(),
    banners: await prisma.banner.count(),
    coupons: await prisma.coupon.count(),
    addresses: await prisma.address.count(),
    orders: await prisma.order.count(),
    orderItems: await prisma.orderItem.count(),
  };

  console.log(JSON.stringify(counts, null, 2));

  await prisma.$disconnect();
}

main().catch(console.error);
