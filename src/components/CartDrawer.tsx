"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { FREE_SHIPPING_THRESHOLD, formatINR } from "@/lib/format";
import { useCart } from "./CartContext";

export function CartDrawer() {
  const {
    items,
    isOpen,
    subtotal,
    discount,
    shipping,
    total,
    promoCode,
    closeCart,
    removeItem,
    updateQuantity,
  } = useCart();

  if (!isOpen) return null;

  const remainingForFreeShipping = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD - (subtotal - discount)
  );
  const progressPercent = Math.min(
    100,
    ((subtotal - discount) / FREE_SHIPPING_THRESHOLD) * 100
  );

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        onClick={closeCart}
        className="fixed inset-0 bg-neutral-950/35 backdrop-blur-xs transition-opacity"
      />

      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-neutral-200 px-7 py-6">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-neutral-950" />
            <h2 className="font-serif text-lg font-semibold text-neutral-950">
              Your Bag
            </h2>
          </div>
          <button
            type="button"
            onClick={closeCart}
            aria-label="Close shopping bag"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-neutral-600 transition hover:bg-neutral-100 hover:text-neutral-950"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {items.length > 0 && (
          <div className="border-b border-neutral-200 bg-neutral-50 px-7 py-4">
            <p className="text-xs font-medium text-neutral-700">
              {remainingForFreeShipping === 0
                ? "You've unlocked free pan-India shipping."
                : `Add ${formatINR(remainingForFreeShipping)} more for free shipping.`}
            </p>
            <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-neutral-200">
              <div
                className="h-full rounded-full bg-neutral-950 transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-7 py-6">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-neutral-100 text-neutral-500">
                <ShoppingBag className="h-7 w-7" />
              </div>
              <h3 className="mt-6 font-serif text-xl font-semibold text-neutral-950">
                Your bag is empty
              </h3>
              <p className="mt-2 max-w-xs text-sm text-neutral-500">
                Explore thoughtfully designed beds, nutrition, and habitats for dogs, cats, and hamsters.
              </p>
              <Link
                href="/shop"
                onClick={closeCart}
                className="mt-7 inline-flex items-center gap-2 rounded-full bg-neutral-950 px-7 py-3 text-sm font-medium text-white transition hover:bg-neutral-800"
              >
                Explore Shop
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <ul className="space-y-4">
              {items.map((item) => (
                <li
                  key={`${item.productId}-${item.variant}`}
                  className="flex gap-4 rounded-3xl bg-neutral-50 p-4"
                >
                  <Link
                    href={`/shop/${item.slug}`}
                    onClick={closeCart}
                    className="h-22 w-22 shrink-0 overflow-hidden rounded-2xl bg-neutral-200"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                  </Link>
                  <div className="flex flex-1 flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/shop/${item.slug}`}
                          onClick={closeCart}
                          className="text-sm font-semibold leading-snug text-neutral-950 hover:underline"
                        >
                          {item.name}
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeItem(item.productId, item.variant)}
                          aria-label={`Remove ${item.name}`}
                          className="text-neutral-400 transition hover:text-neutral-950"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <p className="mt-0.5 text-xs text-neutral-500">{item.variant}</p>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-full border border-neutral-200 bg-white">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.productId, item.variant, item.quantity - 1)
                          }
                          aria-label="Decrease quantity"
                          className="flex h-7 w-7 items-center justify-center text-neutral-600 transition hover:text-neutral-950"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-6 text-center text-xs font-semibold text-neutral-950">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.productId, item.variant, item.quantity + 1)
                          }
                          aria-label="Increase quantity"
                          className="flex h-7 w-7 items-center justify-center text-neutral-600 transition hover:text-neutral-950"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <span className="text-sm font-semibold text-neutral-950">
                        {formatINR(item.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-neutral-200 bg-neutral-50 px-7 py-6">
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between text-neutral-600">
                <span>Subtotal</span>
                <span>{formatINR(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-neutral-900">
                  <span>Promo ({promoCode})</span>
                  <span>-{formatINR(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-neutral-600">
                <span>Shipping</span>
                <span>{shipping === 0 ? "Free" : formatINR(shipping)}</span>
              </div>
              <div className="flex justify-between border-t border-neutral-200 pt-3 text-base font-semibold text-neutral-950">
                <span>Estimated Total</span>
                <span>{formatINR(total)}</span>
              </div>
            </div>

            <Link
              href="/cart"
              onClick={closeCart}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-neutral-950 px-6 py-3.5 text-sm font-medium text-white transition hover:bg-neutral-800"
            >
              Review Bag &amp; Checkout
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}
