"use client";

import React, { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Filter, Search, SlidersHorizontal, X } from "lucide-react";
import type { Category, Product } from "@/types";
import { ProductCard } from "@/components/ProductCard";

interface ProductCatalogueClientProps {
  initialCategories: Category[];
  initialProducts: Product[];
  initialTotal: number;
  pageTitle?: string;
  pageSubtitle?: string;
  fixedFilter?: { bestseller?: boolean; newArrival?: boolean };
}

export function ProductCatalogueClient({
  initialCategories,
  initialProducts,
  initialTotal,
  pageTitle = "Curated Wedding Décor Catalogue",
  pageSubtitle = "Explore our architectural metal props, sculpted pillars, chandeliers, florals, and ceremonial accents.",
  fixedFilter,
}: ProductCatalogueClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [category, setCategory] = useState(searchParams.get("category") || "");
  const [subcategory, setSubcategory] = useState(searchParams.get("subcategory") || "");
  const [occasion, setOccasion] = useState(searchParams.get("occasion") || "");
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [sort, setSort] = useState(searchParams.get("sort") || "featured");

  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [total, setTotal] = useState(initialTotal);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const LIMIT = 12;

  useEffect(() => {
    setCategory(searchParams.get("category") || "");
    setSubcategory(searchParams.get("subcategory") || "");
    setOccasion(searchParams.get("occasion") || "");
    setSearch(searchParams.get("search") || "");
    setSort(searchParams.get("sort") || "featured");
  }, [searchParams]);

  const fetchCatalogue = async (targetPage: number, append: boolean) => {
    setLoading(true);
    try {
      const sp = new URLSearchParams();
      if (category) sp.set("category", category);
      if (subcategory) sp.set("subcategory", subcategory);
      if (occasion) sp.set("occasion", occasion);
      if (search.trim()) sp.set("search", search.trim());
      if (sort) sp.set("sort", sort);
      if (fixedFilter?.bestseller) sp.set("bestseller", "true");
      if (fixedFilter?.newArrival) sp.set("newArrival", "true");
      sp.set("page", String(targetPage));
      sp.set("limit", String(LIMIT));

      const res = await fetch(`/api/products?${sp.toString()}`);
      if (res.ok) {
        const data = (await res.json()) as { products: Product[]; total: number };
        setProducts((prev) => (append ? [...prev, ...data.products] : data.products));
        setTotal(data.total);
        setPage(targetPage);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchCatalogue(1, false);
    }, 180);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category, subcategory, occasion, search, sort]);

  const selectedCatObj = initialCategories.find((c) => c.slug === category);

  const clearAllFilters = () => {
    setCategory("");
    setSubcategory("");
    setOccasion("");
    setSearch("");
    setSort("featured");
    router.replace("?", { scroll: false });
  };

  const occasions = [
    "Weddings",
    "Engagements",
    "Receptions",
    "Traditional Ceremonies",
    "Luxury Events",
  ];

  const FilterPanel = (
    <div className="space-y-7">
      {/* Categories */}
      <div>
        <h3 className="font-serif text-lg font-semibold text-[#191919]">Categories</h3>
        <div className="mt-3 space-y-1.5">
          <button
            type="button"
            onClick={() => {
              setCategory("");
              setSubcategory("");
            }}
            className={`block w-full rounded-sm px-3 py-2 text-left text-xs transition-colors ${
              category === ""
                ? "bg-[#191919] font-medium text-[#FAF7F0]"
                : "text-[#4E4842] hover:bg-[#E6D1BD]/45"
            }`}
          >
            All Categories
          </button>
          {initialCategories.map((cat) => (
            <div key={cat.id}>
              <button
                type="button"
                onClick={() => {
                  setCategory(cat.slug);
                  setSubcategory("");
                }}
                className={`flex w-full items-center justify-between rounded-sm px-3 py-2 text-left text-xs transition-colors ${
                  category === cat.slug
                    ? "bg-[#191919] font-medium text-[#FAF7F0]"
                    : "text-[#4E4842] hover:bg-[#E6D1BD]/45"
                }`}
              >
                <span>{cat.name}</span>
                {typeof cat.product_count === "number" && (
                  <span className="text-[10px] opacity-70">{cat.product_count}</span>
                )}
              </button>

              {category === cat.slug && cat.subcategories && cat.subcategories.length > 0 && (
                <div className="mt-1 space-y-1 pl-4">
                  {cat.subcategories.map((sub) => (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() =>
                        setSubcategory(subcategory === sub.slug ? "" : sub.slug)
                      }
                      className={`block w-full rounded-sm px-2.5 py-1.5 text-left text-[11px] ${
                        subcategory === sub.slug
                          ? "bg-[#C5A059]/25 font-medium text-[#191919]"
                          : "text-[#6B6257] hover:text-[#191919]"
                      }`}
                    >
                      {sub.name}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Occasions */}
      <div className="border-t border-[#C5A059]/20 pt-6">
        <h3 className="font-serif text-lg font-semibold text-[#191919]">Occasion</h3>
        <div className="mt-3 flex flex-wrap gap-2">
          {occasions.map((occ) => (
            <button
              key={occ}
              type="button"
              onClick={() => setOccasion(occasion === occ ? "" : occ)}
              className={`rounded-sm border px-3 py-1.5 text-[11px] transition-colors ${
                occasion === occ
                  ? "border-[#294338] bg-[#294338] text-[#FAF7F0]"
                  : "border-[#C5A059]/35 bg-white text-[#191919] hover:border-[#C5A059]"
              }`}
            >
              {occ}
            </button>
          ))}
        </div>
      </div>

      {(category || subcategory || occasion || search) && (
        <button
          type="button"
          onClick={clearAllFilters}
          className="w-full rounded-sm border border-[#191919]/25 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-[#191919] hover:bg-[#191919] hover:text-[#FAF7F0]"
        >
          Clear All Filters
        </button>
      )}
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      {/* Header */}
      <div className="border-b border-[#C5A059]/25 pb-8 text-center md:text-left">
        <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#C5A059]">
          Maaras Props Collection
        </p>
        <h1 className="mt-2 font-serif text-4xl font-medium text-[#191919] sm:text-5xl">
          {selectedCatObj ? selectedCatObj.name : pageTitle}
        </h1>
        <p className="mt-3 max-w-2xl text-sm text-[#5C5349]">
          {selectedCatObj?.description || pageSubtitle}
        </p>
      </div>

      {/* Search & Sort Toolbar */}
      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="inline-flex items-center gap-2 rounded-sm border border-[#C5A059]/45 bg-white px-4 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-[#191919] lg:hidden"
          >
            <Filter className="h-3.5 w-3.5 text-[#C5A059]" />
            Filters
          </button>

          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#C5A059]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by product name or code..."
              className="w-full rounded-sm border border-[#C5A059]/35 bg-white py-2.5 pl-10 pr-4 text-xs text-[#191919] outline-none focus:border-[#C5A059]"
            />
          </div>
        </div>

        <div className="flex items-center justify-between gap-4">
          <span className="text-xs text-[#6B6257]">
            Showing <strong className="text-[#191919]">{products.length}</strong> of{" "}
            <strong className="text-[#191919]">{total}</strong> pieces
          </span>

          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-3.5 w-3.5 text-[#C5A059]" />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              aria-label="Sort products"
              className="rounded-sm border border-[#C5A059]/35 bg-white px-3 py-2 text-xs text-[#191919] outline-none focus:border-[#C5A059]"
            >
              <option value="featured">Featured</option>
              <option value="newest">Newest First</option>
              <option value="name-asc">Name: A to Z</option>
              <option value="name-desc">Name: Z to A</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <aside className="hidden lg:col-span-3 lg:block">{FilterPanel}</aside>

        <div className="lg:col-span-9">
          {loading && products.length === 0 ? (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="aspect-[4/5] animate-pulse rounded-sm border border-[#C5A059]/15 bg-[#E6D1BD]/35"
                />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="rounded-sm border border-[#C5A059]/30 bg-white p-12 text-center">
              <h3 className="font-serif text-2xl text-[#191919]">
                No matching décor pieces found
              </h3>
              <p className="mt-2 text-xs text-[#6B6257]">
                Try clearing one of your filters or search with another keyword.
              </p>
              <button
                type="button"
                onClick={clearAllFilters}
                className="mt-5 rounded-sm bg-[#191919] px-6 py-2.5 text-xs font-medium uppercase tracking-[0.16em] text-[#FAF7F0]"
              >
                Reset Catalogue Filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3.5 sm:gap-5 md:grid-cols-3">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {products.length < total && (
                <div className="mt-10 text-center">
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => fetchCatalogue(page + 1, true)}
                    className="rounded-sm border border-[#191919] bg-white px-8 py-3 text-xs font-medium uppercase tracking-[0.18em] text-[#191919] transition-colors hover:bg-[#191919] hover:text-[#FAF7F0] disabled:opacity-60"
                  >
                    {loading ? "Loading..." : "Load More Pieces"}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <aside className="relative z-10 h-full w-80 max-w-[85vw] overflow-y-auto bg-[#FAF7F0] p-6 shadow-2xl">
            <div className="mb-6 flex items-center justify-between border-b border-[#C5A059]/25 pb-4">
              <span className="font-serif text-2xl text-[#191919]">Filter Collection</span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {FilterPanel}
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              className="mt-6 w-full rounded-sm bg-[#294338] py-3 text-xs font-medium uppercase tracking-[0.16em] text-[#FAF7F0]"
            >
              Apply Filters ({total})
            </button>
          </aside>
        </div>
      )}
    </div>
  );
}
