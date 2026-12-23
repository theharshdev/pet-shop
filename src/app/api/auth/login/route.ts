import { NextRequest, NextResponse } from "next/server";
import {
  USERS_FILE,
  createSession,
  setSessionCookie,
  toPublicUser,
  verifyPassword,
} from "@/lib/auth";
import { readCollection } from "@/lib/storage";
import type { UserRecord } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email =
      typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body?.password === "string" ? body.password : "";

    if (!email || !password) {
      return NextResponse.json(
        { error: "Please enter both email and password." },
        { status: 400 }
      );
    }

    const users = await readCollection<UserRecord>(USERS_FILE);
    const user = users.find((u) => u.email === email);

    if (!user || !verifyPassword(password, user.passwordSalt, user.passwordHash)) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const session = await createSession(user.id);
    await setSessionCookie(session.token);

    return NextResponse.json({ user: toPublicUser(user) });
  } catch {
    return NextResponse.json(
      { error: "Unable to sign in right now." },
      { status: 500 }
    );
  }
}
