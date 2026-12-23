"use client";

import React from "react";
import Link from "next/link";
import { Plus, Star } from "lucide-react";
import { formatINR } from "@/lib/format";
import type { Product } from "@/lib/types";
import { useCart } from "./CartContext";

export function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();

  return (
    <article className="group flex flex-col">
      <div className="relative aspect-square overflow-hidden rounded-[28px] bg-neutral-100">
        <Link href={`/shop/${product.slug}`} className="block h-full w-full">
          <img
            src={product.image}
            alt={product.name}
            className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-105"
          />
        </Link>

        {product.badge && (
          <span className="absolute top-4 left-4 rounded-full bg-white/95 px-3.5 py-1 text-[11px] font-medium text-neutral-900 backdrop-blur-xs">
            {product.badge}
          </span>
        )}

        <button
          type="button"
          onClick={() => addItem(product)}
          aria-label={`Quick add ${product.name} to bag`}
          className="absolute right-4 bottom-4 inline-flex items-center gap-1.5 rounded-full bg-neutral-950 px-4 py-2 text-xs font-medium text-white transition hover:bg-neutral-800"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add</span>
        </button>
      </div>

      <div className="flex flex-1 flex-col px-2 pt-7">
        <div className="flex items-center justify-between gap-2 text-xs text-neutral-400">
          <span className="capitalize">{product.category}</span>
          <span className="inline-flex items-center gap-1 text-neutral-600">
            <Star className="h-3.5 w-3.5 fill-neutral-900 text-neutral-900" />
            {product.rating.toFixed(1)}
          </span>
        </div>

        <Link
          href={`/shop/${product.slug}`}
          className="mt-2.5 font-serif text-xl font-medium leading-snug tracking-tight text-neutral-950 transition group-hover:opacity-70"
        >
          {product.name}
        </Link>

        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-neutral-500">
          {product.subtitle}
        </p>

        <div className="mt-auto flex items-baseline gap-3 pt-5">
          <span className="text-base font-semibold text-neutral-950">
            {formatINR(product.price)}
          </span>
          {product.compareAtPrice && (
            <span className="text-xs text-neutral-400 line-through">
              {formatINR(product.compareAtPrice)}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
