"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { wishlistApi, type Product } from "@/lib/api";

interface WishlistState {
  items: Product[];
  isWishlisted: (productId: string) => boolean;
  syncFromServer: () => Promise<void>;
  toggleOnServer: (productId: string) => Promise<boolean>;
  setItems: (items: Product[]) => void;
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      items: [],

      isWishlisted: (productId) => get().items.some((i) => i.id === productId),

      setItems: (items) => set({ items }),

      syncFromServer: async () => {
        try {
          const items = await wishlistApi.get();
          set({ items });
        } catch {
          // not logged in — leave local state
        }
      },

      toggleOnServer: async (productId) => {
        const result = await wishlistApi.toggle(productId);
        await get().syncFromServer();
        return result.wishlisted;
      },
    }),
    {
      name: "arctiq-wishlist",
      partialize: (s) => ({ items: s.items }),
    }
  )
);
