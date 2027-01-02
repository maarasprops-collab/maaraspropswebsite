"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  CheckCircle2,
  Heart,
  MessageCircle,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  X,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import type { Product } from "@/types";
import { buildProductWhatsappMessage, buildWhatsappUrl } from "@/lib/whatsapp";

export function GlobalModals() {
  const {
    quickViewProduct,
    closeQuickView,
    askPriceProduct,
    closeAskPrice,
    searchOpen,
    setSearchOpen,
    addToEnquiryBag,
    toggleWishlist,
    isWishlisted,
    settings,
    notify,
  } = useStore();

  // Quick View state
  const [qvQty, setQvQty] = useState(1);
  const [qvImageIdx, setQvImageIdx] = useState(0);
  const [qvColor, setQvColor] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (quickViewProduct) {
      setQvQty(1);
      setQvImageIdx(0);
      setQvColor(quickViewProduct.available_colors?.[0]);
    }
  }, [quickViewProduct]);

  // Ask for Price form state
  const [apName, setApName] = useState("");
  const [apPhone, setApPhone] = useState("");
  const [apCity, setApCity] = useState("");
  const [apQty, setApQty] = useState(1);
  const [apNotes, setApNotes] = useState("");
  const [apSubmitting, setApSubmitting] = useState(false);
  const [apSuccess, setApSuccess] = useState(false);
  const [apError, setApError] = useState("");

  useEffect(() => {
    if (askPriceProduct) {
      setApQty(1);
      setApNotes("");
      setApSuccess(false);
      setApError("");
    }
  }, [askPriceProduct]);

  // Search overlay state
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    if (!searchOpen) return;
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      setSearchResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(`/api/products?search=${encodeURIComponent(trimmed)}&limit=6`);
        if (res.ok) {
          const data = (await res.json()) as { products: Product[] };
          setSearchResults(data.products);
        }
      } finally {
        setSearching(false);
      }
    }, 260);
    return () => clearTimeout(timer);
  }, [searchQuery, searchOpen]);

  // Close on Escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeQuickView();
        closeAskPrice();
        setSearchOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [closeQuickView, closeAskPrice, setSearchOpen]);

  const handleAskPriceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!askPriceProduct) return;
    setApSubmitting(true);
    setApError("");

    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          enquiry_type: "product",
          customer_name: apName,
          phone: apPhone,
          city: apCity,
          notes: apNotes,
          items: [
            {
              productId: askPriceProduct.id,
              name: askPriceProduct.name,
              productCode: askPriceProduct.product_code,
              slug: askPriceProduct.slug,
              image: askPriceProduct.images?.[0] || "/images/placeholders/cat-metal-props.webp",
              categoryName: askPriceProduct.category_name,
              quantity: apQty,
            },
          ],
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setApError(data.error || "Please check your details and try again.");
      } else {
        setApSuccess(true);
        notify("Enquiry submitted! Our team will reach out shortly.");
      }
    } catch {
      setApError("Unable to submit right now. Please try WhatsApp directly.");
    } finally {
      setApSubmitting(false);
    }
  };

  const siteUrl =
    typeof window !== "undefined"
      ? window.location.origin
      : process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  return (
    <>
      {/* Quick View Modal */}
      {quickViewProduct && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={quickViewProduct.name}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={closeQuickView}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-sm border border-[#C5A059]/35 bg-[#FAF7F0] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={closeQuickView}
              aria-label="Close quick view"
              className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-[#C5A059]/30 bg-white text-[#191919] hover:bg-[#191919] hover:text-[#FAF7F0]"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="grid grid-cols-1 md:grid-cols-2">
              <div className="bg-[#F3EDE0] p-6">
                <div className="relative aspect-[4/5] w-full overflow-hidden rounded-sm">
                  <Image
                    src={
                      quickViewProduct.images?.[qvImageIdx] ||
                      quickViewProduct.images?.[0] ||
                      "/images/placeholders/cat-metal-props.webp"
                    }
                    alt={quickViewProduct.name}
                    fill
                    className="object-cover"
                  />
                </div>
                {quickViewProduct.images && quickViewProduct.images.length > 1 && (
                  <div className="mt-3 flex gap-2">
                    {quickViewProduct.images.map((img, i) => (
                      <button
                        key={img + i}
                        type="button"
                        onClick={() => setQvImageIdx(i)}
                        className={`relative h-16 w-14 overflow-hidden rounded-sm border-2 ${
                          qvImageIdx === i ? "border-[#C5A059]" : "border-transparent opacity-70"
                        }`}
                      >
                        <Image src={img} alt="" fill className="object-cover" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-col p-6 sm:p-8">
                <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#294338]">
                  {quickViewProduct.category_name} · {quickViewProduct.product_code}
                </p>
                <h3 className="mt-2 font-serif text-3xl font-medium text-[#191919]">
                  {quickViewProduct.name}
                </h3>
                <p className="mt-2 text-sm font-medium text-[#A5823E]">Price on Request</p>

                {quickViewProduct.description && (
                  <p className="mt-4 text-sm leading-relaxed text-[#4E4842]">
                    {quickViewProduct.description}
                  </p>
                )}

                <div className="mt-5 space-y-2 border-y border-[#C5A059]/20 py-4 text-xs text-[#3C3732]">
                  {quickViewProduct.material && (
                    <p>
                      <span className="font-semibold text-[#191919]">Material:</span>{" "}
                      {quickViewProduct.material}
                    </p>
                  )}
                  {quickViewProduct.dimensions && (
                    <p>
                      <span className="font-semibold text-[#191919]">Dimensions:</span>{" "}
                      {quickViewProduct.dimensions}
                    </p>
                  )}
                  {quickViewProduct.available_colors?.length > 0 && (
                    <div className="pt-1">
                      <span className="font-semibold text-[#191919]">Available Finishes:</span>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {quickViewProduct.available_colors.map((c) => (
                          <button
                            key={c}
                            type="button"
                            onClick={() => setQvColor(c)}
                            className={`rounded-sm border px-2.5 py-1 text-[11px] transition-colors ${
                              qvColor === c
                                ? "border-[#191919] bg-[#191919] text-[#FAF7F0]"
                                : "border-[#C5A059]/35 bg-white text-[#191919]"
                            }`}
                          >
                            {c}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Quantity & Actions */}
                <div className="mt-5 flex items-center gap-4">
                  <span className="text-xs font-medium uppercase tracking-[0.14em] text-[#191919]">
                    Quantity
                  </span>
                  <div className="inline-flex items-center rounded-sm border border-[#C5A059]/40 bg-white">
                    <button
                      type="button"
                      onClick={() => setQvQty((q) => Math.max(1, q - 1))}
                      className="p-2 text-[#191919] hover:bg-[#FAF7F0]"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-10 text-center text-sm font-medium">{qvQty}</span>
                    <button
                      type="button"
                      onClick={() => setQvQty((q) => q + 1)}
                      className="p-2 text-[#191919] hover:bg-[#FAF7F0]"
                      aria-label="Increase quantity"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="mt-6 flex flex-col gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      addToEnquiryBag(quickViewProduct, qvQty, qvColor);
                      closeQuickView();
                    }}
                    className="flex items-center justify-center gap-2 rounded-sm bg-[#191919] px-5 py-3 text-xs font-medium uppercase tracking-[0.18em] text-[#FAF7F0] transition-colors hover:bg-[#294338]"
                  >
                    <ShoppingBag className="h-4 w-4 text-[#C5A059]" />
                    Add to Enquiry Bag
                  </button>

                  <a
                    href={buildWhatsappUrl(
                      settings.whatsappNumber,
                      buildProductWhatsappMessage({
                        productName: quickViewProduct.name,
                        productCode: quickViewProduct.product_code,
                        quantity: qvQty,
                        selectedColor: qvColor,
                        productUrl: `${siteUrl}/products/${quickViewProduct.slug}`,
                      })
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 rounded-sm bg-[#294338] px-5 py-3 text-xs font-medium uppercase tracking-[0.18em] text-[#FAF7F0] transition-colors hover:bg-[#1D3128]"
                  >
                    <MessageCircle className="h-4 w-4 text-[#C5A059]" />
                    Enquire on WhatsApp
                  </a>

                  <div className="mt-1 flex items-center justify-between pt-2">
                    <button
                      type="button"
                      onClick={() => toggleWishlist(quickViewProduct)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#191919] hover:text-[#A5823E]"
                    >
                      <Heart
                        className="h-4 w-4 text-[#C5A059]"
                        fill={isWishlisted(quickViewProduct.id) ? "currentColor" : "none"}
                      />
                      {isWishlisted(quickViewProduct.id) ? "Saved in Wishlist" : "Save to Wishlist"}
                    </button>

                    <Link
                      href={`/products/${quickViewProduct.slug}`}
                      onClick={closeQuickView}
                      className="inline-flex items-center gap-1 text-xs font-medium uppercase tracking-[0.14em] text-[#294338] hover:text-[#C5A059]"
                    >
                      Full Details <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Ask for Price Modal */}
      {askPriceProduct && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Ask for Price"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={closeAskPrice}
        >
          <div
            className="relative w-full max-w-lg rounded-sm border border-[#C5A059]/35 bg-[#FAF7F0] p-6 sm:p-8 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={closeAskPrice}
              aria-label="Close enquiry modal"
              className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full border border-[#C5A059]/30 bg-white text-[#191919]"
            >
              <X className="h-4 w-4" />
            </button>

            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#C5A059]">
              Request Pricing
            </p>
            <h3 className="mt-1 font-serif text-2xl font-medium text-[#191919]">
              {askPriceProduct.name}
            </h3>
            <p className="text-xs text-[#6B6257]">Code: {askPriceProduct.product_code}</p>

            {apSuccess ? (
              <div className="mt-6 rounded-sm border border-[#294338]/25 bg-white p-6 text-center">
                <CheckCircle2 className="mx-auto h-10 w-10 text-[#294338]" />
                <h4 className="mt-3 font-serif text-2xl text-[#191919]">Enquiry Received</h4>
                <p className="mt-2 text-xs leading-relaxed text-[#5D554C]">
                  Thank you, {apName}. Our team will respond with pricing and availability for{" "}
                  <strong>{askPriceProduct.name}</strong>.
                </p>
                <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-center">
                  <a
                    href={buildWhatsappUrl(
                      settings.whatsappNumber,
                      buildProductWhatsappMessage({
                        productName: askPriceProduct.name,
                        productCode: askPriceProduct.product_code,
                        quantity: apQty,
                        productUrl: `${siteUrl}/products/${askPriceProduct.slug}`,
                      })
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-sm bg-[#294338] px-4 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-[#FAF7F0]"
                  >
                    <MessageCircle className="h-3.5 w-3.5 text-[#C5A059]" />
                    Continue on WhatsApp
                  </a>
                  <button
                    type="button"
                    onClick={closeAskPrice}
                    className="rounded-sm border border-[#191919]/20 px-4 py-2.5 text-xs font-medium uppercase tracking-[0.14em]"
                  >
                    Close
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleAskPriceSubmit} className="mt-5 space-y-3.5">
                {apError && (
                  <p className="rounded-sm border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-700">
                    {apError}
                  </p>
                )}
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#191919]">
                    Your Name *
                  </label>
                  <input
                    required
                    value={apName}
                    onChange={(e) => setApName(e.target.value)}
                    placeholder="e.g. Priya Sharma"
                    className="w-full rounded-sm border border-[#C5A059]/35 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#C5A059]"
                  />
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#191919]">
                      Phone / WhatsApp *
                    </label>
                    <input
                      required
                      value={apPhone}
                      onChange={(e) => setApPhone(e.target.value)}
                      placeholder="+91 98XXX XXXXX"
                      className="w-full rounded-sm border border-[#C5A059]/35 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#C5A059]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#191919]">
                      Required Quantity
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={apQty}
                      onChange={(e) => setApQty(Math.max(1, Number(e.target.value) || 1))}
                      className="w-full rounded-sm border border-[#C5A059]/35 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#C5A059]"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#191919]">
                    City / Venue Location
                  </label>
                  <input
                    value={apCity}
                    onChange={(e) => setApCity(e.target.value)}
                    placeholder="e.g. Madurai / Chennai"
                    className="w-full rounded-sm border border-[#C5A059]/35 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#C5A059]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#191919]">
                    Requirement Notes
                  </label>
                  <textarea
                    rows={2}
                    value={apNotes}
                    onChange={(e) => setApNotes(e.target.value)}
                    placeholder="Finish preference, event dates, or bulk enquiry notes..."
                    className="w-full rounded-sm border border-[#C5A059]/35 bg-white px-3.5 py-2 text-sm outline-none focus:border-[#C5A059]"
                  />
                </div>

                <div className="flex flex-col gap-2 pt-2 sm:flex-row">
                  <button
                    type="submit"
                    disabled={apSubmitting}
                    className="flex-1 rounded-sm bg-[#191919] px-5 py-3 text-xs font-medium uppercase tracking-[0.16em] text-[#FAF7F0] transition-colors hover:bg-[#294338] disabled:opacity-60"
                  >
                    {apSubmitting ? "Submitting..." : "Submit Price Request"}
                  </button>
                  <a
                    href={buildWhatsappUrl(
                      settings.whatsappNumber,
                      buildProductWhatsappMessage({
                        productName: askPriceProduct.name,
                        productCode: askPriceProduct.product_code,
                        quantity: apQty,
                        productUrl: `${siteUrl}/products/${askPriceProduct.slug}`,
                      })
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-sm border border-[#294338] px-4 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#294338] hover:bg-[#294338] hover:text-[#FAF7F0]"
                  >
                    <MessageCircle className="h-4 w-4" />
                    WhatsApp
                  </a>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Search Overlay */}
      {searchOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Search collections"
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 px-4 pt-20 backdrop-blur-sm"
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="w-full max-w-2xl rounded-sm border border-[#C5A059]/40 bg-[#FAF7F0] p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 border-b border-[#C5A059]/25 pb-3">
              <Search className="h-5 w-5 text-[#C5A059]" />
              <input
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search wedding props, chandeliers, product codes (e.g. MP-MET-101)..."
                className="w-full bg-transparent text-sm text-[#191919] outline-none placeholder:text-[#8B8175]"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
                className="p-1 text-[#191919] hover:text-[#C5A059]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 max-h-96 overflow-y-auto">
              {searching && (
                <p className="py-6 text-center text-xs uppercase tracking-[0.16em] text-[#7A6B55]">
                  Searching collections...
                </p>
              )}

              {!searching && searchQuery.trim() && searchResults.length === 0 && (
                <p className="py-6 text-center text-sm text-[#6B6257]">
                  No matching props found for &ldquo;{searchQuery}&rdquo;.
                </p>
              )}

              {searchResults.length > 0 && (
                <div className="divide-y divide-[#C5A059]/15">
                  {searchResults.map((item) => (
                    <Link
                      key={item.id}
                      href={`/products/${item.slug}`}
                      onClick={() => setSearchOpen(false)}
                      className="flex items-center gap-4 py-3 transition-colors hover:bg-white/70 px-2 rounded-sm"
                    >
                      <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-sm bg-[#F3EDE0]">
                        <Image
                          src={item.images?.[0] || "/images/placeholders/cat-metal-props.webp"}
                          alt={item.name}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-serif text-lg text-[#191919]">{item.name}</p>
                        <p className="text-xs text-[#7A6B55]">
                          {item.category_name} · {item.product_code}
                        </p>
                      </div>
                      <ArrowRight className="h-4 w-4 text-[#C5A059]" />
                    </Link>
                  ))}
                  <div className="pt-3 text-center">
                    <Link
                      href={`/products?search=${encodeURIComponent(searchQuery)}`}
                      onClick={() => setSearchOpen(false)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.16em] text-[#294338] hover:text-[#C5A059]"
                    >
                      View all results in catalogue <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
