"use client";

import { useState, useCallback } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Heart, ShoppingBag, Plus } from "lucide-react";
import { toast } from "sonner";
import { cn, formatPrice } from "@/lib/utils";
import { StarRating } from "@/components/ui/StarRating";
import { useCartStore } from "@/store/cart-store";
import { useWishlistStore } from "@/store/wishlist-store";
import { useAuthStore } from "@/store/auth-store";
import type { Product } from "@/lib/api";

interface ProductCardProps {
  product: Product;
  className?: string;
  priority?: boolean;
}

const collectionColors: Record<string, string> = {
  niti: "#b8d4e8",
  rami: "#8b7355",
};

const badgeLabels: Record<string, string> = {
  BESTSELLER: "Bestseller",
  NEW: "New",
  LIMITED: "Limited",
};

export function ProductCard({ product, className }: ProductCardProps) {
  const [hovered, setHovered] = useState(false);
  const [imageIndex, setImageIndex] = useState(0);
  const [addingToCart, setAddingToCart] = useState(false);
  const [togglingWishlist, setTogglingWishlist] = useState(false);

  const addToServer = useCartStore((s) => s.addToServer);
  const isWishlisted = useWishlistStore((s) => s.isWishlisted(product.id));
  const toggleOnServer = useWishlistStore((s) => s.toggleOnServer);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  const collectionSlug = product.collection?.slug?.toLowerCase() ?? "";
  const collectionColor = collectionColors[collectionSlug] ?? "#f5f0eb";
  const collectionName = product.collection?.name?.toUpperCase() ?? null;

  const hasSecondImage = product.images.length > 1;
  const currentImage = product.images[imageIndex] ?? null;

  const uniqueColors = Array.from(
    new Set(product.variants.map((v) => v.color).filter(Boolean))
  ).slice(0, 5);

  const handleMouseEnter = useCallback(() => {
    setHovered(true);
    if (hasSecondImage) setImageIndex(1);
  }, [hasSecondImage]);

  const handleMouseLeave = useCallback(() => {
    setHovered(false);
    setImageIndex(0);
  }, []);

  const handleQuickAdd = useCallback(
    async (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();

      if (!isAuthenticated) {
        toast.error("Please log in to add items to cart.");
        return;
      }

      const firstVariant = product.variants[0];
      if (!firstVariant) {
        toast.error("No variants available.");
        return;
      }

      setAddingToCart(true);
      try {
        await addToServer(product.id, firstVariant.size, firstVariant.color, 1);
        toast.success(`${product.title} added to cart.`);
      } catch {
        toast.error("Failed to add to cart. Please try again.");
      } finally {
        setAddingToCart(false);
      }
    },
    [addToServer, isAuthenticated, product]
  );

  const handleWishlistToggle = useCallback(
    async (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();

      if (!isAuthenticated) {
        toast.error("Please log in to save to wishlist.");
        return;
      }

      setTogglingWishlist(true);
      try {
        const wishlisted = await toggleOnServer(product.id);
        toast.success(wishlisted ? "Added to wishlist." : "Removed from wishlist.");
      } catch {
        toast.error("Failed to update wishlist.");
      } finally {
        setTogglingWishlist(false);
      }
    },
    [isAuthenticated, product.id, toggleOnServer]
  );

  return (
    <Link
      href={`/product/${product.slug}`}
      className={cn("group block", className)}
    >
      <div
        className="relative"
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        {/* Image Container */}
        <div className="relative w-full aspect-[3/4] bg-[#111111] overflow-hidden">
          {currentImage ? (
            <motion.img
              key={imageIndex}
              src={currentImage}
              alt={product.title}
              className="w-full h-full object-cover"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3 }}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <div
                className="w-full h-full"
                style={{
                  background:
                    collectionSlug === "rami"
                      ? "linear-gradient(135deg, #1a1510 0%, #0d0d0d 100%)"
                      : "linear-gradient(135deg, #0d1a20 0%, #0a0a0a 100%)",
                }}
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <ShoppingBag className="w-8 h-8 text-[#333333]" strokeWidth={1} />
              </div>
            </div>
          )}

          {/* Badge */}
          {product.badge && (
            <div className="absolute top-3 left-3">
              <span className="text-eyebrow px-2 py-1 bg-[#0a0a0a]/80 text-[#f5f0eb] backdrop-blur-sm">
                {badgeLabels[product.badge] ?? product.badge}
              </span>
            </div>
          )}

          {/* Wishlist button */}
          <AnimatePresence>
            {hovered && (
              <motion.button
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ duration: 0.15 }}
                onClick={handleWishlistToggle}
                disabled={togglingWishlist}
                className="absolute top-3 right-3 w-8 h-8 flex items-center justify-center bg-[#0a0a0a]/60 backdrop-blur-sm border border-[#ffffff]/10 hover:border-[#ffffff]/30 transition-all duration-200 disabled:opacity-50"
                aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
              >
                <Heart
                  className={cn(
                    "w-3.5 h-3.5 transition-colors",
                    isWishlisted ? "fill-[#b8d4e8] text-[#b8d4e8]" : "text-[#f5f0eb]"
                  )}
                  strokeWidth={1.5}
                />
              </motion.button>
            )}
          </AnimatePresence>

          {/* Quick Add */}
          <AnimatePresence>
            {hovered && (
              <motion.button
                initial={{ y: "100%", opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: "100%", opacity: 0 }}
                transition={{ type: "spring", damping: 26, stiffness: 300 }}
                onClick={handleQuickAdd}
                disabled={addingToCart}
                className="absolute bottom-0 left-0 right-0 py-3 bg-[#f5f0eb] text-[#0a0a0a] flex items-center justify-center gap-2 hover:bg-[#b8d4e8] transition-colors duration-200 disabled:opacity-70"
              >
                {addingToCart ? (
                  <span className="text-eyebrow">ADDING...</span>
                ) : (
                  <>
                    <Plus className="w-3 h-3" strokeWidth={2} />
                    <span className="text-eyebrow">QUICK ADD</span>
                  </>
                )}
              </motion.button>
            )}
          </AnimatePresence>
        </div>

        {/* Product Info */}
        <div className="flex flex-col gap-1.5 pt-3">
          {/* Collection */}
          {collectionName && (
            <span
              className="text-eyebrow"
              style={{ color: collectionColor }}
            >
              {collectionName}
            </span>
          )}

          {/* Title */}
          <h3 className="text-[#f5f0eb] text-sm font-medium leading-snug line-clamp-2 group-hover:text-[#b8d4e8] transition-colors duration-200">
            {product.title}
          </h3>

          {/* Rating */}
          {product.reviewCount > 0 && (
            <StarRating
              rating={product.rating}
              reviewCount={product.reviewCount}
              size="sm"
            />
          )}

          {/* Pricing & Color dots */}
          <div className="flex items-center justify-between gap-2 mt-0.5">
            <div className="flex items-baseline gap-2">
              <span className="text-[#f5f0eb] text-sm font-medium">
                {formatPrice(product.price)}
              </span>
              {product.compareAtPrice && product.compareAtPrice > product.price && (
                <span className="text-[#555555] text-xs line-through">
                  {formatPrice(product.compareAtPrice)}
                </span>
              )}
            </div>

            {uniqueColors.length > 0 && (
              <div className="flex gap-1">
                {uniqueColors.map((color) => (
                  <div
                    key={color}
                    title={color}
                    className="w-3 h-3 rounded-full border border-[#333333]"
                    style={{ backgroundColor: color.toLowerCase() }}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
