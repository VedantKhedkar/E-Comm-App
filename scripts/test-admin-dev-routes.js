/**
 * BharatEcommerce Phase 06 - Comprehensive Dev Server Route Verification
 * Tests ALL sidebar and topbar routes against `next dev` (live dev server).
 */

const { spawn, execSync } = require('child_process');
const http = require('http');
const path = require('path');
const fs = require('fs');

const PORT = 3088;
const BASE_URL = `http://127.0.0.1:${PORT}`;

// Every single route in Sidebar + TopBar + Dynamic routes + Unbuilt modules
const ROUTES_TO_TEST = [
  // Core & Shell
  { route: '/login', name: 'Admin Login Authentication', type: 'Real Screen' },
  { route: '/', name: 'Store Overview (Root)', type: 'Real Screen' },
  { route: '/dashboard', name: 'Store Overview & Performance', type: 'Real Screen' },

  // Sidebar Primary Modules
  { route: '/banners', name: 'Banner Management', type: 'Real Screen' },
  { route: '/banners/new', name: 'Create/Edit Banner', type: 'Real Screen' },
  { route: '/categories', name: 'Categories Hierarchy', type: 'Real Screen' },
  { route: '/products', name: 'Product Catalog', type: 'Real Screen' },
  { route: '/products/new', name: 'Create New Product', type: 'Real Screen' },
  { route: '/products/prod-001/edit', name: 'Edit Product (Dynamic Route)', type: 'Real Screen' },
  { route: '/inventory', name: 'Inventory & Stock Management', type: 'Real Screen' },
  { route: '/orders', name: 'Orders Fulfillment', type: 'Real Screen' },
  { route: '/customers', name: 'Customers Directory', type: 'Real Screen' },
  { route: '/delivery-partners', name: 'Delivery Partners & Fleet', type: 'Real Screen' },
  { route: '/coupons', name: 'Promotions & Coupons', type: 'Real Screen' },
  { route: '/payments', name: 'Payments & Settlements', type: 'Real Screen' },
  { route: '/reports', name: 'Reports & Analytics Hub', type: 'Real Screen' },
  { route: '/reviews', name: 'Customer Reviews Moderation', type: 'Real Screen' },
  { route: '/support', name: 'Support Tickets Inbox', type: 'Real Screen' },
  { route: '/notifications', name: 'Notifications & Alerts Composer', type: 'Real Screen' },
  { route: '/homepage-cms', name: 'Homepage Section Manager', type: 'Real Screen' },

  // Phase 06B Built Screens (Real Screens)
  { route: '/returns', name: 'Returns & Reverse Logistics', type: 'Real Screen' },
  { route: '/content-pages', name: 'Content & Policy Pages CMS', type: 'Real Screen' },
  { route: '/tax-shipping', name: 'Delivery & Tax Settings', type: 'Real Screen' },
  { route: '/settings', name: 'Store Configuration & Branding', type: 'Real Screen' },
  { route: '/staff', name: 'Staff & Role-Based Access Control', type: 'Real Screen' },
  { route: '/audit-logs', name: 'System Security & Audit Logs', type: 'Real Screen' },
  { route: '/help', name: 'Store Owner Help & Documentation', type: 'Real Screen' },
];

function fetchRoute(urlPath) {
  return new Promise((resolve, reject) => {
    const req = http.get(`${BASE_URL}${urlPath}`, { timeout: 10000 }, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => resolve({ statusCode: res.statusCode, body: data }));
    });
    req.on('error', reject);
    req.on('timeout', () => {
      req.destroy();
      reject(new Error('HTTP request timeout'));
    });
  });
}

function wait(ms) {
  return new Promise((res) => setTimeout(res, ms));
}

async function run() {
  console.log('='.repeat(75));
  console.log('BHARATECOMMERCE PHASE 06 - DEV SERVER ROUTE AUDIT (ALL SIDEBAR & TOPBAR)');
  console.log('='.repeat(75));

  // 1. Delete apps/admin/.next
  const nextDir = path.resolve('apps/admin/.next');
  if (fs.existsSync(nextDir)) {
    console.log('1. Deleting stale apps/admin/.next cache directory...');
    fs.rmSync(nextDir, { recursive: true, force: true });
    console.log('   ✓ Cache deleted.');
  }

  // 2. Start next dev
  console.log(`2. Starting Next.js DEV server on port ${PORT}...`);
  const devServer = spawn(
    'node',
    [path.resolve('node_modules/next/dist/bin/next'), 'dev', 'apps/admin', '-p', String(PORT)],
    {
      stdio: ['ignore', 'pipe', 'pipe'],
      shell: false,
    }
  );

  devServer.stdout.on('data', (d) => {
    const text = d.toString().trim();
    console.log(`   [DevServer] ${text.split('\n')[0]}`);
  });

  devServer.stderr.on('data', (d) => {
    console.error(`   [DevServer Error] ${d.toString().trim()}`);
  });

  // 3. Poll for server readiness
  console.log('3. Waiting for Next.js dev server readiness...');
  let ready = false;
  for (let i = 0; i < 30; i++) {
    await wait(1000);
    try {
      const res = await fetchRoute('/login');
      if (res.statusCode === 200) {
        ready = true;
        console.log(`   ✓ Dev server ready on ${BASE_URL} (probe returned HTTP 200 after ${i + 1}s).`);
        break;
      }
    } catch (err) {
      if (i % 5 === 0) console.log(`   [Probe Attempt ${i+1}] Error: ${err.message}`);
    }
  }

  if (!ready) {
    console.error('✗ ERROR: Dev server failed to respond within 30 seconds.');
    devServer.kill();
    process.exit(1);
  }

  // 4. Test every route
  console.log('\n4. Testing each route against live DEV server:');
  console.log('-'.repeat(75));
  let passed = 0;
  let failed = 0;

  for (const item of ROUTES_TO_TEST) {
    try {
      const res = await fetchRoute(item.route);
      const isOk = res.statusCode === 200;
      const hasError = res.body.includes('Internal Server Error') || res.body.includes('Application error');

      if (isOk && !hasError) {
        console.log(
          `  ✓ [HTTP 200 OK]  ${item.route.padEnd(26)} | ${item.name.padEnd(32)} | [${item.type}]`
        );
        passed++;
      } else {
        console.error(
          `  ✗ [HTTP ${res.statusCode} FAIL] ${item.route.padEnd(26)} | ${item.name} | Server error encountered!`
        );
        console.error(`     Preview: ${res.body.substring(0, 200)}...`);
        failed++;
      }
    } catch (err) {
      console.error(`  ✗ [NETWORK FAIL] ${item.route.padEnd(26)} | ${err.message}`);
      failed++;
    }
  }

  console.log('-'.repeat(75));
  console.log(`SUMMARY: ${passed} / ${ROUTES_TO_TEST.length} routes succeeded on next dev server.`);
  console.log(`         ${failed} failed.`);
  console.log('='.repeat(75));

  devServer.kill();
  try {
    execSync(`taskkill /F /T /PID ${devServer.pid}`);
  } catch (_) {}

  if (failed > 0) {
    process.exit(1);
  }
}

run();
