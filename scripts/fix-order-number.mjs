// Fix order number generation and requiresAuth flags
import { readFileSync, writeFileSync } from 'fs';

// 1. Fix order number in order.service.js
const orderSvcPath = 'apps/api/src/modules/order/order.service.js';
let orderSvc = readFileSync(orderSvcPath, 'utf8');

// Find the sequence block and replace it
const seqStart = orderSvc.indexOf('// C. Atomic Order Sequence generation');
const seqEnd = orderSvc.indexOf('\n      // D. Create Order record');
if (seqStart !== -1 && seqEnd !== -1) {
  const replacement = `// C. Generate collision-checked random order number
      const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
      const CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
      let orderNumber;
      for (let attempt = 0; attempt < 10; attempt++) {
        const suffix = Array.from({ length: 6 }, () => CHARS[Math.floor(Math.random() * CHARS.length)]).join('');
        const candidate = \`\${orderPrefix}\${datePart}-\${suffix}\`;
        const existing = await tx.order.findUnique({ where: { orderNumber: candidate }, select: { id: true } });
        if (!existing) { orderNumber = candidate; break; }
      }
      if (!orderNumber) throw { status: 500, message: 'Could not generate unique order number. Please retry.' };`;
  orderSvc = orderSvc.slice(0, seqStart) + replacement + orderSvc.slice(seqEnd);
  writeFileSync(orderSvcPath, orderSvc);
  console.log('order.service.js: order number fixed');
  console.log('  Has CHARS:', orderSvc.includes('CHARS'));
  console.log('  Removed seqNum:', !orderSvc.includes('padStart(5'));
} else {
  console.error('Could not find sequence block. seqStart:', seqStart, 'seqEnd:', seqEnd);
  // Log nearby context
  const idx = orderSvc.indexOf('seqNum');
  console.log('seqNum context:', orderSvc.slice(Math.max(0, idx-50), idx+100));
}
