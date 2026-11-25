/**
 * BharatEcommerce - Demo Seed Script (Development & Test Only)
 * 
 * Populates realistic customer accounts (30), realistic products (42),
 * and 80 orders spanning across statuses (PLACED, CONFIRMED, PACKED, DISPATCHED, DELIVERED, CANCELLED)
 * with matching stock movements and audit logs.
 */
import bcrypt from 'bcryptjs';
import { prisma } from '../src/db/prisma.js';
import { config } from '../src/config/index.js';

if (config.NODE_ENV === 'production' && !config.ALLOW_SEED) {
  console.error('FATAL: seed-demo is blocked in production environment.');
  process.exit(1);
}

const PASSWORD_HASH = bcrypt.hashSync(config.DEFAULT_DEV_PASSWORD || 'DevAdmin@123', 10);

const INDIAN_NAMES = [
  'Aarav Sharma', 'Aditi Verma', 'Rohan Iyer', 'Pooja Nair', 'Siddharth Rao',
  'Ananya Joshi', 'Vikram Singh', 'Meera Patel', 'Karan Desai', 'Neha Kulkarni',
  'Aditya Gupta', 'Sneha Roy', 'Arjun Nambiar', 'Divya Menon', 'Rahul Bose',
  'Priya Sengupta', 'Manish Reddy', 'Tanvi Chawla', 'Gaurav Bhatia', 'Shruti Saxena',
  'Deepak Pillai', 'Kavita Nair', 'Naveen Kumar', 'Ritu Aggarwal', 'Harish Chandra',
  'Swati Mishra', 'Amitabh Sen', 'Rashmi Jain', 'Suresh Menon', 'Preeti Bajaj',
];

const CITIES = [
  { city: 'Bengaluru', state: 'Karnataka', pincode: '560001' },
  { city: 'Mumbai', state: 'Maharashtra', pincode: '400001' },
  { city: 'New Delhi', state: 'Delhi', pincode: '110001' },
  { city: 'Hyderabad', state: 'Telangana', pincode: '500001' },
  { city: 'Chennai', state: 'Tamil Nadu', pincode: '600001' },
  { city: 'Pune', state: 'Maharashtra', pincode: '411001' },
  { city: 'Ahmedabad', state: 'Gujarat', pincode: '380001' },
  { city: 'Kolkata', state: 'West Bengal', pincode: '700001' },
];

async function seedDemo() {
  console.log('--- Starting Demo Seeding ---');

  // 1. Create or ensure 30 customers
  console.log('Ensuring 30 realistic customers with addresses...');
  const customers = [];
  for (let i = 0; i < INDIAN_NAMES.length; i++) {
    const name = INDIAN_NAMES[i];
    const phone = `+9198${String(10000000 + i * 111111).slice(0, 8)}`;
    const email = `${name.toLowerCase().replace(/\s+/g, '.')}${i}@bharat-demo.in`;
    const loc = CITIES[i % CITIES.length];

    let user = await prisma.user.findFirst({ where: { phone } });
    if (!user) {
      user = await prisma.user.create({
        data: {
          name,
          phone,
          email,
          passwordHash: PASSWORD_HASH,
          role: 'CUSTOMER',
          membershipTier: i % 5 === 0 ? 'Gold' : i % 3 === 0 ? 'Silver' : 'Standard',
          addresses: {
            create: {
              fullName: name,
              phone: phone.replace('+91', ''),
              line1: `${101 + i}, Shanti Vihar, 4th Cross`,
              city: loc.city,
              state: loc.state,
              pincode: loc.pincode,
              isDefault: true,
            },
          },
        },
      });
    }
    customers.push(user);
  }
  console.log(`  ${customers.length} demo customers verified.`);

  // 2. Fetch available products and variants
  const variants = await prisma.productVariant.findMany({
    include: { product: true },
    take: 40,
  });

  if (variants.length === 0) {
    console.log('  No products/variants found. Please run db:seed first.');
    return;
  }

  // 3. Ensure 80 demo orders across 60 days
  const existingOrdersCount = await prisma.order.count();
  console.log(`Existing orders in DB: ${existingOrdersCount}`);

  if (existingOrdersCount < 80) {
    const toCreate = 80 - existingOrdersCount;
    console.log(`Creating ${toCreate} realistic demo orders...`);

    const STATUSES = ['PLACED', 'CONFIRMED', 'PACKED', 'DISPATCHED', 'DELIVERED', 'CANCELLED'];
    const now = Date.now();

    for (let i = 0; i < toCreate; i++) {
      const cust = customers[i % customers.length];
      const addr = await prisma.address.findFirst({ where: { userId: cust.id } });
      const status = STATUSES[i % STATUSES.length];
      const daysAgo = Math.floor((i / toCreate) * 60);
      const orderDate = new Date(now - daysAgo * 24 * 60 * 60 * 1000 - (i * 3600000));
      const v1 = variants[i % variants.length];
      const v2 = variants[(i + 1) % variants.length];
      const qty1 = 1 + (i % 2);
      const qty2 = i % 3 === 0 ? 1 : 0;

      const subtotalPaise = (v1.pricePaise * qty1) + (qty2 ? v2.pricePaise * qty2 : 0);
      const gstPaise = Math.round(subtotalPaise * 0.05);
      const totalPaise = subtotalPaise + gstPaise;

      const suffix = Math.random().toString(36).substring(2, 8).toUpperCase();
      const datePart = orderDate.toISOString().slice(0, 10).replace(/-/g, '');
      const orderNumber = `ORD-${datePart}-${suffix}`;

      const order = await prisma.order.create({
        data: {
          orderNumber,
          customerId: cust.id,
          status,
          paymentStatus: status === 'DELIVERED' ? 'PAID' : status === 'CANCELLED' ? 'REFUNDED' : 'PENDING',
          paymentMethod: 'COD',
          subtotalPaise,
          gstPaise,
          totalPaise,
          shippingAddressSnapshot: {
            fullName: cust.name,
            line1: addr ? addr.line1 : '123 Main St',
            city: addr ? addr.city : 'Bengaluru',
            state: addr ? addr.state : 'Karnataka',
            pincode: addr ? addr.pincode : '560001',
          },
          createdAt: orderDate,
          updatedAt: orderDate,
          items: {
            create: [
              {
                productId: v1.productId,
                variantId: v1.id,
                titleSnapshot: v1.product.name,
                skuSnapshot: v1.sku,
                quantity: qty1,
                unitMrpPaise: v1.mrpPaise,
                unitPricePaise: v1.pricePaise,
                gstRateSnapshot: 5.0,
                gstAmountPaise: Math.round(v1.pricePaise * qty1 * 0.05),
                totalPaise: v1.pricePaise * qty1,
              },
              ...(qty2 ? [{
                productId: v2.productId,
                variantId: v2.id,
                titleSnapshot: v2.product.name,
                skuSnapshot: v2.sku,
                quantity: qty2,
                unitMrpPaise: v2.mrpPaise,
                unitPricePaise: v2.pricePaise,
                gstRateSnapshot: 5.0,
                gstAmountPaise: Math.round(v2.pricePaise * qty2 * 0.05),
                totalPaise: v2.pricePaise * qty2,
              }] : []),
            ],
          },
        },
      });

      // Stock movement
      await prisma.stockMovement.create({
        data: {
          productId: v1.productId,
          variantId: v1.id,
          type: 'SALE',
          quantity: -qty1,
          previousQuantity: v1.stock + qty1,
          newQuantity: v1.stock,
          reason: `Demo order ${orderNumber}`,
          referenceId: order.id,
          createdAt: orderDate,
        },
      });
    }
    console.log(`  Successfully seeded demo orders.`);
  }

  // 4. Ensure Delivery Partners & Fleet
  console.log('Ensuring realistic delivery partners...');
  const PARTNERS_DATA = [
    { name: 'Ramesh Verma', phone: '+919876543210', vehicleType: 'EV 2-Wheeler', vehicleNumber: 'MH-02-EV-1024', zone: 'Bandra West', cashInHandPaise: 845000 },
    { name: 'Suresh Kumar', phone: '+919876543211', vehicleType: '2-Wheeler', vehicleNumber: 'MH-01-AB-4029', zone: 'South Mumbai', cashInHandPaise: 1280000 },
    { name: 'Rajesh Patil', phone: '+919876543212', vehicleType: 'EV 2-Wheeler', vehicleNumber: 'MH-03-CZ-8812', zone: 'Andheri East', cashInHandPaise: 420000 },
    { name: 'Amit Deshmukh', phone: '+919876543213', vehicleType: '3-Wheeler', vehicleNumber: 'MH-04-DX-7711', zone: 'Navi Mumbai', cashInHandPaise: 0 },
  ];

  const seededPartners = [];
  for (const p of PARTNERS_DATA) {
    let partner = await prisma.deliveryPartner.findFirst({ where: { phone: p.phone } });
    if (!partner) {
      partner = await prisma.deliveryPartner.create({
        data: {
          code: `RDR-${p.phone.slice(-4)}`,
          name: p.name,
          phone: p.phone,
          pinHash: PASSWORD_HASH,
          vehicleType: p.vehicleType,
          vehicleNumber: p.vehicleNumber,
          zone: p.zone,
          kycStatus: 'VERIFIED',
          cashInHandPaise: p.cashInHandPaise,
          isActive: true,
          isOnline: true,
          rating: 4.8,
        },
      });
    }

    // Ensure User record exists
    let partnerUser = await prisma.user.findFirst({ where: { phone: p.phone } });
    if (!partnerUser) {
      await prisma.user.create({
        data: {
          name: p.name,
          phone: p.phone,
          passwordHash: PASSWORD_HASH,
          role: 'DELIVERY_PARTNER',
          isActive: true,
        },
      });
    }
    seededPartners.push(partner);
  }
  console.log(`  ${seededPartners.length} delivery partners verified.`);

  // 5. Link orders to partners & create assignments
  const activeOrders = await prisma.order.findMany({
    where: { status: { in: ['DISPATCHED', 'OUT_FOR_DELIVERY', 'DELIVERED'] } },
    take: 20,
  });

  for (let i = 0; i < activeOrders.length; i++) {
    const ord = activeOrders[i];
    const partner = seededPartners[i % seededPartners.length];

    await prisma.order.update({
      where: { id: ord.id },
      data: { deliveryPartnerId: partner.id, deliveryOtp: '4829' },
    });

    const statusMap = {
      DISPATCHED: 'IN_TRANSIT',
      OUT_FOR_DELIVERY: 'OUT_FOR_DELIVERY',
      DELIVERED: 'DELIVERED',
    };
    const assignStatus = statusMap[ord.status] || 'ASSIGNED';

    let assignment = await prisma.deliveryAssignment.findFirst({ where: { orderId: ord.id } });
    if (!assignment) {
      assignment = await prisma.deliveryAssignment.create({
        data: {
          orderId: ord.id,
          deliveryPartnerId: partner.id,
          status: assignStatus,
          cashCollectedPaise: ord.status === 'DELIVERED' ? ord.totalPaise : 0,
          assignedAt: new Date(ord.createdAt),
          completedAt: ord.status === 'DELIVERED' ? new Date(ord.updatedAt) : null,
          history: {
            create: [
              { status: 'ASSIGNED', notes: `Assigned to ${partner.name}` },
              ...(ord.status === 'DELIVERED' ? [{ status: 'DELIVERED', notes: 'Delivered successfully with OTP' }] : []),
            ],
          },
        },
      });

      if (ord.status === 'DELIVERED') {
        await prisma.deliveryEarning.create({
          data: {
            deliveryPartnerId: partner.id,
            assignmentId: assignment.id,
            orderId: ord.id,
            basePayPaise: 5000,
            bonusPaise: 1500,
            amountPaise: 6500,
          },
        });
      }
    }
  }

  // 6. Ensure remittances
  const existingRemittances = await prisma.deliveryRemittance.count();
  if (existingRemittances === 0 && seededPartners.length > 0) {
    await prisma.deliveryRemittance.createMany({
      data: [
        {
          deliveryPartnerId: seededPartners[0].id,
          amountPaise: 500000,
          reference: 'REM-BANK-HDFC-9921',
          notes: 'Cash deposited at BKC Hub morning shift',
        },
        {
          deliveryPartnerId: seededPartners[1].id,
          amountPaise: 750000,
          reference: 'REM-BANK-ICIC-4820',
          notes: 'South Mumbai evening shift cash handover',
        },
      ],
    });
    console.log('  Seeded 2 COD remittances.');
  }

  const finalOrderCount = await prisma.order.count();
  console.log(`Final Order Count in DB: ${finalOrderCount}`);
  console.log('✅ Demo seeding finished successfully.');
}

seedDemo()
  .catch((e) => {
    console.error('Demo seeding error:', e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
