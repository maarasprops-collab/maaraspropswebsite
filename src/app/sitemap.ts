import type { MetadataRoute } from "next";
import { getCategories, getProducts } from "@/db/queries";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const [{ products }, categories] = await Promise.all([
    getProducts({ limit: 500 }),
    getCategories(false),
  ]);

  const staticRoutes = [
    "",
    "/about",
    "/products",
    "/categories",
    "/new-arrivals",
    "/best-sellers",
    "/gallery",
    "/contact",
    "/privacy-policy",
    "/terms-and-conditions",
    "/shipping-and-returns",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: route === "" ? 1.0 : 0.8,
  }));

  const categoryRoutes = categories.map((cat) => ({
    url: `${baseUrl}/products?category=${cat.slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  const productRoutes = products.map((product) => ({
    url: `${baseUrl}/products/${product.slug}`,
    lastModified: new Date(product.updated_at || Date.now()),
    changeFrequency: "weekly" as const,
    priority: 0.85,
  }));

  return [...staticRoutes, ...categoryRoutes, ...productRoutes];
}
