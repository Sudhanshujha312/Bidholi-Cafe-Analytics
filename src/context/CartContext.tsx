import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { CartItem, MenuItem } from '../types/cafe';
import { resolveMenuImage } from '../utils/format';

export interface FlyParticle {
  id: number;
  image: string;
  name: string;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
}

interface CartContextValue {
  items: CartItem[];
  totalItems: number;
  subtotal: number;
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (item: MenuItem, quantity?: number, sourceEl?: HTMLElement | null) => void;
  incrementItem: (id: number) => void;
  decrementItem: (id: number) => void;
  removeItem: (id: number) => void;
  clearCart: () => void;
  cartButtonRef: React.RefObject<HTMLButtonElement | null>;
  cartPulseCount: number;
  flyParticles: FlyParticle[];
  dismissFlyParticle: (id: number) => void;
}

const STORAGE_KEY = 'bidholi_cafe_cart_v1';

const CartContext = createContext<CartContextValue | null>(null);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage errors
    }
    return [];
  });

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [flyParticles, setFlyParticles] = useState<FlyParticle[]>([]);
  const [cartPulseCount, setCartPulseCount] = useState(0);
  const cartButtonRef = useRef<HTMLButtonElement | null>(null);
  const particleIdRef = useRef(1);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage errors
    }
  }, [items]);

  const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);

  const dismissFlyParticle = useCallback((id: number) => {
    setFlyParticles((prev) => prev.filter((p) => p.id !== id));
    setCartPulseCount((c) => c + 1);
  }, []);

  const addItem = useCallback(
    (menuItem: MenuItem, quantity = 1, sourceEl?: HTMLElement | null) => {
      const safeQty = Math.max(1, quantity);
      const imageUrl = resolveMenuImage(menuItem.name, menuItem.image);

      setItems((prev) => {
        const existing = prev.find((i) => i.id === menuItem.id);
        if (existing) {
          return prev.map((i) =>
            i.id === menuItem.id ? { ...i, quantity: i.quantity + safeQty } : i,
          );
        }
        return [
          ...prev,
          {
            id: menuItem.id,
            name: menuItem.name,
            category: menuItem.category,
            price: Number(menuItem.price),
            image: imageUrl,
            quantity: safeQty,
          },
        ];
      });

      const reduced =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

      if (sourceEl && cartButtonRef.current && !reduced) {
        const srcRect = sourceEl.getBoundingClientRect();
        const dstRect = cartButtonRef.current.getBoundingClientRect();
        const id = particleIdRef.current++;
        setFlyParticles((prev) => [
          ...prev,
          {
            id,
            image: imageUrl,
            name: menuItem.name,
            startX: srcRect.left + srcRect.width / 2,
            startY: srcRect.top + srcRect.height / 2,
            endX: dstRect.left + dstRect.width / 2,
            endY: dstRect.top + dstRect.height / 2,
          },
        ]);
      } else {
        setCartPulseCount((c) => c + 1);
      }
    },
    [],
  );

  const incrementItem = useCallback((id: number) => {
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, quantity: i.quantity + 1 } : i)));
  }, []);

  const decrementItem = useCallback((id: number) => {
    setItems((prev) =>
      prev
        .map((i) => (i.id === id ? { ...i, quantity: i.quantity - 1 } : i))
        .filter((i) => i.quantity > 0),
    );
  }, []);

  const removeItem = useCallback((id: number) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const totalItems = useMemo(() => items.reduce((sum, i) => sum + i.quantity, 0), [items]);
  const subtotal = useMemo(() => items.reduce((sum, i) => sum + i.price * i.quantity, 0), [items]);

  const value = useMemo(
    () => ({
      items,
      totalItems,
      subtotal,
      isDrawerOpen,
      openDrawer,
      closeDrawer,
      addItem,
      incrementItem,
      decrementItem,
      removeItem,
      clearCart,
      cartButtonRef,
      cartPulseCount,
      flyParticles,
      dismissFlyParticle,
    }),
    [
      items,
      totalItems,
      subtotal,
      isDrawerOpen,
      openDrawer,
      closeDrawer,
      addItem,
      incrementItem,
      decrementItem,
      removeItem,
      clearCart,
      cartPulseCount,
      flyParticles,
      dismissFlyParticle,
    ],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
