/**
 * BharatEcommerce - Staff Accounts and Role-Based Access Control (RBAC)
 * Permission matrix (modules x actions) and staff directory with Indian admin profiles.
 */

export const INITIAL_STAFF = [
  {
    id: 'STF-01',
    name: 'Vikramaditya Sengupta',
    email: 'owner@bharatecommerce.in',
    phone: '+91 98201 11223',
    role: 'Owner',
    department: 'Executive Operations',
    status: 'Active',
    lastLogin: 'Just now',
    lastLoginIp: '103.21.124.8 (Bengaluru, IN)',
    mfaEnabled: true,
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150',
    joinedDate: '2023-08-15',
  },
  {
    id: 'STF-02',
    name: 'Ananya Deshmukh',
    email: 'ananya.ops@bharatecommerce.in',
    phone: '+91 98202 22334',
    role: 'Manager',
    department: 'Store Operations & Fulfilment',
    status: 'Active',
    lastLogin: 'Today, 14:32 IST',
    lastLoginIp: '103.21.124.9 (Bengaluru, IN)',
    mfaEnabled: true,
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150',
    joinedDate: '2023-11-01',
  },
  {
    id: 'STF-03',
    name: 'Karthik Ramanathan',
    email: 'karthik.cat@bharatecommerce.in',
    phone: '+91 94440 33445',
    role: 'Catalog Manager',
    department: 'Merchandising & Pricing',
    status: 'Active',
    lastLogin: 'Today, 11:15 IST',
    lastLoginIp: '49.207.210.45 (Chennai, IN)',
    mfaEnabled: true,
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
    joinedDate: '2024-01-10',
  },
  {
    id: 'STF-04',
    name: 'Pooja Sharma',
    email: 'pooja.sup@bharatecommerce.in',
    phone: '+91 98111 44556',
    role: 'Support Agent',
    department: 'Customer Delight & Escalations',
    status: 'Active',
    lastLogin: 'Today, 15:45 IST',
    lastLoginIp: '157.48.192.12 (Delhi, IN)',
    mfaEnabled: true,
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150',
    joinedDate: '2024-02-15',
  },
  {
    id: 'STF-05',
    name: 'Devendra Rawat',
    email: 'devendra.fleet@bharatecommerce.in',
    phone: '+91 98990 55667',
    role: 'Dispatcher',
    department: 'Warehouse Logistics & Fleet',
    status: 'Active',
    lastLogin: 'Yesterday, 18:20 IST',
    lastLoginIp: '103.45.18.99 (Noida, IN)',
    mfaEnabled: false,
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150',
    joinedDate: '2024-03-01',
  },
  {
    id: 'STF-06',
    name: 'Manish Gupta',
    email: 'manish.temp@bharatecommerce.in',
    phone: '+91 98220 66778',
    role: 'Catalog Manager',
    department: 'Contract Merchandising',
    status: 'Inactive',
    lastLogin: '12 Oct 2024, 09:10 IST',
    lastLoginIp: '182.72.10.33 (Pune, IN)',
    mfaEnabled: false,
    avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150',
    joinedDate: '2024-04-10',
  },
];

export const INITIAL_ROLES = [
  'Owner',
  'Manager',
  'Catalog Manager',
  'Support Agent',
  'Dispatcher',
];

export const MODULES_LIST = [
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

export const ACTIONS_LIST = ['view', 'create', 'edit', 'delete', 'export'];

/**
 * Default permission matrix mapping Role -> Module -> { view, create, edit, delete, export }
 */
export const DEFAULT_PERMISSIONS = {
  Owner: MODULES_LIST.reduce((acc, mod) => {
    acc[mod.id] = { view: true, create: true, edit: true, delete: true, export: true };
    return acc;
  }, {}),
  Manager: MODULES_LIST.reduce((acc, mod) => {
    const isRestricted = ['settings', 'staff', 'auditLogs'].includes(mod.id);
    acc[mod.id] = {
      view: true,
      create: !isRestricted,
      edit: !isRestricted,
      delete: false,
      export: true,
    };
    return acc;
  }, {}),
  'Catalog Manager': MODULES_LIST.reduce((acc, mod) => {
    const isCatalog = ['products', 'inventory', 'coupons', 'categories'].includes(mod.id);
    acc[mod.id] = {
      view: isCatalog || mod.id === 'dashboard',
      create: isCatalog,
      edit: isCatalog,
      delete: isCatalog,
      export: isCatalog,
    };
    return acc;
  }, {}),
  'Support Agent': MODULES_LIST.reduce((acc, mod) => {
    const isSupport = ['orders', 'returns', 'customers', 'reviews', 'support'].includes(mod.id);
    acc[mod.id] = {
      view: isSupport || mod.id === 'dashboard',
      create: isSupport,
      edit: isSupport,
      delete: false,
      export: false,
    };
    return acc;
  }, {}),
  Dispatcher: MODULES_LIST.reduce((acc, mod) => {
    const isDispatch = ['orders', 'returns', 'deliveryPartners', 'inventory'].includes(mod.id);
    acc[mod.id] = {
      view: isDispatch || mod.id === 'dashboard',
      create: isDispatch,
      edit: isDispatch,
      delete: false,
      export: false,
    };
    return acc;
  }, {}),
};
