import { prisma } from '../src/db/prisma.js';

async function main() {
  console.log('====================================================');
  console.log('📊 DATABASE ROW COUNTS AUDIT');
  console.log('====================================================');
  console.log('Users:             ', await prisma.user.count());
  console.log('Staff Profiles:    ', await prisma.staffProfile.count());
  console.log('Delivery Partners: ', await prisma.deliveryPartner.count());
  console.log('Otp Codes:         ', await prisma.otpCode.count());
  console.log('Refresh Tokens:    ', await prisma.refreshToken.count());
  console.log('Categories:        ', await prisma.category.count());
  console.log('Products:          ', await prisma.product.count());
  console.log('Product Variants:  ', await prisma.productVariant.count());
  console.log('Product Images:    ', await prisma.productImage.count());
  console.log('Banners:           ', await prisma.banner.count());
  console.log('Homepage Sections: ', await prisma.homepageSection.count());
  console.log('Campaigns:         ', await prisma.campaign.count());
  console.log('Campaign Products: ', await prisma.campaignProduct.count());
  console.log('Coupons:           ', await prisma.coupon.count());
  console.log('Tax Slabs:         ', await prisma.taxSlab.count());
  console.log('Delivery Zones:    ', await prisma.deliveryZone.count());
  console.log('Store Settings:    ', await prisma.storeSettings.count());
  console.log('Orders:            ', await prisma.order.count());
  console.log('Order Items:       ', await prisma.orderItem.count());
  console.log('Audit Logs:        ', await prisma.auditLog.count());
  console.log('====================================================\n');
  await prisma.$disconnect();
}

main().catch(console.error);
