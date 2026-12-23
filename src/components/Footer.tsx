"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { openCookieSettings } from "./CookieBanner";

export function Footer() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  async function handleSubscribe(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus("loading");
    setMessage("");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus("error");
        setMessage(data.error ?? "Unable to subscribe.");
        return;
      }
      setStatus("success");
      setMessage(data.message);
      setEmail("");
    } catch {
      setStatus("error");
      setMessage("Something went wrong. Please try again.");
    }
  }

  return (
    <footer className="border-t border-neutral-200 bg-neutral-50 text-neutral-600">
      <div className="mx-auto max-w-[1440px] px-6 py-28 sm:px-10 lg:px-16 lg:py-36">
        <div className="grid grid-cols-1 gap-20 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Link href="/" className="inline-flex items-center gap-2.5 text-neutral-950">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-neutral-950 text-xs font-semibold text-white">
                P
              </span>
              <span className="font-serif text-xl font-semibold tracking-tight">
                Pawhaus
              </span>
            </Link>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-neutral-600">
              Modern pet provisions, calm botanical grooming, and ethical companionship for dogs, cats, and hamsters across India.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3 lg:col-span-4">
            <div>
              <h3 className="text-xs font-semibold tracking-wide text-neutral-950">
                Shop
              </h3>
              <ul className="mt-5 space-y-3 text-sm">
                <li>
                  <Link href="/shop" className="transition hover:text-neutral-950">
                    All Provisions
                  </Link>
                </li>
                <li>
                  <Link href="/shop?category=dogs" className="transition hover:text-neutral-950">
                    Dogs
                  </Link>
                </li>
                <li>
                  <Link href="/shop?category=cats" className="transition hover:text-neutral-950">
                    Cats
                  </Link>
                </li>
                <li>
                  <Link href="/shop?category=hamsters" className="transition hover:text-neutral-950">
                    Hamsters
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold tracking-wide text-neutral-950">
                House
              </h3>
              <ul className="mt-5 space-y-3 text-sm">
                <li>
                  <Link href="/pets" className="transition hover:text-neutral-950">
                    Adopt a Pet
                  </Link>
                </li>
                <li>
                  <Link href="/services" className="transition hover:text-neutral-950">
                    Grooming &amp; Care
                  </Link>
                </li>
                <li>
                  <Link href="/about" className="transition hover:text-neutral-950">
                    Our Philosophy
                  </Link>
                </li>
                <li>
                  <Link href="/journal" className="transition hover:text-neutral-950">
                    Journal
                  </Link>
                </li>
                <li>
                  <Link href="/admin" className="transition hover:text-neutral-950">
                    Owner Dashboard
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="transition hover:text-neutral-950">
                    Visit &amp; Contact
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold tracking-wide text-neutral-950">
                Studios
              </h3>
              <ul className="mt-5 space-y-3 text-sm">
                <li>Bandra West, Mumbai</li>
                <li>Indiranagar, Bengaluru</li>
                <li>Tue–Sun · 10:30a–8p</li>
                <li>hello@pawhaus.in</li>
              </ul>
            </div>
          </div>

          <div className="lg:col-span-4">
            <h3 className="text-xs font-semibold tracking-wide text-neutral-950">
              Updates
            </h3>
            <p className="mt-5 text-sm leading-relaxed text-neutral-600">
              Seasonal care guides, new releases, and 15% off your first order with code PAW15.
            </p>
            <form onSubmit={handleSubscribe} className="mt-6 flex gap-2">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.in"
                className="w-full rounded-full border border-neutral-300 bg-white px-5 py-3 text-sm text-neutral-950 placeholder-neutral-400 outline-none transition focus:border-neutral-950"
              />
              <button
                type="submit"
                disabled={status === "loading"}
                aria-label="Subscribe"
                className="inline-flex shrink-0 items-center justify-center rounded-full bg-neutral-950 px-5 py-3 text-sm font-medium text-white transition hover:bg-neutral-800 disabled:opacity-60"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
            {message && (
              <p
                className={`mt-3 flex items-center gap-1.5 text-xs ${
                  status === "success" ? "text-neutral-900" : "text-neutral-600"
                }`}
              >
                {status === "success" && <CheckCircle2 className="h-3.5 w-3.5" />}
                <span>{message}</span>
              </p>
            )}
          </div>
        </div>

        <div className="mt-24 flex flex-col items-center justify-between gap-4 border-t border-neutral-200 pt-10 text-xs text-neutral-500 sm:flex-row">
          <p>© {new Date().getFullYear()} Pawhaus India Pvt. Ltd. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={openCookieSettings}
              className="transition hover:text-neutral-950 hover:underline"
            >
              Cookie Preferences
            </button>
            <p>Crafted in India · UPI QR Only</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
