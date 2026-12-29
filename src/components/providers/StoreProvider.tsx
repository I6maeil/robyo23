'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { createClient } from '@/lib/supabase/client';
import type { CartItem } from '@/types/store';

const CART_STORAGE_KEY = 'robyo23_cart_v1';
const FAVORITES_STORAGE_KEY = 'robyo23_favorites_v1';

interface StoreContextValue {
  // Cart
  cart: CartItem[];
  cartCount: number;
  cartSubtotalDh: number;
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addToCart: (item: CartItem) => void;
  updateCartQuantity: (variantId: string, quantity: number) => void;
  removeFromCart: (variantId: string) => void;
  clearCart: () => void;

  // Favorites
  favoriteIds: string[];
  isFavorite: (productId: string) => boolean;
  toggleFavorite: (productId: string) => Promise<void>;

  // Store settings
  shippingFeeDh: number;
  freeShippingThresholdDh: number;
  userEmail: string | null;
  hydrated: boolean;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({
  children,
  shippingFeeDh,
  freeShippingThresholdDh,
}: {
  children: ReactNode;
  shippingFeeDh: number;
  freeShippingThresholdDh: number;
}) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  // Hydrate cart and guest favorites from localStorage
  useEffect(() => {
    try {
      const savedCart = localStorage.getItem(CART_STORAGE_KEY);
      if (savedCart) {
        const parsed = JSON.parse(savedCart);
        if (Array.isArray(parsed)) setCart(parsed);
      }
      const savedFavs = localStorage.getItem(FAVORITES_STORAGE_KEY);
      if (savedFavs) {
        const parsed = JSON.parse(savedFavs);
        if (Array.isArray(parsed)) setFavoriteIds(parsed);
      }
    } catch {
      // ignore storage errors
    } finally {
      setHydrated(true);
    }
  }, []);

  // Persist cart
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart, hydrated]);

  // Persist guest favorites locally
  useEffect(() => {
    if (!hydrated || userId) return;
    try {
      localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favoriteIds));
    } catch {
      // ignore
    }
  }, [favoriteIds, hydrated, userId]);

  // Sync authenticated Supabase session & favorites
  useEffect(() => {
    const supabase = createClient();
    if (!supabase) return;

    let mounted = true;
    const syncFavorites = async (uid: string) => {
      const { data } = await supabase
        .from('favorites')
        .select('product_id')
        .eq('user_id', uid);
      if (mounted && data) {
        setFavoriteIds(data.map((row: { product_id: string }) => row.product_id));
      }
    };

    supabase.auth.getUser().then(({ data }) => {
      if (!mounted) return;
      if (data.user) {
        setUserId(data.user.id);
        setUserEmail(data.user.email ?? null);
        syncFavorites(data.user.id);
      }
    });

    const { data: subscription } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;
      const u = session?.user ?? null;
      setUserId(u?.id ?? null);
      setUserEmail(u?.email ?? null);
      if (u) {
        syncFavorites(u.id);
      } else {
        try {
          const savedFavs = localStorage.getItem(FAVORITES_STORAGE_KEY);
          setFavoriteIds(savedFavs ? JSON.parse(savedFavs) : []);
        } catch {
          setFavoriteIds([]);
        }
      }
    });

    return () => {
      mounted = false;
      subscription.subscription.unsubscribe();
    };
  }, []);

  const openCart = useCallback(() => setIsCartOpen(true), []);
  const closeCart = useCallback(() => setIsCartOpen(false), []);

  const addToCart = useCallback((item: CartItem) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.variantId === item.variantId);
      if (existing) {
        const nextQty = Math.min(existing.quantity + item.quantity, item.stock);
        return prev.map((i) =>
          i.variantId === item.variantId ? { ...i, quantity: nextQty } : i
        );
      }
      return [...prev, { ...item, quantity: Math.min(item.quantity, item.stock) }];
    });
    setIsCartOpen(true);
  }, []);

  const updateCartQuantity = useCallback((variantId: string, quantity: number) => {
    setCart((prev) => {
      if (quantity <= 0) {
        return prev.filter((i) => i.variantId !== variantId);
      }
      return prev.map((i) =>
        i.variantId === variantId
          ? { ...i, quantity: Math.min(quantity, i.stock) }
          : i
      );
    });
  }, []);

  const removeFromCart = useCallback((variantId: string) => {
    setCart((prev) => prev.filter((i) => i.variantId !== variantId));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const isFavorite = useCallback(
    (productId: string) => favoriteIds.includes(productId),
    [favoriteIds]
  );

  const toggleFavorite = useCallback(
    async (productId: string) => {
      const currentlyFav = favoriteIds.includes(productId);
      // Optimistic update
      setFavoriteIds((prev) =>
        currentlyFav ? prev.filter((id) => id !== productId) : [...prev, productId]
      );

      const supabase = createClient();
      if (supabase && userId) {
        if (currentlyFav) {
          await supabase
            .from('favorites')
            .delete()
            .eq('user_id', userId)
            .eq('product_id', productId);
        } else {
          await supabase
            .from('favorites')
            .insert({ user_id: userId, product_id: productId });
        }
      }
    },
    [favoriteIds, userId]
  );

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const cartSubtotalDh = useMemo(
    () => cart.reduce((sum, item) => sum + item.unitPriceDh * item.quantity, 0),
    [cart]
  );

  const value = useMemo<StoreContextValue>(
    () => ({
      cart,
      cartCount,
      cartSubtotalDh,
      isCartOpen,
      openCart,
      closeCart,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      favoriteIds,
      isFavorite,
      toggleFavorite,
      shippingFeeDh,
      freeShippingThresholdDh,
      userEmail,
      hydrated,
    }),
    [
      cart,
      cartCount,
      cartSubtotalDh,
      isCartOpen,
      openCart,
      closeCart,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      favoriteIds,
      isFavorite,
      toggleFavorite,
      shippingFeeDh,
      freeShippingThresholdDh,
      userEmail,
      hydrated,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside StoreProvider');
  }
  return ctx;
}
