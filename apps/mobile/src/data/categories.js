/**
 * Indian commerce categories with hierarchical subcategories.
 */
export const MOCK_CATEGORIES = [
  {
    id: 'cat_electronics',
    name: 'Mobiles & Electronics',
    slug: 'electronics',
    iconName: 'Smartphone',
    image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500&q=80',
    itemCount: 342,
    subcategories: [
      { id: 'sub_smartphones', name: 'Smartphones & Flagships', slug: 'smartphones' },
      { id: 'sub_audio', name: 'True Wireless & Headphones', slug: 'audio' },
      { id: 'sub_smartwatches', name: 'Smartwatches & Fitness Trackers', slug: 'smartwatches' },
      { id: 'sub_accessories', name: 'Fast Chargers & Power Banks', slug: 'mobile-accessories' },
    ],
  },
  {
    id: 'cat_ethnic_fashion',
    name: 'Ethnic & Festive Wear',
    slug: 'ethnic-fashion',
    iconName: 'Sparkles',
    image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=500&q=80',
    itemCount: 518,
    subcategories: [
      { id: 'sub_sarees', name: 'Kanchipuram & Banarasi Sarees', slug: 'sarees' },
      { id: 'sub_kurtas', name: 'Men Kurta Sets & Sherwanis', slug: 'men-ethnic' },
      { id: 'sub_lehengas', name: 'Bridal & Party Lehengas', slug: 'lehengas' },
      { id: 'sub_fabrics', name: 'Handloom Cotton & Silk Fabrics', slug: 'handlooms' },
    ],
  },
  {
    id: 'cat_appliances',
    name: 'Home & Kitchen',
    slug: 'home-kitchen',
    iconName: 'Home',
    image: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=500&q=80',
    itemCount: 284,
    subcategories: [
      { id: 'sub_cookware', name: 'Tri-Ply Stainless Steel Cookware', slug: 'cookware' },
      { id: 'sub_mixer', name: 'Heavy-Duty Mixer Grinders (750W+)', slug: 'mixers' },
      { id: 'sub_airfryers', name: 'Smart Air Fryers & Ovens', slug: 'airfryers' },
      { id: 'sub_decor', name: 'Brass Diyas & Home Decor', slug: 'home-decor' },
    ],
  },
  {
    id: 'cat_beauty',
    name: 'Ayurveda & Personal Care',
    slug: 'beauty-ayurveda',
    iconName: 'Heart',
    image: 'https://images.unsplash.com/photo-1608248597359-556391d12fa4?w=500&q=80',
    itemCount: 195,
    subcategories: [
      { id: 'sub_kumkumadi', name: 'Kumkumadi & Herbal Face Oils', slug: 'face-oils' },
      { id: 'sub_haircare', name: 'Bhringraj & Onion Hair Oils', slug: 'hair-care' },
      { id: 'sub_fragrance', name: 'Pure Indian Attars & EDPs', slug: 'fragrances' },
      { id: 'sub_wellness', name: 'Chyawanprash & Organic Supplements', slug: 'wellness' },
    ],
  },
  {
    id: 'cat_gourmet',
    name: 'Gourmet & Indian Spices',
    slug: 'gourmet-groceries',
    iconName: 'Coffee',
    image: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=500&q=80',
    itemCount: 160,
    subcategories: [
      { id: 'sub_tea', name: 'Darjeeling First Flush Teas', slug: 'teas' },
      { id: 'sub_spices', name: 'Kashmir Mogra Saffron & Cardamom', slug: 'spices' },
      { id: 'sub_dryfruits', name: 'Afghan Mamra Almonds & Walnuts', slug: 'dry-fruits' },
      { id: 'sub_ghee', name: 'A2 Gir Cow Bilona Ghee', slug: 'bilona-ghee' },
    ],
  },
  {
    id: 'cat_watches',
    name: 'Luxury Watches & Jewellery',
    slug: 'watches-jewellery',
    iconName: 'Watch',
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&q=80',
    itemCount: 112,
    subcategories: [
      { id: 'sub_chronograph', name: 'Automatic Chronographs', slug: 'automatic-watches' },
      { id: 'sub_goldjewel', name: '22K Hallmarked Gold Coins', slug: 'gold-coins' },
      { id: 'sub_silver', name: '925 Sterling Silver Ornaments', slug: 'silver-jewellery' },
    ],
  },
];
