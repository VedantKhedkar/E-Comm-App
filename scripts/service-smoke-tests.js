#!/usr/bin/env node
/**
 * scripts/service-smoke-tests.js
 * Runs a quick smoke test against the live API for every mobile service.
 * Requires the API server to be running (pnpm api:dev).
 *
 * Usage: node scripts/service-smoke-tests.js
 */

const BASE_URL = process.env.API_URL || 'http://localhost:4000/api/v1';

async function req(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  return { status: res.status, ok: res.ok, body: await res.json().catch(() => null) };
}

const results = [];

function pass(name) { results.push({ name, status: 'PASS' }); }
function fail(name, msg) { results.push({ name, status: 'FAIL', msg }); }

async function run() {
  // Public endpoints
  try {
    const r = await req('/health');
    r.ok ? pass('GET /health') : fail('GET /health', `HTTP ${r.status}`);
  } catch (e) { fail('GET /health', e.message); }

  try {
    const r = await req('/categories?limit=5');
    r.ok ? pass('GET /categories') : fail('GET /categories', `HTTP ${r.status}`);
  } catch (e) { fail('GET /categories', e.message); }

  try {
    const r = await req('/products?limit=5');
    r.ok ? pass('GET /products') : fail('GET /products', `HTTP ${r.status}`);
  } catch (e) { fail('GET /products', e.message); }

  try {
    const r = await req('/home');
    r.ok ? pass('GET /home') : fail('GET /home', `HTTP ${r.status}`);
  } catch (e) { fail('GET /home', e.message); }

  try {
    const r = await req('/banners?position=HOME_HERO');
    r.ok ? pass('GET /banners') : fail('GET /banners', `HTTP ${r.status}`);
  } catch (e) { fail('GET /banners', e.message); }

  try {
    const r = await req('/store/public-info');
    r.ok ? pass('GET /store/public-info') : fail('GET /store/public-info', `HTTP ${r.status}`);
  } catch (e) { fail('GET /store/public-info', e.message); }

  try {
    const r = await req('/pages');
    r.ok ? pass('GET /pages') : fail('GET /pages', `HTTP ${r.status}`);
  } catch (e) { fail('GET /pages', e.message); }

  try {
    const r = await req('/config/reasons');
    r.ok ? pass('GET /config/reasons') : fail('GET /config/reasons', `HTTP ${r.status}`);
  } catch (e) { fail('GET /config/reasons', e.message); }

  // Protected endpoints must return 401 without token
  for (const path of [
    '/cart',
    '/wishlist',
    '/addresses',
    '/orders',
    '/me/profile',
    '/returns',
    '/notifications',
    '/support/tickets',
    '/delivery/dashboard',
    '/delivery/orders',
    '/delivery/earnings',
    '/delivery/history',
    '/admin/delivery-partners',
    '/admin/delivery/cod-matrix',
    '/auth/me',
  ]) {
    try {
      const r = await req(path);
      r.status === 401 ? pass(`GET ${path} → 401 (correct)`) : fail(`GET ${path}`, `Expected 401, got ${r.status}`);
    } catch (e) { fail(`GET ${path}`, e.message); }
  }

  // Print results
  const passed = results.filter(r => r.status === 'PASS').length;
  const failed = results.filter(r => r.status === 'FAIL').length;
  console.log('\n=== Service Smoke Tests ===');
  for (const r of results) {
    const icon = r.status === 'PASS' ? '✅' : '❌';
    console.log(`${icon} ${r.name}${r.msg ? ` — ${r.msg}` : ''}`);
  }
  console.log(`\n${passed}/${results.length} passed${failed > 0 ? ` (${failed} FAILED)` : ''}`);
  if (failed > 0) process.exit(1);
}

run().catch(e => { console.error(e); process.exit(1); });
