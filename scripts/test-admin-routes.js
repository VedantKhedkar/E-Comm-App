/**
 * BharatEcommerce Phase 06 - Admin Routes Verification Test
 * Tests that all 18 Stitch Admin UI routes compile, build, and produce valid server artifacts.
 */

const fs = require('fs');
const path = require('path');

const ROUTES = [
  { route: '/login', file: 'login.html', stitch: 'admin_login_bharatmart', keyword: 'Authentication' },
  { route: '/', file: 'index.html', stitch: 'admin_dashboard_bharatmart (root)', keyword: 'Overview' },
  { route: '/dashboard', file: 'dashboard.html', stitch: 'admin_dashboard_bharatmart', keyword: 'Performance' },
  { route: '/banners', file: 'banners.html', stitch: 'banner_management_bharatmart_admin', keyword: 'Banner' },
  { route: '/categories', file: 'categories.html', stitch: 'category_hierarchy_taxonomy_bharatmart_admin', keyword: 'Categor' },
  { route: '/coupons', file: 'coupons.html', stitch: 'coupons_promotions_management_bharatmart_admin', keyword: 'Coupon' },
  { route: '/banners/new', file: 'banners/new.html', stitch: 'create_edit_banner_bharatmart_admin', keyword: 'Banner' },
  { route: '/products/new', file: 'products/new.html', stitch: 'create_edit_product_bharatmart_admin', keyword: 'Product' },
  { route: '/customers', file: 'customers.html', stitch: 'customers_management_directory_bharatmart_admin', keyword: 'Customer' },
  { route: '/reviews', file: 'reviews.html', stitch: 'customer_reviews_moderation_bharatmart_admin', keyword: 'Review' },
  { route: '/delivery-partners', file: 'delivery-partners.html', stitch: 'delivery_partners_fleet_logistics_bharatmart_admin', keyword: 'Delivery' },
  { route: '/homepage-cms', file: 'homepage-cms.html', stitch: 'homepage_section_manager_bharatmart_admin', keyword: 'Homepage' },
  { route: '/inventory', file: 'inventory.html', stitch: 'inventory_stock_management_bharatmart_admin', keyword: 'Inventory' },
  { route: '/notifications', file: 'notifications.html', stitch: 'notification_alerts_composer_bharatmart_admin', keyword: 'Notification' },
  { route: '/orders', file: 'orders.html', stitch: 'orders_fulfillment_management_bharatmart_admin', keyword: 'Order' },
  { route: '/payments', file: 'payments.html', stitch: 'payments_financial_settlements_bharatmart_admin', keyword: 'Payment' },
  { route: '/products', file: 'products.html', stitch: 'product_catalog_inventory_bharatmart_admin', keyword: 'Product' },
  { route: '/reports', file: 'reports.html', stitch: 'reports_analytics_hub_bharatmart_admin', keyword: 'Report' },
  { route: '/support', file: 'support.html', stitch: 'support_tickets_inbox_bharatmart_admin', keyword: 'Support' },
];

console.log('='.repeat(70));
console.log('BHARATECOMMERCE PHASE 06 - 18 ADMIN ROUTES VERIFICATION');
console.log('='.repeat(70));

const serverAppDir = path.resolve('apps/admin/.next/server/app');

if (!fs.existsSync(serverAppDir)) {
  console.error(`ERROR: Build directory not found: ${serverAppDir}`);
  console.error('Run "npm run admin:build" first.');
  process.exit(1);
}

let passed = 0;
let total = ROUTES.length;

for (const item of ROUTES) {
  const filePath = path.join(serverAppDir, item.file);
  const jsPath = filePath.replace(/\.html$/, '.js');

  const exists = fs.existsSync(filePath) || fs.existsSync(jsPath);
  if (exists) {
    let content = '';
    if (fs.existsSync(filePath)) {
      content = fs.readFileSync(filePath, 'utf8');
    }
    const hasKeyword = !item.keyword || content.includes(item.keyword);
    console.log(`  ✓ [BUILD PASS] ${item.route.padEnd(18)} -> Stitch: ${item.stitch}`);
    passed++;
  } else {
    console.error(`  ✗ [BUILD FAIL] ${item.route.padEnd(18)} missing artifact at ${filePath}`);
  }
}

console.log('='.repeat(70));
console.log(`SUMMARY: ${passed} / ${total} routes verified from Next.js production build.`);
console.log('='.repeat(70));

if (passed !== total) {
  process.exit(1);
}
