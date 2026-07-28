import { cookies } from "next/headers";
import { eq } from "drizzle-orm";
import { getDb } from "../db";
import { anonymousSessions } from "../db/schema";

export const SESSION_COOKIE = "airp_session";
const SESSION_DAYS = 180;

export async function getPublicSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token || !/^[A-Za-z0-9_-]{40,60}$/.test(token)) return null;

  const tokenHash = await hashToken(token);
  const db = getDb();
  const [session] = await db
    .select()
    .from(anonymousSessions)
    .where(eq(anonymousSessions.tokenHash, tokenHash))
    .limit(1);

  if (!session || new Date(session.expiresAt).getTime() <= Date.now()) return null;
  return { ownerKey: tokenHash, expiresAt: session.expiresAt };
}

export async function createPublicSession() {
  const token = randomToken();
  const tokenHash = await hashToken(token);
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 86_400_000).toISOString();
  const db = getDb();
  await db.insert(anonymousSessions).values({ tokenHash, expiresAt });
  return { token, ownerKey: tokenHash, expiresAt };
}

export async function touchPublicSession(ownerKey: string) {
  const db = getDb();
  await db
    .update(anonymousSessions)
    .set({ lastSeenAt: new Date().toISOString() })
    .where(eq(anonymousSessions.tokenHash, ownerKey));
}

export function sessionCookieHeader(token: string, secure: boolean) {
  return [
    `${SESSION_COOKIE}=${token}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    secure ? "Secure" : "",
    `Max-Age=${SESSION_DAYS * 86_400}`,
  ].filter(Boolean).join("; ");
}

export function clearSessionCookieHeader(secure: boolean) {
  return [
    `${SESSION_COOKIE}=`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    secure ? "Secure" : "",
    "Max-Age=0",
  ].filter(Boolean).join("; ");
}

async function hashToken(token: string) {
  const bytes = new TextEncoder().encode(token);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
}

function randomToken() {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return btoa(String.fromCharCode(...bytes))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replaceAll("=", "");
}
