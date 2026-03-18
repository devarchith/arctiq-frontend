"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  cta?: {
    label: string;
    href?: string;
    onClick?: () => void;
  };
  className?: string;
}

export function EmptyState({
  icon,
  title,
  description,
  cta,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center text-center py-20 px-6 gap-5",
        className
      )}
    >
      {icon && (
        <div className="w-16 h-16 flex items-center justify-center text-[#333333] mb-2">
          {icon}
        </div>
      )}
      <div className="flex flex-col gap-2 max-w-sm">
        <h3
          className="text-[#f5f0eb] font-medium"
          style={{
            fontFamily: "var(--font-playfair)",
            fontSize: "clamp(1.1rem, 2vw, 1.4rem)",
          }}
        >
          {title}
        </h3>
        {description && (
          <p className="text-[#666666] text-sm leading-relaxed">{description}</p>
        )}
      </div>
      {cta && (
        <>
          {cta.href ? (
            <Link
              href={cta.href}
              className="mt-2 px-8 py-3 border border-[#f5f0eb]/20 text-[#f5f0eb] text-eyebrow tracking-widest hover:bg-[#f5f0eb] hover:text-[#0a0a0a] transition-all duration-300"
            >
              {cta.label}
            </Link>
          ) : (
            <button
              onClick={cta.onClick}
              className="mt-2 px-8 py-3 border border-[#f5f0eb]/20 text-[#f5f0eb] text-eyebrow tracking-widest hover:bg-[#f5f0eb] hover:text-[#0a0a0a] transition-all duration-300"
            >
              {cta.label}
            </button>
          )}
        </>
      )}
    </div>
  );
}
