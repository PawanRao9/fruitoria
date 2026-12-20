import { create } from 'zustand';
import { api } from '../lib/api';
import { CartItem, Product, User } from '../types';
import { CurrencyCode, CURRENCIES, LanguageCode, TRANSLATIONS } from '../i18n/translations';

export interface ToastMessage {
  id: string;
  title: string;
  type: 'success' | 'error' | 'info';
}

interface AppState {
  user: User | null;
  authLoading: boolean;
  cartItems: CartItem[];
  savedForLater: CartItem[];
  cartOpen: boolean;
  wishlistIds: string[];
  compareProducts: Product[];
  recentlyViewed: Product[];
  language: LanguageCode;
  currency: CurrencyCode;
  deliveryLocation: string;
  toasts: ToastMessage[];
  searchOpen: boolean;

  setCartOpen: (open: boolean) => void;
  setSearchOpen: (open: boolean) => void;
  setLanguage: (lang: LanguageCode) => void;
  setCurrency: (curr: CurrencyCode) => void;
  setDeliveryLocation: (loc: string) => void;
  addToast: (title: string, type?: 'success' | 'error' | 'info') => void;
  removeToast: (id: string) => void;

  t: (key: string) => string;
  formatPrice: (usdAmount: number) => string;

  initAuth: () => Promise<void>;
  login: (email: string, password: string) => Promise<User>;
  register: (payload: { fullName: string; email: string; password: string; phone?: string; referralCode?: string }) => Promise<User>;
  logout: () => Promise<void>;

  fetchCart: () => Promise<void>;
  addToCart: (product: Product, variantLabel?: string, quantity?: number, customBasket?: CartItem['customBasket']) => Promise<void>;
  updateCartItem: (itemIdOrIndex: string, quantity?: number, variantLabel?: string) => Promise<void>;
  removeCartItem: (itemIdOrIndex: string) => Promise<void>;
  saveForLater: (itemId: string) => Promise<void>;
  moveToCart: (itemId: string) => Promise<void>;
  clearCart: () => Promise<void>;

  fetchWishlist: () => Promise<void>;
  toggleWishlist: (productId: string) => Promise<void>;
  toggleCompare: (product: Product) => void;
  addRecentlyViewed: (product: Product) => void;
}

const GUEST_CART_KEY = 'fruitora_guest_cart';

function loadGuestCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(GUEST_CART_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export const useAppStore = create<AppState>((set, get) => ({
  user: null,
  authLoading: true,
  cartItems: loadGuestCart(),
  savedForLater: [],
  cartOpen: false,
  wishlistIds: [],
  compareProducts: [],
  recentlyViewed: [],
  language: (localStorage.getItem('fruitora_lang') as LanguageCode) || 'en',
  currency: (localStorage.getItem('fruitora_curr') as CurrencyCode) || 'USD',
  deliveryLocation: localStorage.getItem('fruitora_loc') || 'San Francisco, CA 94107',
  toasts: [],
  searchOpen: false,

  setCartOpen: (open) => set({ cartOpen: open }),
  setSearchOpen: (open) => set({ searchOpen: open }),
  setLanguage: (language) => {
    localStorage.setItem('fruitora_lang', language);
    set({ language });
  },
  setCurrency: (currency) => {
    localStorage.setItem('fruitora_curr', currency);
    set({ currency });
  },
  setDeliveryLocation: (deliveryLocation) => {
    localStorage.setItem('fruitora_loc', deliveryLocation);
    set({ deliveryLocation });
    get().addToast(`Delivery location updated to ${deliveryLocation}`, 'info');
  },

  addToast: (title, type = 'success') => {
    const id = Math.random().toString(36).slice(2);
    set((s) => ({ toasts: [...s.toasts, { id, title, type }] }));
    setTimeout(() => get().removeToast(id), 3500);
  },
  removeToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),

  t: (key) => {
    const lang = get().language;
    return TRANSLATIONS[lang]?.[key] || TRANSLATIONS.en[key] || key;
  },

  formatPrice: (usdAmount) => {
    const curr = CURRENCIES[get().currency] || CURRENCIES.USD;
    const val = (usdAmount * curr.rate).toFixed(2);
    return `${curr.symbol}${val}`;
  },

  initAuth: async () => {
    try {
      const token = localStorage.getItem('fruitora_token');
      if (!token) {
        set({ user: null, authLoading: false });
        return;
      }
      const { data } = await api.get('/auth/me');
      set({ user: data.user, authLoading: false });
      await Promise.all([get().fetchCart(), get().fetchWishlist()]);
    } catch {
      localStorage.removeItem('fruitora_token');
      set({ user: null, authLoading: false });
    }
  },

  login: async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('fruitora_token', data.token);
    set({ user: data.user });
    // Sync guest cart items if any
    const guestItems = loadGuestCart();
    if (guestItems.length > 0) {
      for (const item of guestItems) {
        try {
          await api.post('/cart/items', {
            productId: item.product._id,
            variantLabel: item.variantLabel,
            quantity: item.quantity,
            customBasket: item.customBasket,
          });
        } catch {
          // ignore
        }
      }
      localStorage.removeItem(GUEST_CART_KEY);
    }
    await Promise.all([get().fetchCart(), get().fetchWishlist()]);
    get().addToast(`Welcome back, ${data.user.fullName}!`);
    return data.user;
  },

  register: async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    localStorage.setItem('fruitora_token', data.token);
    set({ user: data.user });
    await Promise.all([get().fetchCart(), get().fetchWishlist()]);
    get().addToast(`Welcome to FRUITORA, ${data.user.fullName}!`);
    return data.user;
  },

  logout: async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // ignore
    }
    localStorage.removeItem('fruitora_token');
    set({ user: null, cartItems: [], savedForLater: [], wishlistIds: [] });
    get().addToast('Signed out successfully', 'info');
  },

  fetchCart: async () => {
    if (!get().user) return;
    try {
      const { data } = await api.get('/cart');
      set({ cartItems: data.cart?.items || [], savedForLater: data.cart?.savedForLater || [] });
    } catch {
      // ignore
    }
  },

  addToCart: async (product, variantLabel = '500g', quantity = 1, customBasket) => {
    const variant = product.variants?.find((v) => v.weightLabel === variantLabel) || product.variants?.[0];
    const resolvedLabel = variant?.weightLabel || variantLabel;
    const unitPrice = customBasket ? (customBasket as unknown as { totalPrice: number }).totalPrice || product.price : variant ? variant.price : product.price;

    if (get().user) {
      try {
        const { data } = await api.post('/cart/items', {
          productId: product._id,
          variantLabel: resolvedLabel,
          quantity,
          customBasket,
        });
        set({ cartItems: data.cart.items, savedForLater: data.cart.savedForLater });
        get().addToast(`Added ${product.name} (${resolvedLabel}) to cart`);
      } catch (err: unknown) {
        const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Could not add to cart';
        get().addToast(msg, 'error');
      }
      return;
    }

    // Guest cart persisted in localStorage
    const items = [...get().cartItems];
    const idx = !customBasket
      ? items.findIndex((i) => i.product._id === product._id && i.variantLabel === resolvedLabel && !i.customBasket)
      : -1;
    if (idx > -1) {
      items[idx].quantity += quantity;
    } else {
      items.push({
        _id: `${product._id}-${resolvedLabel}-${Date.now()}`,
        product,
        variantLabel: resolvedLabel,
        quantity,
        unitPrice,
        customBasket,
      });
    }
    localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
    set({ cartItems: items });
    get().addToast(`Added ${product.name} (${resolvedLabel}) to cart`);
  },

  updateCartItem: async (itemId, quantity, variantLabel) => {
    if (get().user) {
      try {
        const { data } = await api.patch(`/cart/items/${itemId}`, { quantity, variantLabel });
        set({ cartItems: data.cart.items });
      } catch (err: unknown) {
        const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Update failed';
        get().addToast(msg, 'error');
      }
      return;
    }
    let items = [...get().cartItems];
    if (quantity !== undefined && quantity <= 0) {
      items = items.filter((i) => i._id !== itemId);
    } else {
      items = items.map((i) => {
        if (i._id !== itemId) return i;
        const nextVar = variantLabel ? i.product.variants?.find((v) => v.weightLabel === variantLabel) : undefined;
        return {
          ...i,
          quantity: quantity ?? i.quantity,
          variantLabel: nextVar ? nextVar.weightLabel : i.variantLabel,
          unitPrice: nextVar ? nextVar.price : i.unitPrice,
        };
      });
    }
    localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
    set({ cartItems: items });
  },

  removeCartItem: async (itemId) => {
    if (get().user) {
      const { data } = await api.delete(`/cart/items/${itemId}`);
      set({ cartItems: data.cart.items });
      return;
    }
    const items = get().cartItems.filter((i) => i._id !== itemId);
    localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
    set({ cartItems: items });
  },

  saveForLater: async (itemId) => {
    if (!get().user) {
      get().addToast('Sign in to save items for later', 'info');
      return;
    }
    const { data } = await api.post(`/cart/items/${itemId}/save-for-later`);
    set({ cartItems: data.cart.items, savedForLater: data.cart.savedForLater });
    get().addToast('Saved item for later', 'info');
  },

  moveToCart: async (itemId) => {
    if (!get().user) return;
    const { data } = await api.post(`/cart/saved/${itemId}/move-to-cart`);
    set({ cartItems: data.cart.items, savedForLater: data.cart.savedForLater });
  },

  clearCart: async () => {
    if (get().user) {
      await api.delete('/cart');
    }
    localStorage.removeItem(GUEST_CART_KEY);
    set({ cartItems: [] });
  },

  fetchWishlist: async () => {
    if (!get().user) return;
    try {
      const { data } = await api.get('/wishlist');
      const ids = new Set<string>();
      for (const w of data.wishlists || []) {
        for (const p of w.products || []) {
          ids.add(typeof p === 'string' ? p : p._id);
        }
      }
      set({ wishlistIds: Array.from(ids) });
    } catch {
      // ignore
    }
  },

  toggleWishlist: async (productId) => {
    if (!get().user) {
      get().addToast('Please sign in to save favourites', 'info');
      return;
    }
    const { data } = await api.post('/wishlist/toggle', { productId });
    const ids = new Set<string>();
    for (const w of data.wishlists || []) {
      for (const p of w.products || []) {
        ids.add(typeof p === 'string' ? p : p._id);
      }
    }
    set({ wishlistIds: Array.from(ids) });
    get().addToast(data.added ? 'Added to wishlist' : 'Removed from wishlist', 'info');
  },

  toggleCompare: (product) => {
    const current = get().compareProducts;
    const exists = current.some((p) => p._id === product._id);
    if (exists) {
      set({ compareProducts: current.filter((p) => p._id !== product._id) });
    } else if (current.length >= 3) {
      get().addToast('You can compare up to 3 fruits at a time', 'info');
    } else {
      set({ compareProducts: [...current, product] });
      get().addToast(`Added ${product.name} to compare`, 'info');
    }
  },

  addRecentlyViewed: (product) => {
    const current = get().recentlyViewed.filter((p) => p._id !== product._id);
    set({ recentlyViewed: [product, ...current].slice(0, 8) });
  },
}));
