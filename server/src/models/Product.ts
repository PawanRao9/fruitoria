import mongoose, { Schema, Document } from 'mongoose';

export interface IProductVariant {
  _id?: mongoose.Types.ObjectId;
  weightLabel: string; // e.g., '250g', '500g', '1kg', '2kg', '5kg'
  weightGrams: number;
  price: number;
  originalPrice: number;
  stock: number;
  sku: string;
}

export interface IProduct extends Document {
  name: string;
  slug: string;
  sku: string;
  shortDescription: string;
  description: string;
  category: mongoose.Types.ObjectId;
  categoryName: string;
  tags: string[];
  images: string[];
  price: number;
  originalPrice: number;
  discountPercentage: number;
  unit: string;
  variants: IProductVariant[];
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
  isPublished: boolean;
  harvestDate?: Date;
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
  tasteProfile: string[]; // e.g. ['Sweet', 'Citrus', 'Tropical', 'Low-Calorie', 'Smoothie-Ready']
  rating: number;
  reviewCount: number;
  soldCount: number;
  relatedProducts: mongoose.Types.ObjectId[];
  frequentlyBoughtTogether: mongoose.Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

const variantSchema = new Schema<IProductVariant>({
  weightLabel: { type: String, required: true },
  weightGrams: { type: Number, required: true },
  price: { type: Number, required: true, min: 0 },
  originalPrice: { type: Number, required: true, min: 0 },
  stock: { type: Number, required: true, min: 0, default: 50 },
  sku: { type: String, required: true },
});

const productSchema = new Schema<IProduct>(
  {
    name: { type: String, required: true, trim: true, index: true },
    slug: { type: String, required: true, unique: true, lowercase: true, index: true },
    sku: { type: String, required: true, unique: true },
    shortDescription: { type: String, required: true },
    description: { type: String, required: true },
    category: { type: Schema.Types.ObjectId, ref: 'Category', required: true, index: true },
    categoryName: { type: String, required: true, index: true },
    tags: [{ type: String, index: true }],
    images: [{ type: String }],
    price: { type: Number, required: true, min: 0, index: true },
    originalPrice: { type: Number, required: true, min: 0 },
    discountPercentage: { type: Number, default: 0, min: 0, max: 100 },
    unit: { type: String, default: '500g' },
    variants: [variantSchema],
    stock: { type: Number, required: true, min: 0, default: 100 },
    origin: { type: String, required: true, index: true },
    farmName: { type: String, required: true },
    supplierInfo: { type: String, default: '' },
    isOrganic: { type: Boolean, default: false, index: true },
    organicCertification: { type: String, default: '' },
    isSeasonal: { type: Boolean, default: false, index: true },
    isImported: { type: Boolean, default: false },
    isFeatured: { type: Boolean, default: false, index: true },
    isBestSeller: { type: Boolean, default: false, index: true },
    isNewArrival: { type: Boolean, default: false, index: true },
    isPublished: { type: Boolean, default: true, index: true },
    harvestDate: { type: Date },
    expectedFreshness: { type: String, default: 'Harvested within 24-48 hours' },
    shelfLife: { type: String, default: '5-7 days refrigerated' },
    storageInstructions: { type: String, default: 'Store in a cool, dry place or refrigerate at 4°C.' },
    nutrition: {
      calories: { type: Number, default: 52 },
      carbs: { type: String, default: '14g' },
      fiber: { type: String, default: '2.4g' },
      sugar: { type: String, default: '10g' },
      protein: { type: String, default: '0.5g' },
      vitamins: [{ type: String }],
      minerals: [{ type: String }],
    },
    tasteProfile: [{ type: String, index: true }],
    rating: { type: Number, default: 4.8, min: 0, max: 5, index: true },
    reviewCount: { type: Number, default: 0 },
    soldCount: { type: Number, default: 0, index: true },
    relatedProducts: [{ type: Schema.Types.ObjectId, ref: 'Product' }],
    frequentlyBoughtTogether: [{ type: Schema.Types.ObjectId, ref: 'Product' }],
  },
  { timestamps: true }
);

productSchema.index({ name: 'text', shortDescription: 'text', description: 'text', categoryName: 'text', tags: 'text', origin: 'text' });

export const Product = mongoose.model<IProduct>('Product', productSchema);
