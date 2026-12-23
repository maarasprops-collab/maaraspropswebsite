import React from "react";
import { redirect } from "next/navigation";
import { isAdminAuthenticated } from "@/lib/auth";
import {
  getBanners,
  getCategories,
  getEnquiries,
  getGalleryItems,
  getInstagramPosts,
  getProducts,
  getSiteSettings,
  getTestimonials,
} from "@/db/queries";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    redirect("/admin/login");
  }

  const [
    productsRes,
    categories,
    banners,
    galleryItems,
    instagramPosts,
    testimonials,
    enquiries,
    settings,
  ] = await Promise.all([
    getProducts({ includeInactive: true, limit: 200 }),
    getCategories(true),
    getBanners(true),
    getGalleryItems(true),
    getInstagramPosts(true),
    getTestimonials(false),
    getEnquiries(),
    getSiteSettings(),
  ]);

  return (
    <AdminDashboardClient
      initialData={{
        products: productsRes.products,
        categories,
        banners,
        galleryItems,
        instagramPosts,
        testimonials,
        enquiries,
        settings,
      }}
    />
  );
}
