"use client";

import React, { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import type { Product } from "@/lib/types";
import { ProductCard } from "./ProductCard";

const CATEGORY_TABS = [
  { id: "all", label: "All" },
  { id: "dogs", label: "Dogs" },
  { id: "cats", label: "Cats" },
  { id: "hamsters", label: "Hamsters" },
];

const TYPE_OPTIONS = [
  { id: "all", label: "All Types" },
  { id: "nutrition", label: "Nutrition" },
  { id: "beds-habitats", label: "Beds & Habitats" },
  { id: "toys", label: "Toys & Wheels" },
  { id: "accessories", label: "Accessories" },
  { id: "grooming", label: "Grooming" },
];

export function ShopClient({ initialProducts }: { initialProducts: Product[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get("category") ?? "all";

  const [category, setCategory] = useState(initialCategory);
  const [type, setType] = useState("all");
  const [sort, setSort] = useState("featured");
  const [query, setQuery] = useState("");
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const paramCat = searchParams.get("category") ?? "all";
    setCategory(paramCat);
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      const params = new URLSearchParams();
      if (category !== "all") params.set("category", category);
      if (type !== "all") params.set("type", type);
      if (sort !== "featured") params.set("sort", sort);
      if (query.trim()) params.set("q", query.trim());

      try {
        const res = await fetch(`/api/products?${params.toString()}`);
        const data = await res.json();
        if (active && Array.isArray(data.products)) {
          setProducts(data.products);
        }
      } catch {
        // Retain current items on network error
      } finally {
        if (active) setLoading(false);
      }
    }

    const timer = setTimeout(load, 120);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [category, type, sort, query]);

  function selectCategory(nextCat: string) {
    setCategory(nextCat);
    if (nextCat === "all") {
      router.replace("/shop", { scroll: false });
    } else {
      router.replace(`/shop?category=${nextCat}`, { scroll: false });
    }
  }

  function resetFilters() {
    setType("all");
    setSort("featured");
    setQuery("");
    selectCategory("all");
  }

  return (
    <div className="bg-white">
      <section className="mx-auto max-w-[1440px] px-6 pt-24 pb-16 sm:px-10 lg:px-16 lg:pt-32 lg:pb-20">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-medium tracking-wide text-neutral-500 uppercase">
              Provisions
            </p>
            <h1 className="mt-2 font-serif text-4xl font-medium tracking-[-0.03em] text-neutral-950 sm:text-5xl">
              {category === "dogs"
                ? "For Dogs"
                : category === "cats"
                ? "For Cats"
                : category === "hamsters"
                ? "For Hamsters"
                : "All Curated Goods"}
            </h1>
          </div>
          <p className="text-sm text-neutral-500">
            {products.length} {products.length === 1 ? "item" : "items"}
          </p>
        </div>

        {/* Category Pills + Search Bar */}
        <div className="mt-14 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2">
            {CATEGORY_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => selectCategory(tab.id)}
                className={`rounded-full px-5 py-2.5 text-sm font-medium transition ${
                  category === tab.id
                    ? "bg-neutral-950 text-white"
                    : "bg-neutral-100 text-neutral-700 hover:bg-neutral-200 hover:text-neutral-950"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-neutral-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search provisions..."
                className="w-full rounded-full border border-neutral-200 bg-neutral-50 py-2.5 pr-10 pl-11 text-sm text-neutral-950 placeholder-neutral-400 outline-none transition focus:border-neutral-950 focus:bg-white"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-1 text-neutral-400 hover:text-neutral-950"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <SlidersHorizontal className="hidden h-4 w-4 text-neutral-400 sm:block" />
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                aria-label="Filter by product type"
                className="rounded-full border border-neutral-200 bg-neutral-50 px-4 py-2.5 text-sm font-medium text-neutral-800 outline-none transition focus:border-neutral-950"
              >
                {TYPE_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>

              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                aria-label="Sort products"
                className="rounded-full border border-neutral-200 bg-neutral-50 px-4 py-2.5 text-sm font-medium text-neutral-800 outline-none transition focus:border-neutral-950"
              >
                <option value="featured">Featured</option>
                <option value="price-asc">Price: Low–High</option>
                <option value="price-desc">Price: High–Low</option>
                <option value="rating">Top Rated</option>
              </select>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-6 pt-8 pb-36 sm:px-10 lg:px-16 lg:pb-44">
        {loading ? (
          <div className="grid grid-cols-1 gap-x-10 gap-y-20 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-14 lg:gap-y-24">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="aspect-square animate-pulse rounded-[28px] bg-neutral-100"
              />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="rounded-[32px] bg-neutral-50 px-6 py-24 text-center">
            <h2 className="font-serif text-2xl font-medium text-neutral-950">
              No matching provisions found
            </h2>
            <p className="mt-2 text-sm text-neutral-500">
              Try adjusting your search or resetting the active filters.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-7 rounded-full bg-neutral-950 px-7 py-3 text-sm font-medium text-white transition hover:bg-neutral-800"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-x-10 gap-y-20 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-14 lg:gap-y-24">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
