import test, { describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import { app } from '../src/app.js';
import { prisma } from '../src/db/prisma.js';

describe('Phase 12: Tax Invoice & GST Treatment Integration Tests', () => {
  const TEST_PREFIX = `TEST_P12_INV_${Date.now()}_`;
  let customerToken;
  let customerId;
  let intraStateOrderId;
  let interStateOrderId;
  let testProductId;

  before(async () => {
    const passwordHash = await bcrypt.hash('TestPass123!', 10);

    const user = await prisma.user.create({
      data: {
        name: `${TEST_PREFIX}Buyer`,
        email: `${TEST_PREFIX.toLowerCase()}buyer@test.com`,
        phone: `+9195${Math.floor(10000000 + Math.random() * 90000000)}`,
        passwordHash,
        role: 'CUSTOMER',
      },
    });
    customerId = user.id;

    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ phone: user.phone, password: 'TestPass123!' });
    customerToken = res.body.data?.accessToken;

    const cat = await prisma.category.create({
      data: {
        name: `${TEST_PREFIX}Cat`,
        slug: `${TEST_PREFIX.toLowerCase()}cat`,
      },
    });

    const prod = await prisma.product.create({
      data: {
        sku: `${TEST_PREFIX}SKU_1`,
        name: 'Handloom Cotton Kurta',
        slug: `${TEST_PREFIX.toLowerCase()}prod-1`,
        categoryId: cat.id,
        brand: 'Artisan Brand',
        description: 'Pure cotton kurta',
        mrpPaise: 200000,
        pricePaise: 105000, // ₹1,050 (taxable 100,000 + 5% GST = 5,000)
        gstRate: 5.0,
        hsnCode: '6205',
        stock: 10,
      },
    });
    testProductId = prod.id;

    // 1. Intra-State Order (Destination: Karnataka, same as store registered state)
    const intraOrder = await prisma.order.create({
      data: {
        orderNumber: `ORD_INTRA_${Date.now()}`,
        customerId,
        status: 'CONFIRMED',
        paymentStatus: 'PENDING',
        paymentMethod: 'COD',
        subtotalPaise: 105000,
        deliveryFeePaise: 4000,
        codFeePaise: 0,
        gstPaise: 5000,
        gstTotals: { totalTaxablePaise: 100000, totalGstPaise: 5000 },
        totalPaise: 109000,
        shippingAddressSnapshot: {
          fullName: 'Karnataka Buyer',
          phone: '9876543210',
          line1: '123 Indiranagar',
          city: 'Bengaluru',
          state: 'Karnataka',
          pincode: '560038',
        },
        items: {
          create: [
            {
              productId: prod.id,
              titleSnapshot: 'Handloom Cotton Kurta',
              skuSnapshot: `${TEST_PREFIX}SKU_1`,
              hsnSnapshot: '6205',
              quantity: 1,
              unitMrpPaise: 200000,
              unitPricePaise: 105000,
              gstRateSnapshot: 5.0,
              gstAmountPaise: 5000,
              taxableAmountPaise: 100000,
              totalPaise: 105000,
            },
          ],
        },
      },
    });
    intraStateOrderId = intraOrder.id;

    // 2. Inter-State Order (Destination: Maharashtra, different from store state)
    const interOrder = await prisma.order.create({
      data: {
        orderNumber: `ORD_INTER_${Date.now()}`,
        customerId,
        status: 'CONFIRMED',
        paymentStatus: 'PENDING',
        paymentMethod: 'COD',
        subtotalPaise: 105000,
        deliveryFeePaise: 4900,
        codFeePaise: 0,
        gstPaise: 5000,
        gstTotals: { totalTaxablePaise: 100000, totalGstPaise: 5000 },
        totalPaise: 109900,
        shippingAddressSnapshot: {
          fullName: 'Mumbai Buyer',
          phone: '9876543210',
          line1: '456 Bandra West',
          city: 'Mumbai',
          state: 'Maharashtra',
          pincode: '400050',
        },
        items: {
          create: [
            {
              productId: prod.id,
              titleSnapshot: 'Handloom Cotton Kurta',
              skuSnapshot: `${TEST_PREFIX}SKU_1`,
              hsnSnapshot: '6205',
              quantity: 1,
              unitMrpPaise: 200000,
              unitPricePaise: 105000,
              gstRateSnapshot: 5.0,
              gstAmountPaise: 5000,
              taxableAmountPaise: 100000,
              totalPaise: 105000,
            },
          ],
        },
      },
    });
    interStateOrderId = interOrder.id;
  });

  after(async () => {
    await prisma.orderItem.deleteMany({ where: { order: { customerId } } });
    await prisma.order.deleteMany({ where: { customerId } });
    await prisma.product.deleteMany({ where: { id: testProductId } });
    await prisma.refreshToken.deleteMany({ where: { userId: customerId } });
    await prisma.user.deleteMany({ where: { id: customerId } });
  });

  test('GET /api/v1/orders/:id/invoice correctly splits intra-state tax into CGST (50%) + SGST (50%)', async () => {
    const res = await request(app)
      .get(`/api/v1/orders/${intraStateOrderId}/invoice`)
      .set('Authorization', `Bearer ${customerToken}`)
      .expect(200);

    const inv = res.body.data;
    assert.equal(res.body.success, true);
    assert.ok(inv.invoiceNumber.startsWith('INV-'));
    assert.match(inv.taxClassification.type, /INTRA_STATE/i);

    // Intra-state split: 5% total -> 2.5% CGST + 2.5% SGST
    const line = inv.lines[0];
    assert.equal(line.hsnCode, '6205');
    assert.equal(line.taxSplit.type, 'INTRA_STATE');
    assert.equal(line.taxSplit.cgstRate, 2.5);
    assert.equal(line.taxSplit.sgstRate, 2.5);
    assert.equal(line.taxSplit.cgstPaise, 2500); // 50% of 5,000 paise
    assert.equal(line.taxSplit.sgstPaise, 2500); // 50% of 5,000 paise
    assert.equal(line.taxSplit.cgstPaise + line.taxSplit.sgstPaise, line.gstAmountPaise);

    // Statutory note present
    assert.ok(inv.taxClassification.statutoryNote);
  });

  test('GET /api/v1/orders/:id/invoice categorizes inter-state tax under 100% IGST', async () => {
    const res = await request(app)
      .get(`/api/v1/orders/${interStateOrderId}/invoice`)
      .set('Authorization', `Bearer ${customerToken}`)
      .expect(200);

    const inv = res.body.data;
    assert.equal(res.body.success, true);
    assert.match(inv.taxClassification.type, /INTER_STATE/i);

    // Inter-state: 100% IGST
    const line = inv.lines[0];
    assert.equal(line.taxSplit.type, 'INTER_STATE');
    assert.equal(line.taxSplit.igstRate, 5.0);
    assert.equal(line.taxSplit.igstPaise, 5000);
    assert.equal(inv.summary.taxSplitTotals.igstPaise, 5000);
  });
});
