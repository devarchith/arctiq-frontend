"use client";

import { useCallback } from "react";
import { motion } from "framer-motion";
import { Heart, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ProductCard } from "@/components/shop/ProductCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { useWishlistStore } from "@/store/wishlist-store";
import { useAuthStore } from "@/store/auth-store";

export default function WishlistPage() {
  const items = useWishlistStore((s) => s.items);
  const toggleOnServer = useWishlistStore((s) => s.toggleOnServer);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  const handleRemoveAll = useCallback(async () => {
    if (!isAuthenticated) {
      toast.error("Please log in to manage your wishlist.");
      return;
    }
    // Toggle each item off
    for (const item of items) {
      try {
        await toggleOnServer(item.id);
      } catch {
        // continue
      }
    }
    toast.success("Wishlist cleared.");
  }, [isAuthenticated, items, toggleOnServer]);

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <Navbar />
      <div className="pt-16">
        {/* Header */}
        <div className="border-b border-[#1a1a1a] px-6 lg:px-16 py-10">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="flex flex-col gap-2">
              <span className="text-eyebrow text-[#555555]">SAVED PIECES</span>
              <h1
                className="text-[#f5f0eb] leading-none"
                style={{
                  fontFamily: "var(--font-playfair)",
                  fontSize: "clamp(2rem, 5vw, 3rem)",
                }}
              >
                Wishlist
              </h1>
            </div>
            {items.length > 0 && (
              <div className="flex items-center gap-4">
                <span className="text-[#555555] text-sm">
                  {items.length} {items.length === 1 ? "item" : "items"}
                </span>
                {isAuthenticated && (
                  <button
                    onClick={handleRemoveAll}
                    className="text-eyebrow text-[#444444] hover:text-[#f5f0eb] transition-colors"
                  >
                    CLEAR ALL
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-6 lg:px-16 py-12">
          {!isAuthenticated ? (
            <EmptyState
              icon={<Heart className="w-10 h-10" strokeWidth={1} />}
              title="Sign in to view your wishlist."
              description="Save your favourite ARCTIQ pieces and access them from any device."
              cta={{ label: "SIGN IN", href: "/login" }}
            />
          ) : items.length === 0 ? (
            <EmptyState
              icon={<Heart className="w-10 h-10" strokeWidth={1} />}
              title="Your wishlist is empty."
              description="Browse our collections and save pieces you love."
              cta={{ label: "SHOP NOW", href: "/shop" }}
            />
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {items.map((product, i) => (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.06, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                >
                  <ProductCard product={product} />
                </motion.div>
              ))}
            </div>
          )}

          {/* Cross-sell section */}
          {items.length > 0 && (
            <div className="mt-16 pt-12 border-t border-[#1a1a1a] text-center">
              <p className="text-[#555555] text-sm mb-4">
                Ready to place an order?
              </p>
              <div className="flex items-center justify-center gap-4">
                <a
                  href="/cart"
                  className="inline-flex items-center gap-2 px-6 py-3 border border-[#2a2a2a] text-[#f5f0eb] text-eyebrow hover:border-[#f5f0eb]/30 transition-colors"
                >
                  <ShoppingBag className="w-3.5 h-3.5" strokeWidth={1.5} />
                  VIEW CART
                </a>
                <a
                  href="/shop"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-[#f5f0eb] text-[#0a0a0a] text-eyebrow hover:bg-[#b8d4e8] transition-colors"
                >
                  BROWSE MORE
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
}
