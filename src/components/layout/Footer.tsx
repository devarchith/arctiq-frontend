"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Instagram, Twitter } from "lucide-react";

const navColumns = [
  {
    title: "Collections",
    links: [
      { label: "Niti Collection", href: "/shop?collection=niti" },
      { label: "Rami Collection", href: "/shop?collection=rami" },
      { label: "All Products", href: "/shop" },
      { label: "Bestsellers", href: "/shop?sort=rating" },
      { label: "New Arrivals", href: "/shop?sort=newest" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "Our Story", href: "/about" },
      { label: "Sustainability", href: "/sustainability" },
      { label: "Materials", href: "/materials" },
      { label: "Careers", href: "/careers" },
      { label: "Press", href: "/press" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "Size Guide", href: "/size-guide" },
      { label: "Shipping & Returns", href: "/shipping" },
      { label: "Care Instructions", href: "/care" },
      { label: "Contact Us", href: "/contact" },
      { label: "FAQ", href: "/faq" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy Policy", href: "/privacy" },
      { label: "Terms of Service", href: "/terms" },
      { label: "Cookie Policy", href: "/cookies" },
      { label: "Accessibility", href: "/accessibility" },
    ],
  },
];

export function Footer() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      setSubmitted(true);
      setEmail("");
    }
  };

  return (
    <footer className="bg-[#0a0a0a] border-t border-[#1a1a1a]">
      {/* Brand Statement */}
      <div className="border-b border-[#1a1a1a] px-6 lg:px-16 py-16 lg:py-24">
        <p
          className="text-[#f5f0eb]/80 leading-none"
          style={{
            fontFamily: "var(--font-playfair)",
            fontSize: "clamp(2rem, 5vw, 4.5rem)",
            fontStyle: "italic",
            maxWidth: "900px",
          }}
        >
          Dressed for the Cold.
          <br />
          <span className="text-[#f5f0eb]">Made for the Bold.</span>
        </p>
      </div>

      {/* Newsletter */}
      <div className="border-b border-[#1a1a1a] px-6 lg:px-16 py-10">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="flex flex-col gap-1">
            <span className="text-eyebrow text-[#666666]">Stay Warm. Stay Informed.</span>
            <p className="text-[#f5f0eb] text-lg font-light">
              New arrivals and exclusive drops — first to your inbox.
            </p>
          </div>
          <form
            onSubmit={handleNewsletter}
            className="flex items-stretch gap-0 max-w-md w-full"
          >
            {submitted ? (
              <div className="flex-1 py-3 px-4 border border-[#b8d4e8]/40 text-[#b8d4e8] text-sm">
                You&apos;re on the list. Welcome to ARCTIQ.
              </div>
            ) : (
              <>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  required
                  className="flex-1 bg-transparent border border-[#2a2a2a] border-r-0 px-4 py-3 text-[#f5f0eb] text-sm placeholder-[#444444] focus:outline-none focus:border-[#f5f0eb]/40 transition-colors"
                />
                <button
                  type="submit"
                  className="px-5 py-3 bg-[#f5f0eb] text-[#0a0a0a] text-eyebrow hover:bg-[#b8d4e8] transition-colors duration-300 flex items-center gap-2 whitespace-nowrap"
                >
                  SUBSCRIBE
                  <ArrowRight className="w-3 h-3" />
                </button>
              </>
            )}
          </form>
        </div>
      </div>

      {/* Nav Columns */}
      <div className="px-6 lg:px-16 py-12 grid grid-cols-2 md:grid-cols-4 gap-10">
        {navColumns.map((col) => (
          <div key={col.title} className="flex flex-col gap-4">
            <span className="text-eyebrow text-[#555555]">{col.title}</span>
            <ul className="flex flex-col gap-2.5">
              {col.links.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-[#999999] text-sm hover:text-[#f5f0eb] transition-colors duration-200"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* Bottom bar */}
      <div className="border-t border-[#1a1a1a] px-6 lg:px-16 py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="text-[#f5f0eb] font-bold tracking-[0.3em] text-sm hover:text-[#b8d4e8] transition-colors"
            style={{ fontFamily: "var(--font-inter)" }}
          >
            ARCTIQ
          </Link>
          <span className="text-[#444444] text-xs">
            © {new Date().getFullYear()} ARCTIQ. All rights reserved.
          </span>
        </div>
        <div className="flex items-center gap-4">
          <a
            href="https://instagram.com"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram"
            className="text-[#444444] hover:text-[#f5f0eb] transition-colors"
          >
            <Instagram className="w-4 h-4" strokeWidth={1.5} />
          </a>
          <a
            href="https://twitter.com"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Twitter/X"
            className="text-[#444444] hover:text-[#f5f0eb] transition-colors"
          >
            <Twitter className="w-4 h-4" strokeWidth={1.5} />
          </a>
        </div>
      </div>
    </footer>
  );
}
