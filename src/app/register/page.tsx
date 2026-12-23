"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, QrCode, UserPlus } from "lucide-react";
import { useAuth } from "@/components/AuthContext";

export default function RegisterPage() {
  const router = useRouter();
  const { user, loading, register } = useAuth();

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    pinCode: "",
    upiId: "",
    password: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!loading && user) {
      router.replace("/profile");
    }
  }, [loading, user, router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    const result = await register(form);
    setSubmitting(false);
    if (!result.ok) {
      setError(result.error ?? "Unable to create account.");
      return;
    }
    router.push("/profile");
  }

  return (
    <div className="bg-white">
      <section className="mx-auto max-w-2xl px-6 py-20 sm:px-8 lg:py-28">
        <div className="rounded-[36px] border border-neutral-200 bg-neutral-50 p-8 sm:p-14">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-neutral-950 text-white">
            <UserPlus className="h-5 w-5" />
          </div>

          <h1 className="mt-7 font-serif text-3xl font-medium tracking-[-0.03em] text-neutral-950 sm:text-4xl">
            Create your account
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-neutral-600">
            Save your delivery address, contact number, and UPI-only payment profile for faster checkout across India.
          </p>

          <form onSubmit={handleSubmit} className="mt-9 space-y-5">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-neutral-700">
                  Full Name *
                </label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Ananya Sharma"
                  className="mt-1.5 w-full rounded-2xl border border-neutral-300 bg-white px-4 py-3 text-sm outline-none focus:border-neutral-950"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-neutral-700">
                  Phone Number *
                </label>
                <input
                  required
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+91 98200 12345"
                  className="mt-1.5 w-full rounded-2xl border border-neutral-300 bg-white px-4 py-3 text-sm outline-none focus:border-neutral-950"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-neutral-700">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="ananya@example.in"
                  className="mt-1.5 w-full rounded-2xl border border-neutral-300 bg-white px-4 py-3 text-sm outline-none focus:border-neutral-950"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-neutral-700">
                  Password * (min 6 chars)
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Create a password"
                  className="mt-1.5 w-full rounded-2xl border border-neutral-300 bg-white px-4 py-3 text-sm outline-none focus:border-neutral-950"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-700">
                Delivery Address *
              </label>
              <input
                required
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="14 Pali Hill, Bandra West"
                className="mt-1.5 w-full rounded-2xl border border-neutral-300 bg-white px-4 py-3 text-sm outline-none focus:border-neutral-950"
              />
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-neutral-700">
                  City *
                </label>
                <input
                  required
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  placeholder="Mumbai"
                  className="mt-1.5 w-full rounded-2xl border border-neutral-300 bg-white px-4 py-3 text-sm outline-none focus:border-neutral-950"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-neutral-700">
                  PIN Code *
                </label>
                <input
                  required
                  value={form.pinCode}
                  onChange={(e) => setForm({ ...form, pinCode: e.target.value })}
                  placeholder="400050"
                  className="mt-1.5 w-full rounded-2xl border border-neutral-300 bg-white px-4 py-3 text-sm outline-none focus:border-neutral-950"
                />
              </div>
            </div>

            <div className="rounded-3xl border border-neutral-200 bg-white p-5">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-neutral-950 text-white">
                    <QrCode className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-neutral-950">
                      Payment Mode: UPI Only (QR)
                    </p>
                    <p className="text-[11px] text-neutral-500">
                      Scan QR at checkout via GPay, PhonePe, Paytm or BHIM
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-neutral-100 px-3 py-1 text-[11px] font-medium text-neutral-800">
                  Locked to UPI
                </span>
              </div>
              <input
                value={form.upiId}
                onChange={(e) => setForm({ ...form, upiId: e.target.value })}
                placeholder="Optional: your UPI ID (e.g. name@okicici)"
                className="mt-4 w-full rounded-2xl border border-neutral-200 bg-neutral-50 px-4 py-2.5 text-sm outline-none focus:border-neutral-950 focus:bg-white"
              />
            </div>

            {error && (
              <p className="rounded-2xl bg-neutral-200/70 px-4 py-3 text-xs font-medium text-neutral-950">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-neutral-950 px-6 py-3.5 text-sm font-medium text-white transition hover:bg-neutral-800 disabled:opacity-60"
            >
              {submitting ? "Creating account..." : "Create Account"}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <p className="mt-8 text-center text-sm text-neutral-600">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-semibold text-neutral-950 underline underline-offset-4 hover:opacity-75"
            >
              Sign in
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
}
