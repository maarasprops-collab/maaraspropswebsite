"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Eye, Heart, MessageCircle, ShoppingBag } from "lucide-react";
import type { Product } from "@/types";
import { useStore } from "@/context/StoreContext";
import { buildProductWhatsappMessage, buildWhatsappUrl } from "@/lib/whatsapp";

export function ProductCard({ product }: { product: Product }) {
  const {
    isWishlisted,
    toggleWishlist,
    openQuickView,
    openAskPrice,
    addToEnquiryBag,
    settings,
  } = useStore();

  const wishlisted = isWishlisted(product.id);
  const primaryImage = product.images?.[0] || "/images/placeholders/cat-metal-props.webp";
  const siteUrl =
    typeof window !== "undefined"
      ? window.location.origin
      : process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  const whatsappUrl = buildWhatsappUrl(
    settings.whatsappNumber,
    buildProductWhatsappMessage({
      productName: product.name,
      productCode: product.product_code,
      quantity: 1,
      productUrl: `${siteUrl}/products/${product.slug}`,
    })
  );

  return (
    <article className="group flex flex-col overflow-hidden rounded-sm border border-[#C5A059]/20 bg-white transition-all duration-300 hover:-translate-y-1 hover:border-[#C5A059]/55 luxury-card-shadow hover:luxury-card-shadow-hover">
      {/* Image Frame */}
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#F3EDE0]">
        <Link href={`/products/${product.slug}`} className="block h-full w-full">
          <Image
            src={primaryImage}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
        </Link>

        {/* Badges */}
        <div className="pointer-events-none absolute left-2.5 top-2.5 flex flex-col gap-1.5">
          {product.is_bestseller && (
            <span className="rounded-sm bg-[#191919]/90 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.18em] text-[#C5A059] backdrop-blur-sm">
              Bestseller
            </span>
          )}
          {product.is_new_arrival && (
            <span className="rounded-sm bg-[#294338]/92 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.18em] text-[#FAF7F0] backdrop-blur-sm">
              New Arrival
            </span>
          )}
        </div>

        {/* Floating Action Icons */}
        <div className="absolute right-2.5 top-2.5 flex flex-col gap-2">
          <button
            type="button"
            onClick={() => toggleWishlist(product)}
            aria-label={wishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
            className={`flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-md transition-colors ${
              wishlisted
                ? "border-[#C5A059] bg-[#191919] text-[#C5A059]"
                : "border-[#C5A059]/30 bg-white/90 text-[#191919] hover:bg-[#191919] hover:text-[#C5A059]"
            }`}
          >
            <Heart className="h-4 w-4" fill={wishlisted ? "currentColor" : "none"} />
          </button>

          <button
            type="button"
            onClick={() => openQuickView(product)}
            aria-label={`Quick view ${product.name}`}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#C5A059]/30 bg-white/90 text-[#191919] backdrop-blur-md transition-colors hover:bg-[#191919] hover:text-[#C5A059]"
          >
            <Eye className="h-4 w-4" />
          </button>
        </div>

        {/* Quick Add Bar */}
        <button
          type="button"
          onClick={() => addToEnquiryBag(product, 1)}
          className="absolute inset-x-3 bottom-3 flex translate-y-2 items-center justify-center gap-2 rounded-sm bg-[#191919]/92 px-3 py-2 text-[11px] font-medium uppercase tracking-[0.16em] text-[#FAF7F0] opacity-0 backdrop-blur-sm transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 hover:bg-[#294338]"
        >
          <ShoppingBag className="h-3.5 w-3.5 text-[#C5A059]" />
          Add to Enquiry
        </button>
      </div>

      {/* Product Info */}
      <div className="flex flex-1 flex-col p-3.5 sm:p-4">
        <div className="flex items-center justify-between gap-2 text-[10px] font-medium uppercase tracking-[0.16em] text-[#294338]">
          <span className="truncate">{product.category_name || "Curated Prop"}</span>
          <span className="shrink-0 text-[#7A6B55]">{product.product_code}</span>
        </div>

        <Link
          href={`/products/${product.slug}`}
          className="mt-1.5 line-clamp-2 font-serif text-lg sm:text-xl font-medium leading-snug text-[#191919] transition-colors hover:text-[#A5823E]"
        >
          {product.name}
        </Link>

        <p className="mt-1.5 text-xs font-medium tracking-wide text-[#A5823E]">
          Price on Request
        </p>

        {/* Actions */}
        <div className="mt-auto grid grid-cols-2 gap-2 pt-3.5">
          <button
            type="button"
            onClick={() => openAskPrice(product)}
            className="inline-flex items-center justify-center rounded-sm border border-[#191919]/20 px-2.5 py-2 text-[11px] font-medium uppercase tracking-[0.12em] text-[#191919] transition-colors hover:border-[#C5A059] hover:bg-[#FAF7F0]"
          >
            Ask for Price
          </button>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 rounded-sm bg-[#294338] px-2.5 py-2 text-[11px] font-medium uppercase tracking-[0.12em] text-[#FAF7F0] transition-colors hover:bg-[#1D3128]"
          >
            <MessageCircle className="h-3.5 w-3.5 text-[#C5A059]" />
            WhatsApp
          </a>
        </div>
      </div>
    </article>
  );
}
