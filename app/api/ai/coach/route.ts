import { env } from "cloudflare:workers";
import { and, eq, sql } from "drizzle-orm";
import { getDb } from "../../../../db";
import { aiUsage } from "../../../../db/schema";
import { getPublicSession } from "../../../public-session";

const MAX_BODY_BYTES = 48_000;

export async function POST(request: Request) {
  const session = await getPublicSession();
  if (!session) return Response.json({ error: "AI 가이드는 클라우드 세션이 준비된 후 사용할 수 있습니다." }, { status: 401 });
  if (!sameOrigin(request)) return Response.json({ error: "허용되지 않은 요청입니다." }, { status: 403 });

  const keyValue = Reflect.get(env, "OPENAI_API_KEY");
  const modelValue = Reflect.get(env, "OPENAI_MODEL");
  const apiKey = typeof keyValue === "string" ? keyValue.trim() : "";
  if (!apiKey) {
    return Response.json(
      { error: "현재 AI 가이드 기능이 연결되지 않았습니다. 직접 입력 기능과 기본 템플릿은 계속 사용할 수 있습니다." },
      { status: 503 },
    );
  }

  const allowed = await consumeRateLimit(session.ownerKey);
  if (!allowed) {
    return Response.json(
      { error: "시간당 AI 가이드 사용 한도에 도달했습니다. 잠시 후 다시 시도하거나 직접 작성해주세요." },
      { status: 429 },
    );
  }

  const length = Number(request.headers.get("content-length") || 0);
  if (length > MAX_BODY_BYTES) return Response.json({ error: "입력 내용이 너무 깁니다." }, { status: 413 });

  try {
    const payload = await request.json() as {
      chapterId?: number;
      chapterTitle?: string;
      objective?: string;
      inputs?: Record<string, string>;
    };
    const inputText = JSON.stringify({
      chapter: Number(payload.chapterId || 0),
      title: String(payload.chapterTitle || "").slice(0, 160),
      objective: String(payload.objective || "").slice(0, 500),
      userInputs: sanitizeInputs(payload.inputs),
    });

    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        authorization: `Bearer ${apiKey}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        model: typeof modelValue === "string" ? (modelValue.trim() || "gpt-5.6-luna") : "gpt-5.6-luna",
        instructions:
          "당신은 AI 초보자가 자신의 경험으로 작은 AI 서비스를 만들고 단계적으로 은퇴를 준비하도록 돕는 현실적인 한국어 코치다. 사용자가 제공한 사실만 사용한다. 수익을 보장하지 않는다. 의료, 법률, 세무, 투자, 퇴직 판단은 전문가 확인을 안내한다. 답변은 1) 현재 입력에서 확인되는 점 2) 빠진 가정이나 확인 질문 3) 오늘 할 행동 1~3개의 순서로 짧고 구체적으로 작성한다.",
        input: inputText,
        reasoning: { effort: "low" },
        text: { verbosity: "low" },
        max_output_tokens: 900,
        store: false,
      }),
    });

    if (!response.ok) {
      return Response.json(
        { error: "AI 응답을 받지 못했습니다. 입력한 내용은 안전하게 저장할 수 있습니다. 잠시 후 다시 시도하거나 직접 작성해주세요." },
        { status: 502 },
      );
    }
    const result = await response.json() as { output?: Array<{ content?: Array<{ type?: string; text?: string }> }> };
    const text = result.output
      ?.flatMap(item => item.content ?? [])
      .filter(item => item.type === "output_text")
      .map(item => item.text ?? "")
      .join("\n")
      .trim();

    if (!text) {
      return Response.json({ error: "AI가 빈 응답을 반환했습니다. 직접 작성 모드를 이용해주세요." }, { status: 502 });
    }
    return Response.json({ text });
  } catch {
    return Response.json(
      { error: "AI 요청을 처리하지 못했습니다. 입력 내용은 현재 화면에 남아 있습니다." },
      { status: 500 },
    );
  }
}

async function consumeRateLimit(userEmail: string) {
  try {
    const hourBucket = new Date().toISOString().slice(0, 13);
    const db = getDb();
    await db
      .insert(aiUsage)
      .values({ userEmail, hourBucket, requestCount: 1 })
      .onConflictDoUpdate({
        target: [aiUsage.userEmail, aiUsage.hourBucket],
        set: { requestCount: sql`${aiUsage.requestCount} + 1` },
      });
    const [row] = await db
      .select({ count: aiUsage.requestCount })
      .from(aiUsage)
      .where(and(eq(aiUsage.userEmail, userEmail), eq(aiUsage.hourBucket, hourBucket)))
      .limit(1);
    return (row?.count ?? 0) <= 20;
  } catch {
    return false;
  }
}

function sanitizeInputs(inputs?: Record<string, string>) {
  if (!inputs || typeof inputs !== "object") return {};
  return Object.fromEntries(
    Object.entries(inputs)
      .slice(0, 30)
      .map(([key, value]) => [String(key).slice(0, 80), String(value).slice(0, 3000)]),
  );
}

function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  return new URL(origin).host === new URL(request.url).host;
}
