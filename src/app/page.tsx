"use client";

import { useRef } from "react";
import Link from "next/link";
import {
  motion,
  useInView,
  useScroll,
  useTransform,
  type Variants,
} from "framer-motion";
import { ArrowRight, ChevronDown, Leaf, Zap, Snowflake } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ProductCard } from "@/components/shop/ProductCard";
import { ProductCardSkeleton } from "@/components/ui/LoadingSkeleton";
import { productsApi } from "@/lib/api";

// ─── Animation Variants ────────────────────────────────────────────────────

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 40 },
  visible: (i: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.8, ease: "easeOut" as const },
  }),
};

const fadeIn: Variants = {
  hidden: { opacity: 0 },
  visible: (i: number = 0) => ({
    opacity: 1,
    transition: { delay: i * 0.08, duration: 0.7, ease: "easeOut" as const },
  }),
};

// ─── Hero Section ──────────────────────────────────────────────────────────

function HeroSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });
  const heroY = useTransform(scrollYProgress, [0, 1], ["0%", "20%"]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.6], [1, 0]);

  return (
    <section
      ref={containerRef}
      className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden bg-[#0a0a0a]"
    >
      {/* Grain overlay */}
      <div className="grain-overlay" />

      {/* Background gradient */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 80% 60% at 50% 0%, #0d1a20 0%, transparent 60%), radial-gradient(ellipse 60% 40% at 80% 100%, #1a1007 0%, transparent 60%)",
        }}
      />

      {/* Subtle horizontal rules */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.04]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(0deg, transparent, transparent 79px, #f5f0eb 80px)",
        }}
      />

      <motion.div
        style={{ y: heroY, opacity: heroOpacity }}
        className="relative z-10 flex flex-col items-center text-center px-6 gap-6"
      >
        {/* Eyebrow */}
        <motion.span
          className="text-eyebrow text-[#b8d4e8]"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
        >
          DRESSED FOR THE COLD
        </motion.span>

        {/* Main headline */}
        <div className="overflow-hidden">
          <motion.h1
            className="text-[#f5f0eb] font-bold tracking-[0.08em] leading-none"
            style={{
              fontFamily: "var(--font-inter)",
              fontSize: "clamp(5rem, 18vw, 14rem)",
            }}
            initial={{ y: "100%", opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 1, delay: 0.4, ease: "easeOut" }}
          >
            ARCTIQ
          </motion.h1>
        </div>

        {/* Sub line */}
        <motion.p
          className="text-[#777777] font-light tracking-[0.15em] uppercase"
          style={{ fontSize: "clamp(0.65rem, 1.5vw, 0.9rem)" }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.7, ease: "easeOut" }}
        >
          Winter 2025 · Niti &amp; Rami Collections
        </motion.p>

        {/* CTAs */}
        <motion.div
          className="flex items-center gap-4 mt-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.9, ease: "easeOut" }}
        >
          <Link
            href="/shop?collection=niti"
            className="px-8 py-3.5 bg-[#f5f0eb] text-[#0a0a0a] text-eyebrow tracking-widest hover:bg-[#b8d4e8] transition-colors duration-300"
          >
            SHOP NITI
          </Link>
          <Link
            href="/shop?collection=rami"
            className="px-8 py-3.5 border border-[#f5f0eb]/20 text-[#f5f0eb] text-eyebrow tracking-widest hover:border-[#f5f0eb]/60 hover:bg-[#f5f0eb]/5 transition-all duration-300"
          >
            SHOP RAMI
          </Link>
        </motion.div>
      </motion.div>

      {/* Scroll indicator */}
      <motion.div
        className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 z-10"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.4, duration: 0.8 }}
      >
        <span className="text-eyebrow text-[#444444]">SCROLL</span>
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }}
        >
          <ChevronDown className="w-4 h-4 text-[#444444]" strokeWidth={1.5} />
        </motion.div>
      </motion.div>
    </section>
  );
}

// ─── Ticker ────────────────────────────────────────────────────────────────

function TickerSection() {
  const text =
    "NITI COLLECTION · RAMI COLLECTION · ARCTIQ · WINTER 2025 · DRESSED FOR THE COLD · ";
  const repeated = text.repeat(8);

  return (
    <div className="border-y border-[#1a1a1a] py-4 overflow-hidden bg-[#0a0a0a]">
      <div className="flex overflow-hidden">
        <div className="animate-marquee flex gap-0">
          {[repeated, repeated].map((t, idx) => (
            <span
              key={idx}
              className="text-eyebrow text-[#333333] whitespace-nowrap"
              style={{ letterSpacing: "0.25em" }}
            >
              {t}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Niti Campaign ─────────────────────────────────────────────────────────

function NitiCampaignSection() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-100px 0px" });

  return (
    <section ref={ref} className="py-24 lg:py-36 px-6 lg:px-16 overflow-hidden bg-[#0a0a0a]">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-center">
        {/* Text — left */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate={inView ? "visible" : "hidden"}
          className="flex flex-col gap-6 order-2 lg:order-1"
        >
          <motion.span variants={fadeUp} custom={0} className="text-eyebrow text-[#b8d4e8]">
            THE NITI COLLECTION
          </motion.span>
          <motion.h2
            variants={fadeUp}
            custom={1}
            className="leading-[1.1] text-[#f5f0eb]"
            style={{
              fontFamily: "var(--font-playfair)",
              fontSize: "clamp(2.4rem, 5vw, 4rem)",
            }}
          >
            Elegance in
            <br />
            <em>Every Layer</em>
          </motion.h2>
          <motion.p
            variants={fadeUp}
            custom={2}
            className="text-[#777777] leading-relaxed max-w-md"
            style={{ fontSize: "0.95rem" }}
          >
            The Niti Collection is a study in refined precision. Each piece is
            crafted from ethically sourced wools and technical cashmere blends,
            engineered to move gracefully through the coldest days. Niti speaks
            softly — and is heard everywhere.
          </motion.p>
          <motion.div variants={fadeUp} custom={3} className="mt-2">
            <Link
              href="/shop?collection=niti"
              className="group inline-flex items-center gap-3 text-[#b8d4e8] text-eyebrow tracking-widest hover:gap-5 transition-all duration-300"
            >
              EXPLORE NITI
              <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" strokeWidth={1.5} />
            </Link>
          </motion.div>
        </motion.div>

        {/* Visual placeholder — right */}
        <motion.div
          initial={{ opacity: 0, x: 60 }}
          animate={inView ? { opacity: 1, x: 0 } : { opacity: 0, x: 60 }}
          transition={{ duration: 1, delay: 0.2, ease: "easeOut" }}
          className="order-1 lg:order-2"
        >
          <div
            className="w-full aspect-[3/4] relative overflow-hidden"
            style={{
              background: "linear-gradient(160deg, #0d1a22 0%, #070d10 40%, #0a1015 100%)",
            }}
          >
            <div className="absolute inset-6 border border-[#b8d4e8]/10" />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-24 h-24 rounded-full border border-[#b8d4e8]/10 flex items-center justify-center">
                <Snowflake className="w-8 h-8 text-[#b8d4e8]/20" strokeWidth={1} />
              </div>
            </div>
            <div className="absolute bottom-8 left-8 right-8">
              <p className="text-eyebrow text-[#b8d4e8]/60 mb-2">NITI · WINTER 2025</p>
              <p
                className="text-[#f5f0eb]/30"
                style={{
                  fontFamily: "var(--font-playfair)",
                  fontSize: "clamp(1.6rem, 3vw, 2.2rem)",
                  fontStyle: "italic",
                }}
              >
                Quiet Luxury
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

// ─── Rami Campaign ─────────────────────────────────────────────────────────

function RamiCampaignSection() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-100px 0px" });

  return (
    <section ref={ref} className="py-24 lg:py-36 px-6 lg:px-16 overflow-hidden bg-[#0d0b09]">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-center">
        {/* Visual — left */}
        <motion.div
          initial={{ opacity: 0, x: -60 }}
          animate={inView ? { opacity: 1, x: 0 } : { opacity: 0, x: -60 }}
          transition={{ duration: 1, delay: 0.2, ease: "easeOut" }}
        >
          <div
            className="w-full aspect-[3/4] relative overflow-hidden"
            style={{
              background: "linear-gradient(160deg, #1a1208 0%, #0d0b06 40%, #0f0d09 100%)",
            }}
          >
            <div className="absolute inset-6 border border-[#8b7355]/10" />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-24 h-24 rounded-full border border-[#8b7355]/10 flex items-center justify-center">
                <Zap className="w-8 h-8 text-[#8b7355]/20" strokeWidth={1} />
              </div>
            </div>
            <div className="absolute bottom-8 left-8 right-8">
              <p className="text-eyebrow text-[#8b7355]/60 mb-2">RAMI · WINTER 2025</p>
              <p
                className="text-[#f5f0eb]/30"
                style={{
                  fontFamily: "var(--font-playfair)",
                  fontSize: "clamp(1.6rem, 3vw, 2.2rem)",
                  fontStyle: "italic",
                }}
              >
                Raw Power
              </p>
            </div>
          </div>
        </motion.div>

        {/* Text — right */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate={inView ? "visible" : "hidden"}
          className="flex flex-col gap-6"
        >
          <motion.span variants={fadeUp} custom={0} className="text-eyebrow text-[#8b7355]">
            THE RAMI COLLECTION
          </motion.span>
          <motion.h2
            variants={fadeUp}
            custom={1}
            className="leading-[1.1] text-[#f5f0eb]"
            style={{
              fontFamily: "var(--font-playfair)",
              fontSize: "clamp(2.4rem, 5vw, 4rem)",
            }}
          >
            Built for
            <br />
            <em>Street &amp; Storm</em>
          </motion.h2>
          <motion.p
            variants={fadeUp}
            custom={2}
            className="text-[#777777] leading-relaxed max-w-md"
            style={{ fontSize: "0.95rem" }}
          >
            Rami is uncompromising. Street-born and storm-tested, each piece
            combines heavyweight wools with technical outerwear construction.
            Oversized silhouettes, utilitarian details — Rami doesn&apos;t ask
            for permission. It commands the cold.
          </motion.p>
          <motion.div variants={fadeUp} custom={3} className="mt-2">
            <Link
              href="/shop?collection=rami"
              className="group inline-flex items-center gap-3 text-[#8b7355] text-eyebrow tracking-widest hover:gap-5 transition-all duration-300"
            >
              EXPLORE RAMI
              <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" strokeWidth={1.5} />
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

// ─── Featured Products ─────────────────────────────────────────────────────

function FeaturedProductsSection() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px 0px" });

  const { data, isLoading } = useQuery({
    queryKey: ["featured-products"],
    queryFn: () => productsApi.list({ sort: "rating", size: 6, page: 0 }),
    staleTime: 5 * 60 * 1000,
  });

  const products = data?.items ?? [];

  return (
    <section ref={ref} className="py-24 lg:py-36 px-6 lg:px-16 bg-[#0a0a0a]">
      <div className="max-w-7xl mx-auto">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate={inView ? "visible" : "hidden"}
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-14"
        >
          <div className="flex flex-col gap-2">
            <span className="text-eyebrow text-[#555555]">BESTSELLERS</span>
            <h2
              className="text-[#f5f0eb] leading-none"
              style={{
                fontFamily: "var(--font-playfair)",
                fontSize: "clamp(1.8rem, 4vw, 3rem)",
              }}
            >
              Chosen by the Bold.
            </h2>
          </div>
          <Link
            href="/shop?sort=rating"
            className="group inline-flex items-center gap-2 text-[#555555] text-eyebrow hover:text-[#f5f0eb] transition-colors"
          >
            VIEW ALL
            <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" strokeWidth={1.5} />
          </Link>
        </motion.div>

        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-6 lg:gap-8">
            {Array.from({ length: 6 }).map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        ) : products.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-6 lg:gap-8">
            {products.map((product, i) => (
              <motion.div
                key={product.id}
                variants={fadeIn}
                custom={i}
                initial="hidden"
                animate={inView ? "visible" : "hidden"}
              >
                <ProductCard product={product} />
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <p className="text-eyebrow text-[#444444]">Products coming soon.</p>
          </div>
        )}
      </div>
    </section>
  );
}

// ─── Brand Values ──────────────────────────────────────────────────────────

function BrandValuesSection() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px 0px" });

  const values = [
    {
      icon: <Leaf className="w-6 h-6 text-[#b8d4e8]" strokeWidth={1.5} />,
      title: "Premium Materials",
      desc: "Ethically sourced wools, technical cashmere, and sustainable synthetics — only the best reaches our workshops.",
    },
    {
      icon: <Snowflake className="w-6 h-6 text-[#b8d4e8]" strokeWidth={1.5} />,
      title: "Designed for Cold",
      desc: "Every stitch, every silhouette, every seam is engineered for warmth without sacrificing an ounce of elegance.",
    },
    {
      icon: <Zap className="w-6 h-6 text-[#b8d4e8]" strokeWidth={1.5} />,
      title: "Ethical Production",
      desc: "Small-batch production. Transparent supply chain. We know where every thread comes from — and we're proud of it.",
    },
  ];

  return (
    <section ref={ref} className="py-20 px-6 lg:px-16 bg-[#0d0d0d] border-y border-[#1a1a1a]">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
        {values.map((v, i) => (
          <motion.div
            key={v.title}
            variants={fadeUp}
            custom={i}
            initial="hidden"
            animate={inView ? "visible" : "hidden"}
            className="flex flex-col gap-4 p-8 border border-[#1a1a1a] hover:border-[#2a2a2a] transition-colors"
          >
            <div className="w-10 h-10 flex items-center justify-center">
              {v.icon}
            </div>
            <div className="flex flex-col gap-2">
              <h3 className="text-eyebrow text-[#f5f0eb] tracking-widest">
                {v.title.toUpperCase()}
              </h3>
              <p className="text-[#666666] text-sm leading-relaxed">{v.desc}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

// ─── Collection Spotlight ──────────────────────────────────────────────────

function CollectionSpotlight({
  slug,
  name,
  accentColor,
  headline,
}: {
  slug: string;
  name: string;
  accentColor: string;
  headline: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px 0px" });

  const { data, isLoading } = useQuery({
    queryKey: [`collection-spotlight-${slug}`],
    queryFn: () => productsApi.list({ collection: slug, size: 4, page: 0 }),
    staleTime: 5 * 60 * 1000,
  });

  const products = data?.items ?? [];

  return (
    <section
      ref={ref}
      className="py-24 lg:py-36 px-6 lg:px-16"
      style={{
        background:
          slug === "rami"
            ? "linear-gradient(180deg, #0d0b09 0%, #0a0a0a 100%)"
            : "#0a0a0a",
      }}
    >
      <div className="max-w-7xl mx-auto">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate={inView ? "visible" : "hidden"}
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-14"
        >
          <div className="flex flex-col gap-2">
            <span className="text-eyebrow" style={{ color: accentColor }}>
              {name.toUpperCase()} COLLECTION
            </span>
            <h2
              className="text-[#f5f0eb] leading-none"
              style={{
                fontFamily: "var(--font-playfair)",
                fontSize: "clamp(1.8rem, 4vw, 3rem)",
              }}
            >
              {headline}
            </h2>
          </div>
          <Link
            href={`/shop?collection=${slug}`}
            className="group inline-flex items-center gap-2 text-eyebrow hover:text-[#f5f0eb] transition-colors"
            style={{ color: accentColor }}
          >
            SHOP {name.toUpperCase()}
            <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" strokeWidth={1.5} />
          </Link>
        </motion.div>

        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        ) : products.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {products.map((product, i) => (
              <motion.div
                key={product.id}
                variants={fadeIn}
                custom={i}
                initial="hidden"
                animate={inView ? "visible" : "hidden"}
              >
                <ProductCard product={product} />
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-eyebrow text-[#444444]">
              {name} products launching soon.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

// ─── Editorial Quote ───────────────────────────────────────────────────────

function EditorialQuoteSection() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px 0px" });

  return (
    <section
      ref={ref}
      className="py-32 lg:py-48 px-6 relative overflow-hidden"
      style={{
        background:
          "linear-gradient(135deg, #0d0d0d 0%, #0a0a0a 50%, #0d0b09 100%)",
      }}
    >
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.025]"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 60% 40% at 50% 50%, #b8d4e8 0%, transparent 70%)",
        }}
      />
      <div className="max-w-5xl mx-auto text-center relative z-10">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate={inView ? "visible" : "hidden"}
          className="flex flex-col items-center gap-8"
        >
          <div className="w-px h-12 bg-gradient-to-b from-transparent to-[#333333]" />
          <blockquote
            className="text-[#f5f0eb] leading-tight"
            style={{
              fontFamily: "var(--font-playfair)",
              fontSize: "clamp(1.8rem, 5vw, 4rem)",
              fontStyle: "italic",
            }}
          >
            &ldquo;Dressed for the Cold.
            <br />
            <span className="text-[#999999]">Made for the Bold.&rdquo;</span>
          </blockquote>
          <div className="w-px h-12 bg-gradient-to-t from-transparent to-[#333333]" />
          <span className="text-eyebrow text-[#444444]">ARCTIQ — WINTER 2025</span>
        </motion.div>
      </div>
    </section>
  );
}

// ─── Newsletter ────────────────────────────────────────────────────────────

function NewsletterSection() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px 0px" });

  return (
    <section
      ref={ref}
      className="py-24 px-6 lg:px-16 bg-[#0d0d0d] border-t border-[#1a1a1a]"
    >
      <div className="max-w-2xl mx-auto text-center flex flex-col items-center gap-8">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate={inView ? "visible" : "hidden"}
          className="flex flex-col gap-3"
        >
          <span className="text-eyebrow text-[#555555]">JOIN THE COLD FRONT</span>
          <h2
            className="text-[#f5f0eb]"
            style={{
              fontFamily: "var(--font-playfair)",
              fontSize: "clamp(1.6rem, 3.5vw, 2.5rem)",
            }}
          >
            Be the first to know.
          </h2>
          <p className="text-[#666666] text-sm leading-relaxed">
            New drops, limited releases, and editorial stories — delivered to
            your inbox before anywhere else.
          </p>
        </motion.div>

        <motion.form
          variants={fadeUp}
          custom={1}
          initial="hidden"
          animate={inView ? "visible" : "hidden"}
          className="flex items-stretch w-full max-w-md gap-0"
          onSubmit={(e) => e.preventDefault()}
        >
          <input
            type="email"
            placeholder="Enter your email"
            required
            className="flex-1 bg-transparent border border-[#2a2a2a] border-r-0 px-5 py-4 text-[#f5f0eb] text-sm placeholder-[#3a3a3a] focus:outline-none focus:border-[#f5f0eb]/30 transition-colors"
          />
          <button
            type="submit"
            className="px-6 py-4 bg-[#f5f0eb] text-[#0a0a0a] text-eyebrow hover:bg-[#b8d4e8] transition-colors duration-300 whitespace-nowrap"
          >
            SUBSCRIBE
          </button>
        </motion.form>

        <motion.p
          variants={fadeIn}
          custom={2}
          initial="hidden"
          animate={inView ? "visible" : "hidden"}
          className="text-[#333333] text-xs"
        >
          No spam. Unsubscribe anytime.
        </motion.p>
      </div>
    </section>
  );
}

// ─── Page Export ───────────────────────────────────────────────────────────

export default function HomePage() {
  return (
    <main className="bg-[#0a0a0a] min-h-screen">
      <Navbar />
      <HeroSection />
      <TickerSection />
      <NitiCampaignSection />
      <RamiCampaignSection />
      <FeaturedProductsSection />
      <BrandValuesSection />
      <CollectionSpotlight
        slug="niti"
        name="Niti"
        accentColor="#b8d4e8"
        headline="Elegance at Every Degree."
      />
      <CollectionSpotlight
        slug="rami"
        name="Rami"
        accentColor="#8b7355"
        headline="Built for the Bold."
      />
      <EditorialQuoteSection />
      <NewsletterSection />
      <Footer />
    </main>
  );
}
