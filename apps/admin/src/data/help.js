/**
 * BharatEcommerce - Help, Operational Guides and Documentation Dataset
 * Common administrative workflows, shortcuts and escalation contacts.
 */

export const KEYBOARD_SHORTCUTS = [
  { key: 'Ctrl + K / Cmd + K', action: 'Global Search across Catalog, Orders & Patrons' },
  { key: 'Ctrl + Shift + P', action: 'Quick Navigate to Add New Product Form' },
  { key: 'Ctrl + Shift + O', action: 'Open Orders & Dispatch Management Workbench' },
  { key: 'Ctrl + Shift + R', action: 'Open Returns & Reverse Logistics Queue' },
  { key: 'Ctrl + Shift + B', action: 'Create New Campaign Banner' },
  { key: 'Esc', action: 'Close any active slide-in drawer or modal dialog' },
];

export const INITIAL_HELP_ARTICLES = [
  {
    id: 'help-01',
    category: 'Orders & Dispatch',
    title: 'How to process daily pending orders and assign 3PL couriers',
    summary: 'Step-by-step dispatch workflow from payment capture to manifest generation.',
    content: `### Daily Order Fulfillment Guide:
1. **Navigate to Orders**: Go to '/orders' from the sidebar.
2. **Review Pending Dispatch**: Click on the 'Pending Dispatch' tab to inspect orders waiting for fulfillment before the 4:00 PM cutoff.
3. **Assign Delivery Carrier**: Click on an order to open the side inspector. Click 'Assign Carrier' and choose Delhivery, BlueDart, Shadowfax, or a local city fleet rider.
4. **Print Shipping Label**: Download the shipping label and tax invoice. Attach it securely to the parcel.
5. **Mark Dispatched**: Once picked up by the courier rider, mark the order as 'In Transit'. Tracking links automatically sync to the customer's mobile app.`,
  },
  {
    id: 'help-02',
    category: 'Returns & Reverse Logistics',
    title: 'Processing customer return requests and instant UPI refunds',
    summary: 'Guidelines on inspection, reverse courier booking, and refund disbursements.',
    content: `### Managing Customer Returns:
1. **Review Return Queue**: Go to '/returns'. Filter by 'Requested' to review newly raised return tickets.
2. **Inspect Reason & Defect Photos**: Open the Return Detail drawer to view the customer explanation and uploaded photos.
3. **Approve or Reject**:
   - If genuine transit damage or manufacturing defect within 7 days, click **Approve Return**.
   - If rejected (e.g. exceeded return window or physical misuse), click **Reject Return** and provide an explanatory note for the customer.
4. **Schedule Reverse Pickup**: Assign a courier partner (Delhivery Surface / BlueDart) for doorstep collection.
5. **QC Gatekeeping**: When the item arrives at the local hub, mark it as **Received**.
6. **Disburse Refund**: Select the refund method (UPI, original card, or store credit) and confirm. An official UTR is recorded in the audit trail.`,
  },
  {
    id: 'help-03',
    category: 'Catalog & GST Slabs',
    title: 'Configuring Indian GST tax slabs (0%, 5%, 18%, 40% & special rates) and HSN codes',
    summary: 'Ensuring correct tax invoices and compliance with Central and State GST rules (Post-2025 reforms).',
    content: `### GST Configuration & Invoicing:
- **Statutory Main Slabs**: Access '/tax-shipping' to review active tax rates. Note: Former 12% and 28% slabs were abolished under GST Council reforms. Ensure products carry correct HSN codes:
  - **HSN 1001 / 0%**: Grains, pulses, and unbranded staples.
  - **HSN 6109 / 5%**: Everyday apparel, basic footwear, pantry staples, and medicines.
  - **HSN 8518 / 18%**: Consumer electronics, audio, personal care, smartwatches, and branded lifestyle.
  - **HSN 2202 / 40%**: De-merit goods, aerated sweetened beverages, tobacco, and high-capacity luxury items.
  - **Special Rates**: 3% for fine jewelry & gold (HSN 7113); 0.25% for cut & polished diamonds (HSN 7102).
- **Product Setup**: In '/products/new', enter the selling price (which is GST-inclusive) and select the corresponding GST slab. The system automatically calculates CGST + SGST or IGST for the customer tax invoice.`,
  },
  {
    id: 'help-04',
    category: 'Promotions & Coupons',
    title: 'Setting up festive coupons and Minimum Order Value (MOV) rules',
    summary: 'Drive sales while safeguarding gross margins with burn meters and discount caps.',
    content: `### Creating High-Impact Promotions:
1. **Navigate to Coupons**: Go to '/coupons' and click '+ Create New Coupon'.
2. **Discount Types**:
   - **Percentage (%)**: e.g., 'BHARAT10' for 10% off. Always specify a 'Max Discount Cap' (e.g., ₹200) to protect margin.
   - **Flat (₹)**: e.g., 'FESTIVE500' for flat ₹500 off.
3. **Minimum Order Value (MOV)**: Set MOV (e.g., ₹2,499) to ensure high average order value.
4. **Schedule & Burn Meter**: Define campaign start and expiry dates. The live dashboard tracks redemptions and budget burn in real time.`,
  },
  {
    id: 'help-05',
    category: 'Security & RBAC',
    title: 'Role-based access control (RBAC) and audit log tracking',
    summary: 'Managing staff permissions across catalog, orders, finance, and settings.',
    content: `### Admin Security & Staff Access:
- **Role Hierarchy**:
  - **Owner**: Complete unrestricted access to financial accounts, settings, and staff roles.
  - **Manager**: Operational control over catalog, inventory, orders, returns, and coupons.
  - **Catalog Manager**: Restricted strictly to products, categories, stock levels, and banners.
  - **Support Agent**: Handles customer orders, returns, reviews, and support tickets.
  - **Dispatcher**: Manages fleet riders, reverse pickups, and consignment manifests.
- **Permission Matrix**: In '/staff', edit the role permission matrix to fine-tune view, create, edit, delete, and export permissions.
- **Audit Logs**: Every mutation (price edit, stock change, status transition, refund) is automatically written to '/audit-logs' with the user's name, timestamp, and before/after diff.`,
  },
];
