import { eq } from "drizzle-orm";
import { getDb } from "../../../db";
import { retirementPlans } from "../../../db/schema";
import { getPublicSession } from "../../public-session";

export const dynamic = "force-dynamic";

const MAX_PLAN_BYTES = 512_000;

export async function GET() {
  const session = await getPublicSession();
  if (!session) return Response.json({ error: "클라우드 세션이 필요합니다." }, { status: 401 });

  try {
    const db = getDb();
    const [row] = await db
      .select({ planJson: retirementPlans.planJson })
      .from(retirementPlans)
      .where(eq(retirementPlans.userEmail, session.ownerKey))
      .limit(1);

    return Response.json({ plan: row ? JSON.parse(row.planJson) : null });
  } catch (error) {
    return Response.json(
      { error: databaseMessage(error) },
      { status: 500 },
    );
  }
}

export async function PUT(request: Request) {
  const session = await getPublicSession();
  if (!session) return Response.json({ error: "클라우드 세션이 필요합니다." }, { status: 401 });
  if (!sameOrigin(request)) return Response.json({ error: "허용되지 않은 요청입니다." }, { status: 403 });

  const contentLength = Number(request.headers.get("content-length") || 0);
  if (contentLength > MAX_PLAN_BYTES) {
    return Response.json({ error: "계획 데이터가 너무 큽니다." }, { status: 413 });
  }

  try {
    const body = await request.json() as { plan?: unknown };
    const planJson = JSON.stringify(body.plan ?? null);
    if (!isPlan(body.plan) || planJson.length > MAX_PLAN_BYTES) {
      return Response.json({ error: "유효한 계획 데이터가 필요합니다." }, { status: 400 });
    }

    const db = getDb();
    await db
      .insert(retirementPlans)
      .values({ userEmail: session.ownerKey, planJson })
      .onConflictDoUpdate({
        target: retirementPlans.userEmail,
        set: { planJson, updatedAt: new Date().toISOString() },
      });

    return Response.json({ ok: true });
  } catch (error) {
    return Response.json(
      { error: databaseMessage(error) },
      { status: 500 },
    );
  }
}

function isPlan(value: unknown): value is Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const plan = value as Record<string, unknown>;
  return (
    typeof plan.version === "number" &&
    plan.profile !== null &&
    typeof plan.profile === "object" &&
    plan.chapterInputs !== null &&
    typeof plan.chapterInputs === "object" &&
    Array.isArray(plan.completed) &&
    Array.isArray(plan.projects) &&
    Array.isArray(plan.tasks)
  );
}

function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  const url = new URL(request.url);
  return new URL(origin).host === url.host;
}

function databaseMessage(error: unknown) {
  const message = error instanceof Error ? error.message : "";
  if (message.includes("no such table")) {
    return "저장소 준비가 완료되지 않았습니다. 운영자에게 알려주세요.";
  }
  return "계획을 저장소에서 처리하지 못했습니다.";
}
