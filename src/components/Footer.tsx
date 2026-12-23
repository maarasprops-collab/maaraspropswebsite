"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowUp,
  Clock,
  Instagram,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from "lucide-react";
import type { Category } from "@/types";
import { useStore } from "@/context/StoreContext";
import { BrandLogo } from "./BrandLogo";
import { buildWhatsappUrl } from "@/lib/whatsapp";

export function Footer({ categories }: { categories: Category[] }) {
  const { settings } = useStore();
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 420);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const OFFICIAL_INSTAGRAM_URL = "https://www.instagram.com/maaras_props?jplx=ZnA4b2FyOTI0Mmdo";
  const instagramUrl = settings.instagramUrl || OFFICIAL_INSTAGRAM_URL;

  const whatsappUrl = buildWhatsappUrl(
    settings.whatsappNumber,
    "Hello Maara's Props, I would like to connect regarding wedding & event decor enquiries."
  );

  const currentYear = new Date().getFullYear();

  return (
    <>
      {/* Section 16 – Premium Luxury Dark Footer */}
      <footer className="border-t border-[#C5A059]/30 bg-[#191919] text-[#FAF7F0]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
            {/* Brand Column */}
            <div className="lg:col-span-4">
              <BrandLogo
                logoUrl={settings.logoUrl}
                brandName={settings.brandName}
                variant="light"
              />
              <p className="mt-5 max-w-sm text-xs leading-relaxed text-[#E6D1BD]/80">
                {settings.aboutStory}
              </p>

              <div className="mt-6 flex items-center gap-3">
                <a
                  href={instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Follow Maara's Props on Instagram"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#C5A059]/40 text-[#C5A059] transition-colors hover:bg-[#C5A059] hover:text-[#191919]"
                >
                  <Instagram className="h-4 w-4" />
                </a>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Chat with Maara's Props on WhatsApp"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#C5A059]/40 text-[#C5A059] transition-colors hover:bg-[#C5A059] hover:text-[#191919]"
                >
                  <MessageCircle className="h-4 w-4" />
                </a>
              </div>
            </div>

            {/* Quick Links */}
            <div className="lg:col-span-2">
              <h3 className="font-serif text-lg font-medium tracking-wider text-[#C5A059]">
                Quick Links
              </h3>
              <ul className="mt-4 space-y-2.5 text-xs text-[#E6D1BD]/85">
                {[
                  { label: "Home", href: "/" },
                  { label: "About Us", href: "/about" },
                  { label: "All Products", href: "/products" },
                  { label: "New Arrivals", href: "/new-arrivals" },
                  { label: "Best Sellers", href: "/best-sellers" },
                  { label: "Inspiration Gallery", href: "/gallery" },
                  { label: "Enquiry Bag", href: "/enquiry-bag" },
                  { label: "Contact Us", href: "/contact" },
                ].map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="transition-colors hover:text-[#C5A059]"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Product Categories */}
            <div className="lg:col-span-3">
              <h3 className="font-serif text-lg font-medium tracking-wider text-[#C5A059]">
                Collections
              </h3>
              <ul className="mt-4 space-y-2.5 text-xs text-[#E6D1BD]/85">
                {categories.slice(0, 8).map((cat) => (
                  <li key={cat.id}>
                    <Link
                      href={`/products?category=${cat.slug}`}
                      className="transition-colors hover:text-[#C5A059]"
                    >
                      {cat.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact Info */}
            <div className="lg:col-span-3">
              <h3 className="font-serif text-lg font-medium tracking-wider text-[#C5A059]">
                Studio & Enquiries
              </h3>
              <ul className="mt-4 space-y-3.5 text-xs text-[#E6D1BD]/85">
                <li className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C5A059]" />
                  <div>
                    <p className="leading-relaxed">{settings.address}</p>
                    {settings.googleMapsUrl && (
                      <a
                        href={settings.googleMapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1 inline-block text-[11px] font-medium text-[#C5A059] underline"
                      >
                        View on Google Maps
                      </a>
                    )}
                  </div>
                </li>
                <li className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 shrink-0 text-[#C5A059]" />
                  <a
                    href={`tel:${settings.phoneDisplay.replace(/\s+/g, "")}`}
                    className="hover:text-[#C5A059]"
                  >
                    {settings.phoneDisplay}
                  </a>
                </li>
                <li className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 shrink-0 text-[#C5A059]" />
                  <a href={`mailto:${settings.email}`} className="hover:text-[#C5A059]">
                    {settings.email}
                  </a>
                </li>
                <li className="flex items-start gap-2.5">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#C5A059]" />
                  <span>{settings.businessHours}</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-[#C5A059]/20 pt-8 text-[11px] text-[#E6D1BD]/70 md:flex-row">
            <p>
              &copy; {currentYear} {settings.brandName}. All rights reserved.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-5">
              <Link href="/privacy-policy" className="hover:text-[#C5A059]">
                Privacy Policy
              </Link>
              <Link href="/terms-and-conditions" className="hover:text-[#C5A059]">
                Terms &amp; Conditions
              </Link>
              <Link href="/shipping-and-returns" className="hover:text-[#C5A059]">
                Shipping &amp; Return Policy
              </Link>
              <Link href="/admin" className="text-[#C5A059]/75 hover:text-[#C5A059]">
                Admin Portal
              </Link>
            </div>
          </div>
        </div>
      </footer>

      {/* Floating Social Action Dock (Right Side) & Subtle Back to Top */}
      <div className="pointer-events-none fixed bottom-4 right-3.5 z-40 flex flex-col items-end gap-3.5 sm:bottom-6 sm:right-6 sm:gap-4">
        {showTop && (
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            aria-label="Back to top"
            className="pointer-events-auto mr-1.5 flex h-10 w-10 items-center justify-center rounded-full border border-[#C5A059]/60 bg-[#191919]/92 text-[#C5A059] shadow-lg backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#191919] sm:mr-2"
          >
            <ArrowUp className="h-4 w-4" />
          </button>
        )}

        {/* Official Instagram Floating Button */}
        <a
          href={OFFICIAL_INSTAGRAM_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Follow Maara's Props on Instagram"
          title="Follow us on Instagram"
          style={{
            background:
              "linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)",
          }}
          className="group pointer-events-auto floating-instagram-btn relative flex h-14 w-14 items-center justify-center rounded-full text-white ring-2 ring-white/90 transition-transform duration-300 hover:scale-110 sm:h-16 sm:w-16"
        >
          <span className="pointer-events-none absolute right-full mr-3 hidden whitespace-nowrap rounded-full bg-[#191919]/90 px-3 py-1.5 text-[11px] font-medium tracking-wider text-[#FAF7F0] opacity-0 shadow-lg transition-opacity duration-200 sm:block sm:group-hover:opacity-100">
            Instagram
          </span>
          <Instagram className="h-7 w-7 sm:h-8 sm:w-8" strokeWidth={2.1} />
        </a>

        {/* Official WhatsApp Floating Button */}
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat on WhatsApp"
          title="Chat with us on WhatsApp"
          className="group pointer-events-auto floating-whatsapp-btn relative flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white ring-2 ring-white/90 transition-transform duration-300 hover:scale-110 sm:h-16 sm:w-16"
        >
          <span className="pointer-events-none absolute right-full mr-3 hidden whitespace-nowrap rounded-full bg-[#191919]/90 px-3 py-1.5 text-[11px] font-medium tracking-wider text-[#FAF7F0] opacity-0 shadow-lg transition-opacity duration-200 sm:block sm:group-hover:opacity-100">
            WhatsApp
          </span>
          <svg
            viewBox="0 0 32 32"
            fill="currentColor"
            className="h-8 w-8 sm:h-9 sm:w-9"
            aria-hidden="true"
          >
            <path d="M19.11 17.205c-.372 0-1.088 1.39-1.518 1.39a.63.63 0 0 1-.315-.1c-.802-.402-1.504-.817-2.163-1.447-.545-.516-1.146-1.29-1.46-1.963a.426.426 0 0 1-.073-.215c0-.33.99-.945.99-1.49 0-.143-.73-2.09-.832-2.335-.143-.372-.214-.487-.6-.487-.187 0-.36-.043-.53-.043-.302 0-.53.115-.746.315-.688.645-1.032 1.318-1.06 2.264v.114c-.015.99.472 1.977 1.017 2.78 1.23 1.82 2.506 3.41 4.554 4.34.616.287 2.035.888 2.722.888.817 0 2.15-.515 2.478-1.318.13-.33.244-.73.244-1.088 0-.058 0-.144-.03-.215-.1-.172-2.434-1.39-2.678-1.39zm-2.908 7.593c-1.747 0-3.48-.53-4.942-1.49L7.793 24.41l1.132-3.337a8.955 8.955 0 0 1-1.72-5.272c0-4.955 4.04-8.995 8.997-8.995S25.2 10.845 25.2 15.8c0 4.958-4.04 8.998-8.998 8.998zm0-19.798c-5.96 0-10.8 4.842-10.8 10.8 0 1.964.53 3.898 1.546 5.574L5 27.176l5.974-1.92a10.807 10.807 0 0 0 16.03-9.455c0-5.958-4.842-10.8-10.802-10.8z" />
          </svg>
        </a>
      </div>
    </>
  );
}
