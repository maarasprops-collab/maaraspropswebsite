"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Award,
  Boxes,
  ChevronLeft,
  ChevronRight,
  Film,
  Gem,
  Instagram,
  Layers,
  LayoutGrid,
  MessageCircle,
  Package,
  Quote,
  Sparkles,
  Star,
  Users,
} from "lucide-react";
import type {
  Banner,
  Category,
  InstagramPost,
  Product,
  SiteSettings,
  Testimonial,
} from "@/types";
import { ProductCard } from "@/components/ProductCard";
import { buildWhatsappUrl } from "@/lib/whatsapp";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Gem,
  Sparkles,
  Layers,
  Package,
  MessageCircle,
  Award,
  LayoutGrid,
  Users,
  Boxes,
};

export function BrandHighlightsSection({ settings }: { settings: SiteSettings }) {
  return (
    <section className="border-y border-[#C5A059]/25 bg-[#F3EDE0]/70 py-8 sm:py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-5">
          {settings.highlights.map((item, idx) => {
            const Icon = ICON_MAP[item.icon] || Sparkles;
            return (
              <div
                key={item.title + idx}
                className="flex flex-col items-center text-center sm:items-start sm:text-left"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#C5A059]/45 bg-[#FAF7F0] text-[#C5A059]">
                  <Icon className="h-4 w-4" />
                </div>
                <p className="mt-3 font-serif text-lg font-semibold text-[#191919]">
                  {item.title}
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-[#5C5349]">
                  {item.subtitle}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

const CATEGORY_SEO_HEADINGS: Record<string, string> = {
  "metal-props": "Metal Wedding Props",
  "fiber-props": "Decorative Pillars for Wedding",
  "artificial-flowers": "Artificial Flowers for Wedding Decoration Madurai",
  "chandeliers-lighting": "Wedding Chandeliers",
  "wedding-backdrops": "Wedding Backdrop Suppliers",
};

export function ShopByCategorySection({ categories }: { categories: Category[] }) {
  return (
    <section className="py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-4 text-center md:flex-row md:text-left">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#C5A059]">
              Curated Departments
            </p>
            <h2 className="mt-2 font-serif text-3xl font-medium text-[#191919] sm:text-4xl lg:text-5xl">
              Event Decoration Supplies in Madurai
            </h2>
          </div>
          <Link
            href="/categories"
            className="inline-flex items-center gap-2 border-b border-[#C5A059] pb-1 text-xs font-medium uppercase tracking-[0.18em] text-[#191919] transition-colors hover:text-[#A5823E]"
          >
            View All Categories <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((cat, idx) => (
            <motion.div
              key={cat.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.45, delay: Math.min(idx * 0.05, 0.25) }}
            >
              <Link
                href={`/products?category=${cat.slug}`}
                className="group relative block aspect-[4/5] overflow-hidden rounded-sm border border-[#C5A059]/25 bg-[#191919] luxury-card-shadow"
              >
                <Image
                  src={cat.image_url || "/images/placeholders/cat-metal-props.webp"}
                  alt={cat.name}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-108"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#191919]/88 via-[#191919]/28 to-transparent" />

                <div className="absolute inset-x-0 bottom-0 p-5 text-[#FAF7F0]">
                  <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#C5A059]">
                    {cat.product_count ? `${cat.product_count} Pieces` : "Collection"}
                  </p>
                  <h2 className="mt-1 font-serif text-2xl font-medium leading-snug">
                    {CATEGORY_SEO_HEADINGS[cat.slug] ?? cat.name}
                  </h2>
                  <span className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.16em] text-[#E6D1BD] transition-transform duration-300 group-hover:translate-x-1 group-hover:text-[#C5A059]">
                    Explore Collection <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function BestSellingSection({ products }: { products: Product[] }) {
  if (products.length === 0) return null;

  return (
    <section className="border-y border-[#C5A059]/20 bg-[#F3EDE0]/55 py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-4 text-center md:flex-row md:text-left">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#294338]">
              Signature Selection
            </p>
            <h2 className="mt-2 font-serif text-3xl font-medium text-[#191919] sm:text-4xl lg:text-5xl">
              Wedding Stage Decoration Props
            </h2>
          </div>
          <Link
            href="/best-sellers"
            className="inline-flex items-center gap-2 border-b border-[#C5A059] pb-1 text-xs font-medium uppercase tracking-[0.18em] text-[#191919] transition-colors hover:text-[#A5823E]"
          >
            View All Best Sellers <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* 4 per row desktop, 2 per row mobile */}
        <div className="mt-10 grid grid-cols-2 gap-3.5 sm:gap-5 lg:grid-cols-4">
          {products.slice(0, 8).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}

export function PromotionalBannerSection({ banner }: { banner?: Banner }) {
  const title = banner?.title || "Transform Spaces Into Timeless Celebrations";
  const subtitle =
    banner?.subtitle ||
    "Discover thoughtfully selected décor pieces that bring elegance, beauty, and character to every occasion.";
  const imageUrl = banner?.image_url || "/images/placeholders/promo-editorial.webp";
  const ctaText = banner?.cta_text || "Discover Our Collection";
  const ctaLink = banner?.cta_link || "/products";

  return (
    <section className="py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 overflow-hidden rounded-sm border border-[#C5A059]/30 bg-[#191919] text-[#FAF7F0] lg:grid-cols-12 luxury-card-shadow">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="relative min-h-[360px] lg:col-span-6 lg:min-h-[520px]"
          >
            <Image
              src={imageUrl}
              alt={title}
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="flex flex-col justify-center p-8 sm:p-12 lg:col-span-6 lg:p-16"
          >
            <span className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#C5A059]">
              Editorial Feature
            </span>
            <h2 className="mt-4 font-serif text-3xl font-medium leading-tight sm:text-4xl lg:text-5xl">
              Wedding Decoration Materials in Madurai
            </h2>
            <p className="mt-5 max-w-lg text-sm leading-relaxed text-[#E6D1BD]/90 sm:text-base">
              {subtitle}
            </p>
            <div className="mt-8">
              <Link
                href={ctaLink}
                className="inline-flex items-center gap-2 rounded-sm bg-[#C5A059] px-7 py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-[#191919] transition-colors hover:bg-[#DFC690]"
              >
                {ctaText} <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

export function NewArrivalsSection({ products }: { products: Product[] }) {
  const railRef = useRef<HTMLDivElement>(null);

  if (products.length === 0) return null;

  const scrollRail = (dir: -1 | 1) => {
    if (!railRef.current) return;
    railRef.current.scrollBy({
      left: dir * 340,
      behavior: "smooth",
    });
  };

  return (
    <section className="border-y border-[#C5A059]/20 bg-white py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-4 text-center md:flex-row md:text-left">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#C5A059]">
              Freshly Curated
            </p>
            <h2 className="mt-2 font-serif text-3xl font-medium text-[#191919] sm:text-4xl lg:text-5xl">
              New Arrivals
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => scrollRail(-1)}
              aria-label="Scroll new arrivals left"
              className="hidden h-10 w-10 items-center justify-center rounded-full border border-[#C5A059]/40 text-[#191919] transition-colors hover:bg-[#191919] hover:text-[#FAF7F0] sm:flex"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollRail(1)}
              aria-label="Scroll new arrivals right"
              className="hidden h-10 w-10 items-center justify-center rounded-full border border-[#C5A059]/40 text-[#191919] transition-colors hover:bg-[#191919] hover:text-[#FAF7F0] sm:flex"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <Link
              href="/new-arrivals"
              className="inline-flex items-center gap-2 rounded-sm border border-[#191919] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.16em] text-[#191919] transition-colors hover:bg-[#191919] hover:text-[#FAF7F0]"
            >
              View All Products <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        <div
          ref={railRef}
          className="mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 sm:gap-5"
        >
          {products.map((product) => (
            <div
              key={product.id}
              className="w-[72vw] shrink-0 snap-start sm:w-[46%] lg:w-[23.8%]"
            >
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ExploreByOccasionSection({ settings }: { settings: SiteSettings }) {
  return (
    <section className="py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#C5A059]">
            Curated by Celebration
          </p>
          <h2 className="mt-2 font-serif text-3xl font-medium text-[#191919] sm:text-4xl lg:text-5xl">
            Explore by Occasion
          </h2>
          <p className="mt-3 text-sm text-[#5C5349]">
            Thoughtful architectural props and atmospheric accents tailored to every milestone.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {settings.occasions.map((occ) => (
            <Link
              key={occ.title}
              href={`/products?occasion=${encodeURIComponent(occ.slug)}`}
              className="group relative aspect-[3/4] overflow-hidden rounded-sm border border-[#C5A059]/25 bg-[#191919]"
            >
              <Image
                src={occ.imageUrl}
                alt={occ.title}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 20vw"
                className="object-cover transition-transform duration-700 group-hover:scale-108"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#191919]/90 via-[#191919]/30 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4 text-[#FAF7F0]">
                <h3 className="font-serif text-xl font-medium">{occ.title}</h3>
                <p className="mt-1 text-[11px] leading-relaxed text-[#E6D1BD]/85">
                  {occ.description}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export function AboutSection({ settings }: { settings: SiteSettings }) {
  return (
    <section className="border-y border-[#C5A059]/20 bg-[#F3EDE0]/70 py-16 sm:py-24">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-14 lg:px-8">
        <div className="relative aspect-[4/3] overflow-hidden rounded-sm border border-[#C5A059]/35 lg:col-span-6 luxury-card-shadow">
          <Image
            src={settings.aboutImageUrl || "/images/placeholders/about-showroom.webp"}
            alt={`${settings.brandName} Studio`}
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
          />
        </div>

        <div className="lg:col-span-6">
          <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#294338]">
            About {settings.brandName}
          </p>
          <h2 className="mt-2 font-serif text-3xl font-medium leading-tight text-[#191919] sm:text-4xl lg:text-5xl">
            {settings.aboutHeading}
          </h2>

          <div className="mt-5 space-y-4 text-sm leading-relaxed text-[#4E4842]">
            <p>{settings.aboutStory}</p>
            <p>{settings.aboutPhilosophy}</p>
            <p>{settings.aboutCommitment}</p>
          </div>

          <div className="mt-8">
            <Link
              href="/about"
              className="inline-flex items-center gap-2 rounded-sm bg-[#191919] px-7 py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-[#FAF7F0] transition-colors hover:bg-[#294338]"
            >
              Know More About Us <ArrowRight className="h-4 w-4 text-[#C5A059]" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export function WhyChooseSection({ settings }: { settings: SiteSettings }) {
  return (
    <section className="border-y border-[#C5A059]/20 bg-[#294338] py-16 text-[#FAF7F0] sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#C5A059]">
            Our Distinction
          </p>
          <h2 className="mt-2 font-serif text-3xl font-medium sm:text-4xl lg:text-5xl">
            Why Choose {settings.brandName}?
          </h2>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {settings.whyChoose.map((item, idx) => {
            const Icon = ICON_MAP[item.icon] || Award;
            return (
              <div
                key={item.title + idx}
                className="rounded-sm border border-[#C5A059]/30 bg-[#1D3128]/70 p-6 transition-colors hover:border-[#C5A059]"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[#C5A059]/50 text-[#C5A059]">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-5 font-serif text-2xl font-medium">{item.title}</h3>
                <p className="mt-2.5 text-xs leading-relaxed text-[#E6D1BD]/85">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function TestimonialsSection({ testimonials }: { testimonials: Testimonial[] }) {
  const [active, setActive] = useState(0);

  // Strictly hidden until verified genuine testimonials exist
  if (!testimonials || testimonials.length === 0) {
    return null;
  }

  const current = testimonials[active % testimonials.length];

  return (
    <section className="py-16 sm:py-24">
      <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
        <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#C5A059]">
          Verified Client Experiences
        </p>
        <h2 className="mt-2 font-serif text-3xl font-medium text-[#191919] sm:text-4xl">
          Words from Event Stylists &amp; Hosts
        </h2>

        <div className="mt-10 rounded-sm border border-[#C5A059]/30 bg-white p-8 sm:p-12 luxury-card-shadow">
          <Quote className="mx-auto h-8 w-8 text-[#C5A059]/65" />
          <div className="mt-4 flex justify-center gap-1 text-[#C5A059]">
            {Array.from({ length: current.rating }).map((_, idx) => (
              <Star key={idx} className="h-4 w-4" fill="currentColor" />
            ))}
          </div>
          <p className="mt-6 font-serif text-2xl italic leading-relaxed text-[#191919]">
            &ldquo;{current.review_text}&rdquo;
          </p>
          <p className="mt-6 text-xs font-semibold uppercase tracking-[0.18em] text-[#294338]">
            {current.customer_name}
          </p>
          {current.event_type && (
            <p className="mt-1 text-xs text-[#7A6B55]">{current.event_type}</p>
          )}

          {testimonials.length > 1 && (
            <div className="mt-7 flex justify-center gap-2">
              {testimonials.map((t, i) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActive(i)}
                  aria-label={`View review ${i + 1}`}
                  className={`h-2 rounded-full transition-all ${
                    i === active ? "w-7 bg-[#C5A059]" : "w-2 bg-[#E6D1BD]"
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export function InstagramShowcaseSection({
  posts,
  settings,
}: {
  posts: InstagramPost[];
  settings: SiteSettings;
}) {
  if (posts.length === 0) return null;

  return (
    <section className="py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-4 text-center md:flex-row md:text-left">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#C5A059]">
              {settings.instagramHandle}
            </p>
            <h2 className="mt-2 font-serif text-3xl font-medium text-[#191919] sm:text-4xl lg:text-5xl">
              Get Inspired. Follow Our Journey.
            </h2>
          </div>

          <a
            href={settings.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-sm border border-[#191919] px-6 py-3 text-xs font-medium uppercase tracking-[0.16em] text-[#191919] transition-colors hover:bg-[#191919] hover:text-[#FAF7F0]"
          >
            <Instagram className="h-4 w-4 text-[#C5A059]" />
            Follow Us on Instagram
          </a>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-3.5 sm:grid-cols-4">
          {posts.slice(0, 8).map((post) => (
            <a
              key={post.id}
              href={post.post_url}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative aspect-square overflow-hidden rounded-sm border border-[#C5A059]/25 bg-[#191919]"
            >
              <Image
                src={post.media_url}
                alt={post.caption || "Maaras Props Instagram showcase"}
                fill
                sizes="(max-width: 640px) 50vw, 25vw"
                className="object-cover transition-transform duration-700 group-hover:scale-106"
              />
              <div className="absolute inset-0 flex flex-col justify-between bg-[#191919]/65 p-4 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                <div className="flex justify-end">
                  {post.media_type === "reel" ? (
                    <Film className="h-4 w-4 text-[#C5A059]" />
                  ) : (
                    <Instagram className="h-4 w-4 text-[#C5A059]" />
                  )}
                </div>
                <p className="line-clamp-3 text-xs leading-relaxed text-[#FAF7F0]">
                  {post.caption || `View on ${settings.instagramHandle}`}
                </p>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

export function BulkEnquiryBannerSection({ settings }: { settings: SiteSettings }) {
  const whatsappUrl = buildWhatsappUrl(
    settings.whatsappNumber,
    "Hello Maaras Props, I would like to discuss bulk order / event planner pricing and request your latest catalogue."
  );

  return (
    <section className="border-t border-[#C5A059]/30 bg-[#E6D1BD]/45 py-16 sm:py-24">
      <div className="mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
        <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-[#294338]">
          For Wedding Decorators, Planners &amp; Retailers
        </p>
        <h2 className="mt-3 font-serif text-3xl font-medium text-[#191919] sm:text-5xl">
          Planning Something Extraordinary?
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-[#4E4842] sm:text-base">
          Connect with us to explore our collections, discuss your requirements, and request product pricing.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-sm bg-[#294338] px-7 py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-[#FAF7F0] transition-colors hover:bg-[#1D3128]"
          >
            <MessageCircle className="h-4 w-4 text-[#C5A059]" />
            Chat on WhatsApp
          </a>
          <Link
            href="/contact?type=catalogue"
            className="inline-flex items-center gap-2 rounded-sm bg-[#191919] px-7 py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-[#FAF7F0] transition-colors hover:bg-[#2B2825]"
          >
            Request a Catalogue
          </Link>
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 rounded-sm border border-[#191919]/35 bg-white px-7 py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-[#191919] transition-colors hover:border-[#C5A059]"
          >
            Contact Us
          </Link>
        </div>
      </div>
    </section>
  );
}
