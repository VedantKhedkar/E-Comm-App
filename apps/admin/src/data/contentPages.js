/**
 * BharatEcommerce - Content and Policy Pages Initial Dataset
 * Compliant with Indian Consumer Protection (E-Commerce) Rules and IT Act disclosures.
 */

export const INITIAL_CONTENT_PAGES = [
  {
    id: 'page-about',
    slug: 'about-us',
    title: 'About BharatEcommerce',
    status: 'Published',
    lastUpdated: '2024-10-18T12:00:00Z',
    updatedBy: 'Vikramaditya Sengupta',
    content: `## Welcome to BharatEcommerce

BharatEcommerce is India's dedicated direct-to-consumer digital marketplace built for modern shoppers across Tier 1, Tier 2, and Tier 3 cities. We curate authentic homegrown brands, electronics, apparel, and daily essentials with transparent pricing, zero hidden fees, and verified doorstep delivery.

### Our Core Commitments:
- **100% Genuine Products**: Direct manufacturer partnerships eliminating counterfeit supply chains.
- **Pan-India Reach**: Fast delivery spanning 28 States and 8 Union Territories across 19,000+ PIN codes.
- **Safe Indian Payments**: Unified UPI with zero payment gateway failure rate, Rupay & Credit Cards with RBI-mandated tokenization, and dependable Cash on Delivery.
- **Fair Consumer Rights**: Straightforward 7-day hassle-free return window with instant reverse UPI refunds.`,
    faqs: [],
  },
  {
    id: 'page-terms',
    slug: 'terms-conditions',
    title: 'Terms & Conditions of Sale',
    status: 'Published',
    lastUpdated: '2024-10-15T09:30:00Z',
    updatedBy: 'Ananya Deshmukh',
    content: `## Terms & Conditions of Sale

Please review these terms before placing orders on BharatEcommerce. By accessing or using the platform, you agree to be bound by Indian Contract Act 1872 regulations and our operational policies.

### 1. Account & Security
All registered accounts must provide accurate mobile numbers and email addresses. One-Time Passwords (OTPs) sent during login or checkout should not be shared.

### 2. Pricing and Taxes
All product prices listed on BharatEcommerce are inclusive of Goods & Services Tax (GST) as applicable under Central and State GST Acts. HSN codes and statutory tax invoices accompany all shipments.

### 3. Order Acceptance
Receipt of an electronic order confirmation does not constitute our final acceptance. We reserve the right to cancel orders in cases of pricing typographical errors or suspected fraudulent bulk transactions.`,
    faqs: [],
  },
  {
    id: 'page-privacy',
    slug: 'privacy-policy',
    title: 'Privacy Policy & Data Protection',
    status: 'Published',
    lastUpdated: '2024-10-12T14:45:00Z',
    updatedBy: 'Vikramaditya Sengupta',
    content: `## BharatEcommerce Privacy Policy

In compliance with India's Digital Personal Data Protection Act (DPDP Act 2023) and Information Technology (Reasonable Security Practices) Rules:

### 1. Data We Collect
- **Identity & Contact Details**: Full name, shipping addresses, telephone numbers, and email address for order fulfillment.
- **Device & Telemetry**: IP addresses, browser agent, and operating system attributes for fraud prevention.
- **Payment Telemetry**: We do NOT store full credit/debit card numbers or UPI PINs. All financial transactions are processed via RBI-authorized Payment Aggregators (Razorpay / Cashfree) under secure tokenization.

### 2. Purpose of Processing
Your data is strictly processed to process orders, dispatch reverse courier pickups, and send transactional SMS/WhatsApp dispatches. We never sell your personal data to third-party ad networks.`,
    faqs: [],
  },
  {
    id: 'page-returns',
    slug: 'returns-refunds',
    title: 'Returns & Refund Policy',
    status: 'Published',
    lastUpdated: '2024-10-20T16:15:00Z',
    updatedBy: 'Ananya Deshmukh',
    content: `## 7-Day Returns & Instant Refund Policy

At BharatEcommerce, customer satisfaction is paramount. If you receive a damaged, defective, or incorrect product, our return workflow is designed for quick resolution.

### Return Window Guidelines:
- **Electronics & Appliances**: 7 days from doorstep delivery for manufacturing defects or physical transit damage.
- **Apparel & Footwear**: 7 days from delivery for size mismatches or quality concerns (tags must remain intact).
- **Personal Care & Consumables**: Non-returnable once opened for hygiene safety, unless damaged in transit.

### Reverse Pickup & Refund SLA:
- Reverse courier pickup is scheduled within 24-48 business hours of return approval.
- Upon QC check at our local fulfillment center, refunds are disbursed to your original UPI or bank account within 2 hours.`,
    faqs: [],
  },
  {
    id: 'page-shipping',
    slug: 'shipping-policy',
    title: 'Shipping & Delivery Policy',
    status: 'Published',
    lastUpdated: '2024-10-10T11:00:00Z',
    updatedBy: 'Devendra Rawat',
    content: `## Shipping & Delivery Policy

### Delivery Timelines:
- **Metro Cities (Delhi NCR, Mumbai, Bengaluru, Chennai, Kolkata, Hyderabad)**: 1 to 2 business days.
- **Tier 2 & 3 Cities**: 2 to 4 business days.
- **North East, Jammu & Kashmir, and Island Territories**: 5 to 7 business days.

### Shipping Charges:
- **Orders ₹499 and above**: FREE doorstep shipping nationwide.
- **Orders below ₹499**: Flat shipping fee of ₹49 across all standard zones.
- **Cash On Delivery (COD)**: Available up to ₹10,000 order value with a nominal ₹25 handling fee.`,
    faqs: [],
  },
  {
    id: 'page-faq',
    slug: 'faq',
    title: 'Frequently Asked Questions (FAQ)',
    status: 'Published',
    lastUpdated: '2024-10-22T10:00:00Z',
    updatedBy: 'Pooja Sharma',
    content: `Frequently asked queries regarding ordering, shipping, tracking, and warranty support on BharatEcommerce.`,
    faqs: [
      {
        q: 'How do I track my active order?',
        a: 'Navigate to "My Account > Orders" on the mobile app or web portal. You will see live tracking with courier consignment number (Delhivery / BlueDart) and expected delivery date.',
      },
      {
        q: 'What payment methods are supported?',
        a: 'We support all Indian UPI apps (Google Pay, PhonePe, Paytm, BHIM), RuPay/Visa/MasterCard Debit & Credit Cards, Netbanking across 50+ Indian banks, and Doorstep Cash on Delivery (COD).',
      },
      {
        q: 'Can I cancel an order before it is dispatched?',
        a: 'Yes. You can cancel your order directly from the Orders page within 30 minutes of placement or anytime before our warehouse marks it as "Packed for Dispatch".',
      },
      {
        q: 'How long does a UPI refund take?',
        a: 'Once the returned item is inspected at our hub, UPI refunds are initiated immediately and reflect in your linked bank account within 2 hours with an official UTR number.',
      },
      {
        q: 'Is Cash on Delivery available at my PIN code?',
        a: 'Cash on Delivery is available across 95% of serviceable PIN codes in India for order totals between ₹199 and ₹10,000.',
      },
    ],
  },
  {
    id: 'page-grievance',
    slug: 'grievance',
    title: 'Grievance Officer & Legal Disclosures',
    status: 'Published',
    lastUpdated: '2024-10-05T15:00:00Z',
    updatedBy: 'Vikramaditya Sengupta',
    content: `## Grievance Officer & Statutory Disclosures

In accordance with the Information Technology Act 2000 and the Consumer Protection (E-Commerce) Rules 2020, the details of the designated Grievance Officer for BharatEcommerce are:

- **Name of Grievance Officer**: Ms. Meera K. Nambiar
- **Designation**: Head of Legal & Consumer Compliance
- **Entity**: Bharat E-Commerce Retail Private Limited
- **Corporate Address**: 4th Floor, Tower B, Prestige Tech Park, Marathahalli Outer Ring Road, Bengaluru - 560103, Karnataka, India
- **Direct Grievance Email**: grievance-officer@bharatecommerce.in
- **Toll-Free Consumer Helpline**: 1800-889-4500 (Mon - Sat, 10:00 AM - 6:00 PM IST)
- **Ticket Acknowledgment SLA**: Within 48 hours of receipt.
- **Redressal SLA**: Redressal within one month from the date of receipt of the complaint.`,
    faqs: [],
  },
];
