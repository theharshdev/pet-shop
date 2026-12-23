import { NextRequest, NextResponse } from "next/server";
import {
  USERS_FILE,
  deleteSessionsForUser,
  ensureOwnerAccount,
  requireAdmin,
  toPublicUser,
} from "@/lib/auth";
import { writeCollection } from "@/lib/storage";
import type { UserRecord } from "@/lib/types";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  try {
    const { id } = await context.params;
    const body = await req.json();
    const users = await ensureOwnerAccount();
    const target = users.find((u) => u.id === id);

    if (!target) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }

    const updated: UserRecord = {
      ...target,
      name:
        typeof body?.name === "string" && body.name.trim()
          ? body.name.trim()
          : target.name,
      phone:
        typeof body?.phone === "string" && body.phone.trim()
          ? body.phone.trim()
          : target.phone,
      address:
        typeof body?.address === "string" && body.address.trim()
          ? body.address.trim()
          : target.address,
      city:
        typeof body?.city === "string" && body.city.trim()
          ? body.city.trim()
          : target.city,
      pinCode:
        typeof body?.pinCode === "string"
          ? body.pinCode.trim()
          : target.pinCode,
      upiId:
        body?.upiId !== undefined
          ? String(body.upiId).trim() || undefined
          : target.upiId,
      role:
        target.id === admin.id
          ? "admin"
          : body?.role === "admin" || body?.role === "user"
          ? body.role
          : target.role,
      updatedAt: new Date().toISOString(),
    };

    const next = users.map((u) => (u.id === id ? updated : u));
    await writeCollection(USERS_FILE, next);
    return NextResponse.json({ user: toPublicUser(updated) });
  } catch {
    return NextResponse.json(
      { error: "Unable to update user." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  const { id } = await context.params;
  if (id === admin.id) {
    return NextResponse.json(
      { error: "You cannot delete your own active owner account here." },
      { status: 400 }
    );
  }

  const users = await ensureOwnerAccount();
  const next = users.filter((u) => u.id !== id);
  if (next.length === users.length) {
    return NextResponse.json({ error: "User not found." }, { status: 404 });
  }

  await writeCollection(USERS_FILE, next);
  await deleteSessionsForUser(id);
  return NextResponse.json({ deleted: true });
}
