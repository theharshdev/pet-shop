import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { appendToCollection, readCollection, writeCollection } from "./storage";
import type { PublicUser, SessionRecord, UserRecord } from "./types";

export const SESSION_COOKIE_NAME = "pawhaus_session";
export const USERS_FILE = "users.json";
export const SESSIONS_FILE = "sessions.json";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 14; // 14 days

export const DEFAULT_OWNER_EMAIL = "admin@pawhaus.in";

export function hashPassword(password: string): { salt: string; hash: string } {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return { salt, hash };
}

export function verifyPassword(
  password: string,
  salt: string,
  storedHash: string
): boolean {
  const derived = scryptSync(password, salt, 64);
  const expected = Buffer.from(storedHash, "hex");
  if (derived.length !== expected.length) return false;
  return timingSafeEqual(derived, expected);
}

export function toPublicUser(user: UserRecord): PublicUser {
  const { passwordHash: _ph, passwordSalt: _ps, ...publicFields } = user;
  return {
    ...publicFields,
    role: publicFields.role ?? "user",
  };
}

export async function ensureOwnerAccount(): Promise<UserRecord[]> {
  const users = await readCollection<UserRecord>(USERS_FILE);
  if (users.some((u) => u.role === "admin")) {
    return users;
  }

  const { salt, hash } = hashPassword("pawhaus123");
  const now = new Date().toISOString();
  const owner: UserRecord = {
    id: "USR-OWNER-001",
    name: "Neha Kapoor",
    email: DEFAULT_OWNER_EMAIL,
    phone: "+91 22 4012 8890",
    address: "16th Road, Pali Hill, Bandra West",
    city: "Mumbai",
    pinCode: "400050",
    role: "admin",
    paymentMode: "UPI",
    upiId: "pawhaus.india@icici",
    passwordHash: hash,
    passwordSalt: salt,
    createdAt: now,
    updatedAt: now,
  };

  return appendToCollection(USERS_FILE, owner);
}

export async function createSession(userId: string): Promise<SessionRecord> {
  const token = randomBytes(32).toString("hex");
  const now = new Date();
  const expiresAt = new Date(now.getTime() + SESSION_MAX_AGE_SECONDS * 1000);

  const session: SessionRecord = {
    token,
    userId,
    createdAt: now.toISOString(),
    expiresAt: expiresAt.toISOString(),
  };

  const sessions = await readCollection<SessionRecord>(SESSIONS_FILE);
  const active = sessions.filter((s) => new Date(s.expiresAt) > now);
  await writeCollection(SESSIONS_FILE, [session, ...active]);
  return session;
}

export async function setSessionCookie(token: string) {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: 0,
  });
}

export async function deleteSessionByToken(token: string) {
  const sessions = await readCollection<SessionRecord>(SESSIONS_FILE);
  const next = sessions.filter((s) => s.token !== token);
  await writeCollection(SESSIONS_FILE, next);
}

export async function deleteSessionsForUser(userId: string) {
  const sessions = await readCollection<SessionRecord>(SESSIONS_FILE);
  const next = sessions.filter((s) => s.userId !== userId);
  await writeCollection(SESSIONS_FILE, next);
}

export async function getCurrentUser(): Promise<UserRecord | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  const sessions = await readCollection<SessionRecord>(SESSIONS_FILE);
  const session = sessions.find((s) => s.token === token);
  if (!session) return null;
  if (new Date(session.expiresAt) <= new Date()) {
    await deleteSessionByToken(token);
    return null;
  }

  const users = await ensureOwnerAccount();
  const found = users.find((u) => u.id === session.userId);
  if (!found) return null;
  return { ...found, role: found.role ?? "user" };
}

export async function requireAdmin(): Promise<UserRecord | null> {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") return null;
  return user;
}
