import React from "react";
import type { Metadata } from "next";
import { getGalleryItems, getSiteSettings } from "@/db/queries";
import { GallerySection } from "@/components/home/GallerySection";
import { BulkEnquiryBannerSection } from "@/components/home/HomeSections";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Inspiration Gallery",
  description: "Browse curated wedding décor setups, mandaps, aisles, and centerpieces by Maaras Props.",
};

export default async function GalleryPage() {
  const [items, settings] = await Promise.all([
    getGalleryItems(false),
    getSiteSettings(),
  ]);

  return (
    <>
      <GallerySection items={items} showAllHeading />
      <BulkEnquiryBannerSection settings={settings} />
    </>
  );
}
