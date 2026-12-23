import { NextRequest, NextResponse } from "next/server";
import {
  USERS_FILE,
  createSession,
  ensureOwnerAccount,
  hashPassword,
  setSessionCookie,
  toPublicUser,
} from "@/lib/auth";
import { appendToCollection } from "@/lib/storage";
import type { UserRecord } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const name = typeof body?.name === "string" ? body.name.trim() : "";
    const email =
      typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
    const phone = typeof body?.phone === "string" ? body.phone.trim() : "";
    const address = typeof body?.address === "string" ? body.address.trim() : "";
    const city = typeof body?.city === "string" ? body.city.trim() : "";
    const pinCode = typeof body?.pinCode === "string" ? body.pinCode.trim() : "";
    const upiId = typeof body?.upiId === "string" ? body.upiId.trim() : "";
    const password = typeof body?.password === "string" ? body.password : "";

    if (!name || !email || !phone || !address || !city || !password) {
      return NextResponse.json(
        { error: "Please fill in all required registration fields." },
        { status: 400 }
      );
    }

    if (!email.includes("@") || !email.includes(".")) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters long." },
        { status: 400 }
      );
    }

    const existing = await ensureOwnerAccount();
    if (existing.some((u) => u.email === email)) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const { salt, hash } = hashPassword(password);
    const now = new Date().toISOString();

    const user: UserRecord = {
      id: `USR-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`,
      name,
      email,
      phone,
      address,
      city,
      pinCode,
      role: "user",
      paymentMode: "UPI",
      upiId: upiId || undefined,
      passwordHash: hash,
      passwordSalt: salt,
      createdAt: now,
      updatedAt: now,
    };

    await appendToCollection(USERS_FILE, user);
    const session = await createSession(user.id);
    await setSessionCookie(session.token);

    return NextResponse.json({ user: toPublicUser(user) }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Unable to create account right now." },
      { status: 500 }
    );
  }
}
