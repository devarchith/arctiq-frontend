"use client";

import { useState, useCallback } from "react";
import { use } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Heart,
  ShoppingBag,
  Minus,
  Plus,
  ChevronRight,
  Package,
  Truck,
  RotateCcw,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ProductCard } from "@/components/shop/ProductCard";
import { ProductDetailSkeleton, ProductCardSkeleton } from "@/components/ui/LoadingSkeleton";
import { StarRating } from "@/components/ui/StarRating";
import { EmptyState } from "@/components/ui/EmptyState";
import { productsApi } from "@/lib/api";
import { useCartStore } from "@/store/cart-store";
import { useWishlistStore } from "@/store/wishlist-store";
import { useAuthStore } from "@/store/auth-store";
import { cn, formatPrice } from "@/lib/utils";

const collectionColors: Record<string, string> = {
  niti: "#b8d4e8",
  rami: "#8b7355",
};

const badgeLabels: Record<string, string> = {
  BESTSELLER: "Bestseller",
  NEW: "New",
  LIMITED: "Limited",
};

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);

  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [addingToCart, setAddingToCart] = useState(false);
  const [togglingWishlist, setTogglingWishlist] = useState(false);

  const addToServer = useCartStore((s) => s.addToServer);
  const isWishlisted = useWishlistStore((s) => s.isWishlisted);
  const toggleOnServer = useWishlistStore((s) => s.toggleOnServer);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  const { data: product, isLoading, isError } = useQuery({
    queryKey: ["product", slug],
    queryFn: () => productsApi.bySlug(slug),
    staleTime: 5 * 60 * 1000,
  });

  const collectionSlug = product?.collection?.slug?.toLowerCase() ?? "";
  const collectionColor = collectionColors[collectionSlug] ?? "#f5f0eb";

  const uniqueSizes = product
    ? Array.from(new Set(product.variants.map((v) => v.size).filter(Boolean)))
    : [];

  const uniqueColors = product
    ? Array.from(new Set(product.variants.map((v) => v.color).filter(Boolean)))
    : [];

  const selectedVariant = product?.variants.find(
    (v) =>
      (!selectedSize || v.size === selectedSize) &&
      (!selectedColor || v.color === selectedColor)
  ) ?? product?.variants[0];

  const stockCount = selectedVariant?.stock ?? 0;
  const inStock = stockCount > 0;

  const { data: relatedData } = useQuery({
    queryKey: ["related-products", collectionSlug],
    queryFn: () =>
      productsApi.list({ collection: collectionSlug || undefined, size: 4, page: 0 }),
    enabled: !!collectionSlug,
    staleTime: 5 * 60 * 1000,
  });

  const relatedProducts = (relatedData?.items ?? []).filter((p) => p.slug !== slug).slice(0, 4);

  const handleAddToCart = useCallback(async () => {
    if (!isAuthenticated) {
      toast.error("Please log in to add items to cart.");
      return;
    }
    if (!product) return;
    if (!selectedSize && uniqueSizes.length > 0) {
      toast.error("Please select a size.");
      return;
    }
    if (!selectedColor && uniqueColors.length > 0) {
      toast.error("Please select a color.");
      return;
    }
    if (!inStock) {
      toast.error("This variant is out of stock.");
      return;
    }

    setAddingToCart(true);
    try {
      await addToServer(
        product.id,
        selectedSize ?? selectedVariant?.size ?? "",
        selectedColor ?? selectedVariant?.color ?? "",
        quantity
      );
      toast.success(`${product.title} added to cart.`);
    } catch {
      toast.error("Failed to add to cart.");
    } finally {
      setAddingToCart(false);
    }
  }, [
    addToServer,
    inStock,
    isAuthenticated,
    product,
    quantity,
    selectedColor,
    selectedSize,
    selectedVariant,
    uniqueColors.length,
    uniqueSizes.length,
  ]);

  const handleWishlistToggle = useCallback(async () => {
    if (!isAuthenticated) {
      toast.error("Please log in to save to wishlist.");
      return;
    }
    if (!product) return;
    setTogglingWishlist(true);
    try {
      const wishlisted = await toggleOnServer(product.id);
      toast.success(wishlisted ? "Added to wishlist." : "Removed from wishlist.");
    } catch {
      toast.error("Failed to update wishlist.");
    } finally {
      setTogglingWishlist(false);
    }
  }, [isAuthenticated, product, toggleOnServer]);

  const wishlisted = product ? isWishlisted(product.id) : false;

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <Navbar />
      <div className="pt-16">
        {/* Breadcrumb */}
        <div className="px-6 lg:px-16 py-4 border-b border-[#1a1a1a]">
          <div className="max-w-7xl mx-auto flex items-center gap-2 text-xs text-[#444444]">
            <Link href="/" className="hover:text-[#f5f0eb] transition-colors">Home</Link>
            <ChevronRight className="w-3 h-3" />
            <Link href="/shop" className="hover:text-[#f5f0eb] transition-colors">Shop</Link>
            {product?.collection && (
              <>
                <ChevronRight className="w-3 h-3" />
                <Link
                  href={`/shop?collection=${product.collection.slug}`}
                  className="hover:text-[#f5f0eb] transition-colors"
                >
                  {product.collection.name}
                </Link>
              </>
            )}
            {product && (
              <>
                <ChevronRight className="w-3 h-3" />
                <span className="text-[#777777] line-clamp-1">{product.title}</span>
              </>
            )}
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-6 lg:px-16 py-12">
          {isLoading ? (
            <ProductDetailSkeleton />
          ) : isError || !product ? (
            <EmptyState
              icon={<ShoppingBag className="w-10 h-10" strokeWidth={1} />}
              title="Product not found."
              description="This product may have been removed or is unavailable."
              cta={{ label: "BROWSE SHOP", href: "/shop" }}
            />
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20">
              {/* ─── Images ────────────────────────────────────────────── */}
              <div className="flex gap-4">
                {/* Thumbnails */}
                {product.images.length > 1 && (
                  <div className="flex flex-col gap-2 w-16 flex-shrink-0">
                    {product.images.map((img, i) => (
                      <button
                        key={i}
                        onClick={() => setSelectedImage(i)}
                        className={cn(
                          "w-16 h-16 overflow-hidden border transition-colors",
                          selectedImage === i
                            ? "border-[#f5f0eb]/40"
                            : "border-[#1a1a1a] hover:border-[#2a2a2a]"
                        )}
                      >
                        <img
                          src={img}
                          alt={`${product.title} view ${i + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}

                {/* Main image */}
                <div className="flex-1 relative aspect-[3/4] bg-[#111111] overflow-hidden">
                  <AnimatePresence mode="wait">
                    {product.images[selectedImage] ? (
                      <motion.img
                        key={selectedImage}
                        src={product.images[selectedImage]}
                        alt={product.title}
                        className="w-full h-full object-cover"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.3 }}
                      />
                    ) : (
                      <div
                        className="w-full h-full"
                        style={{
                          background:
                            collectionSlug === "rami"
                              ? "linear-gradient(135deg, #1a1208 0%, #0d0d0d 100%)"
                              : "linear-gradient(135deg, #0d1a20 0%, #0a0a0a 100%)",
                        }}
                      />
                    )}
                  </AnimatePresence>

                  {/* Stock badge */}
                  {!inStock && (
                    <div className="absolute top-4 left-4 px-3 py-1 bg-[#0a0a0a]/80 text-xs text-[#999999] tracking-widest uppercase">
                      Out of Stock
                    </div>
                  )}
                  {product.badge && (
                    <div className="absolute top-4 right-4 px-3 py-1 bg-[#0a0a0a]/80 text-xs text-[#f5f0eb] tracking-widest uppercase">
                      {badgeLabels[product.badge] ?? product.badge}
                    </div>
                  )}
                </div>
              </div>

              {/* ─── Product Info ───────────────────────────────────────── */}
              <div className="flex flex-col gap-6">
                {/* Collection + title */}
                <div className="flex flex-col gap-2">
                  {product.collection && (
                    <Link
                      href={`/shop?collection=${product.collection.slug}`}
                      className="text-eyebrow transition-colors hover:opacity-80"
                      style={{ color: collectionColor }}
                    >
                      {product.collection.name.toUpperCase()} COLLECTION
                    </Link>
                  )}
                  <h1
                    className="text-[#f5f0eb] leading-tight"
                    style={{
                      fontFamily: "var(--font-playfair)",
                      fontSize: "clamp(1.6rem, 3.5vw, 2.4rem)",
                    }}
                  >
                    {product.title}
                  </h1>
                  {product.reviewCount > 0 && (
                    <StarRating
                      rating={product.rating}
                      reviewCount={product.reviewCount}
                      size="md"
                    />
                  )}
                </div>

                {/* Price */}
                <div className="flex items-baseline gap-3">
                  <span className="text-[#f5f0eb] text-2xl font-medium">
                    {formatPrice(product.price)}
                  </span>
                  {product.compareAtPrice && product.compareAtPrice > product.price && (
                    <span className="text-[#555555] text-base line-through">
                      {formatPrice(product.compareAtPrice)}
                    </span>
                  )}
                  {product.compareAtPrice && product.compareAtPrice > product.price && (
                    <span className="text-xs px-2 py-0.5 bg-[#1a2a1a] text-[#6db36d]">
                      {Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)}% OFF
                    </span>
                  )}
                </div>

                {/* Description */}
                <p className="text-[#777777] text-sm leading-relaxed">
                  {product.description}
                </p>

                <div className="h-px bg-[#1a1a1a]" />

                {/* Size selector */}
                {uniqueSizes.length > 0 && (
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center justify-between">
                      <span className="text-eyebrow text-[#555555]">SIZE</span>
                      {selectedSize && (
                        <span className="text-xs text-[#999999]">{selectedSize}</span>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {uniqueSizes.map((size) => {
                        const variant = product.variants.find(
                          (v) =>
                            v.size === size &&
                            (!selectedColor || v.color === selectedColor)
                        );
                        const available = (variant?.stock ?? 0) > 0;
                        return (
                          <button
                            key={size}
                            onClick={() => setSelectedSize(size)}
                            disabled={!available}
                            className={cn(
                              "px-4 py-2 text-xs border transition-all duration-200 relative",
                              selectedSize === size
                                ? "border-[#f5f0eb]/60 text-[#f5f0eb] bg-[#f5f0eb]/5"
                                : available
                                ? "border-[#2a2a2a] text-[#777777] hover:border-[#f5f0eb]/30 hover:text-[#f5f0eb]"
                                : "border-[#1a1a1a] text-[#333333] cursor-not-allowed opacity-40"
                            )}
                          >
                            {size}
                            {!available && (
                              <span className="absolute inset-0 flex items-center justify-center">
                                <span className="w-full h-px bg-[#333333] absolute rotate-45" />
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Color selector */}
                {uniqueColors.length > 0 && (
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center justify-between">
                      <span className="text-eyebrow text-[#555555]">COLOR</span>
                      {selectedColor && (
                        <span className="text-xs text-[#999999] capitalize">{selectedColor}</span>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {uniqueColors.map((color) => {
                        const variant = product.variants.find(
                          (v) =>
                            v.color === color &&
                            (!selectedSize || v.size === selectedSize)
                        );
                        const available = (variant?.stock ?? 0) > 0;
                        return (
                          <button
                            key={color}
                            onClick={() => setSelectedColor(color)}
                            title={color}
                            disabled={!available}
                            className={cn(
                              "w-8 h-8 rounded-full border-2 transition-all duration-200",
                              selectedColor === color
                                ? "border-[#f5f0eb] scale-110"
                                : "border-transparent hover:border-[#555555]",
                              !available && "opacity-30 cursor-not-allowed"
                            )}
                            style={{ backgroundColor: color.toLowerCase() }}
                          />
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Quantity */}
                <div className="flex flex-col gap-3">
                  <span className="text-eyebrow text-[#555555]">QUANTITY</span>
                  <div className="flex items-center gap-0 border border-[#2a2a2a] w-fit">
                    <button
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      className="w-10 h-10 flex items-center justify-center text-[#777777] hover:text-[#f5f0eb] hover:bg-[#1a1a1a] transition-colors"
                    >
                      <Minus className="w-3 h-3" strokeWidth={2} />
                    </button>
                    <span className="w-10 h-10 flex items-center justify-center text-[#f5f0eb] text-sm border-x border-[#2a2a2a]">
                      {quantity}
                    </span>
                    <button
                      onClick={() => setQuantity((q) => Math.min(stockCount || 10, q + 1))}
                      className="w-10 h-10 flex items-center justify-center text-[#777777] hover:text-[#f5f0eb] hover:bg-[#1a1a1a] transition-colors"
                    >
                      <Plus className="w-3 h-3" strokeWidth={2} />
                    </button>
                  </div>
                  {stockCount > 0 && stockCount <= 5 && (
                    <span className="text-xs text-[#8b6355]">
                      Only {stockCount} left in stock
                    </span>
                  )}
                </div>

                {/* CTA buttons */}
                <div className="flex flex-col gap-3 mt-2">
                  <button
                    onClick={handleAddToCart}
                    disabled={addingToCart || !inStock}
                    className={cn(
                      "w-full py-4 text-eyebrow tracking-widest transition-all duration-300 flex items-center justify-center gap-3",
                      inStock
                        ? "bg-[#f5f0eb] text-[#0a0a0a] hover:bg-[#b8d4e8]"
                        : "bg-[#1a1a1a] text-[#444444] cursor-not-allowed"
                    )}
                  >
                    {addingToCart ? (
                      "ADDING TO CART..."
                    ) : !inStock ? (
                      "OUT OF STOCK"
                    ) : (
                      <>
                        <ShoppingBag className="w-4 h-4" strokeWidth={1.5} />
                        ADD TO CART
                      </>
                    )}
                  </button>

                  <button
                    onClick={handleWishlistToggle}
                    disabled={togglingWishlist}
                    className={cn(
                      "w-full py-4 text-eyebrow tracking-widest border transition-all duration-300 flex items-center justify-center gap-3",
                      wishlisted
                        ? "border-[#b8d4e8]/40 text-[#b8d4e8] hover:bg-[#b8d4e8]/5"
                        : "border-[#2a2a2a] text-[#777777] hover:border-[#f5f0eb]/30 hover:text-[#f5f0eb]"
                    )}
                  >
                    <Heart
                      className={cn(
                        "w-4 h-4",
                        wishlisted && "fill-[#b8d4e8]"
                      )}
                      strokeWidth={1.5}
                    />
                    {wishlisted ? "SAVED TO WISHLIST" : "ADD TO WISHLIST"}
                  </button>
                </div>

                {/* Shipping / Returns info */}
                <div className="flex flex-col gap-3 pt-2 border-t border-[#1a1a1a]">
                  {[
                    { icon: Truck, text: "Free shipping on orders over $150" },
                    { icon: Package, text: "Ships within 2–4 business days" },
                    { icon: RotateCcw, text: "Free returns within 30 days" },
                  ].map(({ icon: Icon, text }) => (
                    <div key={text} className="flex items-center gap-3">
                      <Icon className="w-4 h-4 text-[#444444] flex-shrink-0" strokeWidth={1.5} />
                      <span className="text-[#666666] text-xs">{text}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Related Products */}
          {relatedProducts.length > 0 && (
            <div className="mt-24 lg:mt-32">
              <div className="flex flex-col gap-2 mb-10">
                <span className="text-eyebrow text-[#555555]">YOU MAY ALSO LIKE</span>
                <h2
                  className="text-[#f5f0eb]"
                  style={{
                    fontFamily: "var(--font-playfair)",
                    fontSize: "clamp(1.4rem, 3vw, 2rem)",
                  }}
                >
                  From the Same Collection
                </h2>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                {relatedProducts.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            </div>
          )}

          {/* Related loading */}
          {!relatedData && collectionSlug && (
            <div className="mt-24 grid grid-cols-2 md:grid-cols-4 gap-6">
              {Array.from({ length: 4 }).map((_, i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
}
