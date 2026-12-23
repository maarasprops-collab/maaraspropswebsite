import React, { Suspense } from "react";
import type { Metadata } from "next";
import { getCategories, getProducts } from "@/db/queries";
import { ProductCatalogueClient } from "@/components/catalogue/ProductCatalogueClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Best Sellers",
  description: "Explore Maaras Props' most loved wedding props and signature stage décor pieces.",
};

export default async function BestSellersPage() {
  const [categories, initialRes] = await Promise.all([
    getCategories(false),
    getProducts({ bestseller: true, limit: 12 }),
  ]);

  return (
    <Suspense fallback={<div className="py-20 text-center text-sm">Loading best sellers...</div>}>
      <ProductCatalogueClient
        initialCategories={categories}
        initialProducts={initialRes.products}
        initialTotal={initialRes.total}
        pageTitle="Most Loved Collections"
        pageSubtitle="Signature wedding arches, fluted pillars, crystal chandeliers, and ceremonial urlis favored by event stylists."
        fixedFilter={{ bestseller: true }}
      />
    </Suspense>
  );
}
