"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Calendar,
  ExternalLink,
  FileText,
  Inbox,
  LayoutDashboard,
  Lock,
  Mail,
  Package,
  Pencil,
  Plus,
  Search,
  ShoppingBag,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { useAuth } from "./AuthContext";
import { formatINR } from "@/lib/format";
import type {
  AppointmentRecord,
  InquiryRecord,
  JournalPost,
  NewsletterRecord,
  OrderRecord,
  OrderStatus,
  PetCategory,
  Product,
  ProductType,
  PublicUser,
} from "@/lib/types";

type AdminTab = "overview" | "products" | "posts" | "users" | "data";
type DataSubTab = "orders" | "appointments" | "inquiries" | "subscribers";

interface AdminStats {
  products: number;
  inStockProducts: number;
  posts: number;
  publishedPosts: number;
  users: number;
  orders: number;
  revenue: number;
  appointments: number;
  inquiries: number;
  subscribers: number;
}

interface AdminUserRow extends PublicUser {
  orderCount: number;
  totalSpent: number;
}

const IMAGE_PRESETS = [
  { label: "Dog Bed (Studio)", value: "/images/product-dog-bed.jpg" },
  { label: "Dog Food (Studio)", value: "/images/product-dog-food.jpg" },
  { label: "Dog Leash (Studio)", value: "/images/product-dog-leash.jpg" },
  { label: "Dog Portrait", value: "/images/category-dogs.jpg" },
  { label: "Cat Tower", value: "/images/product-cat-tree.jpg" },
  { label: "Cat Bowl", value: "/images/product-cat-bowl.jpg" },
  { label: "Cat Toys", value: "/images/product-cat-toy.jpg" },
  { label: "Cat Portrait", value: "/images/category-cats.jpg" },
  { label: "Hamster Habitat", value: "/images/product-hamster-habitat.jpg" },
  { label: "Hamster Foraging Jar", value: "/images/product-hamster-food.jpg" },
  { label: "Hamster Wheel", value: "/images/product-hamster-wheel.jpg" },
  { label: "Hamster Portrait", value: "/images/category-hamsters.jpg" },
  { label: "Grooming Spa", value: "/images/services-grooming.jpg" },
  { label: "Editorial Hero", value: "/images/hero-editorial.jpg" },
];

export function AdminDashboard() {
  const { user, loading: authLoading, login, logout } = useAuth();
  const [tab, setTab] = useState<AdminTab>("overview");
  const [dataSubTab, setDataSubTab] = useState<DataSubTab>("orders");

  // Login state when not signed in as owner
  const [loginEmail, setLoginEmail] = useState("admin@pawhaus.in");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loginSubmitting, setLoginSubmitting] = useState(false);

  // Dashboard state
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [posts, setPosts] = useState<JournalPost[]>([]);
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [appointments, setAppointments] = useState<AppointmentRecord[]>([]);
  const [inquiries, setInquiries] = useState<InquiryRecord[]>([]);
  const [subscribers, setSubscribers] = useState<NewsletterRecord[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [toast, setToast] = useState<string>("");

  // Search filters
  const [productQuery, setProductQuery] = useState("");
  const [userQuery, setUserQuery] = useState("");

  // Modals
  const [productModal, setProductModal] = useState<{
    mode: "create" | "edit";
    id?: string;
    name: string;
    subtitle: string;
    category: PetCategory;
    type: ProductType;
    price: string;
    compareAtPrice: string;
    badge: string;
    image: string;
    variants: string;
    description: string;
    inStock: boolean;
    featured: boolean;
  } | null>(null);

  const [postModal, setPostModal] = useState<{
    mode: "create" | "edit";
    id?: string;
    title: string;
    excerpt: string;
    content: string;
    category: PetCategory | "general";
    author: string;
    coverImage: string;
    published: boolean;
  } | null>(null);

  const [userModal, setUserModal] = useState<{
    id: string;
    email: string;
    name: string;
    phone: string;
    address: string;
    city: string;
    pinCode: string;
    upiId: string;
    role: "user" | "admin";
  } | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2800);
  };

  const loadAll = useCallback(async () => {
    if (!user || user.role !== "admin") return;
    setLoadingData(true);
    try {
      const [ovRes, prRes, poRes, usRes, dtRes] = await Promise.all([
        fetch("/api/admin/overview", { cache: "no-store" }),
        fetch("/api/admin/products", { cache: "no-store" }),
        fetch("/api/admin/posts", { cache: "no-store" }),
        fetch("/api/admin/users", { cache: "no-store" }),
        fetch("/api/admin/data", { cache: "no-store" }),
      ]);

      if (ovRes.ok) {
        const d = await ovRes.json();
        setStats(d.stats);
      }
      if (prRes.ok) {
        const d = await prRes.json();
        setProducts(d.products ?? []);
      }
      if (poRes.ok) {
        const d = await poRes.json();
        setPosts(d.posts ?? []);
      }
      if (usRes.ok) {
        const d = await usRes.json();
        setUsers(d.users ?? []);
      }
      if (dtRes.ok) {
        const d = await dtRes.json();
        setOrders(d.orders ?? []);
        setAppointments(d.appointments ?? []);
        setInquiries(d.inquiries ?? []);
        setSubscribers(d.subscribers ?? []);
      }
    } finally {
      setLoadingData(false);
    }
  }, [user]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  async function handleOwnerLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginSubmitting(true);
    setLoginError("");
    const res = await login(loginEmail, loginPassword);
    setLoginSubmitting(false);
    if (!res.ok) {
      setLoginError(res.error ?? "Invalid credentials.");
    }
  }

  // Product actions
  async function saveProduct(e: React.FormEvent) {
    e.preventDefault();
    if (!productModal) return;
    const payload = {
      name: productModal.name,
      subtitle: productModal.subtitle,
      category: productModal.category,
      type: productModal.type,
      price: Number(productModal.price),
      compareAtPrice: productModal.compareAtPrice
        ? Number(productModal.compareAtPrice)
        : "",
      badge: productModal.badge,
      image: productModal.image,
      variants: productModal.variants,
      description: productModal.description,
      inStock: productModal.inStock,
      featured: productModal.featured,
    };

    const res =
      productModal.mode === "create"
        ? await fetch("/api/admin/products", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          })
        : await fetch(`/api/admin/products/${productModal.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });

    if (res.ok) {
      setProductModal(null);
      showToast(
        productModal.mode === "create" ? "Product added to catalog." : "Product updated."
      );
      await loadAll();
    } else {
      const err = await res.json();
      showToast(err.error ?? "Could not save product.");
    }
  }

  async function toggleProductStock(p: Product) {
    const res = await fetch(`/api/admin/products/${p.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ inStock: !p.inStock }),
    });
    if (res.ok) {
      showToast(`${p.name} marked ${!p.inStock ? "In Stock" : "Out of Stock"}.`);
      await loadAll();
    }
  }

  async function deleteProduct(p: Product) {
    if (!confirm(`Delete "${p.name}" from the catalog?`)) return;
    const res = await fetch(`/api/admin/products/${p.id}`, { method: "DELETE" });
    if (res.ok) {
      showToast("Product removed.");
      await loadAll();
    }
  }

  // Post actions
  async function savePost(e: React.FormEvent) {
    e.preventDefault();
    if (!postModal) return;
    const payload = {
      title: postModal.title,
      excerpt: postModal.excerpt,
      content: postModal.content,
      category: postModal.category,
      author: postModal.author,
      coverImage: postModal.coverImage,
      published: postModal.published,
    };

    const res =
      postModal.mode === "create"
        ? await fetch("/api/admin/posts", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          })
        : await fetch(`/api/admin/posts/${postModal.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });

    if (res.ok) {
      setPostModal(null);
      showToast(postModal.mode === "create" ? "Post created." : "Post updated.");
      await loadAll();
    } else {
      const err = await res.json();
      showToast(err.error ?? "Could not save post.");
    }
  }

  async function togglePostPublished(p: JournalPost) {
    const res = await fetch(`/api/admin/posts/${p.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ published: !p.published }),
    });
    if (res.ok) {
      showToast(`Post ${!p.published ? "published" : "moved to draft"}.`);
      await loadAll();
    }
  }

  async function deletePost(p: JournalPost) {
    if (!confirm(`Delete post "${p.title}"?`)) return;
    const res = await fetch(`/api/admin/posts/${p.id}`, { method: "DELETE" });
    if (res.ok) {
      showToast("Post deleted.");
      await loadAll();
    }
  }

  // User actions
  async function saveUser(e: React.FormEvent) {
    e.preventDefault();
    if (!userModal) return;
    const res = await fetch(`/api/admin/users/${userModal.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: userModal.name,
        phone: userModal.phone,
        address: userModal.address,
        city: userModal.city,
        pinCode: userModal.pinCode,
        upiId: userModal.upiId,
        role: userModal.role,
      }),
    });
    if (res.ok) {
      setUserModal(null);
      showToast("User record updated.");
      await loadAll();
    } else {
      const err = await res.json();
      showToast(err.error ?? "Could not update user.");
    }
  }

  async function deleteUser(u: AdminUserRow) {
    if (!confirm(`Permanently delete user "${u.name}" (${u.email})?`)) return;
    const res = await fetch(`/api/admin/users/${u.id}`, { method: "DELETE" });
    if (res.ok) {
      showToast("User deleted.");
      await loadAll();
    } else {
      const err = await res.json();
      showToast(err.error ?? "Could not delete user.");
    }
  }

  // Data actions
  async function updateRecordStatus(
    resource: "orders" | "appointments" | "inquiries",
    id: string,
    status: string
  ) {
    const res = await fetch("/api/admin/data", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ resource, id, status }),
    });
    if (res.ok) {
      showToast("Status updated.");
      await loadAll();
    }
  }

  async function deleteDataRecord(
    resource: "orders" | "appointments" | "inquiries" | "subscribers",
    id: string
  ) {
    if (!confirm(`Delete this record (${id})?`)) return;
    const res = await fetch(
      `/api/admin/data?resource=${resource}&id=${encodeURIComponent(id)}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      showToast("Record deleted.");
      await loadAll();
    }
  }

  if (authLoading) {
    return (
      <div className="mx-auto max-w-[1440px] px-6 py-36 text-center text-sm text-neutral-500">
        Checking owner session...
      </div>
    );
  }

  if (!user || user.role !== "admin") {
    return (
      <div className="bg-white">
        <section className="mx-auto flex min-h-[75vh] max-w-lg flex-col justify-center px-6 py-24 sm:px-8">
          <div className="rounded-[36px] border border-neutral-200 bg-neutral-50 p-10 sm:p-12">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-neutral-950 text-white">
              <Lock className="h-5 w-5" />
            </div>

            <h1 className="mt-7 font-serif text-3xl font-medium tracking-[-0.03em] text-neutral-950">
              Owner Dashboard
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-neutral-600">
              Sign in with your Pawhaus owner account to manage products, journal posts, users, and customer data.
            </p>

            {user && user.role !== "admin" && (
              <div className="mt-6 rounded-2xl bg-white p-4 text-xs text-neutral-700 ring-1 ring-neutral-200">
                Currently signed in as <strong>{user.email}</strong> (customer account). Sign out or log in with an owner account below.
                <button
                  type="button"
                  onClick={() => logout()}
                  className="ml-2 font-semibold text-neutral-950 underline"
                >
                  Log out
                </button>
              </div>
            )}

            <div className="mt-6 rounded-2xl border border-neutral-200 bg-white px-4 py-3 text-xs text-neutral-600">
              Default owner login: <span className="font-mono font-semibold text-neutral-950">admin@pawhaus.in</span> / <span className="font-mono font-semibold text-neutral-950">pawhaus123</span>
            </div>

            <form onSubmit={handleOwnerLogin} className="mt-7 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-neutral-700">
                  Owner Email
                </label>
                <input
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  className="mt-1.5 w-full rounded-2xl border border-neutral-300 bg-white px-4 py-3 text-sm outline-none focus:border-neutral-950"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-neutral-700">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Enter owner password"
                  className="mt-1.5 w-full rounded-2xl border border-neutral-300 bg-white px-4 py-3 text-sm outline-none focus:border-neutral-950"
                />
              </div>

              {loginError && (
                <p className="rounded-2xl bg-neutral-200/70 px-4 py-2.5 text-xs font-medium text-neutral-950">
                  {loginError}
                </p>
              )}

              <button
                type="submit"
                disabled={loginSubmitting}
                className="w-full rounded-full bg-neutral-950 px-6 py-3.5 text-sm font-medium text-white transition hover:bg-neutral-800 disabled:opacity-60"
              >
                {loginSubmitting ? "Signing in..." : "Enter Dashboard"}
              </button>
            </form>
          </div>
        </section>
      </div>
    );
  }

  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(productQuery.toLowerCase()) ||
      p.category.toLowerCase().includes(productQuery.toLowerCase())
  );

  const filteredUsers = users.filter(
    (u) =>
      u.name.toLowerCase().includes(userQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(userQuery.toLowerCase()) ||
      u.city.toLowerCase().includes(userQuery.toLowerCase())
  );

  return (
    <div className="bg-white">
      <section className="mx-auto max-w-[1440px] px-6 py-16 sm:px-10 lg:px-16 lg:py-24">
        {/* Top Header */}
        <div className="flex flex-col items-start justify-between gap-6 border-b border-neutral-200 pb-10 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-medium tracking-wider text-neutral-400 uppercase">
              Pawhaus Studio Console
            </p>
            <h1 className="mt-2 font-serif text-4xl font-medium tracking-[-0.03em] text-neutral-950">
              Owner Dashboard
            </h1>
            <p className="mt-1.5 text-sm text-neutral-500">
              Signed in as {user.name} ({user.email})
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/journal"
              className="inline-flex items-center gap-1.5 rounded-full border border-neutral-300 bg-white px-5 py-2.5 text-xs font-medium text-neutral-900 transition hover:bg-neutral-100"
            >
              View Journal
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/shop"
              className="inline-flex items-center gap-1.5 rounded-full border border-neutral-300 bg-white px-5 py-2.5 text-xs font-medium text-neutral-900 transition hover:bg-neutral-100"
            >
              View Storefront
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mt-10 flex flex-wrap gap-2">
          {[
            { id: "overview" as const, label: "Overview", icon: LayoutDashboard },
            {
              id: "products" as const,
              label: `Products (${products.length})`,
              icon: Package,
            },
            {
              id: "posts" as const,
              label: `Posts (${posts.length})`,
              icon: FileText,
            },
            {
              id: "users" as const,
              label: `Users (${users.length})`,
              icon: Users,
            },
            {
              id: "data" as const,
              label: "Orders & Data",
              icon: Inbox,
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition ${
                  tab === item.id
                    ? "bg-neutral-950 text-white"
                    : "bg-neutral-100 text-neutral-700 hover:bg-neutral-200 hover:text-neutral-950"
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </button>
            );
          })}
        </div>

        {loadingData && !stats && (
          <div className="mt-14 py-20 text-center text-sm text-neutral-500">
            Loading dashboard data...
          </div>
        )}

        {/* OVERVIEW */}
        {tab === "overview" && stats && (
          <div className="mt-12 space-y-12">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  label: "Total Revenue (UPI)",
                  value: formatINR(stats.revenue),
                  sub: `${stats.orders} total orders`,
                  icon: ShoppingBag,
                },
                {
                  label: "Products",
                  value: String(stats.products),
                  sub: `${stats.inStockProducts} currently in stock`,
                  icon: Package,
                },
                {
                  label: "Journal Posts",
                  value: String(stats.posts),
                  sub: `${stats.publishedPosts} published live`,
                  icon: FileText,
                },
                {
                  label: "Registered Users",
                  value: String(stats.users),
                  sub: `${stats.subscribers} newsletter subscribers`,
                  icon: Users,
                },
              ].map((card) => {
                const Icon = card.icon;
                return (
                  <div
                    key={card.label}
                    className="rounded-[32px] border border-neutral-200 bg-neutral-50 p-8"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-medium text-neutral-500 uppercase">
                        {card.label}
                      </p>
                      <Icon className="h-4 w-4 text-neutral-400" />
                    </div>
                    <p className="mt-4 font-serif text-3xl font-medium tracking-tight text-neutral-950">
                      {card.value}
                    </p>
                    <p className="mt-1.5 text-xs text-neutral-500">{card.sub}</p>
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {[
                {
                  label: "Appointments",
                  value: stats.appointments,
                  desc: "Grooming spa & habitat setup requests",
                  icon: Calendar,
                  go: () => {
                    setTab("data");
                    setDataSubTab("appointments");
                  },
                },
                {
                  label: "Inquiries",
                  value: stats.inquiries,
                  desc: "Adoption meet & greets and contact notes",
                  icon: Inbox,
                  go: () => {
                    setTab("data");
                    setDataSubTab("inquiries");
                  },
                },
                {
                  label: "Subscribers",
                  value: stats.subscribers,
                  desc: "Newsletter & journal updates list",
                  icon: Mail,
                  go: () => {
                    setTab("data");
                    setDataSubTab("subscribers");
                  },
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={item.go}
                    className="flex flex-col items-start rounded-[32px] border border-neutral-200 bg-white p-8 text-left transition hover:bg-neutral-50"
                  >
                    <Icon className="h-5 w-5 text-neutral-950" />
                    <p className="mt-5 font-serif text-2xl font-medium text-neutral-950">
                      {item.value} {item.label}
                    </p>
                    <p className="mt-1 text-sm text-neutral-500">{item.desc}</p>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap gap-3 rounded-[32px] bg-neutral-950 p-8 text-white sm:p-10">
              <div className="mr-auto">
                <h2 className="font-serif text-2xl font-medium">Quick Actions</h2>
                <p className="mt-1 text-sm text-neutral-400">
                  Changes sync straight to the live storefront and JSON database.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setTab("products");
                  setProductModal({
                    mode: "create",
                    name: "",
                    subtitle: "",
                    category: "dogs",
                    type: "accessories",
                    price: "1490",
                    compareAtPrice: "",
                    badge: "New",
                    image: "/images/product-dog-bed.jpg",
                    variants: "Standard",
                    description: "",
                    inStock: true,
                    featured: false,
                  });
                }}
                className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-medium text-neutral-950 transition hover:bg-neutral-200"
              >
                <Plus className="h-4 w-4" />
                Add Product
              </button>
              <button
                type="button"
                onClick={() => {
                  setTab("posts");
                  setPostModal({
                    mode: "create",
                    title: "",
                    excerpt: "",
                    content: "",
                    category: "dogs",
                    author: user.name,
                    coverImage: "/images/hero-editorial.jpg",
                    published: true,
                  });
                }}
                className="inline-flex items-center gap-2 rounded-full border border-neutral-700 bg-neutral-900 px-6 py-3 text-sm font-medium text-white transition hover:bg-neutral-800"
              >
                <Plus className="h-4 w-4" />
                Write Post
              </button>
            </div>
          </div>
        )}

        {/* PRODUCTS TAB */}
        {tab === "products" && (
          <div className="mt-12">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative w-full sm:w-80">
                <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                <input
                  value={productQuery}
                  onChange={(e) => setProductQuery(e.target.value)}
                  placeholder="Search products..."
                  className="w-full rounded-full border border-neutral-200 bg-neutral-50 py-2.5 pr-4 pl-11 text-sm outline-none focus:border-neutral-950 focus:bg-white"
                />
              </div>

              <button
                type="button"
                onClick={() =>
                  setProductModal({
                    mode: "create",
                    name: "",
                    subtitle: "",
                    category: "dogs",
                    type: "accessories",
                    price: "1490",
                    compareAtPrice: "",
                    badge: "",
                    image: "/images/product-dog-bed.jpg",
                    variants: "Standard",
                    description: "",
                    inStock: true,
                    featured: false,
                  })
                }
                className="inline-flex items-center justify-center gap-2 rounded-full bg-neutral-950 px-6 py-2.5 text-sm font-medium text-white transition hover:bg-neutral-800"
              >
                <Plus className="h-4 w-4" />
                New Product
              </button>
            </div>

            <div className="mt-8 overflow-x-auto rounded-[28px] border border-neutral-200 bg-white">
              <table className="w-full min-w-[780px] text-left text-sm">
                <thead className="border-b border-neutral-200 bg-neutral-50 text-xs font-semibold text-neutral-500 uppercase">
                  <tr>
                    <th className="px-6 py-4">Product</th>
                    <th className="px-4 py-4">Category</th>
                    <th className="px-4 py-4">Price</th>
                    <th className="px-4 py-4">Status</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {filteredProducts.map((p) => (
                    <tr key={p.id} className="hover:bg-neutral-50/60">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-4">
                          <img
                            src={p.image}
                            alt={p.name}
                            className="h-12 w-12 rounded-xl bg-neutral-100 object-cover"
                          />
                          <div>
                            <p className="font-semibold text-neutral-950">{p.name}</p>
                            <p className="text-xs text-neutral-500">{p.slug}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4 capitalize text-neutral-700">
                        {p.category}
                      </td>
                      <td className="px-4 py-4 font-semibold text-neutral-950">
                        {formatINR(p.price)}
                      </td>
                      <td className="px-4 py-4">
                        <button
                          type="button"
                          onClick={() => toggleProductStock(p)}
                          className={`rounded-full px-3 py-1 text-xs font-medium ${
                            p.inStock
                              ? "bg-neutral-950 text-white"
                              : "bg-neutral-200 text-neutral-700"
                          }`}
                        >
                          {p.inStock ? "In Stock" : "Out of Stock"}
                        </button>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setProductModal({
                                mode: "edit",
                                id: p.id,
                                name: p.name,
                                subtitle: p.subtitle,
                                category: p.category,
                                type: p.type,
                                price: String(p.price),
                                compareAtPrice: p.compareAtPrice
                                  ? String(p.compareAtPrice)
                                  : "",
                                badge: p.badge ?? "",
                                image: p.image,
                                variants: p.variants.join(", "),
                                description: p.description,
                                inStock: p.inStock,
                                featured: p.featured,
                              })
                            }
                            aria-label={`Edit ${p.name}`}
                            className="rounded-full p-2 text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-950"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteProduct(p)}
                            aria-label={`Delete ${p.name}`}
                            className="rounded-full p-2 text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-950"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* POSTS TAB */}
        {tab === "posts" && (
          <div className="mt-12">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <p className="text-sm text-neutral-500">
                Published posts appear live at{" "}
                <Link href="/journal" className="font-medium text-neutral-950 underline">
                  /journal
                </Link>
              </p>
              <button
                type="button"
                onClick={() =>
                  setPostModal({
                    mode: "create",
                    title: "",
                    excerpt: "",
                    content: "",
                    category: "general",
                    author: user.name,
                    coverImage: "/images/hero-editorial.jpg",
                    published: true,
                  })
                }
                className="inline-flex items-center gap-2 rounded-full bg-neutral-950 px-6 py-2.5 text-sm font-medium text-white transition hover:bg-neutral-800"
              >
                <Plus className="h-4 w-4" />
                New Post
              </button>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {posts.map((post) => (
                <article
                  key={post.id}
                  className="flex flex-col overflow-hidden rounded-[28px] border border-neutral-200 bg-neutral-50"
                >
                  <img
                    src={post.coverImage}
                    alt={post.title}
                    className="aspect-[16/10] w-full object-cover"
                  />
                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="capitalize text-neutral-500">
                        {post.category} · {post.readTime}
                      </span>
                      <button
                        type="button"
                        onClick={() => togglePostPublished(post)}
                        className={`rounded-full px-3 py-0.5 text-[11px] font-medium ${
                          post.published
                            ? "bg-neutral-950 text-white"
                            : "bg-neutral-200 text-neutral-700"
                        }`}
                      >
                        {post.published ? "Published" : "Draft"}
                      </button>
                    </div>
                    <h3 className="mt-3 font-serif text-lg font-medium leading-snug text-neutral-950">
                      {post.title}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-neutral-500">
                      {post.excerpt}
                    </p>
                    <div className="mt-auto flex items-center justify-between border-t border-neutral-200 pt-4 text-xs">
                      <span className="text-neutral-500">By {post.author}</span>
                      <div className="flex items-center gap-1">
                        {post.published && (
                          <Link
                            href={`/journal/${post.slug}`}
                            className="rounded-full p-2 text-neutral-500 hover:bg-white hover:text-neutral-950"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </Link>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            setPostModal({
                              mode: "edit",
                              id: post.id,
                              title: post.title,
                              excerpt: post.excerpt,
                              content: post.content,
                              category: post.category,
                              author: post.author,
                              coverImage: post.coverImage,
                              published: post.published,
                            })
                          }
                          aria-label={`Edit ${post.title}`}
                          className="rounded-full p-2 text-neutral-500 hover:bg-white hover:text-neutral-950"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deletePost(post)}
                          aria-label={`Delete ${post.title}`}
                          className="rounded-full p-2 text-neutral-500 hover:bg-white hover:text-neutral-950"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* USERS TAB */}
        {tab === "users" && (
          <div className="mt-12">
            <div className="relative w-full sm:w-80">
              <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-neutral-400" />
              <input
                value={userQuery}
                onChange={(e) => setUserQuery(e.target.value)}
                placeholder="Search users by name, email, city..."
                className="w-full rounded-full border border-neutral-200 bg-neutral-50 py-2.5 pr-4 pl-11 text-sm outline-none focus:border-neutral-950 focus:bg-white"
              />
            </div>

            <div className="mt-8 overflow-x-auto rounded-[28px] border border-neutral-200 bg-white">
              <table className="w-full min-w-[820px] text-left text-sm">
                <thead className="border-b border-neutral-200 bg-neutral-50 text-xs font-semibold text-neutral-500 uppercase">
                  <tr>
                    <th className="px-6 py-4">User</th>
                    <th className="px-4 py-4">Phone &amp; City</th>
                    <th className="px-4 py-4">Payment</th>
                    <th className="px-4 py-4">Role</th>
                    <th className="px-4 py-4">Orders</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {filteredUsers.map((u) => (
                    <tr key={u.id} className="hover:bg-neutral-50/60">
                      <td className="px-6 py-4">
                        <p className="font-semibold text-neutral-950">{u.name}</p>
                        <p className="text-xs text-neutral-500">{u.email}</p>
                      </td>
                      <td className="px-4 py-4">
                        <p className="text-neutral-800">{u.phone}</p>
                        <p className="text-xs text-neutral-500">
                          {u.city} {u.pinCode}
                        </p>
                      </td>
                      <td className="px-4 py-4">
                        <p className="text-xs font-medium text-neutral-900">
                          {u.paymentMode}
                        </p>
                        {u.upiId && (
                          <p className="font-mono text-[11px] text-neutral-500">
                            {u.upiId}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-[11px] font-medium capitalize ${
                            u.role === "admin"
                              ? "bg-neutral-950 text-white"
                              : "bg-neutral-100 text-neutral-700"
                          }`}
                        >
                          {u.role}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <p className="font-medium text-neutral-950">
                          {u.orderCount}
                        </p>
                        <p className="text-xs text-neutral-500">
                          {formatINR(u.totalSpent)}
                        </p>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setUserModal({
                                id: u.id,
                                email: u.email,
                                name: u.name,
                                phone: u.phone,
                                address: u.address,
                                city: u.city,
                                pinCode: u.pinCode,
                                upiId: u.upiId ?? "",
                                role: u.role,
                              })
                            }
                            aria-label={`Edit ${u.name}`}
                            className="rounded-full p-2 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-950"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          {u.id !== user.id && (
                            <button
                              type="button"
                              onClick={() => deleteUser(u)}
                              aria-label={`Delete ${u.name}`}
                              className="rounded-full p-2 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-950"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ORDERS & DATA TAB */}
        {tab === "data" && (
          <div className="mt-12">
            <div className="flex flex-wrap gap-2">
              {[
                { id: "orders" as const, label: `Orders (${orders.length})` },
                {
                  id: "appointments" as const,
                  label: `Appointments (${appointments.length})`,
                },
                {
                  id: "inquiries" as const,
                  label: `Inquiries (${inquiries.length})`,
                },
                {
                  id: "subscribers" as const,
                  label: `Subscribers (${subscribers.length})`,
                },
              ].map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setDataSubTab(s.id)}
                  className={`rounded-full px-4 py-2 text-xs font-medium transition ${
                    dataSubTab === s.id
                      ? "bg-neutral-950 text-white"
                      : "border border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-100"
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>

            {dataSubTab === "orders" && (
              <div className="mt-8 space-y-4">
                {orders.length === 0 ? (
                  <p className="rounded-3xl bg-neutral-50 py-16 text-center text-sm text-neutral-500">
                    No orders placed yet.
                  </p>
                ) : (
                  orders.map((order) => (
                    <div
                      key={order.id}
                      className="flex flex-col justify-between gap-4 rounded-[28px] border border-neutral-200 bg-neutral-50 p-6 md:flex-row md:items-center"
                    >
                      <div>
                        <p className="font-semibold text-neutral-950">
                          {order.id} · {formatINR(order.total)}
                        </p>
                        <p className="mt-1 text-xs text-neutral-600">
                          {order.customer.fullName} ({order.customer.email}) ·{" "}
                          {order.customer.city} · Mode: {order.paymentMode}
                          {order.upiRef ? ` · Ref: ${order.upiRef}` : ""}
                        </p>
                        <p className="mt-1 text-xs text-neutral-500">
                          {order.items.map((i) => `${i.name} ×${i.quantity}`).join(", ")}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <select
                          value={order.status}
                          onChange={(e) =>
                            updateRecordStatus(
                              "orders",
                              order.id,
                              e.target.value as OrderStatus
                            )
                          }
                          className="rounded-full border border-neutral-300 bg-white px-4 py-2 text-xs font-medium outline-none"
                        >
                          <option>Confirmed</option>
                          <option>Packed</option>
                          <option>Shipped</option>
                          <option>Delivered</option>
                          <option>Cancelled</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => deleteDataRecord("orders", order.id)}
                          aria-label="Delete order"
                          className="rounded-full p-2 text-neutral-500 hover:bg-white hover:text-neutral-950"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {dataSubTab === "appointments" && (
              <div className="mt-8 space-y-4">
                {appointments.length === 0 ? (
                  <p className="rounded-3xl bg-neutral-50 py-16 text-center text-sm text-neutral-500">
                    No appointments scheduled yet.
                  </p>
                ) : (
                  appointments.map((apt) => (
                    <div
                      key={apt.id}
                      className="flex flex-col justify-between gap-4 rounded-[28px] border border-neutral-200 bg-neutral-50 p-6 md:flex-row md:items-center"
                    >
                      <div>
                        <p className="font-semibold text-neutral-950">
                          {apt.serviceTitle} · {apt.petName} ({apt.species})
                        </p>
                        <p className="mt-1 text-xs text-neutral-600">
                          {apt.ownerName} ({apt.email}) · {apt.preferredDate} at{" "}
                          {apt.preferredTime}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <select
                          value={apt.status}
                          onChange={(e) =>
                            updateRecordStatus("appointments", apt.id, e.target.value)
                          }
                          className="rounded-full border border-neutral-300 bg-white px-4 py-2 text-xs font-medium outline-none"
                        >
                          <option>Scheduled</option>
                          <option>Completed</option>
                          <option>Cancelled</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => deleteDataRecord("appointments", apt.id)}
                          className="rounded-full p-2 text-neutral-500 hover:bg-white hover:text-neutral-950"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {dataSubTab === "inquiries" && (
              <div className="mt-8 space-y-4">
                {inquiries.length === 0 ? (
                  <p className="rounded-3xl bg-neutral-50 py-16 text-center text-sm text-neutral-500">
                    No contact or adoption inquiries yet.
                  </p>
                ) : (
                  inquiries.map((inq) => (
                    <div
                      key={inq.id}
                      className="flex flex-col justify-between gap-4 rounded-[28px] border border-neutral-200 bg-neutral-50 p-6 md:flex-row md:items-center"
                    >
                      <div className="max-w-2xl">
                        <p className="font-semibold text-neutral-950">
                          {inq.subject}{" "}
                          <span className="ml-2 rounded-full bg-white px-2.5 py-0.5 text-[11px] font-medium text-neutral-600 ring-1 ring-neutral-200 capitalize">
                            {inq.kind}
                          </span>
                        </p>
                        <p className="mt-1 text-xs text-neutral-600">
                          {inq.name} ({inq.email})
                          {inq.phone ? ` · ${inq.phone}` : ""}
                        </p>
                        <p className="mt-2 text-sm text-neutral-700">{inq.message}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <select
                          value={inq.status}
                          onChange={(e) =>
                            updateRecordStatus("inquiries", inq.id, e.target.value)
                          }
                          className="rounded-full border border-neutral-300 bg-white px-4 py-2 text-xs font-medium outline-none"
                        >
                          <option>Received</option>
                          <option>Replied</option>
                          <option>Resolved</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => deleteDataRecord("inquiries", inq.id)}
                          className="rounded-full p-2 text-neutral-500 hover:bg-white hover:text-neutral-950"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {dataSubTab === "subscribers" && (
              <div className="mt-8 overflow-hidden rounded-[28px] border border-neutral-200 bg-white">
                {subscribers.length === 0 ? (
                  <p className="py-16 text-center text-sm text-neutral-500">
                    No newsletter subscribers yet.
                  </p>
                ) : (
                  <ul className="divide-y divide-neutral-100">
                    {subscribers.map((sub) => (
                      <li
                        key={sub.email}
                        className="flex items-center justify-between px-6 py-4 text-sm"
                      >
                        <div>
                          <p className="font-medium text-neutral-950">{sub.email}</p>
                          <p className="text-xs text-neutral-500">
                            {new Date(sub.subscribedAt).toLocaleDateString("en-IN", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => deleteDataRecord("subscribers", sub.email)}
                          className="rounded-full p-2 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-950"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        )}
      </section>

      {/* PRODUCT MODAL */}
      {productModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setProductModal(null)}
            className="fixed inset-0 bg-neutral-950/45 backdrop-blur-xs"
          />
          <form
            onSubmit={saveProduct}
            className="relative z-10 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[32px] bg-white p-8 shadow-2xl sm:p-10"
          >
            <button
              type="button"
              onClick={() => setProductModal(null)}
              className="absolute top-6 right-6 rounded-full p-2 text-neutral-500 hover:bg-neutral-100"
            >
              <X className="h-5 w-5" />
            </button>
            <h2 className="font-serif text-2xl font-medium text-neutral-950">
              {productModal.mode === "create" ? "Add Product" : "Edit Product"}
            </h2>
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-neutral-700">Name *</label>
                <input
                  required
                  value={productModal.name}
                  onChange={(e) =>
                    setProductModal({ ...productModal, name: e.target.value })
                  }
                  className="mt-1 w-full rounded-2xl border border-neutral-300 bg-neutral-50 px-4 py-2.5 text-sm outline-none focus:border-neutral-950 focus:bg-white"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-neutral-700">
                  Subtitle
                </label>
                <input
                  value={productModal.subtitle}
                  onChange={(e) =>
                    setProductModal({ ...productModal, subtitle: e.target.value })
                  }
                  className="mt-1 w-full rounded-2xl border border-neutral-300 bg-neutral-50 px-4 py-2.5 text-sm outline-none focus:border-neutral-950 focus:bg-white"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-neutral-700">
                  Category
                </label>
                <select
                  value={productModal.category}
                  onChange={(e) =>
                    setProductModal({
                      ...productModal,
                      category: e.target.value as PetCategory,
                    })
                  }
                  className="mt-1 w-full rounded-2xl border border-neutral-300 bg-neutral-50 px-4 py-2.5 text-sm outline-none"
                >
                  <option value="dogs">Dogs</option>
                  <option value="cats">Cats</option>
                  <option value="hamsters">Hamsters</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-neutral-700">Type</label>
                <select
                  value={productModal.type}
                  onChange={(e) =>
                    setProductModal({
                      ...productModal,
                      type: e.target.value as ProductType,
                    })
                  }
                  className="mt-1 w-full rounded-2xl border border-neutral-300 bg-neutral-50 px-4 py-2.5 text-sm outline-none"
                >
                  <option value="nutrition">Nutrition</option>
                  <option value="beds-habitats">Beds &amp; Habitats</option>
                  <option value="toys">Toys &amp; Wheels</option>
                  <option value="accessories">Accessories</option>
                  <option value="grooming">Grooming</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-neutral-700">
                  Price (₹ INR) *
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  value={productModal.price}
                  onChange={(e) =>
                    setProductModal({ ...productModal, price: e.target.value })
                  }
                  className="mt-1 w-full rounded-2xl border border-neutral-300 bg-neutral-50 px-4 py-2.5 text-sm outline-none focus:border-neutral-950 focus:bg-white"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-neutral-700">
                  Compare At (₹ Optional)
                </label>
                <input
                  type="number"
                  value={productModal.compareAtPrice}
                  onChange={(e) =>
                    setProductModal({
                      ...productModal,
                      compareAtPrice: e.target.value,
                    })
                  }
                  className="mt-1 w-full rounded-2xl border border-neutral-300 bg-neutral-50 px-4 py-2.5 text-sm outline-none focus:border-neutral-950 focus:bg-white"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-neutral-700">Image</label>
                <select
                  value={productModal.image}
                  onChange={(e) =>
                    setProductModal({ ...productModal, image: e.target.value })
                  }
                  className="mt-1 w-full rounded-2xl border border-neutral-300 bg-neutral-50 px-4 py-2.5 text-sm outline-none"
                >
                  {IMAGE_PRESETS.map((img) => (
                    <option key={img.value} value={img.value}>
                      {img.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-neutral-700">
                  Badge (Optional)
                </label>
                <input
                  value={productModal.badge}
                  onChange={(e) =>
                    setProductModal({ ...productModal, badge: e.target.value })
                  }
                  placeholder="Bestseller, New..."
                  className="mt-1 w-full rounded-2xl border border-neutral-300 bg-neutral-50 px-4 py-2.5 text-sm outline-none focus:border-neutral-950 focus:bg-white"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-neutral-700">
                  Variants (comma-separated)
                </label>
                <input
                  value={productModal.variants}
                  onChange={(e) =>
                    setProductModal({ ...productModal, variants: e.target.value })
                  }
                  placeholder="Small, Medium, Large"
                  className="mt-1 w-full rounded-2xl border border-neutral-300 bg-neutral-50 px-4 py-2.5 text-sm outline-none focus:border-neutral-950 focus:bg-white"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-neutral-700">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={productModal.description}
                  onChange={(e) =>
                    setProductModal({
                      ...productModal,
                      description: e.target.value,
                    })
                  }
                  className="mt-1 w-full rounded-2xl border border-neutral-300 bg-neutral-50 px-4 py-2.5 text-sm outline-none focus:border-neutral-950 focus:bg-white"
                />
              </div>
              <label className="flex items-center gap-2 text-xs font-medium text-neutral-800">
                <input
                  type="checkbox"
                  checked={productModal.inStock}
                  onChange={(e) =>
                    setProductModal({ ...productModal, inStock: e.target.checked })
                  }
                  className="h-4 w-4 accent-neutral-950"
                />
                In Stock
              </label>
              <label className="flex items-center gap-2 text-xs font-medium text-neutral-800">
                <input
                  type="checkbox"
                  checked={productModal.featured}
                  onChange={(e) =>
                    setProductModal({ ...productModal, featured: e.target.checked })
                  }
                  className="h-4 w-4 accent-neutral-950"
                />
                Featured on Homepage
              </label>
            </div>
            <div className="mt-8 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setProductModal(null)}
                className="rounded-full border border-neutral-300 px-6 py-2.5 text-sm font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-neutral-950 px-7 py-2.5 text-sm font-medium text-white hover:bg-neutral-800"
              >
                Save Product
              </button>
            </div>
          </form>
        </div>
      )}

      {/* POST MODAL */}
      {postModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setPostModal(null)}
            className="fixed inset-0 bg-neutral-950/45 backdrop-blur-xs"
          />
          <form
            onSubmit={savePost}
            className="relative z-10 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[32px] bg-white p-8 shadow-2xl sm:p-10"
          >
            <button
              type="button"
              onClick={() => setPostModal(null)}
              className="absolute top-6 right-6 rounded-full p-2 text-neutral-500 hover:bg-neutral-100"
            >
              <X className="h-5 w-5" />
            </button>
            <h2 className="font-serif text-2xl font-medium text-neutral-950">
              {postModal.mode === "create" ? "Write Journal Post" : "Edit Post"}
            </h2>
            <div className="mt-6 space-y-4">
              <div>
                <label className="text-xs font-semibold text-neutral-700">
                  Title *
                </label>
                <input
                  required
                  value={postModal.title}
                  onChange={(e) =>
                    setPostModal({ ...postModal, title: e.target.value })
                  }
                  className="mt-1 w-full rounded-2xl border border-neutral-300 bg-neutral-50 px-4 py-2.5 text-sm outline-none focus:border-neutral-950 focus:bg-white"
                />
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="text-xs font-semibold text-neutral-700">
                    Category
                  </label>
                  <select
                    value={postModal.category}
                    onChange={(e) =>
                      setPostModal({
                        ...postModal,
                        category: e.target.value as PetCategory | "general",
                      })
                    }
                    className="mt-1 w-full rounded-2xl border border-neutral-300 bg-neutral-50 px-4 py-2.5 text-sm outline-none"
                  >
                    <option value="general">General</option>
                    <option value="dogs">Dogs</option>
                    <option value="cats">Cats</option>
                    <option value="hamsters">Hamsters</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-neutral-700">
                    Author
                  </label>
                  <input
                    value={postModal.author}
                    onChange={(e) =>
                      setPostModal({ ...postModal, author: e.target.value })
                    }
                    className="mt-1 w-full rounded-2xl border border-neutral-300 bg-neutral-50 px-4 py-2.5 text-sm outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-neutral-700">
                    Cover Image
                  </label>
                  <select
                    value={postModal.coverImage}
                    onChange={(e) =>
                      setPostModal({ ...postModal, coverImage: e.target.value })
                    }
                    className="mt-1 w-full rounded-2xl border border-neutral-300 bg-neutral-50 px-4 py-2.5 text-sm outline-none"
                  >
                    {IMAGE_PRESETS.map((img) => (
                      <option key={img.value} value={img.value}>
                        {img.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-neutral-700">
                  Excerpt
                </label>
                <input
                  value={postModal.excerpt}
                  onChange={(e) =>
                    setPostModal({ ...postModal, excerpt: e.target.value })
                  }
                  placeholder="Short preview shown on /journal"
                  className="mt-1 w-full rounded-2xl border border-neutral-300 bg-neutral-50 px-4 py-2.5 text-sm outline-none focus:border-neutral-950 focus:bg-white"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-neutral-700">
                  Content *
                </label>
                <textarea
                  required
                  rows={6}
                  value={postModal.content}
                  onChange={(e) =>
                    setPostModal({ ...postModal, content: e.target.value })
                  }
                  placeholder="Separate paragraphs with blank lines..."
                  className="mt-1 w-full rounded-2xl border border-neutral-300 bg-neutral-50 px-4 py-2.5 text-sm outline-none focus:border-neutral-950 focus:bg-white"
                />
              </div>
              <label className="flex items-center gap-2 text-xs font-medium text-neutral-800">
                <input
                  type="checkbox"
                  checked={postModal.published}
                  onChange={(e) =>
                    setPostModal({ ...postModal, published: e.target.checked })
                  }
                  className="h-4 w-4 accent-neutral-950"
                />
                Publish immediately to /journal
              </label>
            </div>
            <div className="mt-8 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setPostModal(null)}
                className="rounded-full border border-neutral-300 px-6 py-2.5 text-sm font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-neutral-950 px-7 py-2.5 text-sm font-medium text-white hover:bg-neutral-800"
              >
                Save Post
              </button>
            </div>
          </form>
        </div>
      )}

      {/* USER EDIT MODAL */}
      {userModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setUserModal(null)}
            className="fixed inset-0 bg-neutral-950/45 backdrop-blur-xs"
          />
          <form
            onSubmit={saveUser}
            className="relative z-10 w-full max-w-lg rounded-[32px] bg-white p-8 shadow-2xl sm:p-10"
          >
            <button
              type="button"
              onClick={() => setUserModal(null)}
              className="absolute top-6 right-6 rounded-full p-2 text-neutral-500 hover:bg-neutral-100"
            >
              <X className="h-5 w-5" />
            </button>
            <h2 className="font-serif text-2xl font-medium text-neutral-950">
              Edit User
            </h2>
            <p className="mt-1 text-xs text-neutral-500">{userModal.email}</p>
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold text-neutral-700">Name</label>
                <input
                  required
                  value={userModal.name}
                  onChange={(e) =>
                    setUserModal({ ...userModal, name: e.target.value })
                  }
                  className="mt-1 w-full rounded-2xl border border-neutral-300 bg-neutral-50 px-4 py-2.5 text-sm outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-neutral-700">Phone</label>
                <input
                  required
                  value={userModal.phone}
                  onChange={(e) =>
                    setUserModal({ ...userModal, phone: e.target.value })
                  }
                  className="mt-1 w-full rounded-2xl border border-neutral-300 bg-neutral-50 px-4 py-2.5 text-sm outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-neutral-700">
                  Address
                </label>
                <input
                  required
                  value={userModal.address}
                  onChange={(e) =>
                    setUserModal({ ...userModal, address: e.target.value })
                  }
                  className="mt-1 w-full rounded-2xl border border-neutral-300 bg-neutral-50 px-4 py-2.5 text-sm outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-neutral-700">City</label>
                <input
                  required
                  value={userModal.city}
                  onChange={(e) =>
                    setUserModal({ ...userModal, city: e.target.value })
                  }
                  className="mt-1 w-full rounded-2xl border border-neutral-300 bg-neutral-50 px-4 py-2.5 text-sm outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-neutral-700">
                  PIN Code
                </label>
                <input
                  value={userModal.pinCode}
                  onChange={(e) =>
                    setUserModal({ ...userModal, pinCode: e.target.value })
                  }
                  className="mt-1 w-full rounded-2xl border border-neutral-300 bg-neutral-50 px-4 py-2.5 text-sm outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-neutral-700">
                  UPI ID
                </label>
                <input
                  value={userModal.upiId}
                  onChange={(e) =>
                    setUserModal({ ...userModal, upiId: e.target.value })
                  }
                  className="mt-1 w-full rounded-2xl border border-neutral-300 bg-neutral-50 px-4 py-2.5 text-sm outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-neutral-700">Role</label>
                <select
                  value={userModal.role}
                  disabled={userModal.id === user.id}
                  onChange={(e) =>
                    setUserModal({
                      ...userModal,
                      role: e.target.value as "user" | "admin",
                    })
                  }
                  className="mt-1 w-full rounded-2xl border border-neutral-300 bg-neutral-50 px-4 py-2.5 text-sm outline-none disabled:opacity-60"
                >
                  <option value="user">User</option>
                  <option value="admin">Owner (Admin)</option>
                </select>
              </div>
            </div>
            <div className="mt-8 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setUserModal(null)}
                className="rounded-full border border-neutral-300 px-6 py-2.5 text-sm font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-neutral-950 px-7 py-2.5 text-sm font-medium text-white hover:bg-neutral-800"
              >
                Save User
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Subtle Toast */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full bg-neutral-950 px-6 py-3 text-xs font-medium text-white shadow-xl">
          {toast}
        </div>
      )}
    </div>
  );
}
