import React, { Suspense } from "react";
import type { Metadata } from "next";
import { getCategories, getProducts } from "@/db/queries";
import { ProductCatalogueClient } from "@/components/catalogue/ProductCatalogueClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "New Arrivals",
  description: "Discover the latest luxury wedding props and décor pieces added to Maaras Props.",
};

export default async function NewArrivalsPage() {
  const [categories, initialRes] = await Promise.all([
    getCategories(false),
    getProducts({ newArrival: true, sort: "newest", limit: 12 }),
  ]);

  return (
    <Suspense fallback={<div className="py-20 text-center text-sm">Loading new arrivals...</div>}>
      <ProductCatalogueClient
        initialCategories={categories}
        initialProducts={initialRes.products}
        initialTotal={initialRes.total}
        pageTitle="New Arrivals"
        pageSubtitle="Our newest architectural wedding props, botanical installations, and luminaires—updated directly from our studio inventory."
        fixedFilter={{ newArrival: true }}
      />
    </Suspense>
  );
}
