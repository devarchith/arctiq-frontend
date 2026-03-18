"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Heart,
  ShoppingBag,
  User,
  X,
  Menu,
  ArrowRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useCartStore } from "@/store/cart-store";
import { useWishlistStore } from "@/store/wishlist-store";
import { useAuthStore } from "@/store/auth-store";

const navLinks = [
  { label: "Collections", href: "/shop" },
  { label: "Niti", href: "/shop?collection=niti" },
  { label: "Rami", href: "/shop?collection=rami" },
  { label: "Shop", href: "/shop" },
];

const mobileLinks = [
  { label: "Home", href: "/" },
  { label: "Collections", href: "/shop" },
  { label: "Niti Collection", href: "/shop?collection=niti" },
  { label: "Rami Collection", href: "/shop?collection=rami" },
  { label: "All Products", href: "/shop" },
  { label: "Wishlist", href: "/wishlist" },
  { label: "Cart", href: "/cart" },
  { label: "Profile", href: "/profile" },
];

export function Navbar() {
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [mounted, setMounted] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const cartTotalItems = useCartStore((s) => s.totalItems());
  const wishlistCount = useWishlistStore((s) => s.items.length);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 30);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 150);
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [searchOpen]);

  useEffect(() => {
    if (drawerOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [drawerOpen]);

  const handleSearchSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      if (searchQuery.trim()) {
        setSearchOpen(false);
        router.push(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
        setSearchQuery("");
      }
    },
    [router, searchQuery]
  );

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSearchOpen(false);
        setDrawerOpen(false);
      }
    },
    []
  );

  useEffect(() => {
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  const cartCount = mounted ? cartTotalItems : 0;
  const wishCount = mounted ? wishlistCount : 0;

  return (
    <>
      <motion.header
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className={cn(
          "fixed top-0 left-0 right-0 z-50 transition-all duration-500",
          scrolled
            ? "backdrop-blur-xl bg-[#0a0a0a]/80 border-b border-[#1a1a1a]"
            : "bg-transparent"
        )}
      >
        <div className="flex items-center justify-between px-6 lg:px-12 h-16">
          {/* Logo */}
          <Link
            href="/"
            className="text-[#f5f0eb] font-bold tracking-[0.35em] text-xl hover:text-[#b8d4e8] transition-colors duration-300"
            style={{ fontFamily: "var(--font-inter)" }}
          >
            ARCTIQ
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="relative text-[#999999] text-xs tracking-widest uppercase hover:text-[#f5f0eb] transition-colors duration-300 group py-1"
              >
                {link.label}
                <span className="absolute bottom-0 left-0 w-0 h-px bg-[#b8d4e8] group-hover:w-full transition-all duration-300" />
              </Link>
            ))}
          </nav>

          {/* Right Icons */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSearchOpen(true)}
              aria-label="Open search"
              className="w-8 h-8 flex items-center justify-center text-[#999999] hover:text-[#f5f0eb] transition-colors"
            >
              <Search className="w-4 h-4" strokeWidth={1.5} />
            </button>

            <Link
              href="/wishlist"
              aria-label={`Wishlist (${wishCount} items)`}
              className="relative w-8 h-8 flex items-center justify-center text-[#999999] hover:text-[#f5f0eb] transition-colors"
            >
              <Heart className="w-4 h-4" strokeWidth={1.5} />
              {wishCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#b8d4e8] text-[#0a0a0a] text-[9px] font-bold flex items-center justify-center leading-none">
                  {wishCount > 9 ? "9+" : wishCount}
                </span>
              )}
            </Link>

            <Link
              href="/cart"
              aria-label={`Cart (${cartCount} items)`}
              className="relative w-8 h-8 flex items-center justify-center text-[#999999] hover:text-[#f5f0eb] transition-colors"
            >
              <ShoppingBag className="w-4 h-4" strokeWidth={1.5} />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#b8d4e8] text-[#0a0a0a] text-[9px] font-bold flex items-center justify-center leading-none">
                  {cartCount > 9 ? "9+" : cartCount}
                </span>
              )}
            </Link>

            <Link
              href={isAuthenticated ? "/profile" : "/login"}
              aria-label={isAuthenticated ? "Profile" : "Login"}
              className="w-8 h-8 flex items-center justify-center text-[#999999] hover:text-[#f5f0eb] transition-colors"
            >
              <User className="w-4 h-4" strokeWidth={1.5} />
            </Link>

            {/* Mobile hamburger */}
            <button
              onClick={() => setDrawerOpen(true)}
              aria-label="Open menu"
              className="md:hidden w-8 h-8 flex items-center justify-center text-[#999999] hover:text-[#f5f0eb] transition-colors"
            >
              <Menu className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </motion.header>

      {/* Search Overlay */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[100] bg-[#0a0a0a]/95 backdrop-blur-xl flex flex-col items-center justify-center px-6"
          >
            <button
              onClick={() => setSearchOpen(false)}
              className="absolute top-6 right-6 w-10 h-10 flex items-center justify-center text-[#555555] hover:text-[#f5f0eb] transition-colors"
              aria-label="Close search"
            >
              <X className="w-5 h-5" strokeWidth={1.5} />
            </button>

            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 20, opacity: 0 }}
              transition={{ delay: 0.1, duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="w-full max-w-2xl"
            >
              <span className="text-eyebrow text-[#555555] block mb-6 text-center">
                SEARCH ARCTIQ
              </span>
              <form onSubmit={handleSearchSubmit} className="flex items-stretch gap-0">
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search products..."
                  className="flex-1 bg-transparent border-b-2 border-[#2a2a2a] focus:border-[#f5f0eb] px-0 py-4 text-[#f5f0eb] text-2xl placeholder-[#333333] focus:outline-none transition-colors duration-300"
                  style={{ fontFamily: "var(--font-playfair)" }}
                />
                <button
                  type="submit"
                  className="px-4 text-[#666666] hover:text-[#f5f0eb] transition-colors border-b-2 border-[#2a2a2a]"
                  aria-label="Submit search"
                >
                  <ArrowRight className="w-5 h-5" strokeWidth={1.5} />
                </button>
              </form>
              <p className="text-[#333333] text-xs mt-4 text-center">
                Press Enter to search · Esc to close
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-[80] bg-[#0a0a0a]/60 backdrop-blur-sm"
              onClick={() => setDrawerOpen(false)}
            />
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 280 }}
              className="fixed top-0 right-0 bottom-0 z-[90] w-80 bg-[#0d0d0d] border-l border-[#1a1a1a] flex flex-col"
            >
              <div className="flex items-center justify-between px-6 h-16 border-b border-[#1a1a1a]">
                <span className="text-[#f5f0eb] font-bold tracking-[0.3em] text-sm">
                  ARCTIQ
                </span>
                <button
                  onClick={() => setDrawerOpen(false)}
                  className="w-8 h-8 flex items-center justify-center text-[#555555] hover:text-[#f5f0eb] transition-colors"
                  aria-label="Close menu"
                >
                  <X className="w-4 h-4" strokeWidth={1.5} />
                </button>
              </div>

              <nav className="flex flex-col gap-0 flex-1 overflow-y-auto py-4">
                {mobileLinks.map((link, i) => (
                  <motion.div
                    key={link.label}
                    initial={{ x: 20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: 0.05 + i * 0.04, duration: 0.3 }}
                  >
                    <Link
                      href={link.href}
                      onClick={() => setDrawerOpen(false)}
                      className="flex items-center justify-between px-6 py-4 text-[#999999] hover:text-[#f5f0eb] hover:bg-[#111111] transition-all duration-200 border-b border-[#111111]"
                    >
                      <span className="text-sm tracking-wide">{link.label}</span>
                      <ArrowRight className="w-3.5 h-3.5 opacity-30" strokeWidth={1.5} />
                    </Link>
                  </motion.div>
                ))}
              </nav>

              <div className="p-6 border-t border-[#1a1a1a]">
                {isAuthenticated ? (
                  <Link
                    href="/profile"
                    onClick={() => setDrawerOpen(false)}
                    className="flex items-center gap-3 text-[#999999] hover:text-[#f5f0eb] transition-colors"
                  >
                    <User className="w-4 h-4" strokeWidth={1.5} />
                    <span className="text-sm">My Account</span>
                  </Link>
                ) : (
                  <div className="flex gap-3">
                    <Link
                      href="/login"
                      onClick={() => setDrawerOpen(false)}
                      className="flex-1 py-2.5 border border-[#2a2a2a] text-[#f5f0eb] text-eyebrow text-center hover:border-[#f5f0eb]/40 transition-colors"
                    >
                      LOG IN
                    </Link>
                    <Link
                      href="/signup"
                      onClick={() => setDrawerOpen(false)}
                      className="flex-1 py-2.5 bg-[#f5f0eb] text-[#0a0a0a] text-eyebrow text-center hover:bg-[#b8d4e8] transition-colors"
                    >
                      SIGN UP
                    </Link>
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
