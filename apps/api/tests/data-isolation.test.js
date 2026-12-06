import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import { app } from '../src/app.js';
import { prisma } from '../src/db/prisma.js';
import { createTestSession } from './helpers/authTestHelper.js';

describe('Customer Data Isolation Regression Suite', () => {
  const PREFIX = `TEST_ISOLATION_${Date.now()}_`;
  let customerA;
  let customerB;
  let tokenA;
  let tokenB;
  let addressA;
  let product;
  let variant;
  let cartItemA;
  let orderA;
  let ticketA;

  before(async () => {
    const passwordHash = await bcrypt.hash('TestPass123!', 10);
    customerA = await prisma.user.create({
      data: {
        name: `${PREFIX}CustA`,
        email: `${PREFIX.toLowerCase()}a@test.com`,
        phone: `+9198${Math.floor(10000000 + Math.random() * 90000000)}`,
        passwordHash,
        role: 'CUSTOMER',
      },
    });
    customerB = await prisma.user.create({
      data: {
        name: `${PREFIX}CustB`,
        email: `${PREFIX.toLowerCase()}b@test.com`,
        phone: `+9197${Math.floor(10000000 + Math.random() * 90000000)}`,
        passwordHash,
        role: 'CUSTOMER',
      },
    });

    tokenA = (await createTestSession(customerA, 'customer')).accessToken;
    tokenB = (await createTestSession(customerB, 'customer')).accessToken;

    addressA = await prisma.address.create({
      data: {
        userId: customerA.id,
        name: `${PREFIX}AddrA`,
        phone: customerA.phone,
        line1: '101 Test Street',
        city: 'Pune',
        state: 'Maharashtra',
        pincode: '411001',
        type: 'HOME',
        isDefault: true,
      },
    });

    const cat = await prisma.category.create({
      data: {
        name: `${PREFIX}Cat`,
        slug: `${PREFIX.toLowerCase()}cat`,
        isActive: true,
      },
    });

    product = await prisma.product.create({
      data: {
        name: `${PREFIX}Prod`,
        slug: `${PREFIX.toLowerCase()}prod`,
        sku: `${PREFIX}SKU`,
        brand: 'TestBrand',
        categoryId: cat.id,
        mrpPaise: 150000,
        sellingPricePaise: 100000,
        status: 'ACTIVE',
        isActive: true,
      },
    });

    variant = await prisma.productVariant.create({
      data: {
        productId: product.id,
        sku: `${PREFIX}VAR`,
        title: 'Standard',
        mrpPaise: 150000,
        sellingPricePaise: 100000,
        isActive: true,
      },
    });

    await prisma.inventory.create({
      data: {
        productId: product.id,
        variantId: variant.id,
        stockOnHand: 10,
      },
    });

    const cartRes = await request(app)
      .post('/api/v1/cart/items')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ variantId: variant.id, quantity: 1 });
    assert.equal(cartRes.status, 200);
    cartItemA = cartRes.body.data.cart.items[0];

    orderA = await prisma.order.create({
      data: {
        orderNumber: `${PREFIX}ORD1`,
        customerId: customerA.id,
        status: 'PLACED',
        paymentStatus: 'PENDING',
        paymentMethod: 'COD',
        subtotalPaise: 100000,
        gstPaise: 0,
        totalPaise: 100000,
        shippingAddressSnapshot: {
          name: addressA.name,
          phone: addressA.phone,
          line1: addressA.line1,
          city: addressA.city,
          state: addressA.state,
          pincode: addressA.pincode,
        },
      },
    });

    ticketA = await prisma.supportTicket.create({
      data: {
        ticketNumber: `${PREFIX}TKT1`,
        customerId: customerA.id,
        subject: `${PREFIX}Help`,
        category: 'ORDER',
      },
    });
  });

  after(async () => {
    await prisma.ticketMessage.deleteMany({ where: { ticketId: ticketA.id } });
    await prisma.supportTicket.deleteMany({ where: { id: ticketA.id } });
    await prisma.order.deleteMany({ where: { id: orderA.id } });
    await prisma.cartItem.deleteMany({ where: { userId: customerA.id } });
    await prisma.cart.deleteMany({ where: { userId: customerA.id } });
    await prisma.inventory.deleteMany({ where: { productId: product.id } });
    await prisma.productVariant.deleteMany({ where: { productId: product.id } });
    await prisma.product.deleteMany({ where: { id: product.id } });
    await prisma.category.deleteMany({ where: { slug: `${PREFIX.toLowerCase()}cat` } });
    await prisma.address.deleteMany({ where: { userId: customerA.id } });
    await prisma.refreshToken.deleteMany({ where: { userId: { in: [customerA.id, customerB.id] } } });
    await prisma.user.deleteMany({ where: { id: { in: [customerA.id, customerB.id] } } });
  });

  it('denies Customer B access to Customer A address', async () => {
    const res = await request(app)
      .delete(`/api/v1/me/addresses/${addressA.id}`)
      .set('Authorization', `Bearer ${tokenB}`);
    assert.ok([403, 404].includes(res.status), `Expected 403/404, got ${res.status}`);
  });

  it('denies Customer B access to Customer A cart line item', async () => {
    const res = await request(app)
      .delete(`/api/v1/cart/items/${cartItemA.id}`)
      .set('Authorization', `Bearer ${tokenB}`);
    assert.ok([403, 404].includes(res.status), `Expected 403/404, got ${res.status}`);
  });

  it('denies Customer B access to Customer A order', async () => {
    const res = await request(app)
      .get(`/api/v1/orders/${orderA.id}`)
      .set('Authorization', `Bearer ${tokenB}`);
    assert.ok([403, 404].includes(res.status), `Expected 403/404, got ${res.status}`);
  });

  it('denies Customer B access to Customer A support ticket', async () => {
    const res = await request(app)
      .get(`/api/v1/support/tickets/${ticketA.id}`)
      .set('Authorization', `Bearer ${tokenB}`);
    assert.ok([403, 404].includes(res.status), `Expected 403/404, got ${res.status}`);
  });

  it('reports review eligibility false for unpurchased product', async () => {
    const res = await request(app)
      .get(`/api/v1/reviews/eligibility?productId=${product.id}`)
      .set('Authorization', `Bearer ${tokenB}`);
    assert.equal(res.status, 200);
    assert.equal(res.body.data.eligible, false);
  });
});
