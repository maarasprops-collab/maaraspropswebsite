import React from "react";
import Image from "next/image";

interface BrandLogoProps {
  logoUrl?: string;
  brandName?: string;
  variant?: "dark" | "light";
  compact?: boolean;
}

export function BrandLogo({
  logoUrl = "/images/maaras-logo.webp",
  brandName = "MAARA’S PROPS",
  variant = "dark",
  compact = false,
}: BrandLogoProps) {
  const resolvedLogo = logoUrl && logoUrl.trim().length > 0 ? logoUrl : "/images/maaras-logo.webp";
  const resolvedName = brandName && brandName.trim().length > 0 ? brandName : "MAARA’S PROPS";

  const headingColor =
    variant === "light"
      ? "text-[#FAF7F0] drop-shadow-[0_1px_10px_rgba(197,160,89,0.28)]"
      : "text-[#3D1273]";
  const subColor =
    variant === "light"
      ? "text-[#DFC690]"
      : "text-[#A5823E]";

  return (
    <span className="inline-flex items-center gap-2.5 sm:gap-3.5 select-none">
      {/* Official Royal Purple & Gold Crest Logo */}
      <span
        className={`relative shrink-0 overflow-hidden rounded-md border border-[#C5A059]/60 bg-white p-0.5 shadow-sm transition-transform duration-300 hover:scale-[1.03] ${
          compact
            ? "h-10 w-10 sm:h-12 sm:w-12"
            : "h-10 w-10 sm:h-14 sm:w-14 lg:h-16 lg:w-16"
        }`}
      >
        <Image
          src={resolvedLogo}
          alt={`${resolvedName} Official Crest Logo`}
          fill
          sizes="(max-width: 640px) 48px, 64px"
          className="object-contain"
          priority
        />
      </span>

      {/* Prominent Bold Luxury Brand Heading */}
      <span className="flex flex-col leading-none">
        <span
          className={`whitespace-nowrap font-serif font-bold uppercase tracking-[0.1em] sm:tracking-[0.16em] ${
            compact
              ? "text-base sm:text-xl"
              : "text-base sm:text-2xl lg:text-[1.8rem]"
          } ${headingColor}`}
        >
          {resolvedName}
        </span>
        {!compact && (
          <span
            className={`mt-1 flex items-center gap-2 text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.34em] ${subColor}`}
          >
            <span className="hidden h-px w-3 bg-[#C5A059]/75 sm:inline-block" />
            Props and Decor
            <span className="hidden h-px w-3 bg-[#C5A059]/75 sm:inline-block" />
          </span>
        )}
      </span>
    </span>
  );
}
