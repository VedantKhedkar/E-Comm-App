/**
 * Mock Indian customer profile with realistic address hierarchy and PIN codes.
 */
export const MOCK_USER = {
  id: 'usr_in_88291',
  name: 'Aditya Sharma',
  email: 'aditya.sharma@example.in',
  phone: '+91 98201 23456',
  avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&q=80',
  membershipTier: 'Bharat Club Elite',
  rewardCoins: 1450,
  joinedDate: '2024-03-15',
  defaultPincode: '400050',
  addresses: [
    {
      id: 'addr_home_1',
      name: 'Aditya Sharma',
      type: 'HOME',
      isDefault: true,
      addressLine1: 'Flat 402, Sea Crest Apartments',
      addressLine2: 'Hill Road, Bandra West',
      landmark: 'Near Mehboob Studio',
      city: 'Mumbai',
      state: 'Maharashtra',
      pincode: '400050',
      phone: '+91 98201 23456',
    },
    {
      id: 'addr_work_2',
      name: 'Aditya Sharma (Office)',
      type: 'WORK',
      isDefault: false,
      addressLine1: 'WeWork Enam Sambhav, 5th Floor, C-20, G-Block',
      addressLine2: 'Bandra Kurla Complex (BKC)',
      landmark: 'Opposite Asian Heart Institute',
      city: 'Mumbai',
      state: 'Maharashtra',
      pincode: '400051',
      phone: '+91 98201 23456',
    },
  ],
  savedCards: [
    {
      id: 'card_1',
      bankName: 'HDFC Bank',
      cardType: 'RuPay Platinum Debit',
      lastFour: '4092',
      expiry: '08/29',
    },
    {
      id: 'card_2',
      bankName: 'ICICI Bank',
      cardType: 'Coral Visa Credit',
      lastFour: '8821',
      expiry: '11/27',
    },
  ],
  upiHandles: ['aditya.sharma@okaxis', '9820123456@paytm'],
};
