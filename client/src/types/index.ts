export interface ProductVariant {
  _id?: string;
  weightLabel: string;
  weightGrams: number;
  price: number;
  originalPrice: number;
  stock: number;
  sku: string;
}

export interface Product {
  _id: string;
  name: string;
  slug: string;
  sku: string;
  shortDescription: string;
  description: string;
  categoryName: string;
  tags: string[];
  images: string[];
  price: number;
  originalPrice: number;
  discountPercentage: number;
  unit: string;
  variants: ProductVariant[];
  stock: number;
  origin: string;
  farmName: string;
  supplierInfo: string;
  isOrganic: boolean;
  organicCertification?: string;
  isSeasonal: boolean;
  isImported: boolean;
  isFeatured: boolean;
  isBestSeller: boolean;
  isNewArrival: boolean;
  expectedFreshness: string;
  shelfLife: string;
  storageInstructions: string;
  nutrition: {
    calories: number;
    carbs: string;
    fiber: string;
    sugar: string;
    protein: string;
    vitamins: string[];
    minerals: string[];
  };
  tasteProfile: string[];
  rating: number;
  reviewCount: number;
  soldCount: number;
}

export interface Category {
  _id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  color: string;
  isFeatured: boolean;
}

export interface User {
  _id: string;
  fullName: string;
  email: string;
  phone?: string;
  role: string;
  preferredLanguage: string;
  preferredCurrency: string;
  loyaltyPoints: number;
  lifetimePoints: number;
  membershipTier: 'Green Starter' | 'Fresh Explorer' | 'Premium Harvest' | 'Elite Orchard';
  referralCode: string;
  dietaryPreferences?: string[];
  deliveryPreferences?: string;
  deliveryPartnerProfile?: {
    vehicleType: string;
    vehicleNumber: string;
    isAvailable: boolean;
    currentZone: string;
    rating: number;
    completedDeliveries: number;
    earningsTotal: number;
  };
}

export interface CartItem {
  _id?: string;
  product: Product;
  variantLabel: string;
  quantity: number;
  unitPrice: number;
  customBasket?: {
    name: string;
    basketSize: string;
    packaging: string;
    giftWrap: boolean;
    greetingCard?: string;
    fruits: { productId: string; name: string; quantity: number; price: number }[];
  };
}
