"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  Expand,
  MessageCircle,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import type { GalleryItem } from "@/types";
import { useStore } from "@/context/StoreContext";
import { buildWhatsappUrl } from "@/lib/whatsapp";

export function GallerySection({
  items,
  showAllHeading = false,
}: {
  items: GalleryItem[];
  showAllHeading?: boolean;
}) {
  const { settings } = useStore();
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [zoomed, setZoomed] = useState(false);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  const categories = ["All", ...Array.from(new Set(items.map((item) => item.category)))];
  const filtered =
    selectedCategory === "All"
      ? items
      : items.filter((item) => item.category === selectedCategory);

  useEffect(() => {
    setZoomed(false);
  }, [lightboxIdx]);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIdx(null);
      if (e.key === "ArrowRight")
        setLightboxIdx((prev) => (prev === null ? null : (prev + 1) % filtered.length));
      if (e.key === "ArrowLeft")
        setLightboxIdx((prev) =>
          prev === null ? null : (prev - 1 + filtered.length) % filtered.length
        );
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIdx, filtered.length]);

  const activeItem = lightboxIdx !== null ? filtered[lightboxIdx] : null;

  return (
    <section className="py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-6 text-center md:flex-row md:text-left">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#C5A059]">
              Editorial Lookbook
            </p>
            <h2 className="mt-2 font-serif text-3xl font-medium text-[#191919] sm:text-4xl lg:text-5xl">
              {showAllHeading ? "Wedding Décor Inspiration Gallery" : "Styled Celebrations & Spaces"}
            </h2>
          </div>

          <div className="flex flex-wrap justify-center gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat);
                  setLightboxIdx(null);
                }}
                className={`rounded-sm border px-4 py-2 text-[11px] font-medium uppercase tracking-[0.14em] transition-colors ${
                  selectedCategory === cat
                    ? "border-[#191919] bg-[#191919] text-[#FAF7F0]"
                    : "border-[#C5A059]/35 bg-white text-[#191919] hover:border-[#C5A059]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Masonry-style responsive columns */}
        <div className="mt-10 columns-1 gap-5 space-y-5 sm:columns-2 lg:columns-3">
          {filtered.map((item, idx) => (
            <div
              key={item.id}
              className="group relative break-inside-avoid overflow-hidden rounded-sm border border-[#C5A059]/20 bg-white luxury-card-shadow"
            >
              <button
                type="button"
                onClick={() => setLightboxIdx(idx)}
                className="relative block w-full overflow-hidden text-left"
              >
                <Image
                  src={item.image_url}
                  alt={item.title}
                  width={900}
                  height={idx % 2 === 0 ? 1050 : 720}
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="h-auto w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#191919]/80 via-[#191919]/15 to-transparent opacity-80 transition-opacity group-hover:opacity-95" />

                <span className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border border-[#C5A059]/45 bg-[#191919]/70 text-[#FAF7F0] opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100">
                  <Expand className="h-4 w-4" />
                </span>

                <div className="absolute inset-x-0 bottom-0 p-5 text-[#FAF7F0]">
                  <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#C5A059]">
                    {item.category}
                  </span>
                  <h3 className="mt-1 font-serif text-xl font-medium">{item.title}</h3>
                  {item.caption && (
                    <p className="mt-1 line-clamp-2 text-xs text-[#E6D1BD]/90">{item.caption}</p>
                  )}
                </div>
              </button>

              {item.product_slug && (
                <div className="flex items-center justify-between border-t border-[#C5A059]/20 bg-[#FAF7F0] px-4 py-2.5 text-[11px]">
                  <Link
                    href={`/products/${item.product_slug}`}
                    className="font-medium text-[#191919] hover:text-[#A5823E]"
                  >
                    Featured: {item.product_name}
                  </Link>
                  <a
                    href={buildWhatsappUrl(
                      settings.whatsappNumber,
                      `Hello Maaras Props, I saw "${item.title}" in your Inspiration Gallery and would like to enquire about ${item.product_name} (${item.product_code}).`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-[#294338] hover:text-[#C5A059]"
                  >
                    <MessageCircle className="h-3.5 w-3.5" /> Enquire
                  </a>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Fullscreen Lightbox with Zoom & Mobile Swipe */}
      {activeItem && lightboxIdx !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
          className="fixed inset-0 z-50 flex flex-col bg-black/92 p-4 backdrop-blur-md"
          onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchStartX === null) return;
            const delta = e.changedTouches[0].clientX - touchStartX;
            if (delta > 50) {
              setLightboxIdx((lightboxIdx - 1 + filtered.length) % filtered.length);
            } else if (delta < -50) {
              setLightboxIdx((lightboxIdx + 1) % filtered.length);
            }
            setTouchStartX(null);
          }}
        >
          {/* Top Controls */}
          <div className="mx-auto flex w-full max-w-6xl items-center justify-between text-[#FAF7F0]">
            <div>
              <p className="text-[10px] uppercase tracking-[0.22em] text-[#C5A059]">
                {activeItem.category} · {lightboxIdx + 1} / {filtered.length}
              </p>
              <h3 className="font-serif text-xl sm:text-2xl">{activeItem.title}</h3>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setZoomed((z) => !z)}
                aria-label={zoomed ? "Zoom out" : "Zoom in"}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#C5A059]/40 text-[#FAF7F0] hover:bg-[#C5A059] hover:text-[#191919]"
              >
                {zoomed ? <ZoomOut className="h-4 w-4" /> : <ZoomIn className="h-4 w-4" />}
              </button>
              <button
                type="button"
                onClick={() => setLightboxIdx(null)}
                aria-label="Close lightbox"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#C5A059]/40 text-[#FAF7F0] hover:bg-[#C5A059] hover:text-[#191919]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Image Stage */}
          <div className="relative mx-auto my-4 flex w-full max-w-5xl flex-1 items-center justify-center overflow-hidden">
            <button
              type="button"
              onClick={() =>
                setLightboxIdx((lightboxIdx - 1 + filtered.length) % filtered.length)
              }
              aria-label="Previous image"
              className="absolute left-2 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-[#C5A059]/45 bg-black/50 text-[#FAF7F0] hover:bg-[#C5A059] hover:text-[#191919]"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <div
              onClick={() => setZoomed((z) => !z)}
              className={`relative h-full w-full cursor-zoom-in transition-transform duration-300 ${
                zoomed ? "scale-150 cursor-zoom-out" : "scale-100"
              }`}
            >
              <Image
                src={activeItem.image_url}
                alt={activeItem.title}
                fill
                className="object-contain"
              />
            </div>

            <button
              type="button"
              onClick={() => setLightboxIdx((lightboxIdx + 1) % filtered.length)}
              aria-label="Next image"
              className="absolute right-2 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-[#C5A059]/45 bg-black/50 text-[#FAF7F0] hover:bg-[#C5A059] hover:text-[#191919]"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>

          {/* Caption & Enquiry link */}
          <div className="mx-auto flex w-full max-w-4xl flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-3 text-xs text-[#E6D1BD]">
            <p>{activeItem.caption || activeItem.title}</p>
            {activeItem.product_slug && (
              <Link
                href={`/products/${activeItem.product_slug}`}
                onClick={() => setLightboxIdx(null)}
                className="rounded-sm bg-[#C5A059] px-4 py-2 text-[11px] font-medium uppercase tracking-[0.14em] text-[#191919]"
              >
                View Product &amp; Enquire
              </Link>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
