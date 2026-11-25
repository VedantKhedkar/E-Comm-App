const RAW_ORDERS = [
  {
    id: 'BHR-ORD-9981',
    orderNumber: '#BHR-9981-ORD',
    customerName: 'Rahul Sharma',
    customerEmail: 'rahul.sharma@gmail.com',
    customerPhone: '+91 98201 88921',
    shippingAddress: {
      addressLine1: 'Flat 402, Sea Green Apts',
      addressLine2: 'Perry Cross Road, Bandra West',
      city: 'Mumbai',
      state: 'Maharashtra',
      pincode: '400050',
    },
    totalAmount: 31499,
    itemsCount: 1,
    paymentMethod: 'Cash on Delivery (COD)',
    paymentStatus: 'Pending Collection',
    fulfillmentStatus: 'In Transit',
    assignedPartner: 'Ramesh Verma (BLC-8841)',
    partnerPhone: '+91 98201 55432',
    createdAt: '2026-11-16T10:30:00Z',
    items: [
      {
        id: 'prod_1',
        title: 'Banarasi Katan Pure Silk Zari Saree',
        sku: 'BHR-SKU-992-BLU',
        quantity: 1,
        price: 31499,
      },
    ],
  },
  {
    id: 'BHR-ORD-9980',
    orderNumber: '#BHR-9980-ORD',
    customerName: 'Ananya Deshmukh',
    customerEmail: 'ananya.d@outlook.com',
    customerPhone: '+91 98192 44321',
    shippingAddress: {
      addressLine1: 'Bungalow 14, Mount Mary Road',
      addressLine2: 'Bandra West',
      city: 'Mumbai',
      state: 'Maharashtra',
      pincode: '400050',
    },
    totalAmount: 19998,
    itemsCount: 2,
    paymentMethod: 'Prepaid (RuPay Card)',
    paymentStatus: 'Paid Online',
    fulfillmentStatus: 'Confirmed',
    assignedPartner: 'Unassigned',
    createdAt: '2026-11-16T11:15:00Z',
    items: [
      {
        id: 'prod_2',
        title: 'Kanjeevaram Silk Pavada Set',
        sku: 'BHR-SKU-810-RED',
        quantity: 2,
        price: 9999,
      },
    ],
  },
  {
    id: 'BHR-ORD-9979',
    orderNumber: '#BHR-9979-ORD',
    customerName: 'Vikram Patel',
    customerEmail: 'vikram.patel@adani.com',
    customerPhone: '+91 98334 11223',
    shippingAddress: {
      addressLine1: '1204, Lodha Bellissimo, NM Joshi Marg',
      addressLine2: 'Lower Parel',
      city: 'Mumbai',
      state: 'Maharashtra',
      pincode: '400013',
    },
    totalAmount: 12499,
    itemsCount: 1,
    paymentMethod: 'Cash on Delivery (COD)',
    paymentStatus: 'Pending Collection',
    fulfillmentStatus: 'Out for Delivery',
    assignedPartner: 'Ramesh Verma (BLC-8841)',
    partnerPhone: '+91 98201 55432',
    createdAt: '2026-11-16T09:45:00Z',
    items: [
      {
        id: 'prod_3',
        title: 'Pure Pashmina Kashmiri Embroidered Shawl',
        sku: 'BHR-SKU-502-IVR',
        quantity: 1,
        price: 12499,
      },
    ],
  },
  {
    id: 'BHR-ORD-9978',
    orderNumber: '#BHR-9978-ORD',
    customerName: 'Priya Iyer',
    customerEmail: 'priya.iyer@tcs.com',
    customerPhone: '+91 98450 11223',
    shippingAddress: {
      addressLine1: '45, Palm Meadows, Whitefield',
      addressLine2: 'ECC Road',
      city: 'Bengaluru',
      state: 'Karnataka',
      pincode: '560066',
    },
    totalAmount: 8499,
    itemsCount: 1,
    paymentMethod: 'Prepaid (UPI - PhonePe)',
    paymentStatus: 'Paid Online',
    fulfillmentStatus: 'Delivered',
    assignedPartner: 'BlueDart Air Express (AWB: BLR9901)',
    createdAt: '2026-11-15T14:20:00Z',
    deliveredAt: '2026-11-16T11:40:00Z',
    items: [
      {
        id: 'prod_5',
        title: 'Pochampally Ikat Handloom Silk Saree',
        sku: 'BHR-SKU-773-CHR',
        quantity: 1,
        price: 8499,
      },
    ],
  },
  {
    id: 'BHR-ORD-9977',
    orderNumber: '#BHR-9977-ORD',
    customerName: 'Amitabh Sengupta',
    customerEmail: 'amitabh.sen@wb.gov.in',
    customerPhone: '+91 98300 44556',
    shippingAddress: {
      addressLine1: 'Salt Lake Sector 1, Block BD',
      addressLine2: 'Bidhannagar',
      city: 'Kolkata',
      state: 'West Bengal',
      pincode: '700064',
    },
    totalAmount: 22499,
    itemsCount: 1,
    paymentMethod: 'Prepaid (NetBanking - SBI)',
    paymentStatus: 'Paid Online',
    fulfillmentStatus: 'Delivered',
    assignedPartner: 'BlueDart Air Express',
    createdAt: '2026-11-15T11:00:00Z',
    deliveredAt: '2026-11-16T10:15:00Z',
    items: [
      {
        id: 'prod_10',
        title: 'Baluchari Traditional Silk Heritage Saree',
        sku: 'BHR-SKU-994-OXB',
        quantity: 1,
        price: 22499,
      },
    ],
  },
  {
    id: 'BHR-ORD-9976',
    orderNumber: '#BHR-9976-ORD',
    customerName: 'Sunita Nair',
    customerEmail: 'sunita.nair@godrej.com',
    customerPhone: '+91 98205 66778',
    shippingAddress: {
      addressLine1: 'A-12, Godrej Bayview, Worli Sea Face',
      addressLine2: 'Worli',
      city: 'Mumbai',
      state: 'Maharashtra',
      pincode: '400030',
    },
    totalAmount: 2899,
    itemsCount: 1,
    paymentMethod: 'Prepaid (NetBanking - HDFC)',
    paymentStatus: 'Paid Online',
    fulfillmentStatus: 'Delivered',
    assignedPartner: 'Ramesh Verma (BLC-8841)',
    createdAt: '2026-11-16T08:30:00Z',
    deliveredAt: '2026-11-16T11:30:00Z',
    items: [
      {
        id: 'prod_6',
        title: 'Tussar Georgette Handwoven Dupatta',
        sku: 'BHR-SKU-312-GLD',
        quantity: 1,
        price: 2899,
      },
    ],
  },
  {
    id: 'BHR-ORD-9975',
    orderNumber: '#BHR-9975-ORD',
    customerName: 'Rajesh Iyer',
    customerEmail: 'rajesh.iyer@gmail.com',
    customerPhone: '+91 98199 22334',
    shippingAddress: {
      addressLine1: '301, Palm Court Enclave, Juhu Tara Road',
      addressLine2: 'Juhu',
      city: 'Mumbai',
      state: 'Maharashtra',
      pincode: '400049',
    },
    totalAmount: 2499,
    itemsCount: 1,
    paymentMethod: 'Cash on Delivery (COD)',
    paymentStatus: 'Pending Collection',
    fulfillmentStatus: 'Failed / Rescheduled',
    assignedPartner: 'Ramesh Verma (BLC-8841)',
    createdAt: '2026-11-16T07:15:00Z',
    items: [
      {
        id: 'prod_8',
        title: 'Handloom Cotton Sambalpuri Kurta',
        sku: 'BHR-SKU-209-IND',
        quantity: 1,
        price: 2499,
      },
    ],
  },
  // Auto-generate items 9974 to 9950 for 32+ realistic Indian orders
  ...Array.from({ length: 25 }).map((_, i) => {
    const num = 9974 - i;
    const names = [
      'Pooja Mehta', 'Deepa Shah', 'Rohan Gupta', 'Kavita Chawla', 'Siddharth Rao',
      'Meera Nair', 'Aditya Verma', 'Sneha Kapoor', 'Gautam Singhania', 'Ritu Dalmia',
      'Manish Malhotra', 'Swati Piramal', 'Harish Salve', 'Alka Yagnik', 'Karan Johar',
      'Nandita Das', 'Tarun Tahiliani', 'Anita Dongre', 'Sabyasachi Mukherjee', 'Farah Khan',
      'Zoya Akhtar', 'Vikramaditya Motwane', 'Radhika Apte', 'Ayushmann Khurrana', 'Vidya Balan'
    ];
    const cities = ['Mumbai', 'Delhi NCR', 'Bengaluru', 'Kolkata', 'Chennai', 'Hyderabad', 'Pune', 'Ahmedabad'];
    const statuses = ['Delivered', 'Delivered', 'In Transit', 'Confirmed', 'Delivered', 'Cancelled'];
    const payments = ['Prepaid (UPI - GPay)', 'Cash on Delivery (COD)', 'Prepaid (Credit Card)', 'Prepaid (NetBanking)'];

    const name = names[i % names.length];
    const city = cities[i % cities.length];
    const status = statuses[i % statuses.length];
    const payment = payments[i % payments.length];
    const amount = 3000 + (i * 950);

    return {
      id: `BHR-ORD-${num}`,
      orderNumber: `#BHR-${num}-ORD`,
      customerName: name,
      customerEmail: `${name.toLowerCase().replace(/\s+/g, '.')}@example.in`,
      customerPhone: `+91 98${(20000000 + i * 1337).toString().substring(0, 8)}`,
      shippingAddress: {
        addressLine1: `Tower ${((i % 5) + 1)}, Apt ${100 + i}`,
        addressLine2: 'Prime Residence Avenue',
        city: city,
        state: city === 'Mumbai' || city === 'Pune' ? 'Maharashtra' : city === 'Bengaluru' ? 'Karnataka' : 'Delhi',
        pincode: city === 'Mumbai' ? '400001' : city === 'Bengaluru' ? '560001' : '110001',
      },
      totalAmount: amount,
      itemsCount: 1 + (i % 3),
      paymentMethod: payment,
      paymentStatus: payment.startsWith('Prepaid') ? 'Paid Online' : status === 'Delivered' ? 'Collected' : 'Pending Collection',
      fulfillmentStatus: status,
      assignedPartner: i % 2 === 0 ? 'Ramesh Verma (BLC-8841)' : 'Suresh Patil (BLC-8842)',
      createdAt: `2026-11-${String(Math.max(1, 15 - Math.floor(i / 2))).padStart(2, '0')}T12:00:00Z`,
      items: [
        {
          id: `prod_${(i % 10) + 1}`,
          title: `Artisanal Craft Product #${i + 1}`,
          sku: `BHR-SKU-${700 + i}`,
          quantity: 1,
          price: amount,
        },
      ],
    };
  }),
];

export const INITIAL_ORDERS = RAW_ORDERS.map((ord) => ({
  ...ord,
  status:
    ord.status ||
    (ord.fulfillmentStatus === 'Confirmed'
      ? 'Placed'
      : ord.fulfillmentStatus === 'In Transit'
      ? 'Out for Delivery'
      : ord.fulfillmentStatus),
  grandTotal: ord.grandTotal || ord.totalAmount,
  city: ord.city || ord.shippingAddress?.city,
  pincode: ord.pincode || ord.shippingAddress?.pincode,
  phone: ord.phone || ord.customerPhone,
  address:
    ord.address ||
    `${ord.shippingAddress?.addressLine1 || ''}, ${ord.shippingAddress?.addressLine2 || ''}`,
}));

