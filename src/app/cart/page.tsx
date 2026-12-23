"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
} from "lucide-react";
import { useAuth } from "@/components/AuthContext";
import { useCart } from "@/components/CartContext";
import { UpiQrCard } from "@/components/UpiQrCard";
import { formatINR } from "@/lib/format";
import type { OrderRecord } from "@/lib/types";

export default function CartPage() {
  const { user } = useAuth();
  const {
    items,
    subtotal,
    discount,
    shipping,
    total,
    promoCode,
    updateQuantity,
    removeItem,
    applyPromoCode,
    clearPromoCode,
    clearCart,
  } = useCart();

  const [promoInput, setPromoInput] = useState("");
  const [promoFeedback, setPromoFeedback] = useState<{
    success: boolean;
    message: string;
  } | null>(null);

  const [customer, setCustomer] = useState({
    fullName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    postalCode: "",
    country: "India",
  });
  const [upiRef, setUpiRef] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [orderError, setOrderError] = useState("");
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  useEffect(() => {
    if (!user) return;
    setCustomer((prev) => ({
      ...prev,
      fullName: prev.fullName || user.name,
      email: prev.email || user.email,
      phone: prev.phone || user.phone,
      address: prev.address || user.address,
      city: prev.city || user.city,
      postalCode: prev.postalCode || user.pinCode,
    }));
  }, [user]);

  function handlePromo(e: React.FormEvent) {
    e.preventDefault();
    const res = applyPromoCode(promoInput);
    setPromoFeedback(res);
    if (res.success) setPromoInput("");
  }

  async function handleCheckout(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setOrderError("");
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer,
          items,
          promoCode,
          upiRef,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setOrderError(data.error ?? "Could not place your order.");
        return;
      }
      setConfirmedOrder(data.order);
      clearCart();
    } catch {
      setOrderError("Network error. Please try placing your order again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (confirmedOrder) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-24 sm:px-8">
        <div className="rounded-[36px] border border-neutral-200 bg-neutral-50 p-12 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-neutral-950 text-white">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <p className="mt-7 text-xs font-medium tracking-wide text-neutral-500 uppercase">
            Order Confirmed · UPI
          </p>
          <h1 className="mt-2 font-serif text-4xl font-medium tracking-tight text-neutral-950">
            Thank you, {confirmedOrder.customer.fullName}.
          </h1>
          <p className="mt-3 text-sm text-neutral-600">
            Order reference <strong>{confirmedOrder.id}</strong> has been saved and a receipt has been prepared for{" "}
            <strong>{confirmedOrder.customer.email}</strong>.
          </p>

          <div className="mt-9 rounded-3xl bg-white p-6 text-left">
            <div className="flex items-center justify-between text-xs font-semibold text-neutral-500 uppercase">
              <span>Summary</span>
              <span>Mode: {confirmedOrder.paymentMode}</span>
            </div>
            <ul className="mt-4 space-y-2.5 text-sm text-neutral-800">
              {confirmedOrder.items.map((item) => (
                <li
                  key={`${item.productId}-${item.variant}`}
                  className="flex justify-between"
                >
                  <span>
                    {item.name} ({item.variant}) × {item.quantity}
                  </span>
                  <span className="font-medium">
                    {formatINR(item.price * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>
            {confirmedOrder.upiRef && (
              <p className="mt-4 text-xs text-neutral-500">
                UPI Ref / UTR: <span className="font-mono text-neutral-800">{confirmedOrder.upiRef}</span>
              </p>
            )}
            <div className="mt-5 flex justify-between border-t border-neutral-200 pt-4 text-base font-semibold text-neutral-950">
              <span>Total Paid</span>
              <span>{formatINR(confirmedOrder.total)}</span>
            </div>
          </div>

          <div className="mt-9 flex flex-wrap justify-center gap-3">
            {user && (
              <Link
                href="/profile"
                className="inline-flex items-center gap-2 rounded-full border border-neutral-300 bg-white px-7 py-3.5 text-sm font-medium text-neutral-950 transition hover:bg-neutral-100"
              >
                View Order History
              </Link>
            )}
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 rounded-full bg-neutral-950 px-8 py-3.5 text-sm font-medium text-white transition hover:bg-neutral-800"
            >
              Continue Shopping
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1440px] px-6 py-24 sm:px-10 lg:px-16 lg:py-32">
      <div className="flex flex-col items-start justify-between gap-4 border-b border-neutral-200 pb-8 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium tracking-wide text-neutral-500 uppercase">
            Checkout · UPI QR Only
          </p>
          <h1 className="mt-2 font-serif text-4xl font-medium tracking-[-0.03em] text-neutral-950">
            Your shopping bag
          </h1>
        </div>
        <Link
          href="/shop"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-neutral-900 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Continue shopping
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="my-20 rounded-[36px] bg-neutral-50 px-6 py-28 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white text-neutral-500 ring-1 ring-neutral-200">
            <ShoppingBag className="h-7 w-7" />
          </div>
          <h2 className="mt-6 font-serif text-2xl font-medium text-neutral-950">
            Your bag is empty
          </h2>
          <p className="mt-2 text-sm text-neutral-500">
            Explore curated provisions for dogs, cats, and hamsters to begin.
          </p>
          <Link
            href="/shop"
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-neutral-950 px-8 py-3.5 text-sm font-medium text-white transition hover:bg-neutral-800"
          >
            Browse Catalog
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="mt-16 grid grid-cols-1 gap-16 lg:grid-cols-12 lg:gap-20">
          <div className="space-y-4 lg:col-span-7">
            {!user && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-neutral-200 bg-neutral-50 px-6 py-4 text-xs text-neutral-700">
                <span>Sign in to auto-fill your saved address &amp; track orders.</span>
                <div className="flex gap-2">
                  <Link
                    href="/login"
                    className="rounded-full bg-neutral-950 px-4 py-1.5 font-medium text-white hover:bg-neutral-800"
                  >
                    Sign in
                  </Link>
                  <Link
                    href="/register"
                    className="rounded-full border border-neutral-300 bg-white px-4 py-1.5 font-medium text-neutral-900 hover:bg-neutral-100"
                  >
                    Register
                  </Link>
                </div>
              </div>
            )}

            {items.map((item) => (
              <div
                key={`${item.productId}-${item.variant}`}
                className="flex flex-col gap-5 rounded-[28px] bg-neutral-50 p-5 sm:flex-row sm:items-center"
              >
                <Link
                  href={`/shop/${item.slug}`}
                  className="h-28 w-28 shrink-0 overflow-hidden rounded-2xl bg-neutral-200"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-full w-full object-cover"
                  />
                </Link>
                <div className="flex flex-1 flex-col justify-between">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs text-neutral-500 capitalize">
                        {item.category}
                      </p>
                      <Link
                        href={`/shop/${item.slug}`}
                        className="font-serif text-xl font-medium text-neutral-950 hover:underline"
                      >
                        {item.name}
                      </Link>
                      <p className="mt-0.5 text-xs text-neutral-500">{item.variant}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.productId, item.variant)}
                      aria-label={`Remove ${item.name}`}
                      className="rounded-full p-2 text-neutral-400 transition hover:bg-white hover:text-neutral-950"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-4 flex items-center justify-between">
                    <div className="inline-flex items-center rounded-full border border-neutral-200 bg-white">
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.productId, item.variant, item.quantity - 1)
                        }
                        className="flex h-8 w-8 items-center justify-center text-neutral-700 hover:text-neutral-950"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="min-w-7 text-center text-sm font-semibold">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.productId, item.variant, item.quantity + 1)
                        }
                        className="flex h-8 w-8 items-center justify-center text-neutral-700 hover:text-neutral-950"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <span className="text-base font-semibold text-neutral-950">
                      {formatINR(item.price * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))}

            <div className="rounded-[28px] border border-neutral-200 bg-white p-6">
              <form onSubmit={handlePromo} className="flex flex-col gap-3 sm:flex-row">
                <div className="relative flex-1">
                  <Tag className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="Promo code (try PAW15)"
                    className="w-full rounded-full border border-neutral-300 bg-neutral-50 py-3 pr-4 pl-10 text-sm outline-none focus:border-neutral-950 focus:bg-white"
                  />
                </div>
                <button
                  type="submit"
                  className="rounded-full bg-neutral-950 px-7 py-3 text-sm font-medium text-white transition hover:bg-neutral-800"
                >
                  Apply
                </button>
              </form>
              {promoFeedback && (
                <p className="mt-3 text-xs font-medium text-neutral-800">
                  {promoFeedback.message}
                </p>
              )}
              {promoCode && (
                <div className="mt-3 flex items-center gap-2 text-xs text-neutral-900">
                  <span className="rounded-full bg-neutral-100 px-3 py-1 font-semibold">
                    {promoCode} active (-15%)
                  </span>
                  <button
                    type="button"
                    onClick={clearPromoCode}
                    className="text-neutral-500 hover:underline"
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-8 lg:col-span-5">
            <form
              onSubmit={handleCheckout}
              className="rounded-[32px] border border-neutral-200 bg-neutral-50 p-8"
            >
              <h2 className="font-serif text-2xl font-medium tracking-tight text-neutral-950">
                Shipping Details
              </h2>

              <div className="mt-6 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-neutral-700">
                    Full Name *
                  </label>
                  <input
                    required
                    value={customer.fullName}
                    onChange={(e) =>
                      setCustomer({ ...customer, fullName: e.target.value })
                    }
                    className="mt-1.5 w-full rounded-2xl border border-neutral-300 bg-white px-4 py-3 text-sm outline-none focus:border-neutral-950"
                    placeholder="Kabir Malhotra"
                  />
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-neutral-700">
                      Email *
                    </label>
                    <input
                      type="email"
                      required
                      value={customer.email}
                      onChange={(e) =>
                        setCustomer({ ...customer, email: e.target.value })
                      }
                      className="mt-1.5 w-full rounded-2xl border border-neutral-300 bg-white px-4 py-3 text-sm outline-none focus:border-neutral-950"
                      placeholder="kabir@example.in"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-neutral-700">
                      Phone
                    </label>
                    <input
                      value={customer.phone}
                      onChange={(e) =>
                        setCustomer({ ...customer, phone: e.target.value })
                      }
                      className="mt-1.5 w-full rounded-2xl border border-neutral-300 bg-white px-4 py-3 text-sm outline-none focus:border-neutral-950"
                      placeholder="+91 98201 55678"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-700">
                    Street Address *
                  </label>
                  <input
                    required
                    value={customer.address}
                    onChange={(e) =>
                      setCustomer({ ...customer, address: e.target.value })
                    }
                    className="mt-1.5 w-full rounded-2xl border border-neutral-300 bg-white px-4 py-3 text-sm outline-none focus:border-neutral-950"
                    placeholder="14 Pali Hill, Bandra West"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-neutral-700">
                      City *
                    </label>
                    <input
                      required
                      value={customer.city}
                      onChange={(e) =>
                        setCustomer({ ...customer, city: e.target.value })
                      }
                      className="mt-1.5 w-full rounded-2xl border border-neutral-300 bg-white px-4 py-3 text-sm outline-none focus:border-neutral-950"
                      placeholder="Mumbai"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-neutral-700">
                      PIN Code
                    </label>
                    <input
                      value={customer.postalCode}
                      onChange={(e) =>
                        setCustomer({ ...customer, postalCode: e.target.value })
                      }
                      className="mt-1.5 w-full rounded-2xl border border-neutral-300 bg-white px-4 py-3 text-sm outline-none focus:border-neutral-950"
                      placeholder="400050"
                    />
                  </div>
                </div>
              </div>

              <div className="mt-7">
                <UpiQrCard amount={total} note="Pawhaus Checkout" compact />
                <div className="mt-4">
                  <label className="block text-xs font-semibold text-neutral-700">
                    UPI Transaction Ref / UTR (Optional for demo)
                  </label>
                  <input
                    value={upiRef}
                    onChange={(e) => setUpiRef(e.target.value)}
                    placeholder="e.g. 435891234567"
                    className="mt-1.5 w-full rounded-2xl border border-neutral-300 bg-white px-4 py-3 font-mono text-sm outline-none focus:border-neutral-950"
                  />
                </div>
              </div>

              <div className="mt-7 space-y-2.5 border-t border-neutral-200 pt-5 text-sm">
                <div className="flex justify-between text-neutral-600">
                  <span>Subtotal</span>
                  <span>{formatINR(subtotal)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-neutral-900">
                    <span>Discount ({promoCode})</span>
                    <span>-{formatINR(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-neutral-600">
                  <span>Shipping</span>
                  <span>{shipping === 0 ? "Free" : formatINR(shipping)}</span>
                </div>
                <div className="flex justify-between border-t border-neutral-200 pt-4 text-lg font-semibold text-neutral-950">
                  <span>Total (incl. GST)</span>
                  <span>{formatINR(total)}</span>
                </div>
              </div>

              {orderError && (
                <p className="mt-4 text-xs font-medium text-neutral-900">
                  {orderError}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="mt-7 flex w-full items-center justify-center gap-2 rounded-full bg-neutral-950 px-6 py-3.5 text-sm font-medium text-white transition hover:bg-neutral-800 disabled:opacity-60"
              >
                {submitting
                  ? "Confirming Order..."
                  : `I've Paid via UPI — Place Order (${formatINR(total)})`}
                <ArrowRight className="h-4 w-4" />
              </button>
              <p className="mt-3 text-center text-[11px] text-neutral-500">
                Payment mode: UPI QR only · Order persisted by Node.js API.
              </p>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
