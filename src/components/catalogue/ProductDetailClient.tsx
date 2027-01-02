"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ChevronLeft,
  ChevronRight,
  Expand,
  Heart,
  MessageCircle,
  Minus,
  Plus,
  Share2,
  ShoppingBag,
  X,
} from "lucide-react";
import type { Product } from "@/types";
import { useStore } from "@/context/StoreContext";
import { ProductCard } from "@/components/ProductCard";
import { buildProductWhatsappMessage, buildWhatsappUrl } from "@/lib/whatsapp";

export function ProductDetailClient({
  product,
  relatedProducts,
}: {
  product: Product;
  relatedProducts: Product[];
}) {
  const {
    addToEnquiryBag,
    openAskPrice,
    toggleWishlist,
    isWishlisted,
    settings,
    notify,
  } = useStore();

  const images =
    product.images && product.images.length > 0
      ? product.images
      : ["/images/placeholders/cat-metal-props.webp"];

  const [activeIdx, setActiveIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [selectedColor, setSelectedColor] = useState<string | undefined>(
    product.available_colors?.[0]
  );
  const [zoomOrigin, setZoomOrigin] = useState<{ x: number; y: number } | null>(null);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const wishlisted = isWishlisted(product.id);
  const siteUrl =
    typeof window !== "undefined"
      ? window.location.origin
      : process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const productUrl = `${siteUrl}/products/${product.slug}`;

  const whatsappUrl = buildWhatsappUrl(
    settings.whatsappNumber,
    buildProductWhatsappMessage({
      productName: product.name,
      productCode: product.product_code,
      quantity,
      selectedColor,
      productUrl,
    })
  );

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${product.name} | ${settings.brandName}`,
          text: `Explore ${product.name} (${product.product_code}) from ${settings.brandName}`,
          url: productUrl,
        });
        return;
      } catch {
        // Fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(productUrl);
      notify("Product link copied to clipboard");
    } catch {
      notify("Share URL: " + productUrl);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-8 flex flex-wrap items-center gap-2 text-xs text-[#6B6257]">
        <Link href="/" className="hover:text-[#191919]">
          Home
        </Link>
        <span>/</span>
        <Link href="/products" className="hover:text-[#191919]">
          Collections
        </Link>
        {product.category_slug && (
          <>
            <span>/</span>
            <Link
              href={`/products?category=${product.category_slug}`}
              className="hover:text-[#191919]"
            >
              {product.category_name}
            </Link>
          </>
        )}
        <span>/</span>
        <span className="font-medium text-[#191919]">{product.name}</span>
      </nav>

      {/* Main Split Grid */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
        {/* Image Gallery */}
        <div className="lg:col-span-6">
          <div
            className="group relative aspect-[4/5] w-full overflow-hidden rounded-sm border border-[#C5A059]/30 bg-[#F3EDE0] luxury-card-shadow"
            onMouseMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const x = ((e.clientX - rect.left) / rect.width) * 100;
              const y = ((e.clientY - rect.top) / rect.height) * 100;
              setZoomOrigin({ x, y });
            }}
            onMouseLeave={() => setZoomOrigin(null)}
          >
            <Image
              src={images[activeIdx]}
              alt={product.name}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              style={
                zoomOrigin
                  ? {
                      transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                      transform: "scale(1.38)",
                    }
                  : undefined
              }
              className="object-cover transition-transform duration-200 ease-out"
            />

            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              aria-label="Open full-screen gallery"
              className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full border border-[#C5A059]/45 bg-[#191919]/75 text-[#FAF7F0] backdrop-blur-sm transition-colors hover:bg-[#C5A059] hover:text-[#191919]"
            >
              <Expand className="h-4 w-4" />
            </button>
          </div>

          {images.length > 1 && (
            <div className="mt-4 flex gap-3 overflow-x-auto pb-1">
              {images.map((img, i) => (
                <button
                  key={img + i}
                  type="button"
                  onClick={() => setActiveIdx(i)}
                  className={`relative h-24 w-20 shrink-0 overflow-hidden rounded-sm border-2 transition-all ${
                    activeIdx === i
                      ? "border-[#C5A059] opacity-100"
                      : "border-transparent opacity-65 hover:opacity-100"
                  }`}
                >
                  <Image src={img} alt={`${product.name} thumbnail ${i + 1}`} fill className="object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details Column */}
        <div className="flex flex-col lg:col-span-6">
          <div className="flex flex-wrap items-center gap-2">
            {product.is_bestseller && (
              <span className="rounded-sm bg-[#191919] px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.18em] text-[#C5A059]">
                Bestseller
              </span>
            )}
            {product.is_new_arrival && (
              <span className="rounded-sm bg-[#294338] px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.18em] text-[#FAF7F0]">
                New Arrival
              </span>
            )}
            <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#7A6B55]">
              Code: {product.product_code}
            </span>
          </div>

          <h1 className="mt-3 font-serif text-3xl font-medium leading-tight text-[#191919] sm:text-4xl lg:text-5xl">
            {product.name}
          </h1>

          {product.category_name && (
            <p className="mt-2 text-xs uppercase tracking-[0.16em] text-[#294338]">
              {product.category_name}
              {product.subcategory_name ? ` · ${product.subcategory_name}` : ""}
            </p>
          )}

          <p className="mt-4 inline-flex w-fit items-center border-y border-[#C5A059]/30 py-2 text-sm font-medium tracking-wider text-[#A5823E]">
            Price on Request
          </p>

          {product.description && (
            <p className="mt-5 text-sm leading-relaxed text-[#4E4842]">{product.description}</p>
          )}

          {/* Conditional Specifications */}
          {(product.material ||
            product.dimensions ||
            (product.available_colors && product.available_colors.length > 0)) && (
            <div className="mt-7 space-y-4 rounded-sm border border-[#C5A059]/25 bg-white p-5">
              <h2 className="font-serif text-xl font-medium text-[#191919]">
                Specifications
              </h2>

              <dl className="space-y-2.5 text-xs">
                {product.material && (
                  <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-3">
                    <dt className="w-32 shrink-0 font-semibold uppercase tracking-wider text-[#6B6257]">
                      Material
                    </dt>
                    <dd className="text-[#191919]">{product.material}</dd>
                  </div>
                )}
                {product.dimensions && (
                  <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-3">
                    <dt className="w-32 shrink-0 font-semibold uppercase tracking-wider text-[#6B6257]">
                      Dimensions
                    </dt>
                    <dd className="text-[#191919]">{product.dimensions}</dd>
                  </div>
                )}
                {product.occasions && product.occasions.length > 0 && (
                  <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-3">
                    <dt className="w-32 shrink-0 font-semibold uppercase tracking-wider text-[#6B6257]">
                      Ideal For
                    </dt>
                    <dd className="text-[#191919]">{product.occasions.join(", ")}</dd>
                  </div>
                )}
              </dl>

              {product.available_colors && product.available_colors.length > 0 && (
                <div className="pt-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#6B6257]">
                    Available Colours / Finishes
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {product.available_colors.map((color) => (
                      <button
                        key={color}
                        type="button"
                        onClick={() => setSelectedColor(color)}
                        className={`rounded-sm border px-3 py-1.5 text-xs transition-colors ${
                          selectedColor === color
                            ? "border-[#191919] bg-[#191919] text-[#FAF7F0]"
                            : "border-[#C5A059]/35 bg-[#FAF7F0] text-[#191919] hover:border-[#C5A059]"
                        }`}
                      >
                        {color}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Quantity Selector */}
          <div className="mt-7 flex items-center gap-5">
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#191919]">
              Quantity
            </span>
            <div className="inline-flex items-center rounded-sm border border-[#C5A059]/45 bg-white">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="p-3 text-[#191919] hover:bg-[#FAF7F0]"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="w-12 text-center text-sm font-medium">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                aria-label="Increase quantity"
                className="p-3 text-[#191919] hover:bg-[#FAF7F0]"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Primary Actions */}
          <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => addToEnquiryBag(product, quantity, selectedColor)}
              className="inline-flex items-center justify-center gap-2 rounded-sm bg-[#191919] px-6 py-4 text-xs font-medium uppercase tracking-[0.18em] text-[#FAF7F0] transition-colors hover:bg-[#2B2825]"
            >
              <ShoppingBag className="h-4 w-4 text-[#C5A059]" />
              Add to Enquiry
            </button>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-sm bg-[#294338] px-6 py-4 text-xs font-medium uppercase tracking-[0.18em] text-[#FAF7F0] transition-colors hover:bg-[#1D3128]"
            >
              <MessageCircle className="h-4 w-4 text-[#C5A059]" />
              WhatsApp Enquiry
            </a>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => openAskPrice(product)}
              className="flex-1 rounded-sm border border-[#C5A059] bg-white px-5 py-3 text-xs font-medium uppercase tracking-[0.16em] text-[#191919] transition-colors hover:bg-[#C5A059]/15"
            >
              Ask for Price
            </button>

            <button
              type="button"
              onClick={() => toggleWishlist(product)}
              aria-label="Save to Wishlist"
              className={`inline-flex items-center gap-2 rounded-sm border px-4 py-3 text-xs font-medium uppercase tracking-[0.14em] transition-colors ${
                wishlisted
                  ? "border-[#191919] bg-[#191919] text-[#C5A059]"
                  : "border-[#C5A059]/35 bg-white text-[#191919]"
              }`}
            >
              <Heart className="h-4 w-4" fill={wishlisted ? "currentColor" : "none"} />
              <span className="hidden sm:inline">{wishlisted ? "Saved" : "Wishlist"}</span>
            </button>

            <button
              type="button"
              onClick={handleShare}
              aria-label="Share product"
              className="inline-flex items-center gap-2 rounded-sm border border-[#C5A059]/35 bg-white px-4 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#191919] hover:border-[#C5A059]"
            >
              <Share2 className="h-4 w-4 text-[#C5A059]" />
              <span className="hidden sm:inline">Share</span>
            </button>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mt-20 border-t border-[#C5A059]/25 pt-16">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#C5A059]">
                Curated Pairings
              </p>
              <h2 className="mt-1 font-serif text-3xl font-medium text-[#191919]">
                Related Décor Pieces
              </h2>
            </div>
            <Link
              href="/products"
              className="text-xs font-medium uppercase tracking-[0.16em] text-[#294338] hover:text-[#C5A059]"
            >
              View Catalogue
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-3.5 sm:gap-5 lg:grid-cols-4">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel.id} product={rel} />
            ))}
          </div>
        </section>
      )}

      {/* Fullscreen Image Gallery Modal */}
      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/92 p-4 backdrop-blur-md"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close gallery"
            className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-full border border-[#C5A059]/50 text-[#FAF7F0]"
          >
            <X className="h-5 w-5" />
          </button>

          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveIdx((prev) => (prev - 1 + images.length) % images.length);
                }}
                aria-label="Previous image"
                className="absolute left-4 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-[#C5A059]/45 bg-black/50 text-[#FAF7F0]"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveIdx((prev) => (prev + 1) % images.length);
                }}
                aria-label="Next image"
                className="absolute right-4 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-[#C5A059]/45 bg-black/50 text-[#FAF7F0]"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}

          <div
            className="relative h-[82vh] w-full max-w-5xl"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={images[activeIdx]}
              alt={product.name}
              fill
              className="object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}
