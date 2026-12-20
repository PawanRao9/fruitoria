import { useState } from 'react';
import { X, GitCompare, Check } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';

export function CompareBar() {
  const { compareProducts, toggleCompare, formatPrice, addToCart } = useAppStore();
  const [open, setOpen] = useState(false);

  if (compareProducts.length === 0) return null;

  return (
    <>
      <div className="fixed bottom-20 md:bottom-6 right-4 z-40 bg-[#123D2A] text-white px-4 py-2.5 rounded-2xl shadow-elevated flex items-center gap-3 border border-[#C7E86B]/30">
        <GitCompare className="w-4 h-4 text-[#C7E86B]" />
        <span className="text-xs font-bold">{compareProducts.length} fruits to compare</span>
        <button
          onClick={() => setOpen(true)}
          className="px-3 py-1 rounded-xl bg-[#C7E86B] text-[#123D2A] text-xs font-extrabold"
        >
          Compare Now
        </button>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setOpen(false)}>
          <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-3xl max-w-4xl w-full p-6 shadow-elevated overflow-x-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-serif text-2xl font-bold text-[#123D2A]">Fruit Comparison</h3>
              <button onClick={() => setOpen(false)}><X className="w-5 h-5" /></button>
            </div>
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b">
                  <th className="py-3 text-gray-500">Attribute</th>
                  {compareProducts.map((p) => (
                    <th key={p._id} className="py-3 px-4">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[#123D2A]">{p.name}</span>
                        <button onClick={() => toggleCompare(p)} className="text-xs text-red-500">Remove</button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y text-xs">
                <tr>
                  <td className="py-3 font-semibold">Price (500g)</td>
                  {compareProducts.map((p) => <td key={p._id} className="py-3 px-4 font-bold text-[#55A95B]">{formatPrice(p.price)}</td>)}
                </tr>
                <tr>
                  <td className="py-3 font-semibold">Origin</td>
                  {compareProducts.map((p) => <td key={p._id} className="py-3 px-4">{p.origin}</td>)}
                </tr>
                <tr>
                  <td className="py-3 font-semibold">Organic</td>
                  {compareProducts.map((p) => (
                    <td key={p._id} className="py-3 px-4">
                      {p.isOrganic ? <span className="text-[#55A95B] font-bold flex items-center gap-1"><Check className="w-3.5 h-3.5" /> Yes</span> : 'Conventional'}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 font-semibold">Calories / 100g</td>
                  {compareProducts.map((p) => <td key={p._id} className="py-3 px-4">{p.nutrition?.calories} kcal</td>)}
                </tr>
                <tr>
                  <td className="py-3 font-semibold">Key Vitamins</td>
                  {compareProducts.map((p) => <td key={p._id} className="py-3 px-4">{p.nutrition?.vitamins?.join(', ')}</td>)}
                </tr>
                <tr>
                  <td className="py-3 font-semibold">Action</td>
                  {compareProducts.map((p) => (
                    <td key={p._id} className="py-3 px-4">
                      <button onClick={() => addToCart(p, '500g', 1)} className="px-3 py-1.5 rounded-lg bg-[#123D2A] text-white font-bold">
                        Add to Cart
                      </button>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  );
}
