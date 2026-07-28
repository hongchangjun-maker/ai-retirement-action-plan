import { createPublicSession, getPublicSession, sessionCookieHeader, touchPublicSession } from "../../public-session";
import { and, eq, sql } from "drizzle-orm";
import { getDb } from "../../../db";
import { aiUsage } from "../../../db/schema";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return Response.json({ ready: false, error: "허용되지 않은 요청입니다." }, { status: 403 });
  try {
    const current = await getPublicSession();
    if (current) {
      await touchPublicSession(current.ownerKey);
      return Response.json({ ready: true, expiresAt: current.expiresAt });
    }

    if (!(await allowSessionCreation(request))) {
      return Response.json(
        { ready: false, error: "새 세션 생성 요청이 너무 많습니다. 잠시 후 다시 시도해주세요." },
        { status: 429 },
      );
    }

    const session = await createPublicSession();
    const secure = new URL(request.url).protocol === "https:";
    return Response.json(
      { ready: true, expiresAt: session.expiresAt },
      { headers: { "set-cookie": sessionCookieHeader(session.token, secure) } },
    );
  } catch {
    return Response.json(
      { ready: false, error: "클라우드 저장소를 준비하지 못했습니다." },
      { status: 503 },
    );
  }
}

async function allowSessionCreation(request: Request) {
  const source = request.headers.get("cf-connecting-ip") ?? request.headers.get("x-forwarded-for") ?? "local";
  const day = new Date().toISOString().slice(0, 10);
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`session:${day}:${source}`));
  const key = `session:${Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("")}`;
  const hourBucket = new Date().toISOString().slice(0, 13);
  const db = getDb();
  await db
    .insert(aiUsage)
    .values({ userEmail: key, hourBucket, requestCount: 1 })
    .onConflictDoUpdate({
      target: [aiUsage.userEmail, aiUsage.hourBucket],
      set: { requestCount: sql`${aiUsage.requestCount} + 1` },
    });
  const [row] = await db
    .select({ count: aiUsage.requestCount })
    .from(aiUsage)
    .where(and(eq(aiUsage.userEmail, key), eq(aiUsage.hourBucket, hourBucket)))
    .limit(1);
  return (row?.count ?? 0) <= 20;
}

function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  return new URL(origin).host === new URL(request.url).host;
}
