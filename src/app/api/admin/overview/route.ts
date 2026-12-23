import { NextResponse } from "next/server";
import { ensureOwnerAccount, requireAdmin } from "@/lib/auth";
import { getPosts, getProducts } from "@/lib/catalog";
import { readCollection } from "@/lib/storage";
import type {
  AppointmentRecord,
  InquiryRecord,
  NewsletterRecord,
  OrderRecord,
} from "@/lib/types";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  const [products, posts, users, orders, appointments, inquiries, subscribers] =
    await Promise.all([
      getProducts(),
      getPosts(),
      ensureOwnerAccount(),
      readCollection<OrderRecord>("orders.json"),
      readCollection<AppointmentRecord>("appointments.json"),
      readCollection<InquiryRecord>("inquiries.json"),
      readCollection<NewsletterRecord>("newsletter.json"),
    ]);

  const revenue = orders
    .filter((o) => o.status !== "Cancelled")
    .reduce((sum, o) => sum + (Number(o.total) || 0), 0);

  return NextResponse.json({
    stats: {
      products: products.length,
      inStockProducts: products.filter((p) => p.inStock).length,
      posts: posts.length,
      publishedPosts: posts.filter((p) => p.published).length,
      users: users.length,
      orders: orders.length,
      revenue: Number(revenue.toFixed(2)),
      appointments: appointments.length,
      inquiries: inquiries.length,
      subscribers: subscribers.length,
    },
  });
}
