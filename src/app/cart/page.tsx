"use client";

import { useState, useCallback } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShoppingBag,
  Minus,
  Plus,
  X,
  Truck,
  Tag,
  ArrowRight,
  RotateCcw,
} from "lucide-react";
import { toast } from "sonner";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { EmptyState } from "@/components/ui/EmptyState";
import { useCartStore } from "@/store/cart-store";
import { useAuthStore } from "@/store/auth-store";
import { cn, formatPrice } from "@/lib/utils";

const VALID_COUPONS: Record<string, number> = {
  ARCTIQ10: 0.10,
  WINTER2024: 0.15,
};

const FREE_SHIPPING_THRESHOLD = 150;
const SHIPPING_COST = 12;

export default function CartPage() {
  const items = useCartStore((s) => s.items);
  const subtotal = useCartStore((s) => s.subtotal());
  const removeFromServer = useCartStore((s) => s.removeFromServer);
  const updateOnServer = useCartStore((s) => s.updateOnServer);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [couponError, setCouponError] = useState("");
  const [updatingItems, setUpdatingItems] = useState<Set<string>>(new Set());
  const [removingItems, setRemovingItems] = useState<Set<string>>(new Set());

  const discountRate = appliedCoupon ? (VALID_COUPONS[appliedCoupon] ?? 0) : 0;
  const discountAmount = subtotal * discountRate;
  const afterDiscount = subtotal - discountAmount;
  const shipping = afterDiscount >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_COST;
  const total = afterDiscount + shipping;

  const handleApplyCoupon = () => {
    const code = couponInput.trim().toUpperCase();
    if (VALID_COUPONS[code] !== undefined) {
      setAppliedCoupon(code);
      setCouponError("");
      setCouponInput("");
      toast.success(`Coupon "${code}" applied — ${Math.round(VALID_COUPONS[code] * 100)}% off!`);
    } else {
      setCouponError("Invalid coupon code.");
      setAppliedCoupon(null);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    toast.success("Coupon removed.");
  };

  const handleUpdateQuantity = useCallback(
    async (itemId: string, newQty: number) => {
      if (!isAuthenticated) {
        toast.error("Please log in to update cart.");
        return;
      }
      setUpdatingItems((prev) => new Set(prev).add(itemId));
      try {
        await updateOnServer(itemId, newQty);
      } catch {
        toast.error("Failed to update quantity.");
      } finally {
        setUpdatingItems((prev) => {
          const next = new Set(prev);
          next.delete(itemId);
          return next;
        });
      }
    },
    [isAuthenticated, updateOnServer]
  );

  const handleRemoveItem = useCallback(
    async (itemId: string, title: string) => {
      if (!isAuthenticated) {
        toast.error("Please log in to modify cart.");
        return;
      }
      setRemovingItems((prev) => new Set(prev).add(itemId));
      try {
        await removeFromServer(itemId);
        toast.success(`${title} removed from cart.`);
      } catch {
        toast.error("Failed to remove item.");
      } finally {
        setRemovingItems((prev) => {
          const next = new Set(prev);
          next.delete(itemId);
          return next;
        });
      }
    },
    [isAuthenticated, removeFromServer]
  );

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <Navbar />
      <div className="pt-16">
        {/* Header */}
        <div className="border-b border-[#1a1a1a] px-6 lg:px-16 py-10">
          <div className="max-w-7xl mx-auto flex flex-col gap-2">
            <span className="text-eyebrow text-[#555555]">YOUR SELECTION</span>
            <h1
              className="text-[#f5f0eb] leading-none"
              style={{
                fontFamily: "var(--font-playfair)",
                fontSize: "clamp(2rem, 5vw, 3rem)",
              }}
            >
              Shopping Cart
            </h1>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-6 lg:px-16 py-10">
          {items.length === 0 ? (
            <EmptyState
              icon={<ShoppingBag className="w-12 h-12" strokeWidth={1} />}
              title="Your cart is empty."
              description="Explore our Niti and Rami collections to find your next favourite piece."
              cta={{ label: "SHOP NOW", href: "/shop" }}
            />
          ) : (
            <div className="flex flex-col lg:flex-row gap-12 lg:gap-16">
              {/* Cart Items */}
              <div className="flex-1 flex flex-col gap-0">
                <div className="hidden md:grid grid-cols-[1fr_auto_auto_auto] gap-4 pb-3 border-b border-[#1a1a1a] mb-4">
                  <span className="text-eyebrow text-[#444444]">PRODUCT</span>
                  <span className="text-eyebrow text-[#444444]">QTY</span>
                  <span className="text-eyebrow text-[#444444]">PRICE</span>
                  <span className="text-eyebrow text-[#444444]" />
                </div>

                <AnimatePresence initial={false}>
                  {items.map((item) => (
                    <motion.div
                      key={item.id}
                      layout
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0, overflow: "hidden" }}
                      transition={{ duration: 0.3 }}
                      className="border-b border-[#1a1a1a]"
                    >
                      <div
                        className={cn(
                          "py-6 grid gap-4 items-center",
                          "grid-cols-[auto_1fr] md:grid-cols-[auto_1fr_auto_auto_auto]",
                          (updatingItems.has(item.id) || removingItems.has(item.id)) &&
                            "opacity-50 pointer-events-none"
                        )}
                      >
                        {/* Image */}
                        <Link href={`/product/${item.productSlug}`} className="block">
                          <div className="w-20 h-24 bg-[#111111] overflow-hidden flex-shrink-0">
                            {item.productImage ? (
                              <img
                                src={item.productImage}
                                alt={item.productTitle}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div
                                className="w-full h-full"
                                style={{
                                  background: "linear-gradient(135deg, #1a1a1a 0%, #0d0d0d 100%)",
                                }}
                              />
                            )}
                          </div>
                        </Link>

                        {/* Info */}
                        <div className="flex flex-col gap-1 min-w-0">
                          {item.collection && (
                            <span
                              className="text-eyebrow"
                              style={{
                                color:
                                  item.collection.toLowerCase() === "niti"
                                    ? "#b8d4e8"
                                    : item.collection.toLowerCase() === "rami"
                                    ? "#8b7355"
                                    : "#f5f0eb",
                              }}
                            >
                              {item.collection.toUpperCase()}
                            </span>
                          )}
                          <Link
                            href={`/product/${item.productSlug}`}
                            className="text-[#f5f0eb] text-sm font-medium hover:text-[#b8d4e8] transition-colors line-clamp-2"
                          >
                            {item.productTitle}
                          </Link>
                          <div className="flex flex-wrap gap-2 mt-0.5">
                            <span className="text-[#555555] text-xs">Size: {item.size}</span>
                            <span className="text-[#333333] text-xs">·</span>
                            <span className="text-[#555555] text-xs capitalize">Color: {item.color}</span>
                          </div>
                          {/* Mobile: price below info */}
                          <p className="md:hidden text-[#f5f0eb] text-sm font-medium mt-1">
                            {formatPrice(item.lineTotal)}
                          </p>
                        </div>

                        {/* Quantity stepper */}
                        <div className="flex items-center gap-0 border border-[#2a2a2a] col-span-1 md:col-span-1 w-fit">
                          <button
                            onClick={() =>
                              item.quantity > 1
                                ? handleUpdateQuantity(item.id, item.quantity - 1)
                                : handleRemoveItem(item.id, item.productTitle)
                            }
                            className="w-8 h-8 flex items-center justify-center text-[#555555] hover:text-[#f5f0eb] hover:bg-[#1a1a1a] transition-colors"
                          >
                            <Minus className="w-3 h-3" strokeWidth={2} />
                          </button>
                          <span className="w-8 h-8 flex items-center justify-center text-[#f5f0eb] text-sm border-x border-[#2a2a2a]">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                            className="w-8 h-8 flex items-center justify-center text-[#555555] hover:text-[#f5f0eb] hover:bg-[#1a1a1a] transition-colors"
                          >
                            <Plus className="w-3 h-3" strokeWidth={2} />
                          </button>
                        </div>

                        {/* Price (desktop) */}
                        <span className="hidden md:block text-[#f5f0eb] text-sm font-medium text-right">
                          {formatPrice(item.lineTotal)}
                        </span>

                        {/* Remove */}
                        <button
                          onClick={() => handleRemoveItem(item.id, item.productTitle)}
                          className="w-8 h-8 flex items-center justify-center text-[#333333] hover:text-[#f5f0eb] transition-colors"
                          aria-label="Remove item"
                        >
                          <X className="w-4 h-4" strokeWidth={1.5} />
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>

                {/* Continue shopping */}
                <div className="mt-6">
                  <Link
                    href="/shop"
                    className="inline-flex items-center gap-2 text-[#555555] text-eyebrow hover:text-[#f5f0eb] transition-colors"
                  >
                    <RotateCcw className="w-3 h-3" strokeWidth={1.5} />
                    CONTINUE SHOPPING
                  </Link>
                </div>
              </div>

              {/* Order Summary */}
              <div className="lg:w-80 flex-shrink-0">
                <div className="border border-[#1a1a1a] p-6 flex flex-col gap-5 sticky top-24">
                  <span className="text-eyebrow text-[#555555]">ORDER SUMMARY</span>

                  {/* Line items */}
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[#777777] text-sm">Subtotal</span>
                      <span className="text-[#f5f0eb] text-sm">{formatPrice(subtotal)}</span>
                    </div>

                    {appliedCoupon && (
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[#6db36d] text-sm">
                            Coupon ({appliedCoupon})
                          </span>
                          <button
                            onClick={handleRemoveCoupon}
                            className="text-[#444444] hover:text-[#f5f0eb]"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                        <span className="text-[#6db36d] text-sm">
                          -{formatPrice(discountAmount)}
                        </span>
                      </div>
                    )}

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <Truck className="w-3.5 h-3.5 text-[#444444]" strokeWidth={1.5} />
                        <span className="text-[#777777] text-sm">Shipping</span>
                      </div>
                      <span className={cn("text-sm", shipping === 0 ? "text-[#6db36d]" : "text-[#f5f0eb]")}>
                        {shipping === 0 ? "Free" : formatPrice(shipping)}
                      </span>
                    </div>

                    {shipping > 0 && (
                      <p className="text-xs text-[#444444]">
                        Add {formatPrice(FREE_SHIPPING_THRESHOLD - afterDiscount)} more for free shipping
                      </p>
                    )}
                  </div>

                  <div className="h-px bg-[#1a1a1a]" />

                  <div className="flex items-center justify-between">
                    <span className="text-[#f5f0eb] font-medium">Total</span>
                    <span className="text-[#f5f0eb] text-lg font-medium">{formatPrice(total)}</span>
                  </div>

                  {/* Coupon */}
                  <div className="flex flex-col gap-2">
                    <div className="flex gap-0">
                      <div className="relative flex-1">
                        <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#444444]" strokeWidth={1.5} />
                        <input
                          type="text"
                          value={couponInput}
                          onChange={(e) => { setCouponInput(e.target.value); setCouponError(""); }}
                          placeholder="Coupon code"
                          onKeyDown={(e) => e.key === "Enter" && handleApplyCoupon()}
                          className="w-full bg-transparent border border-[#1a1a1a] border-r-0 pl-9 pr-3 py-3 text-[#f5f0eb] text-xs placeholder-[#333333] focus:outline-none focus:border-[#f5f0eb]/20"
                        />
                      </div>
                      <button
                        onClick={handleApplyCoupon}
                        className="px-4 bg-[#1a1a1a] text-[#999999] text-eyebrow hover:bg-[#2a2a2a] hover:text-[#f5f0eb] transition-colors border border-[#1a1a1a]"
                      >
                        APPLY
                      </button>
                    </div>
                    {couponError && (
                      <p className="text-xs text-[#8b3535]">{couponError}</p>
                    )}
                    <p className="text-xs text-[#333333]">
                      Try: ARCTIQ10 or WINTER2024
                    </p>
                  </div>

                  {/* Checkout */}
                  {isAuthenticated ? (
                    <Link
                      href="/checkout"
                      className="w-full py-4 bg-[#f5f0eb] text-[#0a0a0a] text-eyebrow tracking-widest flex items-center justify-center gap-3 hover:bg-[#b8d4e8] transition-colors duration-300"
                    >
                      PROCEED TO CHECKOUT
                      <ArrowRight className="w-3.5 h-3.5" strokeWidth={2} />
                    </Link>
                  ) : (
                    <div className="flex flex-col gap-2">
                      <Link
                        href="/login"
                        className="w-full py-4 bg-[#f5f0eb] text-[#0a0a0a] text-eyebrow tracking-widest flex items-center justify-center gap-3 hover:bg-[#b8d4e8] transition-colors duration-300"
                      >
                        LOG IN TO CHECKOUT
                      </Link>
                      <p className="text-xs text-[#444444] text-center">
                        or{" "}
                        <Link href="/signup" className="text-[#f5f0eb] hover:text-[#b8d4e8] transition-colors">
                          create an account
                        </Link>
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
}
