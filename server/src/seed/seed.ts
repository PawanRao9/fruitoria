import { connectDB } from '../config/db.js';
import { User } from '../models/User.js';
import { Category } from '../models/Category.js';
import { Product } from '../models/Product.js';
import { Coupon } from '../models/Coupon.js';
import { Recipe } from '../models/Recipe.js';
import { CustomBasket } from '../models/CustomBasket.js';
import { Review } from '../models/Review.js';
import { Address } from '../models/Address.js';
import { Order } from '../models/Order.js';
import { LoyaltyTransaction } from '../models/LoyaltyTransaction.js';
import { Notification } from '../models/Notification.js';

const CATEGORIES = [
  { name: 'Apples', slug: 'apples', icon: '🍎', color: '#E63946', isFeatured: true, description: 'Crisp orchard-picked heirloom & honeycrisp apples.' },
  { name: 'Bananas', slug: 'bananas', icon: '🍌', color: '#F4A261', isFeatured: true, description: 'Naturally sweet Cavendish and baby red bananas.' },
  { name: 'Mangoes', slug: 'mangoes', icon: '🥭', color: '#FFB703', isFeatured: true, description: 'Sun-ripened Alphonso, Kent & Ataulfo mangoes.' },
  { name: 'Oranges', slug: 'oranges', icon: '🍊', color: '#FB8500', isFeatured: true, description: 'Zesty Valencia, Cara Cara & Blood oranges.' },
  { name: 'Grapes', slug: 'grapes', icon: '🍇', color: '#7209B7', isFeatured: true, description: 'Seedless cotton candy, crimson & black grapes.' },
  { name: 'Strawberries', slug: 'strawberries', icon: '🍓', color: '#D90429', isFeatured: true, description: 'Dew-kissed sweet alpine & Albion strawberries.' },
  { name: 'Blueberries', slug: 'blueberries', icon: '🫐', color: '#3A0CA3', isFeatured: true, description: 'Antioxidant-rich wild & jumbo organic blueberries.' },
  { name: 'Watermelons', slug: 'watermelons', icon: '🍉', color: '#EF476F', isFeatured: false, description: 'Hydrating seedless crimson & yellow watermelons.' },
  { name: 'Pineapples', slug: 'pineapples', icon: '🍍', color: '#FFD166', isFeatured: false, description: 'Golden extra-sweet Maui & Costa Rican pineapples.' },
  { name: 'Papayas', slug: 'papayas', icon: '🍈', color: '#F77F00', isFeatured: false, description: 'Velvety tropical red maradol papayas.' },
  { name: 'Pomegranates', slug: 'pomegranates', icon: '❤️', color: '#9B2226', isFeatured: false, description: 'Ruby-aril Wonderful pomegranates.' },
  { name: 'Kiwi', slug: 'kiwi', icon: '🥝', color: '#55A95B', isFeatured: false, description: 'Tangy green & golden Zespri kiwifruit.' },
  { name: 'Avocados', slug: 'avocados', icon: '🥑', color: '#2D6A4F', isFeatured: true, description: 'Creamy Hass & Reed avocados.' },
  { name: 'Cherries', slug: 'cherries', icon: '🍒', color: '#A4133C', isFeatured: false, description: 'Plump Bing & Rainier orchard cherries.' },
  { name: 'Peaches', slug: 'peaches', icon: '🍑', color: '#FF758F', isFeatured: false, description: 'Juicy white & yellow freestone peaches.' },
  { name: 'Pears', slug: 'pears', icon: '🍐', color: '#90BE6D', isFeatured: false, description: 'Buttery Bartlett & Comice pears.' },
  { name: 'Dragon Fruit', slug: 'dragon-fruit', icon: '🐉', color: '#E01E5A', isFeatured: false, description: 'Vibrant magenta & white pitaya.' },
  { name: 'Exotic Fruits', slug: 'exotic-fruits', icon: '🌴', color: '#8338EC', isFeatured: true, description: 'Rare rambutan, mangosteen, lychee & passionfruit.' },
  { name: 'Organic Fruits', slug: 'organic-fruits', icon: '🌿', color: '#123D2A', isFeatured: true, description: 'USDA & EU certified 100% organic harvests.' },
  { name: 'Seasonal Fruits', slug: 'seasonal-fruits', icon: '☀️', color: '#F4A261', isFeatured: true, description: 'Peak-harvest limited seasonal treasures.' },
  { name: 'Imported Fruits', slug: 'imported-fruits', icon: '✈️', color: '#3A86FF', isFeatured: false, description: 'Air-freighted global orchard specialties.' },
  { name: 'Dried Fruits', slug: 'dried-fruits', icon: '🍯', color: '#BC6C25', isFeatured: false, description: 'Sun-dried figs, Medjool dates & apricots.' },
  { name: 'Fruit Combos', slug: 'fruit-combos', icon: '🧺', color: '#55A95B', isFeatured: false, description: 'Curated daily & smoothie fruit bundles.' },
  { name: 'Gift Hampers', slug: 'gift-hampers', icon: '🎁', color: '#C7E86B', isFeatured: false, description: 'Luxury woven hampers for special occasions.' },
];

function buildVariants(base500gPrice: number, baseOrigPrice: number, skuPrefix: string) {
  const weights = [
    { label: '250g', grams: 250, mult: 0.55 },
    { label: '500g', grams: 500, mult: 1 },
    { label: '1kg', grams: 1000, mult: 1.85 },
    { label: '2kg', grams: 2000, mult: 3.5 },
    { label: '5kg', grams: 5000, mult: 8.2 },
  ];
  return weights.map((w) => ({
    weightLabel: w.label,
    weightGrams: w.grams,
    price: Number((base500gPrice * w.mult).toFixed(2)),
    originalPrice: Number((baseOrigPrice * w.mult).toFixed(2)),
    stock: 40 + Math.floor(Math.random() * 60),
    sku: `${skuPrefix}-${w.label.toUpperCase()}`,
  }));
}

const RAW_PRODUCTS = [
  {
    name: 'Honeycrisp Orchard Apples',
    slug: 'honeycrisp-orchard-apples',
    sku: 'FRT-APL-001',
    categoryName: 'Apples',
    price: 4.99,
    originalPrice: 6.49,
    origin: 'Washington, USA',
    farmName: 'Cascade Valley Orchards',
    isOrganic: true,
    isBestSeller: true,
    isFeatured: true,
    isSeasonal: true,
    images: [
      'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1570913149827-d2ac84ab3f9a?auto=format&fit=crop&w=900&q=80',
    ],
    shortDescription: 'Explosively crisp, honey-sweet apples harvested at dawn.',
    description: 'Handpicked from high-altitude Washington orchards, our organic Honeycrisp apples deliver an unmistakable crunch and balanced sweet-tart nectar.',
    calories: 52,
    vitamins: ['Vitamin C', 'Vitamin B6'],
    minerals: ['Potassium'],
    tasteProfile: ['Sweet', 'Crisp', 'Low-Calorie', 'Fruit Salad'],
  },
  {
    name: 'Royal Alphonso Mangoes',
    slug: 'royal-alphonso-mangoes',
    sku: 'FRT-MNG-002',
    categoryName: 'Mangoes',
    price: 8.99,
    originalPrice: 11.49,
    origin: 'Ratnagiri, India',
    farmName: 'Konkan Sun Groves',
    isOrganic: true,
    isBestSeller: true,
    isFeatured: true,
    isSeasonal: true,
    isImported: true,
    images: [
      'https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1601493700631-2b16ec4b4716?auto=format&fit=crop&w=900&q=80',
    ],
    shortDescription: 'The saffron-toned king of mangoes with creamy, fiberless pulp.',
    description: 'Naturally ripened in hay-lined crates, Ratnagiri Alphonso mangoes boast an intoxicating tropical aroma and rich, honeyed sweetness.',
    calories: 60,
    vitamins: ['Vitamin A', 'Vitamin C', 'Folate'],
    minerals: ['Copper', 'Potassium'],
    tasteProfile: ['Sweet', 'Tropical', 'Smoothie-Ready'],
  },
  {
    name: 'Albion Sweet Strawberries',
    slug: 'albion-sweet-strawberries',
    sku: 'FRT-STR-003',
    categoryName: 'Strawberries',
    price: 5.49,
    originalPrice: 6.99,
    origin: 'Salinas Valley, USA',
    farmName: 'Berrycrest Farms',
    isOrganic: true,
    isBestSeller: true,
    isNewArrival: true,
    images: [
      'https://images.unsplash.com/photo-1464965911861-746a04b4bca6?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1587393855524-087f83d95bc9?auto=format&fit=crop&w=900&q=80',
    ],
    shortDescription: 'Deep ruby berries bursting with jammy, sun-kissed sweetness.',
    description: 'Picked at full red maturity and chilled within 45 minutes of harvest to lock in delicate aromatics and firm texture.',
    calories: 32,
    vitamins: ['Vitamin C', 'Manganese'],
    minerals: ['Potassium', 'Folate'],
    tasteProfile: ['Sweet', 'Low-Calorie', 'Smoothie-Ready', 'Fruit Salad'],
  },
  {
    name: 'Wild Jumbo Blueberries',
    slug: 'wild-jumbo-blueberries',
    sku: 'FRT-BLU-004',
    categoryName: 'Blueberries',
    price: 6.29,
    originalPrice: 7.99,
    origin: 'Oregon, USA',
    farmName: 'Willamette Berry Co.',
    isOrganic: true,
    isBestSeller: true,
    isFeatured: true,
    images: [
      'https://images.unsplash.com/photo-1498557850523-fd3d118b962e?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1425934398893-310a009a77f9?auto=format&fit=crop&w=900&q=80',
    ],
    shortDescription: 'Plump, antioxidant-packed organic blueberries with a crisp pop.',
    description: 'Grown in mineral-rich volcanic soil, these jumbo blueberries are prized for snacking, parfaits, and superfood smoothies.',
    calories: 57,
    vitamins: ['Vitamin K', 'Vitamin C'],
    minerals: ['Manganese'],
    tasteProfile: ['Sweet', 'Low-Calorie', 'Smoothie-Ready'],
  },
  {
    name: 'Cara Cara Pink Oranges',
    slug: 'cara-cara-pink-oranges',
    sku: 'FRT-ORG-005',
    categoryName: 'Oranges',
    price: 4.49,
    originalPrice: 5.99,
    origin: 'Valencia, Spain',
    farmName: 'Solana Citrus Estate',
    isOrganic: false,
    isSeasonal: true,
    isNewArrival: true,
    images: [
      'https://images.unsplash.com/photo-1547514701-42782101795e?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1582979512210-99b6a53386f9?auto=format&fit=crop&w=900&q=80',
    ],
    shortDescription: 'Low-acid ruby-fleshed oranges with hints of cranberry and cherry.',
    description: 'Naturally sweeter and less acidic than standard navels, Cara Cara oranges make extraordinary morning juice and citrus salads.',
    calories: 47,
    vitamins: ['Vitamin C', 'Vitamin A'],
    minerals: ['Calcium', 'Potassium'],
    tasteProfile: ['Citrus', 'Sweet', 'Low-Calorie'],
  },
  {
    name: 'Creamy Hass Avocados',
    slug: 'creamy-hass-avocados',
    sku: 'FRT-AVO-006',
    categoryName: 'Avocados',
    price: 5.99,
    originalPrice: 7.49,
    origin: 'Michoacán, Mexico',
    farmName: 'Sierra Verde Growers',
    isOrganic: true,
    isBestSeller: true,
    images: [
      'https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1601039641847-7857b994d704?auto=format&fit=crop&w=900&q=80',
    ],
    shortDescription: 'Rich, nutty, buttery Hass avocados ripened to perfection.',
    description: 'High healthy monounsaturated fat content and velvety texture make these ideal for avocado toast, bowls, and smoothies.',
    calories: 160,
    vitamins: ['Vitamin K', 'Vitamin E', 'Vitamin B6'],
    minerals: ['Potassium', 'Magnesium'],
    tasteProfile: ['Smoothie-Ready'],
  },
  {
    name: 'Golden Cavendish Bananas',
    slug: 'golden-cavendish-bananas',
    sku: 'FRT-BAN-007',
    categoryName: 'Bananas',
    price: 2.79,
    originalPrice: 3.49,
    origin: 'Costa Rica',
    farmName: 'Talamanca Eco Farms',
    isOrganic: true,
    isBestSeller: true,
    images: [
      'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1603833665858-e61d17a86224?auto=format&fit=crop&w=900&q=80',
    ],
    shortDescription: 'Rainforest-Alliance certified sweet, creamy energy bananas.',
    description: 'Sustainably cultivated with zero synthetic inputs for clean, potassium-rich daily energy.',
    calories: 89,
    vitamins: ['Vitamin B6', 'Vitamin C'],
    minerals: ['Potassium', 'Magnesium'],
    tasteProfile: ['Sweet', 'Tropical', 'Smoothie-Ready'],
  },
  {
    name: 'Cotton Candy Seedless Grapes',
    slug: 'cotton-candy-seedless-grapes',
    sku: 'FRT-GRP-008',
    categoryName: 'Grapes',
    price: 6.49,
    originalPrice: 7.99,
    origin: 'Bakersfield, USA',
    farmName: 'Sunridge Vineyards',
    isOrganic: false,
    isSeasonal: true,
    isNewArrival: true,
    images: [
      'https://images.unsplash.com/photo-1537640538966-79f369143f8f?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1596363505729-4190a9506133?auto=format&fit=crop&w=900&q=80',
    ],
    shortDescription: 'Naturally bred green grapes with an astonishing spun-sugar finish.',
    description: 'A seasonal sensation! Zero artificial flavoring—just pure natural cross-pollination producing crisp, caramel-sweet grapes.',
    calories: 69,
    vitamins: ['Vitamin K', 'Vitamin C'],
    minerals: ['Potassium'],
    tasteProfile: ['Sweet', 'Fruit Salad'],
  },
  {
    name: 'Ruby Dragon Fruit (Pitaya)',
    slug: 'ruby-dragon-fruit',
    sku: 'FRT-DRG-009',
    categoryName: 'Dragon Fruit',
    price: 7.99,
    originalPrice: 9.99,
    origin: 'Binh Thuan, Vietnam',
    farmName: 'Mekong Exotic Orchards',
    isOrganic: true,
    isImported: true,
    isFeatured: true,
    images: [
      'https://images.unsplash.com/photo-1527325678964-54921661f888?auto=format&fit=crop&w=900&q=80',
    ],
    shortDescription: 'Vibrant magenta pitaya rich in prebiotic fiber and betalains.',
    description: 'Air-freighted fresh for peak vibrancy. Mildly sweet with kiwi-like crunch and stunning visual appeal in smoothie bowls.',
    calories: 50,
    vitamins: ['Vitamin C', 'Vitamin B2'],
    minerals: ['Iron', 'Magnesium'],
    tasteProfile: ['Tropical', 'Low-Calorie', 'Smoothie-Ready'],
  },
  {
    name: 'Zespri SunGold Kiwi',
    slug: 'zespri-sungold-kiwi',
    sku: 'FRT-KIW-010',
    categoryName: 'Kiwi',
    price: 5.79,
    originalPrice: 6.99,
    origin: 'Bay of Plenty, New Zealand',
    farmName: 'Aotearoa Kiwi Collective',
    isOrganic: false,
    isImported: true,
    isNewArrival: true,
    images: [
      'https://images.unsplash.com/photo-1585059895524-72359e06133a?auto=format&fit=crop&w=900&q=80',
    ],
    shortDescription: 'Smooth-skinned golden kiwi with tropical mango-strawberry notes.',
    description: 'Three times more Vitamin C than oranges in a single golden fruit.',
    calories: 61,
    vitamins: ['Vitamin C', 'Vitamin E'],
    minerals: ['Potassium', 'Copper'],
    tasteProfile: ['Tropical', 'Citrus', 'Low-Calorie', 'Fruit Salad'],
  },
  {
    name: 'Maui Gold Pineapple',
    slug: 'maui-gold-pineapple',
    sku: 'FRT-PIN-011',
    categoryName: 'Pineapples',
    price: 6.99,
    originalPrice: 8.49,
    origin: 'Maui, Hawaii',
    farmName: 'Haleakala Tropics',
    isOrganic: false,
    isBestSeller: true,
    images: [
      'https://images.unsplash.com/photo-1550258987-190a2d41a8ba?auto=format&fit=crop&w=900&q=80',
    ],
    shortDescription: 'Extra-sweet, low-acid volcanic-soil pineapple with edible core.',
    description: 'Hand-harvested in Maui for unmatched golden sweetness and refreshing bromelain enzymes.',
    calories: 50,
    vitamins: ['Vitamin C', 'Vitamin B6'],
    minerals: ['Manganese'],
    tasteProfile: ['Sweet', 'Tropical', 'Smoothie-Ready', 'Fruit Salad'],
  },
  {
    name: 'Wonderful Ruby Pomegranates',
    slug: 'wonderful-ruby-pomegranates',
    sku: 'FRT-POM-012',
    categoryName: 'Pomegranates',
    price: 5.49,
    originalPrice: 6.99,
    origin: 'San Joaquin, USA',
    farmName: 'Ruby Crown Orchards',
    isOrganic: true,
    isSeasonal: true,
    images: [
      'https://images.unsplash.com/photo-1541344999736-83eca272f6fc?auto=format&fit=crop&w=900&q=80',
    ],
    shortDescription: 'Jewel-like crimson arils bursting with tart antioxidant juice.',
    description: 'Loaded with punicalagins and polyphenols for heart-smart vitality.',
    calories: 83,
    vitamins: ['Vitamin C', 'Vitamin K', 'Folate'],
    minerals: ['Potassium'],
    tasteProfile: ['Citrus', 'Fruit Salad'],
  },
  {
    name: 'Seedless Crimson Watermelon',
    slug: 'seedless-crimson-watermelon',
    sku: 'FRT-WAT-013',
    categoryName: 'Watermelons',
    price: 4.99,
    originalPrice: 6.49,
    origin: 'Georgia, USA',
    farmName: 'Sunbelt Melons',
    isOrganic: false,
    isSeasonal: true,
    images: [
      'https://images.unsplash.com/photo-1563114773-84221bd62daa?auto=format&fit=crop&w=900&q=80',
    ],
    shortDescription: 'Crisp, 92% water-rich summer hydration with deep ruby flesh.',
    description: 'Thumped and sugar-tested on the vine before harvest for guaranteed crispness.',
    calories: 30,
    vitamins: ['Vitamin A', 'Vitamin C'],
    minerals: ['Potassium', 'Magnesium'],
    tasteProfile: ['Sweet', 'Low-Calorie', 'Fruit Salad'],
  },
  {
    name: 'Pacific Rainier Cherries',
    slug: 'pacific-rainier-cherries',
    sku: 'FRT-CHR-014',
    categoryName: 'Cherries',
    price: 9.49,
    originalPrice: 11.99,
    origin: 'Yakima Valley, USA',
    farmName: 'Rainier Peak Growers',
    isOrganic: true,
    isSeasonal: true,
    isFeatured: true,
    images: [
      'https://images.unsplash.com/photo-1528821128474-27f963b062bf?auto=format&fit=crop&w=900&q=80',
    ],
    shortDescription: 'Blush-gold luxury cherries with delicate honeyed floral notes.',
    description: 'Rare short-season blush cherries hand-sorted for size and brix sweetness.',
    calories: 63,
    vitamins: ['Vitamin C', 'Vitamin A'],
    minerals: ['Potassium'],
    tasteProfile: ['Sweet', 'Fruit Salad'],
  },
  {
    name: 'Freestone Sun Peaches',
    slug: 'freestone-sun-peaches',
    sku: 'FRT-PCH-015',
    categoryName: 'Peaches',
    price: 4.89,
    originalPrice: 5.99,
    origin: 'South Carolina, USA',
    farmName: 'Palmetto Peach Co.',
    isOrganic: true,
    isSeasonal: true,
    images: [
      'https://images.unsplash.com/photo-1595124245030-41448b199d6d?auto=format&fit=crop&w=900&q=80',
    ],
    shortDescription: 'Fragrant, velvety-skinned yellow peaches dripping with nectar.',
    description: 'Tree-ripened freestone peaches that separate cleanly from the pit.',
    calories: 39,
    vitamins: ['Vitamin C', 'Vitamin A'],
    minerals: ['Potassium'],
    tasteProfile: ['Sweet', 'Low-Calorie', 'Smoothie-Ready'],
  },
  {
    name: 'Bartlett Orchard Pears',
    slug: 'bartlett-orchard-pears',
    sku: 'FRT-PER-016',
    categoryName: 'Pears',
    price: 4.29,
    originalPrice: 5.29,
    origin: 'Hood River, USA',
    farmName: 'Alpine Pear Estates',
    isOrganic: true,
    images: [
      '/images/bartlett-orchard-pears.jpg',
    ],
    shortDescription: 'Buttery, aromatic pears that melt on the palate.',
    description: 'High-fiber orchard pears ideal for poaching, cheese boards, and crisp snacking.',
    calories: 57,
    vitamins: ['Vitamin C', 'Vitamin K'],
    minerals: ['Copper', 'Potassium'],
    tasteProfile: ['Sweet', 'Low-Calorie'],
  },
  {
    name: 'Red Maradol Papaya',
    slug: 'red-maradol-papaya',
    sku: 'FRT-PAP-017',
    categoryName: 'Papayas',
    price: 4.79,
    originalPrice: 5.99,
    origin: 'Colima, Mexico',
    farmName: 'TropiPure Farms',
    isOrganic: false,
    images: [
      'https://images.unsplash.com/photo-1517282009859-f000ec3b26fe?auto=format&fit=crop&w=900&q=80',
    ],
    shortDescription: 'Digestive-friendly tropical papaya with salmon-pink flesh.',
    description: 'Naturally rich in papain enzymes and beta-carotene.',
    calories: 43,
    vitamins: ['Vitamin C', 'Vitamin A', 'Folate'],
    minerals: ['Potassium'],
    tasteProfile: ['Tropical', 'Low-Calorie', 'Smoothie-Ready'],
  },
  {
    name: 'Queen Mangosteen & Lychee Box',
    slug: 'queen-mangosteen-lychee-box',
    sku: 'FRT-EXO-018',
    categoryName: 'Exotic Fruits',
    price: 12.99,
    originalPrice: 15.99,
    origin: 'Chanthaburi, Thailand',
    farmName: 'Siam Exotic Heritage',
    isOrganic: false,
    isImported: true,
    isNewArrival: true,
    images: [
      'https://images.unsplash.com/photo-1591287083773-9a52ba8184a4?auto=format&fit=crop&w=900&q=80',
    ],
    shortDescription: 'Snow-white mangosteen segments paired with floral Emperor lychees.',
    description: 'Air-chilled directly from Thai orchards for connoisseurs of rare tropical flavor.',
    calories: 68,
    vitamins: ['Vitamin C', 'Vitamin B2'],
    minerals: ['Copper', 'Magnesium'],
    tasteProfile: ['Tropical', 'Sweet'],
  },
  {
    name: 'Medjool Royal Dates',
    slug: 'medjool-royal-dates',
    sku: 'FRT-DRY-019',
    categoryName: 'Dried Fruits',
    price: 7.49,
    originalPrice: 8.99,
    origin: 'Coachella Valley, USA',
    farmName: 'Oasis Palm Groves',
    isOrganic: true,
    images: [
      '/images/medjool-royal-dates.jpg',
    ],
    shortDescription: 'Caramel-soft jumbo Medjool dates—nature’s energy confection.',
    description: 'Unpitted, sun-cured jumbo dates with zero added sugar.',
    calories: 277,
    vitamins: ['Vitamin B6'],
    minerals: ['Potassium', 'Magnesium', 'Iron'],
    tasteProfile: ['Sweet', 'Smoothie-Ready'],
  },
  {
    name: 'Morning Smoothie Power Combo',
    slug: 'morning-smoothie-power-combo',
    sku: 'FRT-CMB-020',
    categoryName: 'Fruit Combos',
    price: 14.99,
    originalPrice: 18.99,
    origin: 'Multi-Orchard',
    farmName: 'FRUITORA Curated Studio',
    isOrganic: true,
    isBestSeller: true,
    images: [
      'https://images.unsplash.com/photo-1610832958506-aa56368176cf?auto=format&fit=crop&w=900&q=80',
    ],
    shortDescription: 'Bananas, blueberries, strawberries & mango—5 days of smoothies.',
    description: 'Pre-balanced nutrition bundle for effortless morning blends.',
    calories: 58,
    vitamins: ['Vitamin C', 'Vitamin A', 'Vitamin B6'],
    minerals: ['Potassium', 'Manganese'],
    tasteProfile: ['Sweet', 'Smoothie-Ready', 'Tropical'],
  },
  {
    name: 'FRUITORA Royal Gift Hamper',
    slug: 'fruitora-royal-gift-hamper',
    sku: 'FRT-HMP-021',
    categoryName: 'Gift Hampers',
    price: 49.99,
    originalPrice: 59.99,
    origin: 'Global Selection',
    farmName: 'FRUITORA Atelier',
    isOrganic: true,
    isFeatured: true,
    images: [
      'https://images.unsplash.com/photo-1519996529931-28324d5a630e?auto=format&fit=crop&w=900&q=80',
    ],
    shortDescription: 'Handwoven bamboo hamper with 12+ exotic & organic orchard fruits.',
    description: 'Includes ribbon gift wrap, botanical care guide, and a personalized greeting card.',
    calories: 55,
    vitamins: ['Vitamin C', 'Vitamin A', 'Vitamin K'],
    minerals: ['Potassium', 'Magnesium'],
    tasteProfile: ['Sweet', 'Tropical', 'Fruit Salad'],
  },
];

export async function seed() {
  await connectDB();
  console.log('Seeding FRUITORA database...');

  await Promise.all([
    Category.deleteMany({}),
    Product.deleteMany({}),
    Coupon.deleteMany({}),
    Recipe.deleteMany({}),
    CustomBasket.deleteMany({ isPredefined: true }),
  ]);

  // Users (idempotent upsert by email)
  const demoUsers = [
    {
      fullName: 'Aarav Sharma',
      email: 'customer@fruitora.com',
      password: 'Password123!',
      role: 'customer',
      phone: '+1 555-0101',
      loyaltyPoints: 1450,
      lifetimePoints: 2150,
      membershipTier: 'Premium Harvest',
      dietaryPreferences: ['Organic Only', 'Low Sugar'],
    },
    {
      fullName: 'Elena Vance',
      email: 'admin@fruitora.com',
      password: 'Password123!',
      role: 'super_admin',
      phone: '+1 555-0100',
      loyaltyPoints: 5000,
      lifetimePoints: 5000,
      membershipTier: 'Elite Orchard',
    },
    {
      fullName: 'Marcus Sterling',
      email: 'storeadmin@fruitora.com',
      password: 'Password123!',
      role: 'store_admin',
      phone: '+1 555-0102',
    },
    {
      fullName: 'Liam Rivera',
      email: 'driver@fruitora.com',
      password: 'Password123!',
      role: 'delivery_partner',
      phone: '+1 555-0199',
      deliveryPartnerProfile: {
        vehicleType: 'Refrigerated E-Van',
        vehicleNumber: 'FRT-EV-402',
        isAvailable: true,
        currentZone: 'Downtown & Bay',
        rating: 4.95,
        completedDeliveries: 142,
        earningsTotal: 1840.5,
      },
    },
  ];

  const userMap: Record<string, any> = {};
  for (const u of demoUsers) {
    let existing = await User.findOne({ email: u.email });
    if (!existing) {
      existing = await User.create(u);
    }
    userMap[u.role] = existing;
  }

  // Categories
  const createdCategories = await Category.insertMany(
    CATEGORIES.map((c, idx) => ({ ...c, sortOrder: idx + 1 }))
  );
  const catMap = new Map(createdCategories.map((c) => [c.name, c._id]));

  // Products
  const createdProducts: any[] = [];
  for (const p of RAW_PRODUCTS) {
    const discountPercentage = Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100);
    const variants = buildVariants(p.price, p.originalPrice, p.sku);
    const totalStock = variants.reduce((s, v) => s + v.stock, 0);
    const doc = await Product.create({
      name: p.name,
      slug: p.slug,
      sku: p.sku,
      shortDescription: p.shortDescription,
      description: p.description,
      category: catMap.get(p.categoryName) || createdCategories[0]._id,
      categoryName: p.categoryName,
      tags: [p.categoryName.toLowerCase(), p.isOrganic ? 'organic' : 'fresh', ...p.tasteProfile.map((t) => t.toLowerCase())],
      images: p.images,
      price: p.price,
      originalPrice: p.originalPrice,
      discountPercentage,
      unit: '500g',
      variants,
      stock: totalStock,
      origin: p.origin,
      farmName: p.farmName,
      supplierInfo: `Direct orchard partnership with ${p.farmName}`,
      isOrganic: Boolean(p.isOrganic),
      organicCertification: p.isOrganic ? 'USDA Organic & GlobalG.A.P.' : '',
      isSeasonal: Boolean(p.isSeasonal),
      isImported: Boolean(p.isImported),
      isFeatured: Boolean(p.isFeatured),
      isBestSeller: Boolean(p.isBestSeller),
      isNewArrival: Boolean(p.isNewArrival),
      isPublished: true,
      harvestDate: new Date(Date.now() - 24 * 60 * 60 * 1000),
      expectedFreshness: 'Harvested within 24 hours • Cold-chain verified',
      shelfLife: '6-10 days refrigerated',
      storageInstructions: 'Keep chilled at 4°C or in breathable crisper drawer.',
      nutrition: {
        calories: p.calories,
        carbs: '14g',
        fiber: '2.8g',
        sugar: '10g',
        protein: '0.8g',
        vitamins: p.vitamins,
        minerals: p.minerals,
      },
      tasteProfile: p.tasteProfile,
      rating: Number((4.6 + Math.random() * 0.4).toFixed(1)),
      reviewCount: 18 + Math.floor(Math.random() * 45),
      soldCount: 80 + Math.floor(Math.random() * 420),
    });
    createdProducts.push(doc);
  }

  // Coupons
  const nextYear = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000);
  await Coupon.insertMany([
    {
      name: 'Fresh 15% Off',
      code: 'FRESH15',
      description: '15% off orders over $25',
      discountType: 'percentage',
      discountAmount: 15,
      minOrderValue: 25,
      maxDiscount: 30,
      expirationDate: nextYear,
    },
    {
      name: 'Welcome $10 Off',
      code: 'WELCOME10',
      description: '$10 off your first FRUITORA order over $30',
      discountType: 'fixed',
      discountAmount: 10,
      minOrderValue: 30,
      isFirstOrderOnly: true,
      expirationDate: nextYear,
    },
    {
      name: 'Free Express Delivery',
      code: 'FREESHIP',
      description: 'Free chilled delivery on any order',
      discountType: 'free_delivery',
      discountAmount: 0,
      minOrderValue: 10,
      expirationDate: nextYear,
    },
  ]);

  // Predefined Fruit Baskets
  const basketConfigs = [
    { name: 'Healthy Morning Basket', basketSize: 'Medium', packaging: 'Eco Kraft Crate', totalPrice: 28.99 },
    { name: 'Tropical Paradise Basket', basketSize: 'Medium', packaging: 'Woven Bamboo Hamper', totalPrice: 36.99 },
    { name: 'Family Fruit Box', basketSize: 'Grand', packaging: 'Insulated Family Box', totalPrice: 48.99 },
    { name: 'Premium Luxury Basket', basketSize: 'Grand', packaging: 'Velvet Ribbon Bamboo Hamper', totalPrice: 64.99 },
    { name: 'Fitness Fruit Pack', basketSize: 'Small', packaging: 'Eco Kraft Crate', totalPrice: 24.99 },
    { name: "Kids' Favourite Basket", basketSize: 'Medium', packaging: 'Playful Orchard Box', totalPrice: 29.99 },
    { name: 'Seasonal Special Basket', basketSize: 'Medium', packaging: 'Woven Bamboo Hamper', totalPrice: 34.99 },
  ];

  await CustomBasket.insertMany(
    basketConfigs.map((b, i) => ({
      ...b,
      isPredefined: true,
      giftWrap: i % 2 === 1,
      fruits: createdProducts.slice(i, i + 4).map((prod) => ({
        product: prod._id,
        name: prod.name,
        image: prod.images[0],
        quantity: 1,
        unitPrice: prod.price,
      })),
    }))
  );

  // Recipes
  await Recipe.insertMany([
    {
      title: 'Golden Alphonso & Chia Sunrise Bowl',
      slug: 'golden-alphonso-chia-sunrise-bowl',
      category: 'Healthy Recipes',
      image: 'https://images.unsplash.com/photo-1511690743698-d9d85f2fbf38?auto=format&fit=crop&w=900&q=80',
      summary: 'Velvety Alphonso mango puree layered with coconut chia pudding, blueberries, and toasted pistachio.',
      prepTime: '10 mins',
      difficulty: 'Easy',
      calories: 240,
      ingredients: [
        { name: 'Royal Alphonso Mangoes', amount: '2 ripe mangoes', productSlug: 'royal-alphonso-mangoes' },
        { name: 'Wild Jumbo Blueberries', amount: '1/2 cup', productSlug: 'wild-jumbo-blueberries' },
        { name: 'Golden Cavendish Bananas', amount: '1 banana', productSlug: 'golden-cavendish-bananas' },
      ],
      instructions: [
        'Blend Alphonso mango and banana with a splash of coconut water until silky.',
        'Pour over chilled chia pudding in a ceramic bowl.',
        'Top with fresh jumbo blueberries and mint leaves.',
      ],
      isFeatured: true,
    },
    {
      title: 'Ruby Dragon Fruit & Berry Antioxidant Smoothie',
      slug: 'ruby-dragon-fruit-berry-smoothie',
      category: 'Healthy Recipes',
      image: 'https://images.unsplash.com/photo-1505252585461-04db1eb84625?auto=format&fit=crop&w=900&q=80',
      summary: 'A vibrant magenta superfood blend packed with Vitamin C and prebiotic fiber.',
      prepTime: '5 mins',
      difficulty: 'Easy',
      calories: 175,
      ingredients: [
        { name: 'Ruby Dragon Fruit (Pitaya)', amount: '1 whole fruit', productSlug: 'ruby-dragon-fruit' },
        { name: 'Albion Sweet Strawberries', amount: '1 cup', productSlug: 'albion-sweet-strawberries' },
        { name: 'Zespri SunGold Kiwi', amount: '1 kiwi', productSlug: 'zespri-sungold-kiwi' },
      ],
      instructions: [
        'Scoop the ruby dragon fruit flesh into a high-speed blender.',
        'Add chilled strawberries, peeled SunGold kiwi, and ice.',
        'Blend for 45 seconds and serve immediately.',
      ],
      isFeatured: true,
    },
    {
      title: 'How We Cold-Chain Harvest in 24 Hours',
      slug: 'how-we-cold-chain-harvest',
      category: 'Farm Stories',
      image: 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=900&q=80',
      summary: 'Inside our partner orchards in Washington, Ratnagiri, and Salinas Valley.',
      prepTime: '4 min read',
      difficulty: 'Easy',
      calories: 0,
      ingredients: [],
      instructions: [
        'Dawn picking ensures peak sugar-to-acid balance before midday heat.',
        'Hydro-cooling within 45 minutes locks in cellular crispness.',
        'Zero-plastic breathable crates preserve natural aroma.',
      ],
      isFeatured: true,
    },
  ]);

  // Seed sample reviews, address, and sample order for customer@fruitora.com
  const customer = userMap['customer'];
  if (customer) {
    const existingAddr = await Address.countDocuments({ user: customer._id });
    if (existingAddr === 0) {
      await Address.create({
        user: customer._id,
        label: 'Home',
        recipientName: customer.fullName,
        phone: customer.phone || '+1 555-0101',
        street: '742 Orchard Terrace, Apt 4B',
        city: 'San Francisco',
        state: 'CA',
        postalCode: '94107',
        country: 'United States',
        deliveryInstructions: 'Leave with concierge if unavailable',
        isDefault: true,
      });
    }

    const existingReviews = await Review.countDocuments();
    if (existingReviews === 0 && createdProducts.length > 0) {
      await Review.insertMany(
        createdProducts.slice(0, 6).map((prod) => ({
          product: prod._id,
          user: customer._id,
          userName: customer.fullName,
          rating: 5,
          title: 'Unmatched orchard freshness!',
          comment: `The ${prod.name} arrived chilled, fragrant, and sweeter than anything at local supermarkets.`,
          isVerifiedPurchase: true,
        }))
      );
    }

    const existingOrder = await Order.countDocuments({ user: customer._id });
    if (existingOrder === 0 && createdProducts.length >= 2) {
      const p1 = createdProducts[0];
      const p2 = createdProducts[1];
      const driver = userMap['delivery_partner'];
      const order = await Order.create({
        orderNumber: 'FRT-884210',
        user: customer._id,
        items: [
          {
            product: p1._id,
            name: p1.name,
            image: p1.images[0],
            sku: p1.sku,
            variantLabel: '1kg',
            quantity: 1,
            unitPrice: p1.variants[2].price,
            totalPrice: p1.variants[2].price,
          },
          {
            product: p2._id,
            name: p2.name,
            image: p2.images[0],
            sku: p2.sku,
            variantLabel: '500g',
            quantity: 2,
            unitPrice: p2.price,
            totalPrice: Number((p2.price * 2).toFixed(2)),
          },
        ],
        shippingAddress: {
          label: 'Home',
          recipientName: customer.fullName,
          phone: customer.phone || '+1 555-0101',
          street: '742 Orchard Terrace, Apt 4B',
          city: 'San Francisco',
          state: 'CA',
          postalCode: '94107',
          country: 'United States',
        },
        deliverySlot: { date: new Date().toISOString().slice(0, 10), timeWindow: '09:00 AM - 12:00 PM' },
        pricing: {
          subtotal: 27.21,
          discount: 0,
          loyaltyPointsUsed: 0,
          loyaltyDiscount: 0,
          deliveryFee: 4.99,
          tax: 1.36,
          total: 33.56,
          currency: 'USD',
        },
        payment: {
          method: 'card',
          status: 'paid',
          provider: 'stripe_sandbox',
          transactionId: 'SIM_TXN_SEED_884210',
          isSimulated: true,
          paidAt: new Date(),
        },
        status: 'Out for delivery',
        deliveryPartner: driver?._id,
        timeline: [
          { status: 'Order placed', timestamp: new Date(Date.now() - 3600000 * 3), note: 'Order received' },
          { status: 'Payment confirmed', timestamp: new Date(Date.now() - 3600000 * 2.8), note: 'Payment verified' },
          { status: 'Picking products', timestamp: new Date(Date.now() - 3600000 * 2), note: 'Handpicked from cold room' },
          { status: 'Packed', timestamp: new Date(Date.now() - 3600000 * 1.2), note: 'Packed in eco-insulated crate' },
          { status: 'Out for delivery', timestamp: new Date(Date.now() - 1800000), note: 'Driver Liam is on the way' },
        ],
        loyaltyPointsEarned: 67,
      });

      await LoyaltyTransaction.create({
        user: customer._id,
        points: 67,
        type: 'earn',
        description: `Earned from order ${order.orderNumber}`,
        orderId: order._id,
      });

      await Notification.create({
        user: customer._id,
        title: 'Your FRUITORA order is Out for Delivery!',
        message: 'Driver Liam is arriving soon with your chilled fruit box.',
        type: 'order',
        link: `/orders/${order._id}`,
      });
    }
  }

  console.log(`Seeded ${createdCategories.length} categories and ${createdProducts.length} products.`);
}

export async function seedIfEmpty() {
  const count = await Product.countDocuments();
  if (count === 0) {
    await seed();
  }
}

const isDirectRun = process.argv[1]?.includes('seed');
if (isDirectRun) {
  seed()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('Seed failed:', err);
      process.exit(1);
    });
}
