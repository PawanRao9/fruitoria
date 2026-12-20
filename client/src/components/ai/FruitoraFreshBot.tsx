import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { MessageCircle, X, Send, Sparkles, ShoppingBag } from 'lucide-react';
import { api } from '../../lib/api';
import { useAppStore } from '../../store/useAppStore';
import { Product } from '../../types';

interface ChatMessage {
  role: 'bot' | 'user';
  text: string;
  products?: Product[];
}

export function FruitoraFreshBot() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'bot',
      text: "Hi! I'm FRUITORA Fresh Bot. Ask me for seasonal fruits, smoothie combos, low-calorie picks, or storage tips!",
    },
  ]);
  const { addToCart, formatPrice } = useAppStore();

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setMessages((m) => [...m, { role: 'user', text: trimmed }]);
    setInput('');
    setLoading(true);
    try {
      const { data } = await api.post('/ai/assistant', { message: trimmed });
      setMessages((m) => [...m, { role: 'bot', text: data.reply, products: data.products }]);
    } catch {
      setMessages((m) => [...m, { role: 'bot', text: 'Sorry, I had trouble reaching the orchard! Please try again.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        onClick={() => setOpen(!open)}
        aria-label="Open FRUITORA Fresh Bot"
        className="fixed bottom-20 md:bottom-6 left-4 z-40 flex items-center gap-2 px-4 py-3 rounded-full bg-[#123D2A] text-[#C7E86B] shadow-elevated hover:scale-105 transition-transform border border-[#C7E86B]/30"
      >
        <Sparkles className="w-4 h-4" />
        <span className="text-xs font-bold hidden sm:inline">FRUITORA Fresh Bot</span>
        <MessageCircle className="w-4 h-4 sm:hidden" />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-36 md:bottom-20 left-4 z-50 w-[calc(100vw-2rem)] sm:w-[380px] max-w-[380px] bg-white rounded-3xl shadow-elevated border border-[#123D2A]/15 overflow-hidden flex flex-col max-h-[520px]"
          >
            <div className="p-4 bg-[#123D2A] text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-[#C7E86B] text-[#123D2A] flex items-center justify-center">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold text-sm">FRUITORA Fresh Bot</h4>
                  <p className="text-[10px] text-[#C7E86B]">Informational fruit & nutrition guide</p>
                </div>
              </div>
              <button onClick={() => setOpen(false)} className="p-1 rounded-full hover:bg-white/10">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Quick Prompts */}
            <div className="px-3 py-2 bg-[#FFF9EF] border-b flex gap-1.5 overflow-x-auto">
              {['Seasonal fruits', 'Smoothie fruits', 'Low calorie', 'Storage tips'].map((p) => (
                <button
                  key={p}
                  onClick={() => sendMessage(p)}
                  className="px-2.5 py-1 rounded-full bg-white border border-[#123D2A]/15 text-[11px] font-semibold text-[#123D2A] whitespace-nowrap hover:bg-[#C7E86B]"
                >
                  {p}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
              {messages.map((msg, idx) => (
                <div key={idx} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                  <div
                    className={`px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed max-w-[85%] ${
                      msg.role === 'user' ? 'bg-[#123D2A] text-white' : 'bg-[#FFF9EF] text-[#202820] border border-[#123D2A]/10'
                    }`}
                  >
                    {msg.text}
                  </div>
                  {msg.products && msg.products.length > 0 && (
                    <div className="mt-2 space-y-1.5 w-full">
                      {msg.products.map((prod) => (
                        <div key={prod._id} className="flex items-center gap-2 p-2 rounded-xl bg-white border border-gray-100 shadow-xs">
                          <img src={prod.images?.[0]} alt={prod.name} className="w-10 h-10 rounded-lg object-cover" />
                          <div className="flex-1 min-w-0">
                            <Link to={`/product/${prod.slug}`} onClick={() => setOpen(false)} className="text-xs font-bold text-[#123D2A] truncate block">
                              {prod.name}
                            </Link>
                            <span className="text-[11px] text-[#55A95B] font-semibold">{formatPrice(prod.price)}</span>
                          </div>
                          <button
                            onClick={() => addToCart(prod, '500g', 1)}
                            className="p-1.5 rounded-lg bg-[#123D2A] text-white hover:bg-[#55A95B]"
                          >
                            <ShoppingBag className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              {loading && <p className="text-xs text-gray-400">Fresh Bot is thinking...</p>}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage(input);
              }}
              className="p-3 border-t flex gap-2 bg-white"
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about fruits, recipes..."
                className="flex-1 px-3 py-2 rounded-xl bg-[#FFF9EF] text-xs focus:outline-none"
              />
              <button type="submit" className="p-2 rounded-xl bg-[#123D2A] text-[#C7E86B] hover:bg-[#55A95B] hover:text-white">
                <Send className="w-4 h-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
