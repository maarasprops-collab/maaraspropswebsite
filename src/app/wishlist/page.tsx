"use client";

import React from "react";
import Link from "next/link";
import { Heart, ArrowRight } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { ProductCard } from "@/components/ProductCard";

export default function WishlistPage() {
  const { wishlistProducts } = useStore();

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
      <div className="border-b border-[#C5A059]/25 pb-8">
        <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#C5A059]">
          Saved Selection
        </p>
        <h1 className="mt-2 font-serif text-4xl font-medium text-[#191919] sm:text-5xl">
          Your Wishlist
        </h1>
        <p className="mt-2 text-sm text-[#5C5349]">
          {wishlistProducts.length} {wishlistProducts.length === 1 ? "piece" : "pieces"} saved for your celebration moodboard.
        </p>
      </div>

      {wishlistProducts.length === 0 ? (
        <div className="mt-12 rounded-sm border border-[#C5A059]/25 bg-white p-14 text-center">
          <Heart className="mx-auto h-10 w-10 text-[#C5A059]/60" />
          <h2 className="mt-4 font-serif text-2xl text-[#191919]">Your wishlist is empty</h2>
          <p className="mt-2 text-xs text-[#6B6257]">
            Tap the heart icon on any wedding prop to curate your personal shortlist.
          </p>
          <Link
            href="/products"
            className="mt-6 inline-flex items-center gap-2 rounded-sm bg-[#191919] px-7 py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-[#FAF7F0] hover:bg-[#294338]"
          >
            Browse Collections <ArrowRight className="h-4 w-4 text-[#C5A059]" />
          </Link>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
          {wishlistProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
