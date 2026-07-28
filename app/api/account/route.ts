import { eq } from "drizzle-orm";
import { getDb } from "../../../db";
import { aiUsage, anonymousSessions, retirementPlans } from "../../../db/schema";
import { clearSessionCookieHeader, getPublicSession } from "../../public-session";

export async function DELETE(request: Request) {
  if (!sameOrigin(request)) return Response.json({ error: "허용되지 않은 요청입니다." }, { status: 403 });
  const session = await getPublicSession();
  if (!session) return Response.json({ error: "유효한 세션이 없습니다." }, { status: 401 });

  try {
    const db = getDb();
    await db.delete(retirementPlans).where(eq(retirementPlans.userEmail, session.ownerKey));
    await db.delete(aiUsage).where(eq(aiUsage.userEmail, session.ownerKey));
    await db.delete(anonymousSessions).where(eq(anonymousSessions.tokenHash, session.ownerKey));
    const secure = new URL(request.url).protocol === "https:";
    return Response.json(
      { deleted: true },
      { headers: { "set-cookie": clearSessionCookieHeader(secure) } },
    );
  } catch {
    return Response.json({ error: "데이터를 삭제하지 못했습니다." }, { status: 500 });
  }
}

function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  return new URL(origin).host === new URL(request.url).host;
}
