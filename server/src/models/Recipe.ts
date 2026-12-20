import mongoose, { Schema, Document } from 'mongoose';

export interface IRecipe extends Document {
  title: string;
  slug: string;
  category: 'Healthy Recipes' | 'Fruit Journal' | 'Seasonal Guide' | 'Nutrition' | 'Farm Stories' | 'Storage Tips';
  image: string;
  summary: string;
  prepTime: string;
  difficulty: 'Easy' | 'Medium' | 'Chef';
  calories: number;
  ingredients: { name: string; amount: string; productSlug?: string }[];
  instructions: string[];
  author: string;
  isFeatured: boolean;
  createdAt: Date;
}

const recipeSchema = new Schema<IRecipe>(
  {
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true, index: true },
    category: {
      type: String,
      enum: ['Healthy Recipes', 'Fruit Journal', 'Seasonal Guide', 'Nutrition', 'Farm Stories', 'Storage Tips'],
      default: 'Healthy Recipes',
    },
    image: { type: String, required: true },
    summary: { type: String, required: true },
    prepTime: { type: String, default: '15 mins' },
    difficulty: { type: String, enum: ['Easy', 'Medium', 'Chef'], default: 'Easy' },
    calories: { type: Number, default: 180 },
    ingredients: [
      {
        name: { type: String, required: true },
        amount: { type: String, required: true },
        productSlug: String,
      },
    ],
    instructions: [{ type: String }],
    author: { type: String, default: 'FRUITORA Culinary Studio' },
    isFeatured: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const Recipe = mongoose.model<IRecipe>('Recipe', recipeSchema);
