import React, { Suspense } from "react";
import type { Metadata } from "next";
import { getCategories, getProducts } from "@/db/queries";
import { ProductCatalogueClient } from "@/components/catalogue/ProductCatalogueClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "All Products",
  description:
    "Browse the complete Maaras Props luxury wedding and event décor catalogue: metal props, fiber pillars, chandeliers, artificial flowers, centerpieces, and brass urlis.",
};

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const sp = await searchParams;
  const [categories, initialRes] = await Promise.all([
    getCategories(false),
    getProducts({
      category: sp.category,
      subcategory: sp.subcategory,
      occasion: sp.occasion,
      search: sp.search,
      sort: (sp.sort as "featured" | "newest" | "name-asc" | "name-desc") || "featured",
      limit: 12,
    }),
  ]);

  return (
    <Suspense fallback={<div className="py-20 text-center text-sm">Loading catalogue...</div>}>
      <ProductCatalogueClient
        initialCategories={categories}
        initialProducts={initialRes.products}
        initialTotal={initialRes.total}
      />
    </Suspense>
  );
}
