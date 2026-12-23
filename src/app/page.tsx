import React from "react";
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
