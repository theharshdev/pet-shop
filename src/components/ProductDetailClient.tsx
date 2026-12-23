"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Check,
  ChevronRight,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
} from "lucide-react";
import { formatINR } from "@/lib/format";
import type { Product } from "@/lib/types";
import { useCart } from "./CartContext";
import { ProductCard } from "./ProductCard";

export function ProductDetailClient({
  product,
  related,
}: {
  product: Product;
  related: Product[];
}) {
  const { addItem } = useCart();
  const [selectedVariant, setSelectedVariant] = useState(product.variants[0]);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<"materials" | "care" | "dimensions">(
    "materials"
  );

  return (
    <div className="mx-auto max-w-[1440px] px-6 py-16 sm:px-10 lg:px-16 lg:py-28">
      <nav className="flex flex-wrap items-center gap-2 text-xs text-neutral-500">
        <Link href="/" className="hover:text-neutral-950">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href="/shop" className="hover:text-neutral-950">
          Shop
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link
          href={`/shop?category=${product.category}`}
          className="capitalize hover:text-neutral-950"
        >
          {product.category}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-medium text-neutral-950">{product.name}</span>
      </nav>

      <div className="mt-14 grid grid-cols-1 gap-16 lg:grid-cols-12 lg:gap-24">
        <div className="lg:col-span-6">
          <div className="relative overflow-hidden rounded-[32px] bg-neutral-100">
            <img
              src={product.image}
              alt={product.name}
              className="aspect-square w-full object-cover"
            />
            {product.badge && (
              <span className="absolute top-5 left-5 rounded-full bg-white/95 px-4 py-1.5 text-xs font-medium text-neutral-950 backdrop-blur-xs">
                {product.badge}
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-col lg:col-span-6 lg:py-4">
          <div className="flex items-center gap-3 text-xs text-neutral-500">
            <span className="capitalize">{product.category}</span>
            <span>·</span>
            <span className="inline-flex items-center gap-1 text-neutral-800">
              <Star className="h-3.5 w-3.5 fill-neutral-950 text-neutral-950" />
              {product.rating.toFixed(1)} ({product.reviewCount} reviews)
            </span>
          </div>

          <h1 className="mt-4 font-serif text-3xl font-medium tracking-[-0.03em] text-neutral-950 sm:text-4xl lg:text-5xl">
            {product.name}
          </h1>

          <p className="mt-3 text-base text-neutral-500">{product.subtitle}</p>

          <div className="mt-6 flex items-baseline gap-3">
            <span className="text-2xl font-semibold text-neutral-950">
              {formatINR(product.price)}
            </span>
            {product.compareAtPrice && (
              <span className="text-base text-neutral-400 line-through">
                {formatINR(product.compareAtPrice)}
              </span>
            )}
            <span className="rounded-full bg-neutral-100 px-3 py-1 text-xs font-medium text-neutral-700">
              In Stock
            </span>
          </div>

          <p className="mt-7 text-sm leading-relaxed text-neutral-600 sm:text-base">
            {product.description}
          </p>

          <div className="mt-8">
            <p className="text-xs font-semibold text-neutral-950">Option</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {product.variants.map((variant) => (
                <button
                  key={variant}
                  type="button"
                  onClick={() => setSelectedVariant(variant)}
                  className={`rounded-full px-5 py-2.5 text-xs font-medium transition ${
                    selectedVariant === variant
                      ? "bg-neutral-950 text-white"
                      : "bg-neutral-100 text-neutral-800 hover:bg-neutral-200"
                  }`}
                >
                  {variant}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="inline-flex h-12 items-center justify-between rounded-full border border-neutral-300 bg-white px-2 sm:w-36">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="flex h-8 w-8 items-center justify-center rounded-full text-neutral-700 transition hover:bg-neutral-100"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="text-sm font-semibold text-neutral-950">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                aria-label="Increase quantity"
                className="flex h-8 w-8 items-center justify-center rounded-full text-neutral-700 transition hover:bg-neutral-100"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => addItem(product, selectedVariant, quantity)}
              className="flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-neutral-950 px-8 text-sm font-medium text-white transition hover:bg-neutral-800"
            >
              <ShoppingBag className="h-4 w-4" />
              Add to Bag — {formatINR(product.price * quantity)}
            </button>
          </div>

          <ul className="mt-9 space-y-3 border-t border-neutral-200 pt-7">
            {product.highlights.map((highlight) => (
              <li
                key={highlight}
                className="flex items-start gap-3 text-sm text-neutral-700"
              >
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-neutral-950" />
                <span>{highlight}</span>
              </li>
            ))}
          </ul>

          <div className="mt-9 rounded-3xl bg-neutral-50 p-6">
            <div className="flex gap-6 border-b border-neutral-200 pb-3">
              {[
                { id: "materials" as const, label: "Materials" },
                { id: "care" as const, label: "Care" },
                { id: "dimensions" as const, label: "Sizing" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`text-xs font-semibold transition ${
                    activeTab === tab.id
                      ? "text-neutral-950 underline decoration-neutral-950 underline-offset-8"
                      : "text-neutral-400 hover:text-neutral-800"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <p className="mt-4 text-sm leading-relaxed text-neutral-600">
              {activeTab === "materials"
                ? product.materialsOrIngredients
                : activeTab === "care"
                ? product.careInstructions
                : product.dimensions}
            </p>
          </div>

          <div className="mt-6 flex flex-wrap gap-6 text-xs text-neutral-500">
            <span className="inline-flex items-center gap-2">
              <Truck className="h-4 w-4 text-neutral-900" />
              Free pan-India shipping over ₹2,999
            </span>
            <span className="inline-flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-neutral-900" />
              15-day return policy · Incl. GST
            </span>
          </div>
        </div>
      </div>

      <section className="mt-36 border-t border-neutral-200 pt-28">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-xs font-medium tracking-wide text-neutral-500 uppercase">
              Related
            </p>
            <h2 className="mt-2 font-serif text-3xl font-medium tracking-tight text-neutral-950">
              You may also love
            </h2>
          </div>
          <Link
            href="/shop"
            className="text-sm font-medium text-neutral-950 hover:underline"
          >
            View all
          </Link>
        </div>

        <div className="mt-16 grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-12">
          {related.map((item) => (
            <ProductCard key={item.id} product={item} />
          ))}
        </div>
      </section>
    </div>
  );
}
