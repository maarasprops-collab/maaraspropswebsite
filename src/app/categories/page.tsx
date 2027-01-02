import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { getCategories } from "@/db/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Product Categories",
  description: "Explore all Maaras Props wedding and event décor categories and subcategories.",
};

export default async function CategoriesPage() {
  const categories = await getCategories(false);

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#C5A059]">
          Collections Directory
        </p>
        <h1 className="mt-2 font-serif text-4xl font-medium text-[#191919] sm:text-5xl">
          Explore Our Décor Categories
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#5C5349]">
          Curated architectural props, floral creations, chandeliers, and ceremonial pieces organized for effortless event planning.
        </p>
      </div>

      <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
        {categories.map((cat) => (
          <div
            key={cat.id}
            className="flex flex-col overflow-hidden rounded-sm border border-[#C5A059]/25 bg-white luxury-card-shadow"
          >
            <Link
              href={`/products?category=${cat.slug}`}
              className="group relative aspect-[4/3] overflow-hidden bg-[#F3EDE0]"
            >
              <Image
                src={cat.image_url || "/images/placeholders/cat-metal-props.webp"}
                alt={cat.name}
                fill
                sizes="(max-width: 768px) 100vw, 33vw"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
            </Link>

            <div className="flex flex-1 flex-col p-6">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-serif text-2xl font-medium text-[#191919]">{cat.name}</h2>
                <span className="text-[11px] uppercase tracking-wider text-[#C5A059]">
                  {cat.product_count ?? 0} Items
                </span>
              </div>
              {cat.description && (
                <p className="mt-2 text-xs leading-relaxed text-[#5C5349]">{cat.description}</p>
              )}

              {cat.subcategories && cat.subcategories.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {cat.subcategories.map((sub) => (
                    <Link
                      key={sub.id}
                      href={`/products?category=${cat.slug}&subcategory=${sub.slug}`}
                      className="rounded-sm border border-[#C5A059]/30 bg-[#FAF7F0] px-2.5 py-1 text-[11px] text-[#191919] hover:border-[#C5A059]"
                    >
                      {sub.name}
                    </Link>
                  ))}
                </div>
              )}

              <Link
                href={`/products?category=${cat.slug}`}
                className="mt-auto inline-flex items-center gap-2 pt-5 text-xs font-medium uppercase tracking-[0.16em] text-[#294338] hover:text-[#C5A059]"
              >
                Explore Collection <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
