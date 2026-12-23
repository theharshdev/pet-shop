"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  LogOut,
  Mail,
  MapPin,
  Package,
  Phone,
  ShieldAlert,
  Trash2,
  User,
} from "lucide-react";
import { useAuth } from "@/components/AuthContext";
import { UpiQrCard } from "@/components/UpiQrCard";
import { formatINR } from "@/lib/format";
import type { OrderRecord } from "@/lib/types";

export default function ProfilePage() {
  const router = useRouter();
  const { user, loading, updateProfile, logout, deleteAccount } = useAuth();

  const [form, setForm] = useState({
    name: "",
    phone: "",
    address: "",
    city: "",
    pinCode: "",
    upiId: "",
  });
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [loading, user, router]);

  useEffect(() => {
    if (!user) return;
    setForm({
      name: user.name,
      phone: user.phone,
      address: user.address,
      city: user.city,
      pinCode: user.pinCode,
      upiId: user.upiId ?? "",
    });

    let active = true;
    async function loadOrders() {
      try {
        const res = await fetch("/api/profile", { cache: "no-store" });
        const data = await res.json();
        if (active && Array.isArray(data.orders)) {
          setOrders(data.orders);
        }
      } catch {
        // Ignore
      }
    }
    loadOrders();
    return () => {
      active = false;
    };
  }, [user]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSaveMsg(null);
    const res = await updateProfile(form);
    setSaving(false);
    if (!res.ok) {
      setSaveMsg({ ok: false, text: res.error ?? "Could not save changes." });
      return;
    }
    setSaveMsg({ ok: true, text: "Profile updated successfully." });
  }

  async function handleLogout() {
    await logout();
    router.push("/");
  }

  async function handleDelete() {
    setDeleting(true);
    const res = await deleteAccount();
    setDeleting(false);
    if (res.ok) {
      setConfirmDeleteOpen(false);
      router.push("/");
    }
  }

  if (loading || !user) {
    return (
      <div className="mx-auto max-w-[1440px] px-6 py-32 text-center text-sm text-neutral-500">
        Loading profile...
      </div>
    );
  }

  return (
    <div className="bg-white">
      <section className="mx-auto max-w-[1440px] px-6 py-20 sm:px-10 lg:px-16 lg:py-28">
        {/* Header */}
        <div className="flex flex-col items-start justify-between gap-6 border-b border-neutral-200 pb-10 sm:flex-row sm:items-end">
          <div className="flex items-center gap-5">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-neutral-950 text-2xl font-medium text-white">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="text-xs font-medium tracking-wider text-neutral-400 uppercase">
                Account · UPI Only
              </p>
              <h1 className="mt-1 font-serif text-3xl font-medium tracking-[-0.03em] text-neutral-950 sm:text-4xl">
                {user.name}
              </h1>
              <p className="mt-1 text-sm text-neutral-500">{user.email}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 rounded-full border border-neutral-300 bg-white px-6 py-2.5 text-sm font-medium text-neutral-900 transition hover:bg-neutral-950 hover:text-white"
          >
            <LogOut className="h-4 w-4" />
            Log out
          </button>
        </div>

        {/* Main Grid */}
        <div className="mt-14 grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Editable Profile Details */}
          <div className="lg:col-span-7">
            <form
              onSubmit={handleSave}
              className="rounded-[36px] border border-neutral-200 bg-neutral-50 p-8 sm:p-12"
            >
              <h2 className="font-serif text-2xl font-medium tracking-tight text-neutral-950">
                Profile details
              </h2>
              <p className="mt-1.5 text-sm text-neutral-500">
                Keep your name, contact number, and delivery address up to date.
              </p>

              <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label className="flex items-center gap-1.5 text-xs font-semibold text-neutral-700">
                    <User className="h-3.5 w-3.5" />
                    Full Name
                  </label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="mt-1.5 w-full rounded-2xl border border-neutral-300 bg-white px-4 py-3 text-sm outline-none focus:border-neutral-950"
                  />
                </div>
                <div>
                  <label className="flex items-center gap-1.5 text-xs font-semibold text-neutral-700">
                    <Phone className="h-3.5 w-3.5" />
                    Phone Number
                  </label>
                  <input
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="mt-1.5 w-full rounded-2xl border border-neutral-300 bg-white px-4 py-3 text-sm outline-none focus:border-neutral-950"
                  />
                </div>
              </div>

              <div className="mt-5">
                <label className="flex items-center gap-1.5 text-xs font-semibold text-neutral-700">
                  <Mail className="h-3.5 w-3.5" />
                  Email Address
                </label>
                <input
                  disabled
                  value={user.email}
                  className="mt-1.5 w-full cursor-not-allowed rounded-2xl border border-neutral-200 bg-neutral-100 px-4 py-3 text-sm text-neutral-500"
                />
              </div>

              <div className="mt-5">
                <label className="flex items-center gap-1.5 text-xs font-semibold text-neutral-700">
                  <MapPin className="h-3.5 w-3.5" />
                  Delivery Address
                </label>
                <input
                  required
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  className="mt-1.5 w-full rounded-2xl border border-neutral-300 bg-white px-4 py-3 text-sm outline-none focus:border-neutral-950"
                />
              </div>

              <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-neutral-700">
                    City
                  </label>
                  <input
                    required
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    className="mt-1.5 w-full rounded-2xl border border-neutral-300 bg-white px-4 py-3 text-sm outline-none focus:border-neutral-950"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-700">
                    PIN Code
                  </label>
                  <input
                    required
                    value={form.pinCode}
                    onChange={(e) => setForm({ ...form, pinCode: e.target.value })}
                    className="mt-1.5 w-full rounded-2xl border border-neutral-300 bg-white px-4 py-3 text-sm outline-none focus:border-neutral-950"
                  />
                </div>
              </div>

              <div className="mt-5">
                <label className="block text-xs font-semibold text-neutral-700">
                  Preferred UPI ID (Optional)
                </label>
                <input
                  value={form.upiId}
                  onChange={(e) => setForm({ ...form, upiId: e.target.value })}
                  placeholder="name@okicici"
                  className="mt-1.5 w-full rounded-2xl border border-neutral-300 bg-white px-4 py-3 text-sm outline-none focus:border-neutral-950"
                />
              </div>

              {saveMsg && (
                <p className="mt-5 flex items-center gap-2 text-xs font-medium text-neutral-900">
                  {saveMsg.ok && <CheckCircle2 className="h-4 w-4" />}
                  {saveMsg.text}
                </p>
              )}

              <button
                type="submit"
                disabled={saving}
                className="mt-8 rounded-full bg-neutral-950 px-8 py-3.5 text-sm font-medium text-white transition hover:bg-neutral-800 disabled:opacity-60"
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </form>

            {/* Recent Orders */}
            <div className="mt-12 rounded-[36px] border border-neutral-200 bg-white p-8 sm:p-10">
              <div className="flex items-center gap-2.5">
                <Package className="h-5 w-5 text-neutral-950" />
                <h2 className="font-serif text-2xl font-medium tracking-tight text-neutral-950">
                  Your orders
                </h2>
              </div>

              {orders.length === 0 ? (
                <div className="mt-6 rounded-3xl bg-neutral-50 px-6 py-10 text-center">
                  <p className="text-sm text-neutral-500">
                    You haven&apos;t placed an order yet.
                  </p>
                  <Link
                    href="/shop"
                    className="mt-5 inline-flex rounded-full bg-neutral-950 px-6 py-2.5 text-xs font-medium text-white transition hover:bg-neutral-800"
                  >
                    Explore Shop
                  </Link>
                </div>
              ) : (
                <ul className="mt-6 space-y-4">
                  {orders.map((order) => (
                    <li
                      key={order.id}
                      className="rounded-3xl bg-neutral-50 p-5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-neutral-950">
                          {order.id}
                        </span>
                        <span className="rounded-full bg-white px-3 py-1 text-[11px] font-medium text-neutral-700 ring-1 ring-neutral-200">
                          Paid via {order.paymentMode} · {order.status}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs text-neutral-500">
                        {new Date(order.createdAt).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}{" "}
                        · {order.items.length}{" "}
                        {order.items.length === 1 ? "item" : "items"}
                        {order.upiRef ? ` · Ref: ${order.upiRef}` : ""}
                      </p>
                      <p className="mt-3 text-base font-semibold text-neutral-950">
                        {formatINR(order.total)}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Right Rail: Payment Mode (UPI QR) & Delete Account */}
          <div className="space-y-8 lg:col-span-5">
            <UpiQrCard amount={0} note={`Pawhaus ${user.name}`} />

            <div className="rounded-[32px] border border-neutral-200 bg-neutral-50 p-8">
              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-neutral-950 text-white">
                  <ShieldAlert className="h-4 w-4" />
                </span>
                <div>
                  <h3 className="font-serif text-lg font-medium text-neutral-950">
                    Delete profile
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-neutral-600">
                    Permanently remove your Pawhaus account, saved address, phone number, and active sessions. This action cannot be undone.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setConfirmDeleteOpen(true)}
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full border border-neutral-950 bg-white px-6 py-3 text-sm font-medium text-neutral-950 transition hover:bg-neutral-950 hover:text-white"
              >
                <Trash2 className="h-4 w-4" />
                Delete My Profile
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Delete Confirmation Modal */}
      {confirmDeleteOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setConfirmDeleteOpen(false)}
            className="fixed inset-0 bg-neutral-950/45 backdrop-blur-xs"
          />
          <div className="relative z-10 w-full max-w-md rounded-[32px] bg-white p-9 shadow-2xl">
            <h2 className="font-serif text-2xl font-medium text-neutral-950">
              Delete your profile permanently?
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-neutral-600">
              Your account ({user.email}), saved delivery details, and login sessions will be erased immediately.
            </p>

            <div className="mt-8 flex flex-wrap justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmDeleteOpen(false)}
                className="rounded-full border border-neutral-300 bg-white px-6 py-2.5 text-sm font-medium text-neutral-900 transition hover:bg-neutral-100"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleDelete}
                className="rounded-full bg-neutral-950 px-6 py-2.5 text-sm font-medium text-white transition hover:bg-neutral-800 disabled:opacity-60"
              >
                {deleting ? "Deleting..." : "Confirm Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
