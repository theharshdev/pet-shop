import { NextResponse } from "next/server";
import { ensureOwnerAccount, requireAdmin, toPublicUser } from "@/lib/auth";
import { readCollection } from "@/lib/storage";
import type { OrderRecord } from "@/lib/types";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  const [users, orders] = await Promise.all([
    ensureOwnerAccount(),
    readCollection<OrderRecord>("orders.json"),
  ]);

  const enriched = users.map((user) => {
    const userOrders = orders.filter(
      (o) =>
        o.userId === user.id ||
        o.customer.email.toLowerCase() === user.email.toLowerCase()
    );
    const totalSpent = userOrders
      .filter((o) => o.status !== "Cancelled")
      .reduce((sum, o) => sum + (Number(o.total) || 0), 0);

    return {
      ...toPublicUser(user),
      orderCount: userOrders.length,
      totalSpent: Number(totalSpent.toFixed(2)),
    };
  });

  return NextResponse.json({ users: enriched });
}
