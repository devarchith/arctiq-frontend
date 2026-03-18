"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { cartApi, type CartItem } from "@/lib/api";

interface CartState {
  items: CartItem[];
  cartId: string | null;
  isLoading: boolean;
  setCart: (cartId: string, items: CartItem[]) => void;
  addItem: (item: CartItem) => void;
  removeItem: (itemId: string) => void;
  updateItem: (itemId: string, quantity: number) => void;
  clearItems: () => void;
  subtotal: () => number;
  totalItems: () => number;
  syncFromServer: () => Promise<void>;
  addToServer: (productId: string, size: string, color: string, quantity: number) => Promise<void>;
  removeFromServer: (itemId: string) => Promise<void>;
  updateOnServer: (itemId: string, quantity: number) => Promise<void>;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      cartId: null,
      isLoading: false,

      setCart: (cartId, items) => set({ cartId, items }),
      addItem: (item) =>
        set((s) => {
          const existing = s.items.find(
            (i) => i.productId === item.productId && i.size === item.size && i.color === item.color
          );
          if (existing) {
            return {
              items: s.items.map((i) =>
                i === existing
                  ? { ...i, quantity: i.quantity + item.quantity, lineTotal: i.price * (i.quantity + item.quantity) }
                  : i
              ),
            };
          }
          return { items: [...s.items, item] };
        }),

      removeItem: (itemId) =>
        set((s) => ({ items: s.items.filter((i) => i.id !== itemId) })),

      updateItem: (itemId, quantity) =>
        set((s) => ({
          items:
            quantity <= 0
              ? s.items.filter((i) => i.id !== itemId)
              : s.items.map((i) =>
                  i.id === itemId ? { ...i, quantity, lineTotal: i.price * quantity } : i
                ),
        })),

      clearItems: () => set({ items: [], cartId: null }),

      subtotal: () =>
        get().items.reduce((sum, i) => sum + i.price * i.quantity, 0),

      totalItems: () =>
        get().items.reduce((sum, i) => sum + i.quantity, 0),

      syncFromServer: async () => {
        set({ isLoading: true });
        try {
          const cart = await cartApi.get();
          set({ cartId: cart.cartId, items: cart.items, isLoading: false });
        } catch {
          set({ isLoading: false });
        }
      },

      addToServer: async (productId, size, color, quantity) => {
        const cart = await cartApi.add({ productId, size, color, quantity });
        set({ cartId: cart.cartId, items: cart.items });
      },

      removeFromServer: async (itemId) => {
        const cart = await cartApi.remove(itemId);
        set({ cartId: cart.cartId, items: cart.items });
      },

      updateOnServer: async (itemId, quantity) => {
        const cart = await cartApi.update(itemId, quantity);
        set({ cartId: cart.cartId, items: cart.items });
      },
    }),
    {
      name: "arctiq-cart",
      partialize: (s) => ({ items: s.items, cartId: s.cartId }),
    }
  )
);
