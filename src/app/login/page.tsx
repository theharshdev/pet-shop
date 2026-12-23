"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Lock } from "lucide-react";
import { useAuth } from "@/components/AuthContext";

export default function LoginPage() {
  const router = useRouter();
  const { user, loading, login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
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
    const result = await login(email, password);
    setSubmitting(false);
    if (!result.ok) {
      setError(result.error ?? "Invalid email or password.");
      return;
    }
    router.push("/profile");
  }

  return (
    <div className="bg-white">
      <section className="mx-auto flex min-h-[75vh] max-w-lg flex-col justify-center px-6 py-24 sm:px-8">
        <div className="rounded-[36px] border border-neutral-200 bg-neutral-50 p-10 sm:p-12">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-neutral-950 text-white">
            <Lock className="h-5 w-5" />
          </div>

          <h1 className="mt-7 font-serif text-3xl font-medium tracking-[-0.03em] text-neutral-950 sm:text-4xl">
            Welcome back
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-neutral-600">
            Sign in to view your saved address, UPI payment profile, and Pawhaus orders.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div>
              <label className="block text-xs font-semibold text-neutral-700">
                Email address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.in"
                className="mt-1.5 w-full rounded-2xl border border-neutral-300 bg-white px-4 py-3 text-sm text-neutral-950 outline-none transition focus:border-neutral-950"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-700">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="mt-1.5 w-full rounded-2xl border border-neutral-300 bg-white px-4 py-3 text-sm text-neutral-950 outline-none transition focus:border-neutral-950"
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
              {submitting ? "Signing in..." : "Sign in"}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <p className="mt-8 text-center text-sm text-neutral-600">
            New to Pawhaus?{" "}
            <Link
              href="/register"
              className="font-semibold text-neutral-950 underline underline-offset-4 hover:opacity-75"
            >
              Create an account
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
}
