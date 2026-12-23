import { NextRequest, NextResponse } from "next/server";
import {
  USERS_FILE,
  clearSessionCookie,
  deleteSessionsForUser,
  getCurrentUser,
  toPublicUser,
} from "@/lib/auth";
import { readCollection, writeCollection } from "@/lib/storage";
import type { OrderRecord, UserRecord } from "@/lib/types";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  }

  const orders = await readCollection<OrderRecord>("orders.json");
  const userOrders = orders.filter(
    (order) =>
      order.userId === user.id ||
      order.customer.email.toLowerCase() === user.email.toLowerCase()
  );

  return NextResponse.json({ user: toPublicUser(user), orders: userOrders });
}

export async function PATCH(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
    }

    const body = await req.json();
    const name = typeof body?.name === "string" ? body.name.trim() : user.name;
    const phone =
      typeof body?.phone === "string" ? body.phone.trim() : user.phone;
    const address =
      typeof body?.address === "string" ? body.address.trim() : user.address;
    const city = typeof body?.city === "string" ? body.city.trim() : user.city;
    const pinCode =
      typeof body?.pinCode === "string" ? body.pinCode.trim() : user.pinCode;
    const upiId =
      typeof body?.upiId === "string" ? body.upiId.trim() : user.upiId ?? "";

    if (!name || !phone || !address || !city) {
      return NextResponse.json(
        { error: "Name, phone number, address, and city are required." },
        { status: 400 }
      );
    }

    const users = await readCollection<UserRecord>(USERS_FILE);
    const updatedUser: UserRecord = {
      ...user,
      name,
      phone,
      address,
      city,
      pinCode,
      paymentMode: "UPI",
      upiId: upiId || undefined,
      updatedAt: new Date().toISOString(),
    };

    const nextUsers = users.map((u) => (u.id === user.id ? updatedUser : u));
    await writeCollection(USERS_FILE, nextUsers);

    return NextResponse.json({ user: toPublicUser(updatedUser) });
  } catch {
    return NextResponse.json(
      { error: "Unable to update profile right now." },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
    }

    const users = await readCollection<UserRecord>(USERS_FILE);
    const remainingUsers = users.filter((u) => u.id !== user.id);
    await writeCollection(USERS_FILE, remainingUsers);

    await deleteSessionsForUser(user.id);
    await clearSessionCookie();

    return NextResponse.json({ deleted: true });
  } catch {
    return NextResponse.json(
      { error: "Unable to delete profile right now." },
      { status: 500 }
    );
  }
}
