"use client";

import { useState, useEffect, useCallback, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Search, SlidersHorizontal, X, ChevronDown } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ProductCard } from "@/components/shop/ProductCard";
import { ProductCardSkeleton } from "@/components/ui/LoadingSkeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { productsApi } from "@/lib/api";
import { cn } from "@/lib/utils";
import { ShoppingBag } from "lucide-react";

const SORT_OPTIONS = [
  { label: "Newest", value: "newest" },
  { label: "Top Rated", value: "rating" },
  { label: "Price: Low to High", value: "price_asc" },
  { label: "Price: High to Low", value: "price_desc" },
];

const COLLECTIONS = [
  { label: "All", value: "" },
  { label: "Niti", value: "niti" },
  { label: "Rami", value: "rami" },
];

const PAGE_SIZE = 12;

function ShopContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [page, setPage] = useState(0);

  const [filters, setFilters] = useState({
    search: searchParams.get("search") ?? "",
    collection: searchParams.get("collection") ?? "",
    minPrice: searchParams.get("minPrice") ? Number(searchParams.get("minPrice")) : undefined,
    maxPrice: searchParams.get("maxPrice") ? Number(searchParams.get("maxPrice")) : undefined,
    sort: searchParams.get("sort") ?? "newest",
  });

  const [searchInput, setSearchInput] = useState(filters.search);
  const [priceRange, setPriceRange] = useState<[string, string]>([
    filters.minPrice?.toString() ?? "",
    filters.maxPrice?.toString() ?? "",
  ]);

  // Sync URL → filters when search params change
  useEffect(() => {
    setFilters({
      search: searchParams.get("search") ?? "",
      collection: searchParams.get("collection") ?? "",
      minPrice: searchParams.get("minPrice") ? Number(searchParams.get("minPrice")) : undefined,
      maxPrice: searchParams.get("maxPrice") ? Number(searchParams.get("maxPrice")) : undefined,
      sort: searchParams.get("sort") ?? "newest",
    });
    setSearchInput(searchParams.get("search") ?? "");
    setPage(0);
  }, [searchParams]);

  const pushParams = useCallback(
    (newFilters: typeof filters) => {
      const params = new URLSearchParams();
      if (newFilters.search) params.set("search", newFilters.search);
      if (newFilters.collection) params.set("collection", newFilters.collection);
      if (newFilters.minPrice) params.set("minPrice", String(newFilters.minPrice));
      if (newFilters.maxPrice) params.set("maxPrice", String(newFilters.maxPrice));
      if (newFilters.sort && newFilters.sort !== "newest") params.set("sort", newFilters.sort);
      router.push(`/shop?${params.toString()}`);
    },
    [router]
  );

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ["shop-products", filters, page],
    queryFn: () =>
      productsApi.list({
        search: filters.search || undefined,
        collection: filters.collection || undefined,
        minPrice: filters.minPrice,
        maxPrice: filters.maxPrice,
        sort: filters.sort,
        page,
        size: PAGE_SIZE,
      }),
    staleTime: 60 * 1000,
    placeholderData: (prev) => prev,
  });

  const products = data?.items ?? [];
  const totalPages = data?.totalPages ?? 0;
  const totalItems = data?.totalItems ?? 0;

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const next = { ...filters, search: searchInput };
    setFilters(next);
    setPage(0);
    pushParams(next);
  };

  const handleCollectionChange = (value: string) => {
    const next = { ...filters, collection: value };
    setFilters(next);
    setPage(0);
    pushParams(next);
  };

  const handleSortChange = (value: string) => {
    const next = { ...filters, sort: value };
    setFilters(next);
    setPage(0);
    pushParams(next);
  };

  const handlePriceApply = () => {
    const next = {
      ...filters,
      minPrice: priceRange[0] ? Number(priceRange[0]) : undefined,
      maxPrice: priceRange[1] ? Number(priceRange[1]) : undefined,
    };
    setFilters(next);
    setPage(0);
    pushParams(next);
  };

  const handleClearFilters = () => {
    const next = { search: "", collection: "", minPrice: undefined, maxPrice: undefined, sort: "newest" };
    setFilters(next);
    setSearchInput("");
    setPriceRange(["", ""]);
    setPage(0);
    router.push("/shop");
  };

  const hasActiveFilters =
    filters.search || filters.collection || filters.minPrice || filters.maxPrice || filters.sort !== "newest";

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <Navbar />
      <div className="pt-16">
        {/* Page Header */}
        <div className="border-b border-[#1a1a1a] px-6 lg:px-16 py-10">
          <div className="max-w-7xl mx-auto flex flex-col gap-4">
            <span className="text-eyebrow text-[#555555]">ARCTIQ STORE</span>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <h1
                className="text-[#f5f0eb] leading-none"
                style={{
                  fontFamily: "var(--font-playfair)",
                  fontSize: "clamp(2rem, 5vw, 3.5rem)",
                }}
              >
                {filters.collection
                  ? filters.collection === "niti"
                    ? "Niti Collection"
                    : "Rami Collection"
                  : "All Products"}
              </h1>
              {!isLoading && (
                <span className="text-[#555555] text-sm">
                  {totalItems} {totalItems === 1 ? "product" : "products"}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-6 lg:px-16 py-8">
          {/* Controls row */}
          <div className="flex flex-col sm:flex-row gap-4 mb-8">
            {/* Search */}
            <form onSubmit={handleSearchSubmit} className="flex-1 flex items-stretch gap-0">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#444444]" strokeWidth={1.5} />
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search products..."
                  className="w-full bg-transparent border border-[#1a1a1a] pl-10 pr-4 py-3 text-[#f5f0eb] text-sm placeholder-[#444444] focus:outline-none focus:border-[#f5f0eb]/20 transition-colors"
                />
                {searchInput && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchInput("");
                      if (filters.search) {
                        const next = { ...filters, search: "" };
                        setFilters(next);
                        pushParams(next);
                      }
                    }}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#444444] hover:text-[#f5f0eb]"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <button
                type="submit"
                className="px-5 bg-[#f5f0eb] text-[#0a0a0a] text-eyebrow hover:bg-[#b8d4e8] transition-colors"
              >
                SEARCH
              </button>
            </form>

            {/* Sort */}
            <div className="relative">
              <select
                value={filters.sort}
                onChange={(e) => handleSortChange(e.target.value)}
                className="appearance-none bg-transparent border border-[#1a1a1a] px-4 py-3 pr-10 text-[#f5f0eb] text-sm focus:outline-none focus:border-[#f5f0eb]/20 min-w-[180px]"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value} className="bg-[#111111]">
                    {opt.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#444444] pointer-events-none" strokeWidth={1.5} />
            </div>

            {/* Filter toggle (mobile) */}
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="sm:hidden flex items-center gap-2 px-4 py-3 border border-[#1a1a1a] text-[#999999] text-eyebrow hover:text-[#f5f0eb] transition-colors"
            >
              <SlidersHorizontal className="w-4 h-4" strokeWidth={1.5} />
              FILTERS
            </button>
          </div>

          {/* Active filters chips */}
          {hasActiveFilters && (
            <div className="flex flex-wrap items-center gap-2 mb-6">
              <span className="text-eyebrow text-[#444444]">ACTIVE:</span>
              {filters.collection && (
                <button
                  onClick={() => handleCollectionChange("")}
                  className="flex items-center gap-1.5 px-3 py-1 bg-[#1a1a1a] text-[#f5f0eb] text-xs hover:bg-[#222222] transition-colors"
                >
                  {filters.collection === "niti" ? "Niti" : "Rami"}
                  <X className="w-3 h-3" />
                </button>
              )}
              {filters.search && (
                <button
                  onClick={() => {
                    const next = { ...filters, search: "" };
                    setFilters(next);
                    setSearchInput("");
                    pushParams(next);
                  }}
                  className="flex items-center gap-1.5 px-3 py-1 bg-[#1a1a1a] text-[#f5f0eb] text-xs hover:bg-[#222222] transition-colors"
                >
                  &quot;{filters.search}&quot;
                  <X className="w-3 h-3" />
                </button>
              )}
              {(filters.minPrice || filters.maxPrice) && (
                <button
                  onClick={() => {
                    setPriceRange(["", ""]);
                    const next = { ...filters, minPrice: undefined, maxPrice: undefined };
                    setFilters(next);
                    pushParams(next);
                  }}
                  className="flex items-center gap-1.5 px-3 py-1 bg-[#1a1a1a] text-[#f5f0eb] text-xs hover:bg-[#222222] transition-colors"
                >
                  ${filters.minPrice ?? "0"} – ${filters.maxPrice ?? "∞"}
                  <X className="w-3 h-3" />
                </button>
              )}
              <button
                onClick={handleClearFilters}
                className="text-[#555555] text-eyebrow hover:text-[#f5f0eb] transition-colors ml-2"
              >
                CLEAR ALL
              </button>
            </div>
          )}

          <div className="flex gap-8">
            {/* Sidebar Filters */}
            <aside
              className={cn(
                "flex-shrink-0 w-56 flex flex-col gap-6",
                "hidden sm:flex"
              )}
            >
              {/* Collection Filter */}
              <div className="flex flex-col gap-3">
                <span className="text-eyebrow text-[#444444]">COLLECTION</span>
                <div className="flex flex-col gap-1">
                  {COLLECTIONS.map((col) => (
                    <button
                      key={col.value}
                      onClick={() => handleCollectionChange(col.value)}
                      className={cn(
                        "flex items-center gap-2 py-2 px-0 text-sm text-left transition-colors",
                        filters.collection === col.value
                          ? "text-[#f5f0eb]"
                          : "text-[#555555] hover:text-[#999999]"
                      )}
                    >
                      <span
                        className={cn(
                          "w-1.5 h-1.5 rounded-full transition-colors",
                          filters.collection === col.value
                            ? col.value === "niti"
                              ? "bg-[#b8d4e8]"
                              : col.value === "rami"
                              ? "bg-[#8b7355]"
                              : "bg-[#f5f0eb]"
                            : "bg-[#2a2a2a]"
                        )}
                      />
                      {col.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Price Range */}
              <div className="flex flex-col gap-3">
                <span className="text-eyebrow text-[#444444]">PRICE RANGE</span>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    placeholder="Min"
                    value={priceRange[0]}
                    onChange={(e) => setPriceRange([e.target.value, priceRange[1]])}
                    className="w-full bg-transparent border border-[#1a1a1a] px-2 py-2 text-[#f5f0eb] text-xs placeholder-[#333333] focus:outline-none focus:border-[#f5f0eb]/20"
                  />
                  <span className="text-[#333333] text-xs">–</span>
                  <input
                    type="number"
                    placeholder="Max"
                    value={priceRange[1]}
                    onChange={(e) => setPriceRange([priceRange[0], e.target.value])}
                    className="w-full bg-transparent border border-[#1a1a1a] px-2 py-2 text-[#f5f0eb] text-xs placeholder-[#333333] focus:outline-none focus:border-[#f5f0eb]/20"
                  />
                </div>
                <button
                  onClick={handlePriceApply}
                  className="py-2 border border-[#2a2a2a] text-eyebrow text-[#999999] hover:text-[#f5f0eb] hover:border-[#f5f0eb]/20 transition-colors"
                >
                  APPLY
                </button>
              </div>

              {hasActiveFilters && (
                <button
                  onClick={handleClearFilters}
                  className="py-2 text-eyebrow text-[#444444] hover:text-[#f5f0eb] text-left transition-colors"
                >
                  CLEAR ALL FILTERS
                </button>
              )}
            </aside>

            {/* Mobile sidebar overlay */}
            {sidebarOpen && (
              <div className="sm:hidden fixed inset-0 z-50 flex">
                <div
                  className="absolute inset-0 bg-black/50"
                  onClick={() => setSidebarOpen(false)}
                />
                <div className="relative ml-auto w-72 bg-[#0d0d0d] border-l border-[#1a1a1a] h-full flex flex-col p-6 gap-6 overflow-y-auto">
                  <div className="flex items-center justify-between">
                    <span className="text-eyebrow text-[#f5f0eb]">FILTERS</span>
                    <button onClick={() => setSidebarOpen(false)}>
                      <X className="w-4 h-4 text-[#555555]" />
                    </button>
                  </div>
                  {/* Collection */}
                  <div className="flex flex-col gap-3">
                    <span className="text-eyebrow text-[#444444]">COLLECTION</span>
                    {COLLECTIONS.map((col) => (
                      <button
                        key={col.value}
                        onClick={() => { handleCollectionChange(col.value); setSidebarOpen(false); }}
                        className={cn(
                          "flex items-center gap-2 py-2 text-sm",
                          filters.collection === col.value ? "text-[#f5f0eb]" : "text-[#555555]"
                        )}
                      >
                        <span
                          className={cn(
                            "w-1.5 h-1.5 rounded-full",
                            filters.collection === col.value
                              ? col.value === "niti" ? "bg-[#b8d4e8]" : col.value === "rami" ? "bg-[#8b7355]" : "bg-[#f5f0eb]"
                              : "bg-[#2a2a2a]"
                          )}
                        />
                        {col.label}
                      </button>
                    ))}
                  </div>
                  {/* Price */}
                  <div className="flex flex-col gap-3">
                    <span className="text-eyebrow text-[#444444]">PRICE RANGE</span>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        placeholder="Min"
                        value={priceRange[0]}
                        onChange={(e) => setPriceRange([e.target.value, priceRange[1]])}
                        className="w-full bg-transparent border border-[#1a1a1a] px-2 py-2 text-[#f5f0eb] text-xs placeholder-[#333333] focus:outline-none"
                      />
                      <span className="text-[#333333] text-xs">–</span>
                      <input
                        type="number"
                        placeholder="Max"
                        value={priceRange[1]}
                        onChange={(e) => setPriceRange([priceRange[0], e.target.value])}
                        className="w-full bg-transparent border border-[#1a1a1a] px-2 py-2 text-[#f5f0eb] text-xs placeholder-[#333333] focus:outline-none"
                      />
                    </div>
                    <button
                      onClick={() => { handlePriceApply(); setSidebarOpen(false); }}
                      className="py-2 border border-[#2a2a2a] text-eyebrow text-[#999999] hover:text-[#f5f0eb] transition-colors"
                    >
                      APPLY
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Product Grid */}
            <div className="flex-1 min-w-0">
              {isLoading ? (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-5">
                  {Array.from({ length: PAGE_SIZE }).map((_, i) => (
                    <ProductCardSkeleton key={i} />
                  ))}
                </div>
              ) : products.length === 0 ? (
                <EmptyState
                  icon={<ShoppingBag className="w-10 h-10" strokeWidth={1} />}
                  title="No products found."
                  description="Try adjusting your filters or search term."
                  cta={{ label: "CLEAR FILTERS", onClick: handleClearFilters }}
                />
              ) : (
                <>
                  <motion.div
                    className={cn(
                      "grid gap-5",
                      "grid-cols-2 md:grid-cols-3",
                      isFetching && "opacity-60 pointer-events-none transition-opacity"
                    )}
                  >
                    {products.map((product, i) => (
                      <motion.div
                        key={product.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.04, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                      >
                        <ProductCard product={product} />
                      </motion.div>
                    ))}
                  </motion.div>

                  {/* Pagination */}
                  {totalPages > 1 && (
                    <div className="flex items-center justify-center gap-2 mt-12">
                      <button
                        onClick={() => setPage((p) => Math.max(0, p - 1))}
                        disabled={page === 0}
                        className="px-4 py-2 border border-[#1a1a1a] text-eyebrow text-[#555555] hover:text-[#f5f0eb] hover:border-[#f5f0eb]/20 disabled:opacity-30 disabled:pointer-events-none transition-colors"
                      >
                        PREV
                      </button>
                      {Array.from({ length: Math.min(totalPages, 7) }).map((_, i) => {
                        const pageNum = i;
                        return (
                          <button
                            key={pageNum}
                            onClick={() => setPage(pageNum)}
                            className={cn(
                              "w-9 h-9 text-sm border transition-colors",
                              page === pageNum
                                ? "border-[#f5f0eb]/40 text-[#f5f0eb] bg-[#f5f0eb]/5"
                                : "border-[#1a1a1a] text-[#555555] hover:text-[#f5f0eb] hover:border-[#f5f0eb]/20"
                            )}
                          >
                            {pageNum + 1}
                          </button>
                        );
                      })}
                      <button
                        onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                        disabled={page >= totalPages - 1}
                        className="px-4 py-2 border border-[#1a1a1a] text-eyebrow text-[#555555] hover:text-[#f5f0eb] hover:border-[#f5f0eb]/20 disabled:opacity-30 disabled:pointer-events-none transition-colors"
                      >
                        NEXT
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#0a0a0a]" />}>
      <ShopContent />
    </Suspense>
  );
}
