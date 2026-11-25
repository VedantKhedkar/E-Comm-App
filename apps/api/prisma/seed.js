/**
 * BharatEcommerce - Production-Safe Database Seed Script
 * 
 * Rules:
 * 1. Strictly refuses to run in production unless ALLOW_SEED === true
 * 2. 100% idempotent: uses upserts or existence checks on unique keys
 * 3. Never deletes existing records (no drop, no truncate, no deleteMany)
 * 4. All money values converted to integer paise
 * 5. Passwords hashed with bcryptjs using DEFAULT_DEV_PASSWORD
 * 6. Populates: TaxSlabs, DeliveryZones, StoreSettings, Roles & Permissions,
 *    Staff Profiles, Delivery Partners, Categories, Products & Variants & Inventory,
 *    Banners, Coupons, Customers & Addresses, Orders & OrderItems.
 */

import bcrypt from 'bcryptjs';
import { prisma } from '../src/db/prisma.js';
import { config } from '../src/config/index.js';
import { rupeesToPaise } from '../src/lib/money.js';

// Guard against accidental production seeding
if (config.NODE_ENV === 'production' && !config.ALLOW_SEED) {
  console.error('====================================================');
  console.error('FATAL: Seeding is blocked in production environment.');
  console.error('Set ALLOW_SEED=true in apps/api/.env to proceed.');
  console.error('====================================================');
  process.exit(1);
}

const PASSWORD_HASH = bcrypt.hashSync(config.DEFAULT_DEV_PASSWORD, 10);
const DEV_PIN_HASH = bcrypt.hashSync('4829', 10); // Standard dev PIN matching mobile delivery UI (4829)

async function seedTaxSlabs() {
  console.log('Seeding Tax Slabs (Post Sept 2025 Indian GST reform)...');
  const count = await prisma.taxSlab.count();
  if (count >= 6) {
    console.log(`  Tax Slabs already initialized (${count} found). Skipping.`);
    return;
  }

  const slabs = [
    {
      rate: 0.0,
      hsn: '1001',
      desc: 'Fresh agricultural produce, grains, raw seeds, fresh milk, and unbranded staple foods.',
    },
    {
      rate: 0.25,
      hsn: '7102',
      desc: 'Cut and polished diamonds, precious gemstones, and semi-precious stones.',
    },
    {
      rate: 3.0,
      hsn: '7113',
      desc: 'Gold, silver, platinum jewelry, coins, and articles of precious metals.',
    },
    {
      rate: 5.0,
      hsn: '6109',
      desc: 'Apparel under threshold, basic footwear, packaged tea, coffee, edible oil, spices, and medicines.',
    },
    {
      rate: 18.0,
      hsn: '8518',
      desc: 'Consumer electronics, personal audio, smartwatches, branded apparel, cosmetics, personal care, and home appliances.',
    },
    {
      rate: 40.0,
      hsn: '2202',
      desc: 'Aerated sweetened beverages, tobacco/pan masala, high-capacity luxury motor vehicles, and private aircraft/yachts.',
    },
  ];

  for (const s of slabs) {
    const existing = await prisma.taxSlab.findFirst({
      where: { slabRate: s.rate },
    });
    if (!existing) {
      await prisma.taxSlab.create({
        data: {
          slabRate: s.rate,
          hsnCategory: s.hsn,
          description: s.desc,
          isActive: true,
        },
      });
    }
  }
  console.log(`  Tax Slabs synced. Total in DB: ${await prisma.taxSlab.count()}`);
}

async function seedDeliveryZones() {
  console.log('Seeding Delivery Zones & COD Rules...');
  const count = await prisma.deliveryZone.count();
  if (count >= 4) {
    console.log(`  Delivery Zones already initialized (${count} found). Skipping.`);
    return;
  }

  const zones = [
    {
      name: 'Metro Hubs (Same-Day / Next-Day)',
      code: 'METRO',
      standardFee: 40,
      expressFee: 99,
      freeAbove: 499,
      codAllowed: true,
      codLimit: 10000,
      codFee: 25,
      pincodes: ['560001', '560034', '560100', '110001', '110020', '400001', '400050', '600001', '700001', '500001'],
    },
    {
      name: 'Tier 1 & Tier 2 Cities (Standard Express)',
      code: 'TIER_1_2',
      standardFee: 49,
      expressFee: 99,
      freeAbove: 499,
      codAllowed: true,
      codLimit: 10000,
      codFee: 25,
      pincodes: ['302001', '380001', '411001', '226001', '452001', '800001', '141001', '201301', '122001', '682001'],
    },
    {
      name: 'Rest of India (Semi-Urban & Rural)',
      code: 'ROI_STANDARD',
      standardFee: 69,
      expressFee: 129,
      freeAbove: 799,
      codAllowed: true,
      codLimit: 10000,
      codFee: 25,
      pincodes: ['*'],
    },
    {
      name: 'Special Regions (North-East, J&K, Islands)',
      code: 'REMOTE_AIR',
      standardFee: 120,
      expressFee: 199,
      freeAbove: 1499,
      codAllowed: false,
      codLimit: 0,
      codFee: 0,
      pincodes: ['795001', '797001', '793001', '744101', '190001', '180001', '194101'],
    },
  ];

  for (const z of zones) {
    await prisma.deliveryZone.upsert({
      where: { code: z.code },
      update: {
        name: z.name,
        standardFeePaise: rupeesToPaise(z.standardFee),
        expressFeePaise: rupeesToPaise(z.expressFee),
        freeDeliveryThresholdPaise: rupeesToPaise(z.freeAbove),
        codAllowed: z.codAllowed,
        codLimitPaise: rupeesToPaise(z.codLimit),
        codFeePaise: rupeesToPaise(z.codFee),
        serviceablePincodes: z.pincodes,
      },
      create: {
        name: z.name,
        code: z.code,
        standardFeePaise: rupeesToPaise(z.standardFee),
        expressFeePaise: rupeesToPaise(z.expressFee),
        freeDeliveryThresholdPaise: rupeesToPaise(z.freeAbove),
        codAllowed: z.codAllowed,
        codLimitPaise: rupeesToPaise(z.codLimit),
        codFeePaise: rupeesToPaise(z.codFee),
        serviceablePincodes: z.pincodes,
        isActive: true,
      },
    });
  }
  console.log(`  Delivery Zones synced. Total in DB: ${await prisma.deliveryZone.count()}`);
}

async function seedStoreSettings() {
  console.log('Seeding Store Settings...');
  const count = await prisma.storeSettings.count();
  if (count >= 4) {
    console.log(`  Store Settings already initialized (${count} found). Skipping.`);
    return;
  }

  const settings = [
    {
      key: 'store.profile',
      category: 'profile',
      description: 'Store identity, statutory compliance registration and corporate headquarters',
      value: {
        storeName: 'BharatEcommerce',
        legalName: 'Bharat E-Commerce Retail Private Limited',
        gstin: '27AABCU9603R1ZM',
        pan: 'AABCU9603R',
        cin: 'U52100DL2024PTC394821',
        registeredAddress:
          '4th Floor, Tower B, Prestige Tech Park, Marathahalli Outer Ring Road, Bengaluru, Karnataka - 560103',
        contactPhone: '+91 80 4567 8900',
        contactEmail: 'support@bharatecommerce.in',
        corporateEmail: 'compliance@bharatecommerce.in',
      },
    },
    {
      key: 'store.operations',
      category: 'operations',
      description: 'Business hours, support escalation windows, and operational timezone',
      value: {
        businessHours: 'Monday to Saturday, 9:00 AM - 8:00 PM IST',
        supportHours: '24x7 Customer Escalation Helpline',
        timezone: 'Asia/Kolkata (IST +5:30)',
      },
    },
    {
      key: 'store.support',
      category: 'support',
      description: 'Customer helpline, WhatsApp desk, and Grievance Officer details',
      value: {
        customerCareNumber: '1800-889-4500',
        whatsappSupportNumber: '+91 98200 12345',
        grievanceEmail: 'grievance-officer@bharatecommerce.in',
      },
    },
    {
      key: 'store.policies',
      category: 'policies',
      description: 'Order fulfillment, cancellation timeouts, and reverse logistics parameters',
      value: {
        orderIdPrefix: 'ORD-',
        autoCancelUnpaidMinutes: 30,
        returnWindowDays: 7,
        lowStockThreshold: 10,
        invoiceFooterNote:
          'Computer generated tax invoice. Goods once sold are covered under 7-day return policy.',
      },
    },
  ];

  for (const s of settings) {
    await prisma.storeSettings.upsert({
      where: { key: s.key },
      update: {
        value: s.value,
        category: s.category,
        description: s.description,
      },
      create: {
        key: s.key,
        value: s.value,
        category: s.category,
        description: s.description,
      },
    });
  }
  console.log(`  Store Settings synced. Total in DB: ${await prisma.storeSettings.count()}`);
}

async function seedRolesAndPermissions() {
  console.log('Seeding RBAC Roles & Permissions...');
  const permCount = await prisma.permission.count();
  const roleCount = await prisma.role.count();
  if (permCount >= 75 && roleCount >= 7) {
    console.log(`  RBAC already initialized (${permCount} permissions, ${roleCount} roles). Skipping.`);
    return;
  }

  const modules = [
    { id: 'dashboard', name: 'Dashboard Overview' },
    { id: 'products', name: 'Products Catalog' },
    { id: 'orders', name: 'Orders Fulfillment' },
    { id: 'returns', name: 'Returns & Reverse Logistics' },
    { id: 'inventory', name: 'Inventory & Stock' },
    { id: 'coupons', name: 'Coupons & Promotions' },
    { id: 'customers', name: 'Customers Directory' },
    { id: 'deliveryPartners', name: 'Delivery Fleet' },
    { id: 'payments', name: 'Payments & Settlements' },
    { id: 'reports', name: 'Reports & Analytics' },
    { id: 'contentPages', name: 'Content & Policy Pages' },
    { id: 'taxShipping', name: 'Tax & Shipping Settings' },
    { id: 'settings', name: 'Store Configuration' },
    { id: 'staff', name: 'Staff & Roles' },
    { id: 'auditLogs', name: 'Audit Logs' },
  ];

  const actions = ['view', 'create', 'edit', 'delete', 'export'];

  // 1. Upsert Permissions (15 modules x 5 actions = 75 permissions)
  const permissionMap = new Map();
  for (const mod of modules) {
    for (const act of actions) {
      const slug = `${mod.id}:${act}`;
      const perm = await prisma.permission.upsert({
        where: { slug },
        update: {},
        create: {
          name: `${act.toUpperCase()} ${mod.name}`,
          slug,
          module: mod.id,
          description: `Permission to ${act} in ${mod.name}`,
        },
      });
      permissionMap.set(slug, perm.id);
    }
  }

  // 2. Upsert System Roles
  const roles = [
    {
      name: 'Owner',
      slug: 'owner',
      description: 'Unrestricted superadmin access across all modules, settings and financials',
      isSystem: true,
      allowed: () => true,
    },
    {
      name: 'Manager',
      slug: 'manager',
      description: 'Full store operations, product management, order fulfilment and reporting',
      isSystem: true,
      allowed: (mod, act) => !(mod === 'staff' && act === 'delete') && !(mod === 'settings' && act === 'delete'),
    },
    {
      name: 'Catalog Manager',
      slug: 'catalog-manager',
      description: 'Catalog curation, pricing, taxonomy, inventory stock and promotions',
      isSystem: true,
      allowed: (mod, act) => ['products', 'inventory', 'coupons'].includes(mod) || (act === 'view' && ['dashboard', 'reports'].includes(mod)),
    },
    {
      name: 'Support Agent',
      slug: 'support-agent',
      description: 'Customer order tracking, return requests, support tickets and customer directory',
      isSystem: true,
      allowed: (mod, act) => ['orders', 'returns', 'customers'].includes(mod) && act !== 'delete',
    },
    {
      name: 'Dispatcher',
      slug: 'dispatcher',
      description: 'Fleet logistics, delivery partner assignments, and order tracking',
      isSystem: true,
      allowed: (mod, act) => ['orders', 'deliveryPartners'].includes(mod) && act !== 'delete',
    },
    {
      name: 'Customer',
      slug: 'customer',
      description: 'Standard retail consumer registered on mobile or web storefront',
      isSystem: true,
      allowed: () => false,
    },
    {
      name: 'Delivery Rider',
      slug: 'delivery-rider',
      description: 'In-house or 3PL fleet rider executing last-mile deliveries',
      isSystem: true,
      allowed: () => false,
    },
  ];

  for (const r of roles) {
    const role = await prisma.role.upsert({
      where: { slug: r.slug },
      update: { name: r.name, description: r.description },
      create: {
        name: r.name,
        slug: r.slug,
        description: r.description,
        isSystem: r.isSystem,
      },
    });

    // Assign permissions
    for (const mod of modules) {
      for (const act of actions) {
        if (r.allowed(mod.id, act)) {
          const permId = permissionMap.get(`${mod.id}:${act}`);
          if (permId) {
            await prisma.rolePermission.upsert({
              where: {
                roleId_permissionId: {
                  roleId: role.id,
                  permissionId: permId,
                },
              },
              update: {},
              create: {
                roleId: role.id,
                permissionId: permId,
              },
            });
          }
        }
      }
    }
  }

  console.log(`  RBAC synced: ${await prisma.permission.count()} permissions, ${await prisma.role.count()} roles.`);
}

async function seedStaff() {
  console.log('Seeding Staff Accounts & Profiles...');
  const count = await prisma.staffProfile.count();
  if (count >= 6) {
    console.log(`  Staff profiles already initialized (${count} found). Skipping.`);
    return;
  }

  const staffList = [
    {
      employeeId: 'STF-01',
      name: 'Vikramaditya Sengupta',
      email: 'owner@bharatecommerce.in',
      phone: '+91 98201 11223',
      roleSlug: 'owner',
      userRole: 'STORE_OWNER',
      department: 'Executive Operations',
      emergencyContact: '+91 98201 99887',
    },
    {
      employeeId: 'STF-02',
      name: 'Ananya Deshmukh',
      email: 'ananya.ops@bharatecommerce.in',
      phone: '+91 98202 22334',
      roleSlug: 'manager',
      userRole: 'STORE_MANAGER',
      department: 'Store Operations & Fulfilment',
      emergencyContact: '+91 98202 88776',
    },
    {
      employeeId: 'STF-03',
      name: 'Karthik Ramanathan',
      email: 'karthik.cat@bharatecommerce.in',
      phone: '+91 94440 33445',
      roleSlug: 'catalog-manager',
      userRole: 'CATALOG_MANAGER',
      department: 'Merchandising & Pricing',
      emergencyContact: '+91 94440 77665',
    },
    {
      employeeId: 'STF-04',
      name: 'Pooja Sharma',
      email: 'pooja.sup@bharatecommerce.in',
      phone: '+91 98111 44556',
      roleSlug: 'support-agent',
      userRole: 'SUPPORT_LEAD',
      department: 'Customer Delight & Escalations',
      emergencyContact: '+91 98111 66554',
    },
    {
      employeeId: 'STF-05',
      name: 'Devendra Rawat',
      email: 'devendra.fleet@bharatecommerce.in',
      phone: '+91 98990 55667',
      roleSlug: 'dispatcher',
      userRole: 'ADMIN',
      department: 'Fleet Logistics & Dispatch',
      emergencyContact: '+91 98990 55443',
    },
    {
      employeeId: 'STF-06',
      name: 'Manish Gupta',
      email: 'manish.temp@bharatecommerce.in',
      phone: '+91 98220 66778',
      roleSlug: 'catalog-manager',
      userRole: 'CATALOG_MANAGER',
      department: 'Merchandising & Pricing',
      emergencyContact: '+91 98220 44332',
    },
  ];

  for (const s of staffList) {
    const roleRecord = await prisma.role.findUnique({ where: { slug: s.roleSlug } });

    // Upsert User
    const user = await prisma.user.upsert({
      where: { phone: s.phone },
      update: {
        email: s.email,
        name: s.name,
        role: s.userRole,
        roleId: roleRecord?.id,
        passwordHash: PASSWORD_HASH,
        isActive: true,
      },
      create: {
        phone: s.phone,
        email: s.email,
        name: s.name,
        role: s.userRole,
        roleId: roleRecord?.id,
        passwordHash: PASSWORD_HASH,
        isActive: true,
      },
    });

    // Upsert Staff Profile
    await prisma.staffProfile.upsert({
      where: { employeeId: s.employeeId },
      update: {
        userId: user.id,
        department: s.department,
        emergencyContact: s.emergencyContact,
      },
      create: {
        userId: user.id,
        employeeId: s.employeeId,
        department: s.department,
        emergencyContact: s.emergencyContact,
      },
    });
  }
  console.log(`  Staff profiles synced. Total in DB: ${await prisma.staffProfile.count()}`);
}

async function seedDeliveryPartners() {
  console.log('Seeding Delivery Partners & Fleet Riders (with 4-digit PIN)...');

  const riders = [
    {
      code: 'DP-001',
      name: 'Ramesh Verma',
      phone: '+91 98201 44521',
      email: 'ramesh.verma@bharatecommerce.in',
      vehicleNumber: 'MH 02 ER 8821',
      rating: 4.88,
      currentHub: 'Andheri West & Juhu Hub (Zone 1)',
    },
    {
      code: 'DP-002',
      name: 'Suresh Patil',
      phone: '+91 97654 32180',
      email: 'suresh.patil@bharatecommerce.in',
      vehicleNumber: 'MH 03 BK 5142',
      rating: 4.92,
      currentHub: 'Bandra-BKC Cluster (Zone 2)',
    },
    {
      code: 'DP-003',
      name: 'Amit Shinde',
      phone: '+91 98920 11993',
      email: 'amit.shinde@bharatecommerce.in',
      vehicleNumber: 'MH 01 EN 4092',
      rating: 4.75,
      currentHub: 'South Mumbai Heritage Hub (Zone 3)',
    },
    {
      code: 'DP-004',
      name: 'Ganesh Jadhav',
      phone: '+91 98190 77623',
      email: 'ganesh.jadhav@bharatecommerce.in',
      vehicleNumber: 'MH 04 ET 2931',
      rating: 4.81,
      currentHub: 'Powai & Central Suburbs (Zone 4)',
    },
    {
      code: 'DP-005',
      name: 'Vikram Rajput',
      phone: '+91 99302 88471',
      email: 'vikram.rajput@bharatecommerce.in',
      vehicleNumber: 'MH 02 DK 9918',
      rating: 4.69,
      currentHub: 'Borivali & North Suburbs (Zone 5)',
    },
    {
      code: 'DP-006',
      name: 'Pradeep Kamble',
      phone: '+91 98700 44129',
      email: 'pradeep.kamble@bharatecommerce.in',
      vehicleNumber: 'MH 03 FE 3319',
      rating: 4.95,
      currentHub: 'Navi Mumbai Hub (Zone 6)',
    },
  ];

  for (const r of riders) {
    // Upsert User for Rider
    await prisma.user.upsert({
      where: { phone: r.phone },
      update: {
        email: r.email,
        name: r.name,
        role: 'DELIVERY_PARTNER',
        passwordHash: PASSWORD_HASH,
        isActive: true,
      },
      create: {
        phone: r.phone,
        email: r.email,
        name: r.name,
        role: 'DELIVERY_PARTNER',
        passwordHash: PASSWORD_HASH,
        isActive: true,
      },
    });

    // Upsert DeliveryPartner
    await prisma.deliveryPartner.upsert({
      where: { code: r.code },
      update: {
        name: r.name,
        phone: r.phone,
        email: r.email,
        pinHash: DEV_PIN_HASH,
        vehicleNumber: r.vehicleNumber,
        rating: r.rating,
        currentHub: r.currentHub,
        isActive: true,
      },
      create: {
        code: r.code,
        name: r.name,
        phone: r.phone,
        email: r.email,
        pinHash: DEV_PIN_HASH,
        vehicleNumber: r.vehicleNumber,
        rating: r.rating,
        currentHub: r.currentHub,
        isActive: true,
      },
    });
  }
  console.log(`  Delivery Partners synced. Total in DB: ${await prisma.deliveryPartner.count()}`);
}

async function seedCategories() {
  console.log('Seeding Categories & Hierarchy...');
  const count = await prisma.category.count();
  if (count >= 16) {
    console.log(`  Categories already initialized (${count} found). Skipping.`);
    return;
  }

  const categoryTree = [
    {
      id: 'cat_ethnic',
      name: 'Ethnic & Festive Wear',
      slug: 'ethnic-wear',
      displayOrder: 1,
      imageUrl: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=300',
      subcategories: [
        { name: 'Banarasi Sarees', slug: 'banarasi-sarees' },
        { name: 'Kanjeevaram Silk', slug: 'kanjeevaram-silk' },
        { name: 'Chanderi Brocade', slug: 'chanderi-brocade' },
      ],
    },
    {
      id: 'cat_mens',
      name: 'Men Handloom & Kurtas',
      slug: 'mens-handloom',
      displayOrder: 2,
      imageUrl: 'https://images.unsplash.com/photo-1597983073493-88cd35cf93b0?w=300',
      subcategories: [
        { name: 'Kurta Pajama Sets', slug: 'kurta-pajama-sets' },
        { name: 'Nehru Jackets & Bandhgalas', slug: 'nehru-jackets' },
      ],
    },
    {
      id: 'cat_shawls',
      name: 'Heritage Shawls & Dupattas',
      slug: 'shawls-dupattas',
      displayOrder: 3,
      imageUrl: 'https://images.unsplash.com/photo-1601924994987-69e26d50dc26?w=300',
      subcategories: [
        { name: 'Kashmiri Pashmina', slug: 'kashmiri-pashmina' },
        { name: 'Tussar Silk Dupattas', slug: 'tussar-silk-dupattas' },
      ],
    },
    {
      id: 'cat_jewellery',
      name: 'Temple & Kundan Jewellery',
      slug: 'jewellery',
      displayOrder: 4,
      imageUrl: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=300',
      subcategories: [
        { name: 'Gold-Plated Temple Sets', slug: 'temple-sets' },
        { name: 'Jadau & Kundan Chokers', slug: 'kundan-chokers' },
      ],
    },
    {
      id: 'cat_home',
      name: 'Handcrafted Home Decor',
      slug: 'home-decor',
      displayOrder: 5,
      imageUrl: 'https://images.unsplash.com/photo-1616046229478-9901c5536a45?w=300',
      subcategories: [
        { name: 'Brass Diyas & Idols', slug: 'brass-diyas' },
        { name: 'Embroidered Cushion Covers', slug: 'cushion-covers' },
      ],
    },
  ];

  for (const cat of categoryTree) {
    const parent = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {
        name: cat.name,
        displayOrder: cat.displayOrder,
        imageUrl: cat.imageUrl,
        isActive: true,
      },
      create: {
        name: cat.name,
        slug: cat.slug,
        displayOrder: cat.displayOrder,
        imageUrl: cat.imageUrl,
        isActive: true,
      },
    });

    for (const [idx, sub] of cat.subcategories.entries()) {
      await prisma.category.upsert({
        where: { slug: sub.slug },
        update: {
          name: sub.name,
          parentId: parent.id,
          displayOrder: idx + 1,
          isActive: true,
        },
        create: {
          name: sub.name,
          slug: sub.slug,
          parentId: parent.id,
          displayOrder: idx + 1,
          isActive: true,
        },
      });
    }
  }
  console.log(`  Categories synced. Total in DB: ${await prisma.category.count()}`);
}

async function seedProducts() {
  console.log('Seeding Products, Variants, Images & Inventory (42 products)...');
  const count = await prisma.product.count();
  if (count >= 42) {
    console.log(`  Products already initialized (${count} found). Skipping.`);
    return;
  }

  const { INITIAL_PRODUCTS } = await import('../../admin/src/data/products.js');

  const categoryMap = new Map();
  const allCats = await prisma.category.findMany();
  for (const c of allCats) {
    categoryMap.set(c.slug, c.id);
  }

  const defaultCatId = categoryMap.get('ethnic-wear') || allCats[0]?.id;

  let prodCount = 0;
  for (const p of INITIAL_PRODUCTS) {
    let catId = defaultCatId;
    if (p.categoryId === 'cat_ethnic') catId = categoryMap.get('ethnic-wear') || defaultCatId;
    else if (p.categoryId === 'cat_mens') catId = categoryMap.get('mens-handloom') || defaultCatId;
    else if (p.categoryId === 'cat_shawls') catId = categoryMap.get('shawls-dupattas') || defaultCatId;
    else if (p.categoryId === 'cat_jewellery') catId = categoryMap.get('jewellery') || defaultCatId;
    else if (p.categoryId === 'cat_home') catId = categoryMap.get('home-decor') || defaultCatId;

    const slug = p.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '') + `-${p.sku.toLowerCase()}`;

    const mrpPaise = rupeesToPaise(p.mrp);
    const pricePaise = rupeesToPaise(p.price);

    const product = await prisma.product.upsert({
      where: { sku: p.sku },
      update: {
        name: p.title,
        categoryId: catId,
        brand: p.brand || 'Bharat Artisans',
        description: `${p.title} - Authentic handcrafted item sourced directly from master craftspeople across India. Tested for premium purity and ethical quality.`,
        mrpPaise,
        pricePaise,
        stock: p.stock ?? 10,
        lowStockThreshold: p.lowStockThreshold ?? 5,
        gstRate: Number(p.taxRate ?? 5),
        hsnCode: p.hsn || '6109',
        rating: p.rating ?? 4.8,
        reviewCount: p.reviewsCount ?? 12,
        specifications: {
          craft: 'Traditional Handloom',
          origin: 'Varanasi / Kanchipuram / Kashmir',
          material: 'Pure Natural Fibers',
          care: 'Dry Clean Only',
        },
        metaTitle: `${p.title} | Buy Authentic Online at BharatEcommerce`,
        metaDescription: `Shop genuine ${p.title} with verified craft certification, express delivery across India and easy 7-day returns.`,
        isActive: true,
      },
      create: {
        sku: p.sku,
        name: p.title,
        slug,
        categoryId: catId,
        brand: p.brand || 'Bharat Artisans',
        description: `${p.title} - Authentic handcrafted item sourced directly from master craftspeople across India. Tested for premium purity and ethical quality.`,
        mrpPaise,
        pricePaise,
        stock: p.stock ?? 10,
        lowStockThreshold: p.lowStockThreshold ?? 5,
        gstRate: Number(p.taxRate ?? 5),
        hsnCode: p.hsn || '6109',
        rating: p.rating ?? 4.8,
        reviewCount: p.reviewsCount ?? 12,
        specifications: {
          craft: 'Traditional Handloom',
          origin: 'Varanasi / Kanchipuram / Kashmir',
          material: 'Pure Natural Fibers',
          care: 'Dry Clean Only',
        },
        metaTitle: `${p.title} | Buy Authentic Online at BharatEcommerce`,
        metaDescription: `Shop genuine ${p.title} with verified craft certification, express delivery across India and easy 7-day returns.`,
        isActive: true,
      },
    });

    // Create Thumbnail Image if missing
    const existingImg = await prisma.productImage.findFirst({
      where: { productId: product.id },
    });
    if (!existingImg && p.image) {
      await prisma.productImage.create({
        data: {
          productId: product.id,
          url: p.image,
          altText: p.title,
          isThumbnail: true,
          displayOrder: 0,
        },
      });
    }

    // Seed Variants if defined
    if (Array.isArray(p.variants) && p.variants.length > 0) {
      for (const v of p.variants) {
        const variantSku = v.sku || `${p.sku}-${v.id}`;
        const variant = await prisma.productVariant.upsert({
          where: { sku: variantSku },
          update: {
            name: v.name,
            stock: v.stock ?? 5,
            pricePaise,
            mrpPaise,
          },
          create: {
            productId: product.id,
            sku: variantSku,
            name: v.name,
            stock: v.stock ?? 5,
            pricePaise,
            mrpPaise,
            attributes: { option: v.name },
          },
        });

        // Upsert Inventory for Variant
        await prisma.inventory.upsert({
          where: { variantId: variant.id },
          update: { quantity: v.stock ?? 5 },
          create: {
            productId: product.id,
            variantId: variant.id,
            quantity: v.stock ?? 5,
            reserved: 0,
            location: 'Central Warehouse Hub',
          },
        });
      }
    } else {
      // Upsert Base Inventory for Product without variants
      const existingInv = await prisma.inventory.findFirst({
        where: { productId: product.id, variantId: null },
      });
      if (!existingInv) {
        await prisma.inventory.create({
          data: {
            productId: product.id,
            quantity: p.stock ?? 10,
            reserved: 0,
            location: 'Central Warehouse Hub',
          },
        });
      }
    }

    prodCount++;
  }

  console.log(`  Products synced (${prodCount} processed). Total products in DB: ${await prisma.product.count()}`);
  console.log(`  Total variants in DB: ${await prisma.productVariant.count()}, inventory records: ${await prisma.inventory.count()}`);
}

async function seedBanners() {
  console.log('Seeding Promotional Banners...');
  const count = await prisma.banner.count();
  if (count >= 6) {
    console.log(`  Banners already initialized (${count} found). Skipping.`);
    return;
  }

  const { INITIAL_BANNERS } = await import('../../admin/src/data/banners.js');

  for (const b of INITIAL_BANNERS) {
    const existing = await prisma.banner.findFirst({
      where: { title: b.title },
    });
    if (!existing) {
      await prisma.banner.create({
        data: {
          title: b.title,
          subtitle: b.subtitle,
          imageUrl: b.imageUrl,
          mobileImageUrl: b.mobileImageUrl,
          targetUrl: b.targetLink || '/categories/ethnic-wear',
          position: 'HOME_HERO',
          status: 'ACTIVE',
          priority: b.displayOrder || 1,
        },
      });
    }
  }
  console.log(`  Banners synced. Total in DB: ${await prisma.banner.count()}`);
}

async function seedCoupons() {
  console.log('Seeding Coupons & Promotional Codes...');
  const { INITIAL_COUPONS } = await import('../../admin/src/data/coupons.js');

  for (const c of INITIAL_COUPONS) {
    const isPercentage = c.type === 'percentage';
    const discountValue = isPercentage ? c.value : rupeesToPaise(c.value);
    const firstOrderOnly = c.code === 'FIRSTORDER' || c.applicableFor === 'First Time Users';
    const terms = `Terms & Conditions: ${c.description}. Valid once per user account. Maximum discount cap and minimum order value apply as stated. Non-transferable and cannot be clubbed with other promotional voucher codes.`;

    // Ensure active coupons have validTo extended through 2027 to remain active in 2026 runtime
    const validToDate = c.status === 'Active'
      ? new Date('2027-12-31T23:59:59Z')
      : new Date(c.validUntil || '2024-12-31');

    const coupon = await prisma.coupon.upsert({
      where: { code: c.code },
      update: {
        description: c.description,
        terms,
        discountType: isPercentage ? 'PERCENTAGE' : 'FLAT',
        discountValue,
        minOrderPaise: rupeesToPaise(c.minOrderValue || 0),
        maxDiscountPaise: c.maxDiscount ? rupeesToPaise(c.maxDiscount) : null,
        validFrom: new Date(c.validFrom || '2025-01-01'),
        validTo: validToDate,
        usageLimit: c.usageLimit || 10000,
        perUserLimit: 1,
        firstOrderOnly,
        timesUsed: c.usedCount || 0,
        isActive: c.status === 'Active',
        deletedAt: null,
      },
      create: {
        code: c.code,
        description: c.description,
        terms,
        discountType: isPercentage ? 'PERCENTAGE' : 'FLAT',
        discountValue,
        minOrderPaise: rupeesToPaise(c.minOrderValue || 0),
        maxDiscountPaise: c.maxDiscount ? rupeesToPaise(c.maxDiscount) : null,
        validFrom: new Date(c.validFrom || '2025-01-01'),
        validTo: validToDate,
        usageLimit: c.usageLimit || 10000,
        perUserLimit: 1,
        firstOrderOnly,
        timesUsed: c.usedCount || 0,
        isActive: c.status === 'Active',
        deletedAt: null,
      },
    });

    // Link category restrictions if specified
    if (Array.isArray(c.categories) && !c.categories.includes('All')) {
      for (const catName of c.categories) {
        const cat = await prisma.category.findFirst({
          where: { name: { equals: catName, mode: 'insensitive' } },
        });
        if (cat) {
          await prisma.couponCategory.upsert({
            where: {
              couponId_categoryId: {
                couponId: coupon.id,
                categoryId: cat.id,
              },
            },
            update: {},
            create: {
              couponId: coupon.id,
              categoryId: cat.id,
            },
          });
        }
      }
    }
  }
  console.log(`  Coupons synced with Phase 11 fields. Total in DB: ${await prisma.coupon.count()}`);
}

async function seedCustomers() {
  console.log('Seeding Customers & Addresses...');

  // Always ensure documented dev customer for OTP testing (docs/database/seed-accounts.md)
  await prisma.user.upsert({
    where: { phone: '+919820188921' },
    update: {
      email: 'rahul.sharma@bharatecommerce.in',
      name: 'Rahul Sharma (Dev Customer)',
      role: 'CUSTOMER',
      membershipTier: 'Bharat Elite Club',
      isActive: true,
    },
    create: {
      phone: '+919820188921',
      email: 'rahul.sharma@bharatecommerce.in',
      name: 'Rahul Sharma (Dev Customer)',
      role: 'CUSTOMER',
      membershipTier: 'Bharat Elite Club',
      passwordHash: PASSWORD_HASH,
      isActive: true,
    },
  });

  const count = await prisma.user.count({ where: { role: 'CUSTOMER' } });
  if (count >= 26) {
    console.log(`  Customers already initialized (${count} found). Skipping.`);
    return;
  }

  const { INITIAL_CUSTOMERS } = await import('../../admin/src/data/customers.js');

  for (const c of INITIAL_CUSTOMERS) {
    const user = await prisma.user.upsert({
      where: { phone: c.phone },
      update: {
        email: c.email,
        name: c.name,
        role: 'CUSTOMER',
        membershipTier: c.tier || 'Standard',
        isActive: true,
      },
      create: {
        phone: c.phone,
        email: c.email,
        name: c.name,
        role: 'CUSTOMER',
        membershipTier: c.tier || 'Standard',
        passwordHash: PASSWORD_HASH,
        isActive: true,
      },
    });

    const existingAddr = await prisma.address.findFirst({
      where: { userId: user.id },
    });
    if (!existingAddr) {
      await prisma.address.create({
        data: {
          userId: user.id,
          type: 'HOME',
          isDefault: true,
          fullName: c.name,
          phone: c.phone,
          line1: 'Flat 402, Sea Green Apartments, Hill Road',
          landmark: 'Opposite Mehboob Studio',
          city: c.city || 'Mumbai',
          state: c.state || 'Maharashtra',
          pincode: '400050',
        },
      });
    }
  }
  // Documented Dev Customer for OTP Testing (docs/database/seed-accounts.md)
  await prisma.user.upsert({
    where: { phone: '+919820188921' },
    update: {
      email: 'rahul.sharma@bharatecommerce.in',
      name: 'Rahul Sharma (Dev Customer)',
      role: 'CUSTOMER',
      membershipTier: 'Bharat Elite Club',
      isActive: true,
    },
    create: {
      phone: '+919820188921',
      email: 'rahul.sharma@bharatecommerce.in',
      name: 'Rahul Sharma (Dev Customer)',
      role: 'CUSTOMER',
      membershipTier: 'Bharat Elite Club',
      passwordHash: PASSWORD_HASH,
      isActive: true,
    },
  });

  console.log(`  Customers synced. Total customers in DB: ${await prisma.user.count({ where: { role: 'CUSTOMER' } })}`);
  console.log(`  Addresses in DB: ${await prisma.address.count()}`);
}

async function seedOrders() {
  console.log('Seeding Sample Orders & OrderItems...');
  const count = await prisma.order.count();
  if (count >= 32) {
    console.log(`  Orders already initialized (${count} found). Skipping.`);
    return;
  }

  const { INITIAL_ORDERS } = await import('../../admin/src/data/orders.js');

  const products = await prisma.product.findMany();
  const defaultProduct = products[0];

  for (const o of INITIAL_ORDERS) {
    let customer = await prisma.user.findFirst({
      where: {
        OR: [
          { email: o.customerEmail },
          { phone: o.customerPhone },
        ],
      },
    });

    if (!customer) {
      customer = await prisma.user.create({
        data: {
          name: o.customerName || 'Retail Customer',
          email: o.customerEmail || `customer_${Date.now()}@example.in`,
          phone: o.customerPhone || `+91 98${Math.floor(10000000 + Math.random() * 90000000)}`,
          role: 'CUSTOMER',
          passwordHash: PASSWORD_HASH,
          isActive: true,
        },
      });
    }

    let paymentMethod = 'UPI';
    const pmLower = (o.paymentMethod || '').toLowerCase();
    if (pmLower.includes('cod') || pmLower.includes('cash on delivery')) paymentMethod = 'COD';
    else if (pmLower.includes('card')) paymentMethod = 'CARD';
    else if (pmLower.includes('net banking')) paymentMethod = 'NET_BANKING';

    let status = 'CONFIRMED';
    const stLower = (o.fulfillmentStatus || '').toLowerCase();
    if (stLower.includes('delivered')) status = 'DELIVERED';
    else if (stLower.includes('out for delivery')) status = 'OUT_FOR_DELIVERY';
    else if (stLower.includes('transit')) status = 'SHIPPED';
    else if (stLower.includes('processing')) status = 'PROCESSING';
    else if (stLower.includes('cancel')) status = 'CANCELLED';

    let paymentStatus = 'PAID';
    const psLower = (o.paymentStatus || '').toLowerCase();
    if (psLower.includes('pending')) paymentStatus = 'PENDING';
    else if (psLower.includes('refund')) paymentStatus = 'REFUNDED';
    else if (psLower.includes('fail')) paymentStatus = 'FAILED';

    const orderItemsData = [];
    let calculatedSubtotalPaise = 0;
    let calculatedGstPaise = 0;

    for (const item of o.items || []) {
      const matchedProd = products.find((p) => p.sku === item.sku) || defaultProduct;
      const unitPricePaise = rupeesToPaise(item.price);
      const unitMrpPaise = matchedProd.mrpPaise;
      const qty = item.quantity || 1;
      const itemTotalPaise = unitPricePaise * qty;
      const gstRate = Number(matchedProd.gstRate || 5);
      const itemGstPaise = Math.round(itemTotalPaise * (gstRate / (100 + gstRate)));

      calculatedSubtotalPaise += itemTotalPaise;
      calculatedGstPaise += itemGstPaise;

      orderItemsData.push({
        productId: matchedProd.id,
        titleSnapshot: item.title || matchedProd.name,
        skuSnapshot: item.sku || matchedProd.sku,
        quantity: qty,
        unitMrpPaise,
        unitPricePaise,
        gstRateSnapshot: gstRate,
        gstAmountPaise: itemGstPaise,
        totalPaise: itemTotalPaise,
      });
    }

    const shippingFeePaise = calculatedSubtotalPaise > 49900 ? 0 : 4000;
    const discountPaise = 0;
    const totalPaise = calculatedSubtotalPaise - discountPaise + shippingFeePaise;

    const existingOrder = await prisma.order.findUnique({
      where: { orderNumber: o.orderNumber },
    });

    if (!existingOrder) {
      await prisma.order.create({
        data: {
          orderNumber: o.orderNumber,
          customerId: customer.id,
          status,
          paymentStatus,
          paymentMethod,
          subtotalPaise: calculatedSubtotalPaise,
          discountPaise,
          shippingFeePaise,
          gstPaise: calculatedGstPaise,
          totalPaise,
          customerNotes: 'Please deliver before 6 PM if possible',
          shippingAddressSnapshot: o.shippingAddress || {
            line1: 'Flat 402, Sea Green Apts',
            city: 'Mumbai',
            state: 'Maharashtra',
            pincode: '400050',
          },
          items: {
            create: orderItemsData,
          },
        },
      });
    }
  }
  console.log(`  Orders synced. Total orders in DB: ${await prisma.order.count()}`);
  console.log(`  Order items in DB: ${await prisma.orderItem.count()}`);
}

async function enrichProductsWithTaxAndFlags() {
  console.log('Enriching Products with Tax Slabs, Flags & Status...');
  const taxSlabs = await prisma.taxSlab.findMany();
  const taxMap = new Map();
  for (const slab of taxSlabs) {
    taxMap.set(Number(slab.slabRate), slab.id);
  }

  const products = await prisma.product.findMany({
    orderBy: { createdAt: 'asc' },
  });

  for (let i = 0; i < products.length; i++) {
    const p = products[i];
    const slabId = taxMap.get(Number(p.gstRate)) || taxMap.get(5) || null;
    const isFeatured = i < 8;
    const isBestSeller = i >= 8 && i < 16;
    const isNewArrival = i >= 16 && i < 24;

    await prisma.product.update({
      where: { id: p.id },
      data: {
        taxSlabId: slabId,
        status: 'ACTIVE',
        isFeatured,
        isBestSeller,
        isNewArrival,
        specifications: p.specifications || {
          craft: 'Traditional Indian Handloom',
          origin: 'Varanasi / Kanchipuram / Kashmir',
          material: 'Pure Natural Fibers',
          care: 'Dry Clean Only',
        },
      },
    });
  }
  console.log(`  Enriched ${products.length} products with TaxSlab, flags, and specifications.`);
}

async function seedCampaigns() {
  console.log('Seeding Campaigns & Flash Sales...');
  const now = new Date();
  const startsAt = new Date(now.getTime() - 2 * 3600 * 1000); // started 2 hours ago
  const endsAt = new Date(now.getTime() + 48 * 3600 * 1000); // ends in 48 hours

  const campaign = await prisma.campaign.upsert({
    where: { slug: 'flash-sale-diwali' },
    update: {
      title: 'Diwali Mahotsav Flash Sale',
      type: 'FLASH_SALE',
      description: 'Exclusive artisanal deals with up to 40% discount for a limited period.',
      bannerUrl: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=1200',
      startsAt,
      endsAt,
      isActive: true,
    },
    create: {
      slug: 'flash-sale-diwali',
      title: 'Diwali Mahotsav Flash Sale',
      type: 'FLASH_SALE',
      description: 'Exclusive artisanal deals with up to 40% discount for a limited period.',
      bannerUrl: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=1200',
      startsAt,
      endsAt,
      isActive: true,
    },
  });

  // Attach 6 products to the flash sale campaign
  const products = await prisma.product.findMany({ take: 6 });
  for (let idx = 0; idx < products.length; idx++) {
    const prod = products[idx];
    const specialPricePaise = Math.round(prod.pricePaise * 0.85); // 15% extra flash discount
    const existing = await prisma.campaignProduct.findFirst({
      where: { campaignId: campaign.id, productId: prod.id },
    });

    if (!existing) {
      await prisma.campaignProduct.create({
        data: {
          campaignId: campaign.id,
          productId: prod.id,
          specialPricePaise,
          sortOrder: idx + 1,
        },
      });
    }
  }
  console.log(`  Campaigns synced. Total in DB: ${await prisma.campaign.count()}`);
  console.log(`  Campaign products in DB: ${await prisma.campaignProduct.count()}`);
}

async function seedHomepageSections() {
  console.log('Seeding Homepage CMS Sections (Matching Mobile Home Layout)...');
  const sections = [
    {
      type: 'BANNER_CAROUSEL',
      title: 'Hero Banners',
      subtitle: 'Festive collections & curated highlights',
      position: 1,
      isVisible: true,
      config: { autoPlayInterval: 4000, height: 220 },
    },
    {
      type: 'CATEGORY_ROW',
      title: 'Shop by Category',
      subtitle: 'Explore authentic heritage clusters',
      position: 2,
      isVisible: true,
      config: { style: 'circular_rail', limit: 8 },
    },
    {
      type: 'FLASH_SALE',
      title: 'Flash Sale',
      subtitle: 'Hurry! Limited period authentic offers',
      position: 3,
      isVisible: true,
      config: { campaignSlug: 'flash-sale-diwali', showCountdown: true },
    },
    {
      type: 'PRODUCT_GRID',
      title: 'Deals of the Day',
      subtitle: 'Handpicked handcrafted artisanal selections',
      position: 4,
      isVisible: true,
      config: { filter: 'deals', columns: 2, limit: 6 },
    },
    {
      type: 'AD_STRIP',
      title: 'Artisan Pride Strip',
      subtitle: 'Direct from master weavers of India',
      position: 5,
      isVisible: true,
      config: { bannerPosition: 'AD_STRIP' },
    },
    {
      type: 'PRODUCT_GRID',
      title: 'New Arrivals',
      subtitle: 'Freshly woven from Indian handloom hubs',
      position: 6,
      isVisible: true,
      config: { filter: 'newArrivals', columns: 2, limit: 6 },
    },
    {
      type: 'PRODUCT_GRID',
      title: 'Best Sellers',
      subtitle: 'Loved by over 50,000 discerning patrons',
      position: 7,
      isVisible: true,
      config: { filter: 'bestSellers', columns: 2, limit: 6 },
    },
    {
      type: 'FEATURED_COLLECTION',
      title: 'Handcrafted Heritage',
      subtitle: 'Masterpieces of Indian textile traditions',
      position: 8,
      isVisible: true,
      config: { categorySlug: 'ethnic-wear', limit: 4 },
    },
  ];

  for (const sec of sections) {
    const existing = await prisma.homepageSection.findFirst({
      where: { position: sec.position },
    });

    if (existing) {
      await prisma.homepageSection.update({
        where: { id: existing.id },
        data: {
          type: sec.type,
          title: sec.title,
          subtitle: sec.subtitle,
          isVisible: sec.isVisible,
          config: sec.config,
        },
      });
    } else {
      await prisma.homepageSection.create({
        data: {
          type: sec.type,
          title: sec.title,
          subtitle: sec.subtitle,
          position: sec.position,
          isVisible: sec.isVisible,
          config: sec.config,
        },
      });
    }
  }
  console.log(`  Homepage Sections synced. Total in DB: ${await prisma.homepageSection.count()}`);
}

async function main() {
  console.log('====================================================');
  console.log('🚀 Starting BharatEcommerce Database Seeding');
  console.log(`Environment: ${config.NODE_ENV}`);
  console.log('====================================================\n');

  try {
    await seedTaxSlabs();
    await seedDeliveryZones();
    await seedStoreSettings();
    await seedRolesAndPermissions();
    await seedStaff();
    await seedDeliveryPartners();
    await seedCategories();
    await seedProducts();
    await enrichProductsWithTaxAndFlags();
    await seedBanners();
    await seedCampaigns();
    await seedHomepageSections();
    await seedCoupons();
    await seedCustomers();
    await seedOrders();

    // Query live real counts for every table to guarantee 100% accurate audit output
    const [
      taxSlabsCount,
      deliveryZonesCount,
      storeSettingsCount,
      permissionsCount,
      rolesCount,
      usersCount,
      staffCount,
      partnersCount,
      categoriesCount,
      productsCount,
      variantsCount,
      imagesCount,
      bannersCount,
      campaignsCount,
      campaignProductsCount,
      sectionsCount,
      couponsCount,
      ordersCount,
      orderItemsCount,
    ] = await Promise.all([
      prisma.taxSlab.count(),
      prisma.deliveryZone.count(),
      prisma.storeSettings.count(),
      prisma.permission.count(),
      prisma.role.count(),
      prisma.user.count(),
      prisma.staffProfile.count(),
      prisma.deliveryPartner.count(),
      prisma.category.count(),
      prisma.product.count(),
      prisma.productVariant.count(),
      prisma.productImage.count(),
      prisma.banner.count(),
      prisma.campaign.count(),
      prisma.campaignProduct.count(),
      prisma.homepageSection.count(),
      prisma.coupon.count(),
      prisma.order.count(),
      prisma.orderItem.count(),
    ]);

    console.log('\n====================================================');
    console.log('📊 REAL POST-SEED DATABASE TABLE COUNTS AUDIT');
    console.log('====================================================');
    console.log(`Tax Slabs:          ${taxSlabsCount}`);
    console.log(`Delivery Zones:     ${deliveryZonesCount}`);
    console.log(`Store Settings:     ${storeSettingsCount}`);
    console.log(`Permissions:        ${permissionsCount}`);
    console.log(`Roles:              ${rolesCount}`);
    console.log(`Users (Total):      ${usersCount}`);
    console.log(`Staff Accounts:     ${staffCount}`);
    console.log(`Delivery Partners:  ${partnersCount}`);
    console.log(`Categories:         ${categoriesCount}`);
    console.log(`Products:           ${productsCount}`);
    console.log(`Product Variants:   ${variantsCount}`);
    console.log(`Product Images:     ${imagesCount}`);
    console.log(`Banners:            ${bannersCount}`);
    console.log(`Campaigns:          ${campaignsCount}`);
    console.log(`Campaign Products:  ${campaignProductsCount}`);
    console.log(`Homepage Sections:  ${sectionsCount}`);
    console.log(`Coupons:            ${couponsCount}`);
    console.log(`Orders:             ${ordersCount}`);
    console.log(`Order Items:        ${orderItemsCount}`);
    console.log('====================================================');

    console.log('\n====================================================');
    console.log('✅ Database Seeding Successfully Completed!');
    console.log('====================================================');
  } catch (error) {
    console.error('\n❌ Seeding Failed:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
