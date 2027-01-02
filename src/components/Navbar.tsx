"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ChevronDown,
  Heart,
  Menu,
  MessageCircle,
  Search,
  ShoppingBag,
  X,
} from "lucide-react";
import type { Category } from "@/types";
import { useStore } from "@/context/StoreContext";
import { BrandLogo } from "./BrandLogo";
import { buildWhatsappUrl } from "@/lib/whatsapp";

export function Navbar({ categories }: { categories: Category[] }) {
  const { wishlistIds, totalBagItems, setSearchOpen, settings } = useStore();
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [expandedMobileCat, setExpandedMobileCat] = useState<number | null>(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const whatsappDirectUrl = buildWhatsappUrl(
    settings.whatsappNumber,
    "Hello Maaras Props, I would like to enquire about your wedding & event decor collections."
  );

  return (
    <>
      {/* Section 01 – Announcement Bar */}
      {settings.announcementEnabled && (
        <div className="bg-[#191919] px-4 py-2 text-center text-[11px] tracking-[0.14em] text-[#FAF7F0]">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-4 gap-y-1">
            <span className="text-[#E6D1BD]">{settings.announcementText}</span>
            <span className="hidden text-[#C5A059]/60 sm:inline">|</span>
            <a
              href={whatsappDirectUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-medium text-[#C5A059] transition-colors hover:text-[#DFC690]"
            >
              <MessageCircle className="h-3 w-3" />
              WhatsApp Enquiry: {settings.phoneDisplay}
            </a>
          </div>
        </div>
      )}

      {/* Section 02 – Sticky Navigation Header */}
      <header
        className={`sticky top-0 z-40 border-b transition-all duration-300 ${
          scrolled
            ? "border-[#C5A059]/30 bg-[#FAF7F0]/95 shadow-sm backdrop-blur-md"
            : "border-[#C5A059]/20 bg-[#FAF7F0]"
        }`}
        onMouseLeave={() => setMegaOpen(false)}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
          {/* Mobile Menu Trigger */}
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
            className="flex h-10 w-10 items-center justify-center rounded-sm border border-[#C5A059]/30 text-[#191919] lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>

          {/* Logo */}
          <Link href="/" className="shrink-0" aria-label={settings.brandName}>
            <BrandLogo logoUrl={settings.logoUrl} brandName={settings.brandName} />
          </Link>

          {/* Desktop Navigation */}
          <nav aria-label="Main navigation" className="hidden items-center gap-4 xl:gap-6 lg:flex">
            <Link
              href="/"
              className="text-xs font-medium uppercase tracking-[0.16em] text-[#191919] transition-colors hover:text-[#A5823E]"
            >
              Home
            </Link>
            <Link
              href="/about"
              className="text-xs font-medium uppercase tracking-[0.16em] text-[#191919] transition-colors hover:text-[#A5823E]"
            >
              About Us
            </Link>

            <div
              className="relative"
              onMouseEnter={() => setMegaOpen(true)}
            >
              <Link
                href="/categories"
                onFocus={() => setMegaOpen(true)}
                className="inline-flex items-center gap-1 py-2 text-xs font-medium uppercase tracking-[0.16em] text-[#191919] transition-colors hover:text-[#A5823E]"
              >
                Collections
                <ChevronDown className="h-3.5 w-3.5 text-[#C5A059]" />
              </Link>
            </div>

            <Link
              href="/new-arrivals"
              className="text-xs font-medium uppercase tracking-[0.16em] text-[#191919] transition-colors hover:text-[#A5823E]"
            >
              New Arrivals
            </Link>
            <Link
              href="/best-sellers"
              className="text-xs font-medium uppercase tracking-[0.16em] text-[#191919] transition-colors hover:text-[#A5823E]"
            >
              Best Sellers
            </Link>
            <Link
              href="/gallery"
              className="text-xs font-medium uppercase tracking-[0.16em] text-[#191919] transition-colors hover:text-[#A5823E]"
            >
              Gallery
            </Link>
            <Link
              href="/contact"
              className="text-xs font-medium uppercase tracking-[0.16em] text-[#191919] transition-colors hover:text-[#A5823E]"
            >
              Contact Us
            </Link>
          </nav>

          {/* Utility Icons & WhatsApp CTA */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search products"
              className="flex h-9 w-9 items-center justify-center rounded-full text-[#191919] transition-colors hover:bg-[#E6D1BD]/45 hover:text-[#A5823E]"
            >
              <Search className="h-4 w-4" />
            </button>

            <Link
              href="/wishlist"
              aria-label="Wishlist"
              className="relative flex h-9 w-9 items-center justify-center rounded-full text-[#191919] transition-colors hover:bg-[#E6D1BD]/45 hover:text-[#A5823E]"
            >
              <Heart className="h-4 w-4" />
              {wishlistIds.length > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#C5A059] px-1 text-[10px] font-semibold text-[#191919]">
                  {wishlistIds.length}
                </span>
              )}
            </Link>

            <Link
              href="/enquiry-bag"
              aria-label="Enquiry Bag"
              className="relative flex h-9 w-9 items-center justify-center rounded-full text-[#191919] transition-colors hover:bg-[#E6D1BD]/45 hover:text-[#A5823E]"
            >
              <ShoppingBag className="h-4 w-4" />
              {totalBagItems > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#294338] px-1 text-[10px] font-semibold text-[#FAF7F0]">
                  {totalBagItems}
                </span>
              )}
            </Link>

            <a
              href={whatsappDirectUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden items-center gap-1.5 rounded-sm bg-[#294338] px-3.5 py-2 text-[11px] font-medium uppercase tracking-[0.14em] text-[#FAF7F0] transition-colors hover:bg-[#1D3128] xl:inline-flex"
            >
              <MessageCircle className="h-3.5 w-3.5 text-[#C5A059]" />
              Enquire
            </a>
          </div>
        </div>

        {/* Desktop Multi-Column Mega Menu */}
        {megaOpen && (
          <div className="hidden border-t border-[#C5A059]/25 bg-[#FAF7F0] shadow-xl lg:block">
            <div className="mx-auto grid max-w-7xl grid-cols-12 gap-6 px-8 py-8">
              <div className="col-span-9 grid grid-cols-4 gap-5">
                {categories.slice(0, 8).map((cat) => (
                  <div key={cat.id} className="group space-y-2">
                    <Link
                      href={`/products?category=${cat.slug}`}
                      onClick={() => setMegaOpen(false)}
                      className="flex items-center gap-3"
                    >
                      <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-sm border border-[#C5A059]/30 bg-[#F3EDE0]">
                        <Image
                          src={cat.image_url || "/images/placeholders/cat-metal-props.webp"}
                          alt={cat.name}
                          fill
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </div>
                      <div>
                        <p className="font-serif text-base font-semibold text-[#191919] group-hover:text-[#A5823E]">
                          {cat.name}
                        </p>
                        <p className="text-[10px] uppercase tracking-[0.14em] text-[#7A6B55]">
                          Explore
                        </p>
                      </div>
                    </Link>

                    {cat.subcategories && cat.subcategories.length > 0 && (
                      <ul className="space-y-1 pl-14">
                        {cat.subcategories.map((sub) => (
                          <li key={sub.id}>
                            <Link
                              href={`/products?category=${cat.slug}&subcategory=${sub.slug}`}
                              onClick={() => setMegaOpen(false)}
                              className="text-xs text-[#5A5248] transition-colors hover:text-[#191919]"
                            >
                              {sub.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>

              <div className="col-span-3 flex flex-col justify-between rounded-sm border border-[#C5A059]/30 bg-[#191919] p-5 text-[#FAF7F0]">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.22em] text-[#C5A059]">
                    Curated Catalogue
                  </p>
                  <h4 className="mt-2 font-serif text-2xl font-medium">
                    Full Décor Index
                  </h4>
                  <p className="mt-2 text-xs leading-relaxed text-[#E6D1BD]/85">
                    Browse all architectural wedding props, florals, chandeliers, and heritage accents.
                  </p>
                </div>
                <Link
                  href="/products"
                  onClick={() => setMegaOpen(false)}
                  className="mt-5 inline-flex items-center justify-center rounded-sm bg-[#C5A059] px-4 py-2.5 text-[11px] font-medium uppercase tracking-[0.16em] text-[#191919] hover:bg-[#DFC690]"
                >
                  View All Products
                </Link>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 flex h-full w-80 max-w-[85vw] flex-col overflow-y-auto bg-[#FAF7F0] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#C5A059]/25 pb-4">
              <BrandLogo logoUrl={settings.logoUrl} brandName={settings.brandName} compact />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="p-1.5 text-[#191919]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="mt-5 flex flex-col divide-y divide-[#C5A059]/15">
              {[
                { label: "Home", href: "/" },
                { label: "About Us", href: "/about" },
                { label: "All Products", href: "/products" },
                { label: "New Arrivals", href: "/new-arrivals" },
                { label: "Best Sellers", href: "/best-sellers" },
                { label: "Gallery", href: "/gallery" },
                { label: "Wishlist", href: "/wishlist" },
                { label: "Enquiry Bag", href: "/enquiry-bag" },
                { label: "Contact Us", href: "/contact" },
              ].map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="py-3 text-xs font-medium uppercase tracking-[0.16em] text-[#191919]"
                >
                  {link.label}
                </Link>
              ))}

              {/* Expandable Categories */}
              <div className="py-3">
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#C5A059]">
                  Categories
                </p>
                <div className="space-y-1.5">
                  {categories.map((cat) => {
                    const isOpen = expandedMobileCat === cat.id;
                    return (
                      <div key={cat.id} className="rounded-sm border border-[#C5A059]/20 bg-white">
                        <div className="flex items-center justify-between px-3 py-2">
                          <Link
                            href={`/products?category=${cat.slug}`}
                            onClick={() => setMobileOpen(false)}
                            className="text-xs font-medium text-[#191919]"
                          >
                            {cat.name}
                          </Link>
                          {cat.subcategories && cat.subcategories.length > 0 && (
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedMobileCat(isOpen ? null : cat.id)
                              }
                              aria-label={`Expand ${cat.name}`}
                              className="p-1 text-[#C5A059]"
                            >
                              <ChevronDown
                                className={`h-4 w-4 transition-transform ${
                                  isOpen ? "rotate-180" : ""
                                }`}
                              />
                            </button>
                          )}
                        </div>
                        {isOpen && cat.subcategories && (
                          <div className="border-t border-[#C5A059]/15 bg-[#FAF7F0] px-3 py-2 space-y-1.5">
                            {cat.subcategories.map((sub) => (
                              <Link
                                key={sub.id}
                                href={`/products?category=${cat.slug}&subcategory=${sub.slug}`}
                                onClick={() => setMobileOpen(false)}
                                className="block text-xs text-[#5A5248]"
                              >
                                {sub.name}
                              </Link>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </nav>

            <a
              href={whatsappDirectUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 flex items-center justify-center gap-2 rounded-sm bg-[#294338] px-4 py-3 text-xs font-medium uppercase tracking-[0.16em] text-[#FAF7F0]"
            >
              <MessageCircle className="h-4 w-4 text-[#C5A059]" />
              Enquire on WhatsApp
            </a>
          </aside>
        </div>
      )}
    </>
  );
}
