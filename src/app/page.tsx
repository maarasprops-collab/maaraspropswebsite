import React from "react";
import type { Metadata } from "next";
import {
  getBanners,
  getCategories,
  getGalleryItems,
  getInstagramPosts,
  getProducts,
  getSiteSettings,
  getTestimonials,
} from "@/db/queries";
import { HeroSection } from "@/components/home/HeroSection";
import { GallerySection } from "@/components/home/GallerySection";
import {
  AboutSection,
  BestSellingSection,
  BrandHighlightsSection,
  BulkEnquiryBannerSection,
  ExploreByOccasionSection,
  InstagramShowcaseSection,
  NewArrivalsSection,
  PromotionalBannerSection,
  ShopByCategorySection,
  TestimonialsSection,
  WhyChooseSection,
} from "@/components/home/HomeSections";

export const dynamic = "force-dynamic";

const HOMEPAGE_TITLE = "Wedding Props Supplier in Madurai | MAARA’S PROPS";
const HOMEPAGE_DESCRIPTION =
  "Explore wedding props, metal arches, decorative pillars, chandeliers and wedding backdrops from MAARA’S PROPS in Madurai. Contact us for product enquiries and bulk orders.";

export const metadata: Metadata = {
  title: {
    absolute: HOMEPAGE_TITLE,
  },
  description: HOMEPAGE_DESCRIPTION,
  keywords:
    "wedding props supplier in Madurai, event decoration supplies in Madurai, wedding decoration materials in Madurai, metal wedding props, wedding stage decoration props, wedding backdrop suppliers, decorative pillars for wedding, wedding chandeliers, artificial flowers for wedding decoration, wedding props manufacturer, wedding props wholesale, event decor props",
  alternates: {
    canonical: "https://www.maarasprops.com/",
  },
  openGraph: {
    title: HOMEPAGE_TITLE,
    description: HOMEPAGE_DESCRIPTION,
    url: "https://www.maarasprops.com/",
    type: "website",
    siteName: "MAARA’S PROPS",
    images: [
      {
        url: "/images/placeholders/hero-1.webp",
        width: 1200,
        height: 675,
        alt: "MAARA’S PROPS Luxury Wedding Props in Madurai",
      },
    ],
  },
};

export default async function HomePage() {
  const [
    settings,
    categories,
    banners,
    bestsellersRes,
    newArrivalsRes,
    galleryItems,
    instagramPosts,
    testimonials,
  ] = await Promise.all([
    getSiteSettings(),
    getCategories(false),
    getBanners(false),
    getProducts({ bestseller: true, limit: 8 }),
    getProducts({ newArrival: true, sort: "newest", limit: 10 }),
    getGalleryItems(false),
    getInstagramPosts(false),
    getTestimonials(true),
  ]);

  const heroSlides = banners.filter((b) => b.type === "hero");
  const promoBanner = banners.find((b) => b.type === "promo");

  return (
    <>
      <HeroSection slides={heroSlides} />
      <BrandHighlightsSection settings={settings} />
      <ShopByCategorySection categories={categories} />
      <BestSellingSection products={bestsellersRes.products} />
      <PromotionalBannerSection banner={promoBanner} />
      <NewArrivalsSection products={newArrivalsRes.products} />
      <ExploreByOccasionSection settings={settings} />
      <AboutSection settings={settings} />
      <GallerySection items={galleryItems} />
      <WhyChooseSection settings={settings} />
      <TestimonialsSection testimonials={testimonials} />
      <InstagramShowcaseSection posts={instagramPosts} settings={settings} />
      <BulkEnquiryBannerSection settings={settings} />
    </>
  );
}
