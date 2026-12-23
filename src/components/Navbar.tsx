"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Search, ShieldCheck, ShoppingBag, User, X } from "lucide-react";
import { useAuth } from "./AuthContext";
import { useCart } from "./CartContext";

const NAV_LINKS = [
  { label: "Shop", href: "/shop" },
  { label: "Dogs", href: "/shop?category=dogs" },
  { label: "Cats", href: "/shop?category=cats" },
  { label: "Hamsters", href: "/shop?category=hamsters" },
  { label: "Adopt", href: "/pets" },
  { label: "Services", href: "/services" },
  { label: "Journal", href: "/journal" },
];

export function Navbar() {
  const pathname = usePathname();
  const { user } = useAuth();
  const { totalCount, openCart } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);

  const firstName = user?.name.split(" ")[0] ?? "";

  return (
    <header className="sticky top-0 z-40 w-full border-b border-neutral-200/80 bg-white/85 backdrop-blur-xl">
      <div className="bg-neutral-950 px-6 py-2.5 text-center text-[11px] font-medium tracking-wider text-neutral-200">
        Free pan-India shipping over ₹2,999 · UPI QR payments only · Code{" "}
        <span className="font-semibold text-white">PAW15</span> for 15% off
      </div>

      <div className="mx-auto flex h-20 max-w-[1440px] items-center justify-between px-6 sm:px-10 lg:px-16">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-neutral-800 transition hover:bg-neutral-100 lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          <Link
            href="/"
            className="flex items-center gap-2.5 text-neutral-950 transition hover:opacity-75"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-neutral-950 text-xs font-semibold text-white">
              P
            </span>
            <span className="font-serif text-lg font-semibold tracking-tight">
              Pawhaus
            </span>
          </Link>
        </div>

        <nav className="hidden items-center gap-2 lg:flex">
          {NAV_LINKS.map((link) => {
            const isActive =
              link.href === pathname ||
              (link.href === "/shop" && pathname.startsWith("/shop"));
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-full px-4 py-2 text-[13px] font-medium transition ${
                  isActive
                    ? "bg-neutral-100 text-neutral-950"
                    : "text-neutral-600 hover:bg-neutral-100/70 hover:text-neutral-950"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/shop"
            aria-label="Search catalog"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-neutral-700 transition hover:bg-neutral-100 hover:text-neutral-950"
          >
            <Search className="h-[18px] w-[18px]" />
          </Link>

          {user?.role === "admin" && (
            <Link
              href="/admin"
              className={`hidden items-center gap-1.5 rounded-full px-4 py-2 text-[13px] font-medium transition sm:inline-flex ${
                pathname.startsWith("/admin")
                  ? "bg-neutral-950 text-white"
                  : "bg-neutral-100 text-neutral-900 hover:bg-neutral-200"
              }`}
            >
              <ShieldCheck className="h-4 w-4" />
              <span>Owner</span>
            </Link>
          )}

          <Link
            href={user ? "/profile" : "/login"}
            className={`hidden items-center gap-2 rounded-full px-4 py-2 text-[13px] font-medium transition sm:inline-flex ${
              pathname === "/profile" || pathname === "/login" || pathname === "/register"
                ? "bg-neutral-100 text-neutral-950"
                : "text-neutral-700 hover:bg-neutral-100 hover:text-neutral-950"
            }`}
          >
            <User className="h-4 w-4" />
            <span>{user ? firstName : "Sign in"}</span>
          </Link>

          <button
            type="button"
            onClick={openCart}
            aria-label="Open shopping bag"
            className="relative inline-flex items-center gap-2 rounded-full bg-neutral-950 px-4 py-2 text-[13px] font-medium text-white transition hover:bg-neutral-800"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">Bag</span>
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-white px-1.5 text-[11px] font-semibold text-neutral-950">
              {totalCount}
            </span>
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-neutral-200 bg-white px-6 py-5 lg:hidden">
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-2xl px-4 py-3 text-sm font-medium text-neutral-800 transition hover:bg-neutral-100"
              >
                {link.label}
              </Link>
            ))}
            {user?.role === "admin" && (
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className="rounded-2xl px-4 py-3 text-sm font-medium text-neutral-950 transition hover:bg-neutral-100"
              >
                Owner Dashboard
              </Link>
            )}
            <Link
              href={user ? "/profile" : "/login"}
              onClick={() => setMobileOpen(false)}
              className="rounded-2xl px-4 py-3 text-sm font-medium text-neutral-950 transition hover:bg-neutral-100"
            >
              {user ? `Profile (${firstName})` : "Sign in / Register"}
            </Link>
            <Link
              href="/contact"
              onClick={() => setMobileOpen(false)}
              className="rounded-2xl px-4 py-3 text-sm font-medium text-neutral-800 transition hover:bg-neutral-100"
            >
              Contact &amp; Locations
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
