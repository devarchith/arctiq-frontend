"use client";

import { cn } from "@/lib/utils";

interface StarRatingProps {
  rating: number;
  reviewCount?: number;
  size?: "sm" | "md" | "lg";
  showCount?: boolean;
  className?: string;
}

export function StarRating({
  rating,
  reviewCount,
  size = "sm",
  showCount = true,
  className,
}: StarRatingProps) {
  const sizes = {
    sm: "w-3 h-3",
    md: "w-4 h-4",
    lg: "w-5 h-5",
  };

  const textSizes = {
    sm: "text-[0.65rem]",
    md: "text-xs",
    lg: "text-sm",
  };

  const stars = Array.from({ length: 5 }, (_, i) => {
    const filled = i < Math.floor(rating);
    const partial = !filled && i < rating;
    const percent = partial ? Math.round((rating - Math.floor(rating)) * 100) : 0;

    return { filled, partial, percent, index: i };
  });

  return (
    <div className={cn("flex items-center gap-1", className)}>
      <div className="flex items-center gap-0.5">
        {stars.map(({ filled, partial, percent, index }) => (
          <svg
            key={index}
            className={cn(sizes[size])}
            viewBox="0 0 16 16"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {partial && (
              <defs>
                <linearGradient id={`star-grad-${index}-${rating}`} x1="0" y1="0" x2="1" y2="0">
                  <stop offset={`${percent}%`} stopColor="#b8d4e8" />
                  <stop offset={`${percent}%`} stopColor="transparent" />
                </linearGradient>
              </defs>
            )}
            <path
              d="M8 1.5L9.795 5.865L14.511 6.327L11.125 9.435L12.09 14.1L8 11.725L3.91 14.1L4.875 9.435L1.489 6.327L6.205 5.865L8 1.5Z"
              fill={
                filled
                  ? "#b8d4e8"
                  : partial
                  ? `url(#star-grad-${index}-${rating})`
                  : "transparent"
              }
              stroke={filled || partial ? "#b8d4e8" : "#3a3a3a"}
              strokeWidth="1"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        ))}
      </div>
      {showCount && reviewCount !== undefined && (
        <span className={cn("text-[#666666]", textSizes[size])}>
          ({reviewCount})
        </span>
      )}
    </div>
  );
}
