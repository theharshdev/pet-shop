"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { FLAT_SHIPPING_FEE, FREE_SHIPPING_THRESHOLD } from "@/lib/format";
import type { CartItem, Product } from "@/lib/types";

interface CartContextValue {
  items: CartItem[];
  isOpen: boolean;
  totalCount: number;
  subtotal: number;
  promoCode: string;
  discount: number;
  shipping: number;
  total: number;
  openCart: () => void;
  closeCart: () => void;
  addItem: (product: Product, variant?: string, quantity?: number) => void;
  removeItem: (productId: string, variant: string) => void;
  updateQuantity: (productId: string, variant: string, quantity: number) => void;
  applyPromoCode: (code: string) => { success: boolean; message: string };
  clearPromoCode: () => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "pawhaus_cart_v1";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [promoCode, setPromoCode] = useState("");
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.items)) setItems(parsed.items);
        if (typeof parsed.promoCode === "string") setPromoCode(parsed.promoCode);
      }
    } catch {
      // Ignore storage errors
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ items, promoCode })
      );
    } catch {
      // Ignore storage errors
    }
  }, [items, promoCode, hydrated]);

  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discount =
    promoCode.toUpperCase() === "PAW15"
      ? Number((subtotal * 0.15).toFixed(2))
      : 0;
  const discounted = Math.max(0, subtotal - discount);
  const shipping =
    items.length === 0 ? 0 : discounted >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING_FEE;
  const total = Number((discounted + shipping).toFixed(2));

  function openCart() {
    setIsOpen(true);
  }

  function closeCart() {
    setIsOpen(false);
  }

  function addItem(product: Product, variant?: string, quantity = 1) {
    const chosenVariant = variant ?? product.variants[0];
    setItems((prev) => {
      const existingIndex = prev.findIndex(
        (i) => i.productId === product.id && i.variant === chosenVariant
      );
      if (existingIndex >= 0) {
        const next = [...prev];
        next[existingIndex] = {
          ...next[existingIndex],
          quantity: Math.min(20, next[existingIndex].quantity + quantity),
        };
        return next;
      }
      return [
        ...prev,
        {
          productId: product.id,
          slug: product.slug,
          name: product.name,
          category: product.category,
          image: product.image,
          variant: chosenVariant,
          price: product.price,
          quantity: Math.max(1, quantity),
        },
      ];
    });
    setIsOpen(true);
  }

  function removeItem(productId: string, variant: string) {
    setItems((prev) =>
      prev.filter((i) => !(i.productId === productId && i.variant === variant))
    );
  }

  function updateQuantity(productId: string, variant: string, quantity: number) {
    if (quantity <= 0) {
      removeItem(productId, variant);
      return;
    }
    setItems((prev) =>
      prev.map((i) =>
        i.productId === productId && i.variant === variant
          ? { ...i, quantity: Math.min(20, quantity) }
          : i
      )
    );
  }

  function applyPromoCode(code: string) {
    const normalized = code.trim().toUpperCase();
    if (normalized === "PAW15") {
      setPromoCode("PAW15");
      return { success: true, message: "15% welcome discount applied." };
    }
    return { success: false, message: "Code not recognized. Try PAW15." };
  }

  function clearPromoCode() {
    setPromoCode("");
  }

  function clearCart() {
    setItems([]);
    setPromoCode("");
  }

  return (
    <CartContext.Provider
      value={{
        items,
        isOpen,
        totalCount,
        subtotal,
        promoCode,
        discount,
        shipping,
        total,
        openCart,
        closeCart,
        addItem,
        removeItem,
        updateQuantity,
        applyPromoCode,
        clearPromoCode,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within CartProvider");
  }
  return ctx;
}
