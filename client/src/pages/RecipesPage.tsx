import { useEffect, useState } from 'react';
import { Clock, ChefHat, ShoppingBag } from 'lucide-react';
import { api } from '../lib/api';
import { useAppStore } from '../store/useAppStore';

export function RecipesPage() {
  const { addToCart, addToast } = useAppStore();
  const [recipes, setRecipes] = useState<any[]>([]);

  useEffect(() => {
    api.get('/recipes').then((res) => setRecipes(res.data.recipes || []));
  }, []);

  const handleAddIngredients = async (ingredients: any[]) => {
    let added = 0;
    for (const ing of ingredients) {
      if (ing.productSlug) {
        try {
          const { data } = await api.get(`/products/${ing.productSlug}`);
          if (data.product) {
            await addToCart(data.product, '500g', 1);
            added++;
          }
        } catch {
          // ignore
        }
      }
    }
    if (added === 0) addToast('Check our Shop All page for these fresh fruits!', 'info');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      <div>
        <span className="text-xs font-bold uppercase tracking-widest text-[#55A95B]">Editorial & Culinary Studio</span>
        <h1 className="font-serif text-4xl font-bold text-[#123D2A] mt-1">Fruit Journal & Healthy Recipes</h1>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
        {recipes.map((r) => (
          <div key={r._id} className="bg-white rounded-3xl overflow-hidden border border-[#123D2A]/10 shadow-soft flex flex-col justify-between">
            <div>
              <img src={r.image} alt={r.title} className="w-full h-56 object-cover" />
              <div className="p-6 space-y-3">
                <div className="flex items-center gap-3 text-xs font-bold text-[#55A95B]">
                  <span>{r.category}</span>
                  <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {r.prepTime}</span>
                  <span className="flex items-center gap-1"><ChefHat className="w-3.5 h-3.5" /> {r.difficulty}</span>
                </div>
                <h2 className="font-serif text-2xl font-bold text-[#123D2A]">{r.title}</h2>
                <p className="text-xs text-gray-600 leading-relaxed">{r.summary}</p>
                {r.ingredients?.length > 0 && (
                  <div className="pt-2">
                    <p className="text-[11px] font-bold uppercase text-gray-400 mb-1">Ingredients</p>
                    <ul className="text-xs space-y-1 text-gray-700">
                      {r.ingredients.map((ing: any, i: number) => (
                        <li key={i}>• {ing.amount} — <strong>{ing.name}</strong></li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
            {r.ingredients?.length > 0 && (
              <div className="p-6 pt-0">
                <button
                  onClick={() => handleAddIngredients(r.ingredients)}
                  className="w-full py-3 rounded-xl bg-[#123D2A] hover:bg-[#55A95B] text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors"
                >
                  <ShoppingBag className="w-4 h-4" /> Add All Ingredients to Cart
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
